import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	opsDb.prepare(`
		INSERT INTO error_log (user_id, user_email, endpoint, error_message, stack_trace, request_body)
		VALUES (?, ?, ?, ?, ?, ?)
	`).run(
		body.user_id ?? null,
		body.user_email ?? null,
		body.endpoint ?? null,
		body.error_message ?? null,
		body.stack_trace ?? null,
		body.request_body ?? null
	);

	return json({ success: true });
};
