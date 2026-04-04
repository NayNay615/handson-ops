import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

// Webhook endpoint that HandsOn can call after restart to auto-log
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	const result = opsDb.prepare(`
		INSERT INTO restart_log (restart_number, commit_hash, commit_message, triggered_by, notes)
		VALUES (?, ?, ?, ?, ?)
	`).run(
		body.restart_number ?? null,
		body.commit_hash ?? null,
		body.commit_message ?? null,
		body.triggered_by ?? 'auto-update',
		body.notes ?? null
	);

	return json({ id: result.lastInsertRowid, success: true });
};
