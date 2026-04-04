import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const PATCH: RequestHandler = async ({ params, request }) => {
	const body = await request.json();

	if (body.read !== undefined) {
		opsDb.prepare('UPDATE feedback SET read = ? WHERE id = ?').run(body.read ? 1 : 0, params.id);
	}
	if (body.addressed !== undefined) {
		opsDb.prepare('UPDATE feedback SET addressed = ? WHERE id = ?').run(body.addressed ? 1 : 0, params.id);
	}
	if (body.notes !== undefined) {
		opsDb.prepare('UPDATE feedback SET notes = ? WHERE id = ?').run(body.notes, params.id);
	}

	return json({ success: true });
};
