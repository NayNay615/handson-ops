import type { PageServerLoad } from './$types';
import {
	getAIUsageStats,
	getAIUsageByEndpoint,
	getAIUsageByDay,
	getAITopUsers,
} from '$lib/server/handson-db';

export const load: PageServerLoad = async () => {
	const thisMonth = getAIUsageStats('month');
	const lastMonthStats = (() => {
		// Approximate last month by getting all-time minus this month
		const allTime = getAIUsageStats('all');
		return {
			total_cost: (allTime.total_cost ?? 0) - (thisMonth.total_cost ?? 0),
			total_calls: (allTime.total_calls ?? 0) - (thisMonth.total_calls ?? 0),
		};
	})();

	const byEndpoint = getAIUsageByEndpoint('month');
	const byDay = getAIUsageByDay(30);
	const topUsers = getAITopUsers(15);

	// Project month-end cost
	const today = new Date();
	const dayOfMonth = today.getDate();
	const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
	const currentCost = thisMonth.total_cost ?? 0;
	const projectedCost = dayOfMonth > 0 ? (currentCost / dayOfMonth) * daysInMonth : 0;

	// Cost per 1000 requests by endpoint
	const costPer1k = byEndpoint.map((ep: any) => ({
		endpoint: ep.endpoint,
		calls: ep.calls,
		totalCost: ep.cost ?? 0,
		costPer1k: ep.calls > 0 ? ((ep.cost ?? 0) / ep.calls) * 1000 : 0,
	}));

	// Daily cost trend
	const dailyCosts = byDay.map((d: any) => ({
		day: d.day,
		cost: d.cost ?? 0,
		calls: d.calls,
	}));

	// Average daily cost
	const avgDailyCost = dailyCosts.length > 0
		? dailyCosts.reduce((sum: number, d: any) => sum + d.cost, 0) / dailyCosts.length
		: 0;

	return {
		currentMonth: {
			cost: currentCost,
			calls: thisMonth.total_calls ?? 0,
			tokensIn: thisMonth.total_tokens_in ?? 0,
			tokensOut: thisMonth.total_tokens_out ?? 0,
		},
		projectedCost,
		lastMonthCost: lastMonthStats.total_cost,
		avgDailyCost,
		costPer1k,
		dailyCosts,
		topUsers,
		dayOfMonth,
		daysInMonth,
	};
};
