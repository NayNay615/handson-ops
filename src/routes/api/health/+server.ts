import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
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

export const GET: RequestHandler = async () => {
	const checks: Record<string, { status: 'ok' | 'warning' | 'error'; message: string }> = {};

	// Dashboard status
	checks.dashboard = { status: 'ok', message: 'Running' };

	// Ops DB
	try {
		opsDb.prepare('SELECT 1').get();
		checks.ops_database = { status: 'ok', message: 'Connected' };
	} catch (e) {
		checks.ops_database = { status: 'error', message: (e as Error).message };
	}

	// HandsOn DB
	try {
		const { getHandsOnDb } = await import('$lib/server/handson-db');
		const db = getHandsOnDb();
		db.prepare('SELECT 1').get();
		checks.handson_database = { status: 'ok', message: 'Connected (read-only)' };
	} catch (e) {
		checks.handson_database = { status: 'error', message: (e as Error).message };
	}

	// Disk space
	try {
		const totalMem = os.totalmem();
		const freeMem = os.freemem();
		const memPercent = Math.round(((totalMem - freeMem) / totalMem) * 100);

		let diskPercent = 0;
		if (process.platform === 'win32') {
			const out = safeExec('wmic logicaldisk where "DeviceID=\'C:\'" get Size,FreeSpace /format:csv');
			const lines = out.split('\n').filter(l => l.includes(','));
			if (lines.length > 0) {
				const parts = lines[lines.length - 1].split(',');
				const free = parseInt(parts[1]) || 0;
				const total = parseInt(parts[2]) || 0;
				diskPercent = total > 0 ? Math.round(((total - free) / total) * 100) : 0;
			}
		} else {
			const dfOut = safeExec('df -k / | tail -1');
			const parts = dfOut.split(/\s+/);
			diskPercent = parseInt(parts[4]) || 0;
		}

		if (diskPercent > 90) {
			checks.disk = { status: 'error', message: `${diskPercent}% used — critical` };
		} else if (diskPercent > 80) {
			checks.disk = { status: 'warning', message: `${diskPercent}% used` };
		} else {
			checks.disk = { status: 'ok', message: `${diskPercent}% used` };
		}
	} catch {
		checks.disk = { status: 'warning', message: 'Could not check disk space' };
	}

	// Alerts
	const recentAlerts = (opsDb.prepare(
		"SELECT COUNT(*) as count FROM alert_history WHERE timestamp >= datetime('now', '-1 hour')"
	).get() as any)?.count ?? 0;

	if (recentAlerts > 0) {
		checks.alerts = { status: 'warning', message: `${recentAlerts} alert(s) in last hour` };
	} else {
		checks.alerts = { status: 'ok', message: 'No recent alerts' };
	}

	// Recent errors
	const recentErrors = (opsDb.prepare(
		"SELECT COUNT(*) as count FROM error_log WHERE timestamp >= datetime('now', '-1 hour')"
	).get() as any)?.count ?? 0;

	if (recentErrors > 10) {
		checks.errors = { status: 'error', message: `${recentErrors} errors in last hour` };
	} else if (recentErrors > 0) {
		checks.errors = { status: 'warning', message: `${recentErrors} error(s) in last hour` };
	} else {
		checks.errors = { status: 'ok', message: 'No recent errors' };
	}

	// Overall status
	const hasError = Object.values(checks).some(c => c.status === 'error');
	const hasWarning = Object.values(checks).some(c => c.status === 'warning');
	const overallStatus = hasError ? 'error' : hasWarning ? 'warning' : 'ok';

	return json({
		status: overallStatus,
		timestamp: new Date().toISOString(),
		checks,
	});
};
