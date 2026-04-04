import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { opsDb } from '$lib/server/db';
import { execSync } from 'child_process';

function safeExec(cmd: string): string {
	try {
		return execSync(cmd, { timeout: 5000, encoding: 'utf-8' }).trim();
	} catch {
		return '';
	}
}

// GET - list restart logs
export const GET: RequestHandler = async ({ url }) => {
	const limit = parseInt(url.searchParams.get('limit') ?? '50');
	const restarts = opsDb.prepare(`
		SELECT * FROM restart_log ORDER BY timestamp DESC LIMIT ?
	`).all(limit);

	return json({ restarts });
};

// POST - log a new restart
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => ({}));

	// Get current PM2 restart count
	let restartNumber = body.restart_number;
	if (!restartNumber) {
		try {
			const pm2Output = safeExec('pm2 jlist');
			if (pm2Output) {
				const processes = JSON.parse(pm2Output);
				const handson = processes.find((p: any) => p.name === 'handson' || p.name === 'HandsOn');
				restartNumber = handson?.pm2_env?.restart_time ?? null;
			}
		} catch { /* ignore */ }
	}

	// Get latest git commit info
	let commitHash = body.commit_hash || safeExec('git -C /Users/iris/handson rev-parse --short HEAD') || safeExec('git rev-parse --short HEAD');
	let commitMessage = body.commit_message || safeExec('git -C /Users/iris/handson log -1 --pretty=%s') || safeExec('git log -1 --pretty=%s');

	const triggeredBy = body.triggered_by ?? 'manual';
	const notes = body.notes ?? null;

	const result = opsDb.prepare(`
		INSERT INTO restart_log (restart_number, commit_hash, commit_message, triggered_by, notes)
		VALUES (?, ?, ?, ?, ?)
	`).run(restartNumber, commitHash, commitMessage, triggeredBy, notes);

	return json({ id: result.lastInsertRowid, success: true });
};
