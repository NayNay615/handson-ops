import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getUserById, getUserAssets, safeQuery, getHandsOnDb } from '$lib/server/handson-db';
import { opsDb } from '$lib/server/db';

export const GET: RequestHandler = async ({ params }) => {
	const user = getUserById(params.id);
	if (!user) return json({ error: 'User not found' }, { status: 404 });

	const assets = getUserAssets(params.id);

	// AI usage for this user from HandsOn DB
	const aiUsage = safeQuery(
		(db) =>
			db.prepare(`
				SELECT endpoint, COUNT(*) as calls, SUM(estimated_cost) as cost
				FROM ai_usage
				WHERE user_id = ?
				GROUP BY endpoint
				ORDER BY calls DESC
			`).all(params.id),
		[]
	);

	// Error log from ops DB
	const errors = opsDb.prepare(`
		SELECT id, timestamp, endpoint, error_message, resolved
		FROM error_log
		WHERE user_id = ?
		ORDER BY timestamp DESC
		LIMIT 20
	`).all(params.id);

	// User notes from ops DB
	const notes = opsDb.prepare(`
		SELECT id, note, created_at
		FROM user_notes
		WHERE user_id = ?
		ORDER BY created_at DESC
	`).all(params.id);

	return json({ user, assets, aiUsage, errors, notes });
};
