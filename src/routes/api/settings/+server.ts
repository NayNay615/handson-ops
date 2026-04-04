import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

// GET all settings
export const GET: RequestHandler = async () => {
	const rows = opsDb.prepare('SELECT key, value, updated_at FROM app_settings ORDER BY key').all() as any[];
	const settings: Record<string, any> = {};
	for (const row of rows) {
		try { settings[row.key] = { value: JSON.parse(row.value), updated_at: row.updated_at }; }
		catch { settings[row.key] = { value: row.value, updated_at: row.updated_at }; }
	}
	return json({ settings });
};

// PUT - update a setting
export const PUT: RequestHandler = async ({ request }) => {
	const { key, value } = await request.json();
	if (!key) return json({ error: 'key is required' }, { status: 400 });

	const serialized = typeof value === 'string' ? value : JSON.stringify(value);

	opsDb.prepare(`
		INSERT INTO app_settings (key, value, updated_at)
		VALUES (?, ?, datetime('now'))
		ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
	`).run(key, serialized);

	return json({ success: true });
};
