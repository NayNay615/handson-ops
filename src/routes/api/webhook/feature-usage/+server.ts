import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	opsDb.prepare(`
		INSERT INTO feature_usage (user_id, feature, metadata)
		VALUES (?, ?, ?)
	`).run(body.user_id ?? null, body.feature ?? null, body.metadata ?? null);

	return json({ success: true });
};
