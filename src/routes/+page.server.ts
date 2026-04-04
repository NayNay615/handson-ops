import type { PageServerLoad } from './$types';
import {
	getTotalUsers, getNewUsersThisWeek, getActiveUsers,
	getTotalAssets, getRecentSignups, getRecentAssets,
	getAIUsageStats, getDbSize
} from '$lib/server/handson-db';
import { opsDb } from '$lib/server/db';
import { execSync } from 'child_process';
import os from 'os';
import fs from 'fs';
import path from 'path';

function safeExec(cmd: string): string {
	try { return execSync(cmd, { timeout: 5000, encoding: 'utf-8' }).trim(); } catch { return ''; }
}

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getDirSize(dirPath: string): number {
	try {
		if (!fs.existsSync(dirPath)) return 0;
		let size = 0;
		for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
			const full = path.join(dirPath, entry.name);
			if (entry.isFile()) size += fs.statSync(full).size;
			else if (entry.isDirectory()) size += getDirSize(full);
		}
		return size;
	} catch { return 0; }
}

export const load: PageServerLoad = async () => {
	// Key metrics
	const totalUsers = getTotalUsers();
	const newThisWeek = getNewUsersThisWeek();
	const activeToday = getActiveUsers(1);
	const totalAssets = getTotalAssets();
	const aiToday = getAIUsageStats('today');

	// Errors today from ops DB
	const errorsToday = (opsDb.prepare(
		"SELECT COUNT(*) as count FROM error_log WHERE timestamp >= datetime('now', 'start of day')"
	).get() as any)?.count ?? 0;

	// Last restart
	const lastRestart = opsDb.prepare(
		'SELECT * FROM restart_log ORDER BY timestamp DESC LIMIT 1'
	).get() as any;

	// Server status via PM2
	let serverStatus: 'healthy' | 'warning' | 'down' = 'down';
	try {
		const pm2Output = safeExec('pm2 jlist');
		if (pm2Output) {
			const procs = JSON.parse(pm2Output);
			const handson = procs.find((p: any) => p.name === 'handson' || p.name === 'HandsOn');
			if (handson?.pm2_env?.status === 'online') serverStatus = 'healthy';
			else if (handson) serverStatus = 'warning';
		}
	} catch { /* ignore */ }

	// If we can connect to HandsOn DB, that's a good sign even without PM2
	try {
		const { getHandsOnDb } = await import('$lib/server/handson-db');
		getHandsOnDb().prepare('SELECT 1').get();
		if (serverStatus === 'down') serverStatus = 'warning';
	} catch { /* ignore */ }

	// Storage
	const PROD_DATA_DIR = '/Users/iris/handson-data';
	const DEV_DATA_DIR = path.resolve('..', 'data');
	const dataDir = fs.existsSync(PROD_DATA_DIR) ? PROD_DATA_DIR : DEV_DATA_DIR;
	const totalDataSize = getDirSize(dataDir);

	let diskPercent = 0;
	try {
		if (process.platform === 'win32') {
			const out = execSync('wmic logicaldisk where "DeviceID=\'C:\'" get Size,FreeSpace /format:csv', { encoding: 'utf-8' });
			const lines = out.trim().split('\n').filter(l => l.includes(','));
			if (lines.length > 0) {
				const parts = lines[lines.length - 1].split(',');
				const free = parseInt(parts[1]) || 0;
				const total = parseInt(parts[2]) || 0;
				diskPercent = total > 0 ? Math.round(((total - free) / total) * 100) : 0;
			}
		} else {
			const dfOut = execSync(`df -k "${dataDir}" | tail -1`, { encoding: 'utf-8', timeout: 5000 });
			const parts = dfOut.trim().split(/\s+/);
			diskPercent = parseInt(parts[4]) || 0;
		}
	} catch { /* ignore */ }

	// Recent activity
	const recentSignups = getRecentSignups(5);
	const recentAssets = getRecentAssets(5);
	const recentErrors = opsDb.prepare(
		'SELECT id, timestamp, endpoint, error_message FROM error_log ORDER BY timestamp DESC LIMIT 5'
	).all();

	return {
		metrics: {
			serverStatus,
			activeToday,
			newThisWeek,
			totalAssets,
			totalUsers,
			apiCallsToday: aiToday.total_calls ?? 0,
			errorsToday,
			storageUsed: formatBytes(totalDataSize),
			diskPercent,
			lastRestart,
		},
		activity: {
			recentSignups,
			recentAssets,
			recentErrors,
		},
	};
};
