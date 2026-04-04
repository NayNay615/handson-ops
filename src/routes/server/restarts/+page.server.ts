import type { PageServerLoad } from './$types';
import { opsDb } from '$lib/server/db';

export const load: PageServerLoad = async () => {
	const restarts = opsDb.prepare(`
		SELECT * FROM restart_log ORDER BY timestamp DESC LIMIT 100
	`).all() as any[];

	// Calculate durations between restarts
	const withDuration = restarts.map((r, i) => {
		let durationSincePrev = null;
		if (i < restarts.length - 1) {
			const curr = new Date(r.timestamp + 'Z').getTime();
			const prev = new Date(restarts[i + 1].timestamp + 'Z').getTime();
			const diffMs = curr - prev;
			const diffH = Math.floor(diffMs / 3600000);
			const diffM = Math.floor((diffMs % 3600000) / 60000);
			if (diffH > 24) {
				const diffD = Math.floor(diffH / 24);
				durationSincePrev = `${diffD}d ${diffH % 24}h`;
			} else if (diffH > 0) {
				durationSincePrev = `${diffH}h ${diffM}m`;
			} else {
				durationSincePrev = `${diffM}m`;
			}
		}
		return { ...r, durationSincePrev };
	});

	return { restarts: withDuration };
};
