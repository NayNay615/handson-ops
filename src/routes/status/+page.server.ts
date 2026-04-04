import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	try {
		const res = await fetch('/api/health');
		const health = await res.json();
		return { health };
	} catch {
		return {
			health: {
				status: 'error',
				timestamp: new Date().toISOString(),
				checks: {
					dashboard: { status: 'error', message: 'Health check failed' }
				}
			}
		};
	}
};
