import type { PageServerLoad } from './$types';
import { opsDb } from '$lib/server/db';

const DEFAULT_SETTINGS: Record<string, { label: string; description: string; type: string; default: any; category: string; dangerous?: boolean }> = {
	'ai.provider': { label: 'AI Provider', description: 'Primary AI provider', type: 'select:gemini,openai', default: 'gemini', category: 'AI' },
	'ai.model': { label: 'AI Model', description: 'Default model for AI endpoints', type: 'text', default: 'gemini-2.5-flash', category: 'AI' },
	'ai.max_tokens_input': { label: 'Max Input Tokens', description: 'Maximum input tokens per request', type: 'number', default: 5000, category: 'AI' },
	'ai.max_tokens_output': { label: 'Max Output Tokens', description: 'Maximum output tokens per response', type: 'number', default: 8192, category: 'AI' },
	'rate.calls_per_minute': { label: 'Calls/Minute', description: 'AI rate limit per minute per user', type: 'number', default: 10, category: 'Rate Limits' },
	'rate.calls_per_hour': { label: 'Calls/Hour', description: 'AI rate limit per hour per user', type: 'number', default: 60, category: 'Rate Limits' },
	'rate.calls_per_day': { label: 'Calls/Day', description: 'AI rate limit per day per user', type: 'number', default: 300, category: 'Rate Limits' },
	'rate.monthly_budget': { label: 'Monthly Budget ($)', description: 'Maximum AI spend per user per month', type: 'number', default: 15.00, category: 'Rate Limits' },
	'feature.ai_chat': { label: 'AI Chat', description: 'Enable the AI chat assistant', type: 'boolean', default: true, category: 'Feature Flags' },
	'feature.receipt_scan': { label: 'Receipt Scanning', description: 'Enable receipt/invoice scanning', type: 'boolean', default: true, category: 'Feature Flags' },
	'feature.vin_decode': { label: 'VIN Decoder', description: 'Enable VIN auto-decode on asset creation', type: 'boolean', default: true, category: 'Feature Flags' },
	'feature.ai_import': { label: 'AI Import', description: 'Enable import from notes/screenshots', type: 'boolean', default: true, category: 'Feature Flags' },
	'feature.sharing': { label: 'Asset Sharing', description: 'Enable sharing assets with other users', type: 'boolean', default: true, category: 'Feature Flags' },
	'feature.reminders': { label: 'Reminders', description: 'Enable maintenance reminders', type: 'boolean', default: true, category: 'Feature Flags' },
	'app.maintenance_mode': { label: 'Maintenance Mode', description: 'Show maintenance page to all users', type: 'boolean', default: false, category: 'General', dangerous: true },
};

export const load: PageServerLoad = async () => {
	const rows = opsDb.prepare('SELECT key, value, updated_at FROM app_settings ORDER BY key').all() as any[];
	const savedSettings: Record<string, any> = {};
	for (const row of rows) {
		try { savedSettings[row.key] = { value: JSON.parse(row.value), updated_at: row.updated_at }; }
		catch { savedSettings[row.key] = { value: row.value, updated_at: row.updated_at }; }
	}

	// Merge defaults with saved values
	const settings = Object.entries(DEFAULT_SETTINGS).map(([key, def]) => ({
		key,
		...def,
		currentValue: savedSettings[key]?.value ?? def.default,
		lastChanged: savedSettings[key]?.updated_at ?? null,
	}));

	// Group by category
	const categories: Record<string, typeof settings> = {};
	for (const s of settings) {
		if (!categories[s.category]) categories[s.category] = [];
		categories[s.category].push(s);
	}

	return { categories };
};
