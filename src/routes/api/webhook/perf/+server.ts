import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	opsDb.prepare(`
		INSERT INTO perf_log (endpoint, method, duration_ms, status_code, user_id)
		VALUES (?, ?, ?, ?, ?)
	`).run(
		body.endpoint ?? null,
		body.method ?? null,
		body.duration_ms ?? 0,
		body.status_code ?? 0,
		body.user_id ?? null
	);

	return json({ success: true });
};
