import type { PageServerLoad } from './$types';
import { opsDb } from '$lib/server/db';

export const load: PageServerLoad = async () => {
	// Feature usage breakdown
	const byFeature = opsDb.prepare(`
		SELECT feature, COUNT(*) as count, COUNT(DISTINCT user_id) as unique_users,
			MAX(timestamp) as last_used
		FROM feature_usage
		WHERE timestamp >= datetime('now', '-30 days')
		GROUP BY feature
		ORDER BY count DESC
	`).all() as any[];

	// Feature usage over time (daily, last 14 days)
	const dailyUsage = opsDb.prepare(`
		SELECT date(timestamp) as day, feature, COUNT(*) as count
		FROM feature_usage
		WHERE timestamp >= datetime('now', '-14 days')
		GROUP BY day, feature
		ORDER BY day
	`).all() as any[];

	// Users who haven't used key features (need HandsOn user list)
	const totalUsageCount = (opsDb.prepare(
		"SELECT COUNT(*) as count FROM feature_usage WHERE timestamp >= datetime('now', '-30 days')"
	).get() as any)?.count ?? 0;

	// Top users by feature usage
	const topFeatureUsers = opsDb.prepare(`
		SELECT user_id, COUNT(*) as total_usage, COUNT(DISTINCT feature) as features_used
		FROM feature_usage
		WHERE timestamp >= datetime('now', '-30 days') AND user_id IS NOT NULL
		GROUP BY user_id
		ORDER BY total_usage DESC
		LIMIT 15
	`).all() as any[];

	return {
		byFeature,
		dailyUsage,
		totalUsageCount,
		topFeatureUsers,
	};
};
