import type { PageServerLoad } from './$types';
import os from 'os';
import { execSync } from 'child_process';
import fs from 'fs';

function safeExec(cmd: string): string {
	try {
		return execSync(cmd, { timeout: 5000, encoding: 'utf-8' }).trim();
	} catch {
		return '';
	}
}

function getCpuUsage(): number {
	try {
		const cpus = os.cpus();
		let totalIdle = 0, totalTick = 0;
		for (const cpu of cpus) {
			for (const type in cpu.times) {
				totalTick += (cpu.times as any)[type];
			}
			totalIdle += cpu.times.idle;
		}
		return Math.round((1 - totalIdle / totalTick) * 100);
	} catch {
		return 0;
	}
}

function getPm2Info(): any[] {
	try {
		const output = safeExec('pm2 jlist');
		if (!output) return [];
		return JSON.parse(output);
	} catch {
		return [];
	}
}

function formatUptime(seconds: number): string {
	const d = Math.floor(seconds / 86400);
	const h = Math.floor((seconds % 86400) / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	if (d > 0) return `${d}d ${h}h ${m}m`;
	if (h > 0) return `${h}h ${m}m`;
	return `${m}m`;
}

function formatBytes(bytes: number): string {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export const load: PageServerLoad = async () => {
	const totalMem = os.totalmem();
	const freeMem = os.freemem();
	const usedMem = totalMem - freeMem;

	const pm2Processes = getPm2Info();
	const handsonProcess = pm2Processes.find((p: any) => p.name === 'handson' || p.name === 'HandsOn');
	const tunnelProcess = pm2Processes.find((p: any) =>
		p.name?.toLowerCase().includes('tunnel') || p.name?.toLowerCase().includes('cloudflare')
	);

	const systemInfo = {
		hostname: os.hostname(),
		platform: `${os.type()} ${os.release()}`,
		arch: os.arch(),
		cpuModel: os.cpus()[0]?.model ?? 'Unknown',
		cpuCores: os.cpus().length,
		totalRam: formatBytes(totalMem),
		nodeVersion: process.version,
		uptime: formatUptime(os.uptime()),
	};

	const realtimeStats = {
		cpuUsage: getCpuUsage(),
		memoryUsed: formatBytes(usedMem),
		memoryTotal: formatBytes(totalMem),
		memoryPercent: Math.round((usedMem / totalMem) * 100),
		loadAvg: os.loadavg().map(l => l.toFixed(2)),
	};

	const pm2Status = {
		handson: handsonProcess ? {
			status: handsonProcess.pm2_env?.status ?? 'unknown',
			uptime: handsonProcess.pm2_env?.pm_uptime
				? formatUptime((Date.now() - handsonProcess.pm2_env.pm_uptime) / 1000)
				: 'N/A',
			restarts: handsonProcess.pm2_env?.restart_time ?? 0,
			memory: formatBytes(handsonProcess.monit?.memory ?? 0),
			cpu: handsonProcess.monit?.cpu ?? 0,
		} : null,
		tunnel: tunnelProcess ? {
			status: tunnelProcess.pm2_env?.status ?? 'unknown',
			uptime: tunnelProcess.pm2_env?.pm_uptime
				? formatUptime((Date.now() - tunnelProcess.pm2_env.pm_uptime) / 1000)
				: 'N/A',
		} : null,
		allProcesses: pm2Processes.map((p: any) => ({
			name: p.name,
			status: p.pm2_env?.status ?? 'unknown',
			cpu: p.monit?.cpu ?? 0,
			memory: formatBytes(p.monit?.memory ?? 0),
			restarts: p.pm2_env?.restart_time ?? 0,
			uptime: p.pm2_env?.pm_uptime
				? formatUptime((Date.now() - p.pm2_env.pm_uptime) / 1000)
				: 'N/A',
		})),
	};

	// Check HandsOn DB connection
	let dbStatus = 'disconnected';
	try {
		const { getHandsOnDb } = await import('$lib/server/handson-db');
		const db = getHandsOnDb();
		db.prepare('SELECT 1').get();
		dbStatus = 'connected';
	} catch {
		dbStatus = 'disconnected';
	}

	return {
		systemInfo,
		realtimeStats,
		pm2Status,
		dbStatus,
	};
};
