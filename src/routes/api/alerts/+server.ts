import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

// GET - list alert rules
export const GET: RequestHandler = async () => {
	const rules = opsDb.prepare('SELECT * FROM alert_rules ORDER BY created_at DESC').all();
	const recentAlerts = opsDb.prepare(
		'SELECT ah.*, ar.name as rule_name FROM alert_history ah LEFT JOIN alert_rules ar ON ar.id = ah.rule_id ORDER BY ah.timestamp DESC LIMIT 50'
	).all();
	return json({ rules, recentAlerts });
};

// POST - create alert rule
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();

	const result = opsDb.prepare(`
		INSERT INTO alert_rules (name, condition_type, threshold, window_minutes, destination, destination_url, enabled)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`).run(
		body.name,
		body.condition_type,
		body.threshold,
		body.window_minutes ?? 5,
		body.destination ?? 'log',
		body.destination_url ?? null,
		body.enabled ? 1 : 0
	);

	return json({ id: result.lastInsertRowid, success: true });
};

// DELETE - remove alert rule
export const DELETE: RequestHandler = async ({ url }) => {
	const id = url.searchParams.get('id');
	if (!id) return json({ error: 'id required' }, { status: 400 });
	opsDb.prepare('DELETE FROM alert_rules WHERE id = ?').run(id);
	return json({ success: true });
};
