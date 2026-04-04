/**
 * HandsOn → Ops Dashboard Integration Logger
 *
 * Drop this file into HandsOn at: src/lib/server/ops-logger.ts
 *
 * Configuration:
 *   Set OPS_DASHBOARD_URL in .env (e.g., http://100.x.x.x:5180 or http://localhost:5180)
 *   If not set, all logging is silently skipped.
 *
 * Usage in hooks.server.ts:
 *   import { logError, logApiCall, logRestart } from '$lib/server/ops-logger';
 */

const OPS_URL = process.env.OPS_DASHBOARD_URL || '';

async function postToOps(endpoint: string, data: Record<string, any>): Promise<void> {
	if (!OPS_URL) return;
	try {
		await fetch(`${OPS_URL}/api${endpoint}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data),
			signal: AbortSignal.timeout(3000), // 3s timeout — don't block HandsOn
		});
	} catch {
		// Fail silently — dashboard being down should never break HandsOn
	}
}

/**
 * Log an error to the ops dashboard
 */
export async function logError(params: {
	userId?: string;
	userEmail?: string;
	endpoint: string;
	errorMessage: string;
	stackTrace?: string;
	requestBody?: string;
}): Promise<void> {
	await postToOps('/webhook/error', {
		user_id: params.userId,
		user_email: params.userEmail,
		endpoint: params.endpoint,
		error_message: params.errorMessage,
		stack_trace: params.stackTrace,
		request_body: params.requestBody?.slice(0, 2000), // Truncate
	});
}

/**
 * Log an AI/API call to the ops dashboard
 */
export async function logApiCall(params: {
	provider: string;
	endpoint: string;
	tokensIn?: number;
	tokensOut?: number;
	costEstimate?: number;
	success: boolean;
	latencyMs?: number;
	userId?: string;
}): Promise<void> {
	await postToOps('/webhook/api-call', {
		provider: params.provider,
		endpoint: params.endpoint,
		tokens_in: params.tokensIn ?? 0,
		tokens_out: params.tokensOut ?? 0,
		cost_estimate: params.costEstimate ?? 0,
		success: params.success,
		latency_ms: params.latencyMs ?? 0,
		user_id: params.userId,
	});
}

/**
 * Log a restart event (call this from a PM2 post-restart script)
 */
export async function logRestart(params: {
	restartNumber?: number;
	commitHash?: string;
	commitMessage?: string;
	triggeredBy?: 'manual' | 'crash' | 'auto-update';
	notes?: string;
}): Promise<void> {
	await postToOps('/webhook/restart', {
		restart_number: params.restartNumber,
		commit_hash: params.commitHash,
		commit_message: params.commitMessage,
		triggered_by: params.triggeredBy ?? 'manual',
		notes: params.notes,
	});
}

/**
 * Log user activity / feature usage
 */
export async function logFeatureUsage(params: {
	userId: string;
	feature: string;
	metadata?: Record<string, any>;
}): Promise<void> {
	await postToOps('/webhook/feature-usage', {
		user_id: params.userId,
		feature: params.feature,
		metadata: params.metadata ? JSON.stringify(params.metadata) : null,
	});
}

/**
 * Log performance data
 */
export async function logPerformance(params: {
	endpoint: string;
	method: string;
	durationMs: number;
	statusCode: number;
	userId?: string;
}): Promise<void> {
	await postToOps('/webhook/perf', {
		endpoint: params.endpoint,
		method: params.method,
		duration_ms: params.durationMs,
		status_code: params.statusCode,
		user_id: params.userId,
	});
}
