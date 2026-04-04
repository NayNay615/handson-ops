import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

// GET single error detail
export const GET: RequestHandler = async ({ params }) => {
	const error = opsDb.prepare('SELECT * FROM error_log WHERE id = ?').get(params.id);
	if (!error) return json({ error: 'Not found' }, { status: 404 });
	return json({ error });
};

// PATCH - update resolved/notes
export const PATCH: RequestHandler = async ({ params, request }) => {
	const body = await request.json();

	if (body.resolved !== undefined) {
		opsDb.prepare('UPDATE error_log SET resolved = ? WHERE id = ?').run(body.resolved ? 1 : 0, params.id);
	}
	if (body.notes !== undefined) {
		opsDb.prepare('UPDATE error_log SET notes = ? WHERE id = ?').run(body.notes, params.id);
	}

	return json({ success: true });
};
