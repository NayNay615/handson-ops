import type { PageServerLoad } from './$types';
import {
	getTotalUsers,
	getNewUsersThisWeek,
	getNewUsersThisMonth,
	getActiveUsers,
	getAllUsers,
	getSignupsByProvider,
	getSignupsByMonth
} from '$lib/server/handson-db';

export const load: PageServerLoad = async () => {
	const totalUsers = getTotalUsers();
	const newThisWeek = getNewUsersThisWeek();
	const newThisMonth = getNewUsersThisMonth();
	const activeUsers7d = getActiveUsers(7);
	const activeUsers30d = getActiveUsers(30);
	const inactiveUsers = totalUsers - activeUsers30d;
	const users = getAllUsers();
	const signupsByProvider = getSignupsByProvider();
	const signupsByMonth = getSignupsByMonth();

	return {
		totalUsers,
		newThisWeek,
		newThisMonth,
		activeUsers7d,
		inactiveUsers,
		users,
		signupsByProvider,
		signupsByMonth,
	};
};
