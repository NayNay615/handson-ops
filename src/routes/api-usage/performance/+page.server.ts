import type { PageServerLoad } from './$types';
import { opsDb } from '$lib/server/db';
import { getRequestStats, safeQuery, getHandsOnDb } from '$lib/server/handson-db';

export const load: PageServerLoad = async () => {
	// From ops perf_log (sent via webhook)
	const opsPerf = opsDb.prepare(`
		SELECT endpoint,
			COUNT(*) as count,
			ROUND(AVG(duration_ms), 1) as avg_ms,
			ROUND(MIN(duration_ms), 1) as min_ms,
			ROUND(MAX(duration_ms), 1) as max_ms
		FROM perf_log
		WHERE timestamp >= datetime('now', '-7 days')
		GROUP BY endpoint
		ORDER BY avg_ms DESC
		LIMIT 20
	`).all() as any[];

	// P50, P95, P99 from ops perf_log
	const allDurations = opsDb.prepare(`
		SELECT duration_ms FROM perf_log
		WHERE timestamp >= datetime('now', '-7 days')
		ORDER BY duration_ms
	`).all() as any[];

	let p50 = 0, p95 = 0, p99 = 0;
	if (allDurations.length > 0) {
		const durations = allDurations.map((d: any) => d.duration_ms);
		p50 = durations[Math.floor(durations.length * 0.5)] ?? 0;
		p95 = durations[Math.floor(durations.length * 0.95)] ?? 0;
		p99 = durations[Math.floor(durations.length * 0.99)] ?? 0;
	}

	// Slow requests
	const slowRequests = opsDb.prepare(`
		SELECT endpoint, method, duration_ms, status_code, timestamp, user_id
		FROM perf_log
		WHERE timestamp >= datetime('now', '-7 days')
		ORDER BY duration_ms DESC
		LIMIT 20
	`).all() as any[];

	// Also get from HandsOn's request_log if available
	const handsonRequestStats = getRequestStats('today');

	// Latency trends by hour (last 24h)
	const latencyByHour = opsDb.prepare(`
		SELECT strftime('%H', timestamp) as hour,
			ROUND(AVG(duration_ms), 1) as avg_ms,
			COUNT(*) as count
		FROM perf_log
		WHERE timestamp >= datetime('now', '-24 hours')
		GROUP BY hour
		ORDER BY hour
	`).all() as any[];

	return {
		percentiles: { p50: Math.round(p50), p95: Math.round(p95), p99: Math.round(p99) },
		byEndpoint: opsPerf,
		slowRequests,
		handsonRequestStats,
		latencyByHour,
		totalTracked: allDurations.length,
	};
};
