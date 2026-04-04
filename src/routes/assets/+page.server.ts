import type { PageServerLoad } from './$types';
import {
	getTotalAssets,
	getTotalUsers,
	getAssetsByType,
	getAssetsByMonth,
	getAvgAssetsPerUser,
	getAvgWorkPerAssetType,
	getPhotoCount,
	getDocumentCount,
} from '$lib/server/handson-db';
import fs from 'fs';
import path from 'path';

function getDirSize(dirPath: string): number {
	try {
		if (!fs.existsSync(dirPath)) return 0;
		let size = 0;
		const entries = fs.readdirSync(dirPath, { withFileTypes: true });
		for (const entry of entries) {
			const fullPath = path.join(dirPath, entry.name);
			if (entry.isFile()) {
				size += fs.statSync(fullPath).size;
			} else if (entry.isDirectory()) {
				size += getDirSize(fullPath);
			}
		}
		return size;
	} catch {
		return 0;
	}
}

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export const load: PageServerLoad = async () => {
	const totalAssets = getTotalAssets();
	const totalUsers = getTotalUsers();
	const assetsByType = getAssetsByType();
	const assetsByMonth = getAssetsByMonth();
	const avgAssetsPerUser = getAvgAssetsPerUser();
	const avgWorkPerType = getAvgWorkPerAssetType();
	const photoCount = getPhotoCount();
	const documentCount = getDocumentCount();

	const mostPopularType = assetsByType.length > 0 ? assetsByType[0] : null;

	// Build type breakdown with avg work
	const workMap = new Map(avgWorkPerType.map((w: any) => [w.type, w.avg_work]));
	const typeBreakdown = assetsByType.map((t: any) => ({
		type: t.type,
		count: t.count,
		percentage: totalAssets > 0 ? Math.round((t.count / totalAssets) * 100) : 0,
		avgWork: workMap.get(t.type) ?? 0,
	}));

	// Storage estimates
	const PROD_UPLOADS = '/Users/iris/handson-data/uploads';
	const DEV_UPLOADS = path.resolve('..', 'data', 'uploads');
	const uploadsDir = fs.existsSync(PROD_UPLOADS) ? PROD_UPLOADS : DEV_UPLOADS;

	const photosDir = path.join(uploadsDir, 'photos');
	const docsDir = path.join(uploadsDir, 'documents');
	const photosSize = getDirSize(photosDir);
	const docsSize = getDirSize(docsDir);

	// Storage monitoring
	const PROD_DATA_DIR = '/Users/iris/handson-data';
	const DEV_DATA_DIR = path.resolve('..', 'data');
	const dataDir = fs.existsSync(PROD_DATA_DIR) ? PROD_DATA_DIR : DEV_DATA_DIR;

	const dbDir = path.join(dataDir, 'db');
	const backupsDir = path.join(dataDir, 'backups');

	const dbSize = getDirSize(dbDir);
	const backupsSize = getDirSize(backupsDir);
	const totalDataSize = dbSize + photosSize + docsSize + backupsSize;

	// Disk space
	let diskInfo = { total: 0, used: 0, available: 0, percent: 0 };
	try {
		const { execSync } = await import('child_process');
		const platform = process.platform;
		if (platform === 'win32') {
			// Windows: use wmic
			const out = execSync('wmic logicaldisk where "DeviceID=\'C:\'" get Size,FreeSpace /format:csv', { encoding: 'utf-8' });
			const lines = out.trim().split('\n').filter(l => l.includes(','));
			if (lines.length > 0) {
				const parts = lines[lines.length - 1].split(',');
				const freeSpace = parseInt(parts[1]) || 0;
				const totalSpace = parseInt(parts[2]) || 0;
				diskInfo = {
					total: totalSpace,
					used: totalSpace - freeSpace,
					available: freeSpace,
					percent: totalSpace > 0 ? Math.round(((totalSpace - freeSpace) / totalSpace) * 100) : 0
				};
			}
		} else {
			const dfOut = execSync(`df -k "${dataDir}" | tail -1`, { encoding: 'utf-8', timeout: 5000 });
			const parts = dfOut.trim().split(/\s+/);
			const totalK = parseInt(parts[1]) * 1024;
			const usedK = parseInt(parts[2]) * 1024;
			const availK = parseInt(parts[3]) * 1024;
			diskInfo = { total: totalK, used: usedK, available: availK, percent: Math.round((usedK / totalK) * 100) };
		}
	} catch { /* ignore */ }

	// Recent large uploads
	let recentUploads: { name: string; size: string; date: string }[] = [];
	try {
		const allFiles: { name: string; size: number; mtime: Date }[] = [];
		for (const subdir of ['photos', 'documents']) {
			const dir = path.join(uploadsDir, subdir);
			if (!fs.existsSync(dir)) continue;
			const files = fs.readdirSync(dir, { withFileTypes: true });
			for (const f of files) {
				if (f.isFile()) {
					const stat = fs.statSync(path.join(dir, f.name));
					allFiles.push({ name: `${subdir}/${f.name}`, size: stat.size, mtime: stat.mtime });
				}
			}
		}
		recentUploads = allFiles
			.sort((a, b) => b.mtime.getTime() - a.mtime.getTime())
			.slice(0, 10)
			.map(f => ({ name: f.name, size: formatBytes(f.size), date: f.mtime.toISOString() }));
	} catch { /* ignore */ }

	return {
		totalAssets,
		avgAssetsPerUser,
		mostPopularType,
		assetsByType,
		assetsByMonth,
		typeBreakdown,
		photoCount,
		documentCount,
		photosSize: formatBytes(photosSize),
		docsSize: formatBytes(docsSize),
		photosSizeRaw: photosSize,
		docsSizeRaw: docsSize,
		storage: {
			disk: {
				total: formatBytes(diskInfo.total),
				used: formatBytes(diskInfo.used),
				available: formatBytes(diskInfo.available),
				percent: diskInfo.percent,
			},
			breakdown: {
				database: formatBytes(dbSize),
				photos: formatBytes(photosSize),
				documents: formatBytes(docsSize),
				backups: formatBytes(backupsSize),
				total: formatBytes(totalDataSize),
			},
			breakdownRaw: { database: dbSize, photos: photosSize, documents: docsSize, backups: backupsSize },
			recentUploads,
		},
	};
};
