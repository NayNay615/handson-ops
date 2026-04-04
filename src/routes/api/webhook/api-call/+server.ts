import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	opsDb.prepare(`
		INSERT INTO api_usage (provider, endpoint, tokens_in, tokens_out, cost_estimate, success, latency_ms, user_id)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`).run(
		body.provider ?? null,
		body.endpoint ?? null,
		body.tokens_in ?? 0,
		body.tokens_out ?? 0,
		body.cost_estimate ?? 0,
		body.success ? 1 : 0,
		body.latency_ms ?? 0,
		body.user_id ?? null
	);

	return json({ success: true });
};
