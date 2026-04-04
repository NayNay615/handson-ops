import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

// GET - list feedback
export const GET: RequestHandler = async () => {
	const feedback = opsDb.prepare('SELECT * FROM feedback ORDER BY timestamp DESC LIMIT 100').all();
	return json({ feedback });
};

// POST - submit feedback (can be called from HandsOn)
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();
	if (!body.message?.trim()) return json({ error: 'message required' }, { status: 400 });

	const result = opsDb.prepare(`
		INSERT INTO feedback (user_id, user_email, message)
		VALUES (?, ?, ?)
	`).run(body.user_id ?? null, body.user_email ?? null, body.message.trim());

	return json({ id: result.lastInsertRowid, success: true });
};
