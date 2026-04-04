import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const POST: RequestHandler = async ({ params, request }) => {
	const { note } = await request.json();
	if (!note?.trim()) return json({ error: 'Note is required' }, { status: 400 });

	const result = opsDb.prepare(`
		INSERT INTO user_notes (user_id, note) VALUES (?, ?)
	`).run(params.id, note.trim());

	return json({ id: result.lastInsertRowid, success: true });
};

export const DELETE: RequestHandler = async ({ params, url }) => {
	const noteId = url.searchParams.get('noteId');
	if (!noteId) return json({ error: 'noteId required' }, { status: 400 });

	opsDb.prepare('DELETE FROM user_notes WHERE id = ? AND user_id = ?').run(noteId, params.id);
	return json({ success: true });
};
