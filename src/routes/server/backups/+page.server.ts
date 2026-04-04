import type { PageServerLoad } from './$types';
import fs from 'fs';
import path from 'path';

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function timeAgo(date: Date): string {
	const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
	if (seconds < 60) return `${seconds}s ago`;
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.floor(hours / 24);
	return `${days}d ago`;
}

export const load: PageServerLoad = async () => {
	const PROD_BACKUPS = '/Users/iris/handson-data/backups';
	const DEV_BACKUPS = path.resolve('..', 'data', 'backups');
	const backupDir = fs.existsSync(PROD_BACKUPS) ? PROD_BACKUPS : DEV_BACKUPS;

	let backups: any[] = [];
	let totalSize = 0;
	let backupDirExists = false;

	if (fs.existsSync(backupDir)) {
		backupDirExists = true;
		const files = fs.readdirSync(backupDir, { withFileTypes: true });
		for (const f of files) {
			if (f.isFile() && f.name.endsWith('.db')) {
				const stat = fs.statSync(path.join(backupDir, f.name));
				totalSize += stat.size;
				backups.push({
					name: f.name,
					size: formatBytes(stat.size),
					sizeRaw: stat.size,
					created: stat.mtime.toISOString(),
					age: timeAgo(stat.mtime),
				});
			}
		}
		backups.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
	}

	const latestBackup = backups[0] ?? null;
	const latestAge = latestBackup ? Math.floor((Date.now() - new Date(latestBackup.created).getTime()) / 3600000) : null;

	// Health checks
	const isAutoBackupWorking = latestAge !== null && latestAge < 48; // Less than 48 hours old
	const isPruningCorrect = backups.length <= 12; // HandsOn keeps 10, some buffer

	return {
		backups,
		totalSize: formatBytes(totalSize),
		backupDir,
		backupDirExists,
		backupCount: backups.length,
		latestBackup,
		health: {
			autoBackupWorking: isAutoBackupWorking,
			latestAge,
			pruningCorrect: isPruningCorrect,
		},
	};
};
