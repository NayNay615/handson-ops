import type { PageServerLoad } from './$types';
import {
	getAIUsageStats,
	getAIUsageByEndpoint,
	getAIUsageByDay,
	getAITopUsers,
	getRecentAICalls,
} from '$lib/server/handson-db';

export const load: PageServerLoad = async () => {
	const today = getAIUsageStats('today');
	const week = getAIUsageStats('week');
	const month = getAIUsageStats('month');
	const allTime = getAIUsageStats('all');

	const byEndpointToday = getAIUsageByEndpoint('today');
	const byEndpointMonth = getAIUsageByEndpoint('month');
	const byDay = getAIUsageByDay(30);
	const topUsers = getAITopUsers(10);
	const recentCalls = getRecentAICalls(50);

	// Calculate success rate
	const successRate = month.total_calls > 0
		? Math.round((month.successful_calls / month.total_calls) * 100)
		: 100;

	// Average latency from ops DB (if we have perf data)
	// For now calculate from HandsOn's request_log if available

	return {
		stats: { today, week, month, allTime },
		successRate,
		byEndpointToday,
		byEndpointMonth,
		byDay,
		topUsers,
		recentCalls,
	};
};
