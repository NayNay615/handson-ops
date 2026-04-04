import type { PageServerLoad } from './$types';
import fs from 'fs';
import path from 'path';

// Read asset type config from HandsOn's constants.ts
function parseAssetTypes(): any[] {
	const HANDSON_CONSTANTS = path.resolve('..', 'src', 'lib', 'constants.ts');
	if (!fs.existsSync(HANDSON_CONSTANTS)) return [];

	try {
		const content = fs.readFileSync(HANDSON_CONSTANTS, 'utf-8');

		// Extract the assetTypeConfig object keys and basic info
		const types: any[] = [];
		const configMatch = content.match(/export\s+const\s+assetTypeConfig[^=]*=\s*\{([\s\S]*?)\n\}\s*(?:as|satisfies)/);
		if (!configMatch) return [];

		// Parse each type entry
		const typeRegex = /(\w+)\s*:\s*\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/g;
		let match;
		while ((match = typeRegex.exec(configMatch[1])) !== null) {
			const key = match[1];
			const body = match[2];

			const getVal = (field: string): string => {
				const m = body.match(new RegExp(`${field}\\s*:\\s*['"]([^'"]*)['"\\s]`));
				return m ? m[1] : '';
			};

			const getArr = (field: string): string[] => {
				const m = body.match(new RegExp(`${field}\\s*:\\s*\\[([^\\]]*?)\\]`));
				if (!m) return [];
				return m[1].match(/'([^']+)'/g)?.map(s => s.replace(/'/g, '')) ?? [];
			};

			types.push({
				key,
				usageMetric: getVal('usageMetric') || null,
				costLabel: getVal('costLabel') || 'Cost',
				categories: getArr('categories'),
				lineItemTypes: getArr('lineItemTypes'),
			});
		}

		return types;
	} catch {
		return [];
	}
}

export const load: PageServerLoad = async () => {
	const assetTypes = parseAssetTypes();

	// Check for custom config override
	const configPath = path.resolve('..', 'data', 'config', 'asset-types.json');
	let hasCustomConfig = fs.existsSync(configPath);
	let customConfig: any = null;
	if (hasCustomConfig) {
		try {
			customConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
		} catch { hasCustomConfig = false; }
	}

	return {
		assetTypes,
		hasCustomConfig,
		constantsPath: path.resolve('..', 'src', 'lib', 'constants.ts'),
	};
};
