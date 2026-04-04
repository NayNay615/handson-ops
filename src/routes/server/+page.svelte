<script lang="ts">
	import { Server, Cpu, HardDrive, RefreshCw, Database, Globe, Monitor, RotateCw, Archive } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let refreshing = $state(false);

	async function refresh() {
		refreshing = true;
		await invalidateAll();
		refreshing = false;
	}

	// Auto-refresh every 10 seconds
	$effect(() => {
		const interval = setInterval(() => invalidateAll(), 10000);
		return () => clearInterval(interval);
	});

	function statusColor(status: string): string {
		if (status === 'online' || status === 'connected') return 'var(--success)';
		if (status === 'stopping' || status === 'launching') return 'var(--warning)';
		return 'var(--danger)';
	}

	function statusDot(status: string): string {
		if (status === 'online' || status === 'connected') return 'bg-green-500';
		if (status === 'stopping' || status === 'launching') return 'bg-yellow-500';
		return 'bg-red-500';
	}
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div class="flex items-center gap-3">
			<Server size={24} class="text-[var(--accent)]" />
			<h2 class="text-2xl font-bold">Server</h2>
		</div>
		<button
			onclick={refresh}
			class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
			disabled={refreshing}
		>
			<RefreshCw size={14} class={refreshing ? 'animate-spin' : ''} />
			Refresh
		</button>
	</div>

	<!-- Status indicators -->
	<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<div class="flex items-center gap-3">
				<div class="w-3 h-3 rounded-full {data.pm2Status.handson ? statusDot(data.pm2Status.handson.status) : 'bg-gray-500'}"></div>
				<div>
					<p class="text-sm font-medium">HandsOn</p>
					<p class="text-xs text-[var(--text-muted)]">
						{data.pm2Status.handson ? data.pm2Status.handson.status : 'Not found in PM2'}
					</p>
				</div>
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<div class="flex items-center gap-3">
				<div class="w-3 h-3 rounded-full {data.pm2Status.tunnel ? statusDot(data.pm2Status.tunnel.status) : 'bg-gray-500'}"></div>
				<div>
					<p class="text-sm font-medium">Cloudflare Tunnel</p>
					<p class="text-xs text-[var(--text-muted)]">
						{data.pm2Status.tunnel ? data.pm2Status.tunnel.status : 'Not found in PM2'}
					</p>
				</div>
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<div class="flex items-center gap-3">
				<div class="w-3 h-3 rounded-full {statusDot(data.dbStatus)}"></div>
				<div>
					<p class="text-sm font-medium">HandsOn Database</p>
					<p class="text-xs text-[var(--text-muted)]">{data.dbStatus}</p>
				</div>
			</div>
		</div>
	</div>

	<!-- System Info -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4 flex items-center gap-2">
				<Monitor size={16} />
				System Info
			</h3>
			<div class="space-y-3">
				{#each [
					['Hostname', data.systemInfo.hostname],
					['Platform', data.systemInfo.platform],
					['Architecture', data.systemInfo.arch],
					['CPU', `${data.systemInfo.cpuModel} (${data.systemInfo.cpuCores} cores)`],
					['Total RAM', data.systemInfo.totalRam],
					['Node.js', data.systemInfo.nodeVersion],
					['System Uptime', data.systemInfo.uptime],
				] as [label, value]}
					<div class="flex justify-between text-sm">
						<span class="text-[var(--text-muted)]">{label}</span>
						<span class="text-[var(--text-primary)] font-mono text-xs">{value}</span>
					</div>
				{/each}
			</div>
		</div>

		<!-- Real-time Stats -->
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4 flex items-center gap-2">
				<Cpu size={16} />
				Real-time Stats
			</h3>
			<div class="space-y-4">
				<!-- CPU -->
				<div>
					<div class="flex justify-between text-sm mb-1">
						<span class="text-[var(--text-muted)]">CPU Usage</span>
						<span class="font-mono text-xs">{data.realtimeStats.cpuUsage}%</span>
					</div>
					<div class="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
						<div
							class="h-full rounded-full transition-all duration-500"
							style="width: {data.realtimeStats.cpuUsage}%; background: {data.realtimeStats.cpuUsage > 80 ? 'var(--danger)' : data.realtimeStats.cpuUsage > 50 ? 'var(--warning)' : 'var(--success)'}"
						></div>
					</div>
				</div>
				<!-- Memory -->
				<div>
					<div class="flex justify-between text-sm mb-1">
						<span class="text-[var(--text-muted)]">Memory</span>
						<span class="font-mono text-xs">{data.realtimeStats.memoryUsed} / {data.realtimeStats.memoryTotal} ({data.realtimeStats.memoryPercent}%)</span>
					</div>
					<div class="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
						<div
							class="h-full rounded-full transition-all duration-500"
							style="width: {data.realtimeStats.memoryPercent}%; background: {data.realtimeStats.memoryPercent > 80 ? 'var(--danger)' : data.realtimeStats.memoryPercent > 60 ? 'var(--warning)' : 'var(--success)'}"
						></div>
					</div>
				</div>
				<!-- Load Average -->
				<div>
					<div class="flex justify-between text-sm">
						<span class="text-[var(--text-muted)]">Load Average (1/5/15 min)</span>
						<span class="font-mono text-xs">{data.realtimeStats.loadAvg.join(' / ')}</span>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- PM2 Processes -->
	{#if data.pm2Status.allProcesses.length > 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4">PM2 Processes</h3>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="pb-2 pr-4">Name</th>
							<th class="pb-2 pr-4">Status</th>
							<th class="pb-2 pr-4">CPU</th>
							<th class="pb-2 pr-4">Memory</th>
							<th class="pb-2 pr-4">Restarts</th>
							<th class="pb-2">Uptime</th>
						</tr>
					</thead>
					<tbody>
						{#each data.pm2Status.allProcesses as proc}
							<tr class="border-b border-[var(--border)]/50">
								<td class="py-2 pr-4 font-medium">{proc.name}</td>
								<td class="py-2 pr-4">
									<span class="inline-flex items-center gap-1.5">
										<span class="w-2 h-2 rounded-full {statusDot(proc.status)}"></span>
										{proc.status}
									</span>
								</td>
								<td class="py-2 pr-4 font-mono text-xs">{proc.cpu}%</td>
								<td class="py-2 pr-4 font-mono text-xs">{proc.memory}</td>
								<td class="py-2 pr-4 font-mono text-xs">{proc.restarts}</td>
								<td class="py-2 font-mono text-xs">{proc.uptime}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">PM2 Processes</h3>
			<p class="text-sm text-[var(--text-muted)]">PM2 is not running or no processes found.</p>
		</div>
	{/if}

	<!-- HandsOn Process Details -->
	<!-- Quick Links -->
	<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<a href="/server/restarts" class="flex items-center justify-between group">
				<div class="flex items-center gap-3">
					<RotateCw size={18} class="text-[var(--accent)]" />
					<div>
						<h3 class="text-sm font-semibold group-hover:text-[var(--accent)] transition-colors">Restart Log</h3>
						<p class="text-xs text-[var(--text-muted)]">View restart history, log manual restarts</p>
					</div>
				</div>
				<span class="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">&rarr;</span>
			</a>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<a href="/server/backups" class="flex items-center justify-between group">
				<div class="flex items-center gap-3">
					<Archive size={18} class="text-[var(--accent)]" />
					<div>
						<h3 class="text-sm font-semibold group-hover:text-[var(--accent)] transition-colors">Backup Management</h3>
						<p class="text-xs text-[var(--text-muted)]">View backups, trigger manual backup</p>
					</div>
				</div>
				<span class="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">&rarr;</span>
			</a>
		</div>
	</div>

	{#if data.pm2Status.handson}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4">HandsOn Details</h3>
			<div class="grid grid-cols-2 md:grid-cols-5 gap-4">
				<div>
					<p class="text-xs text-[var(--text-muted)] mb-1">Status</p>
					<p class="text-lg font-bold" style="color: {statusColor(data.pm2Status.handson.status)}">{data.pm2Status.handson.status}</p>
				</div>
				<div>
					<p class="text-xs text-[var(--text-muted)] mb-1">Uptime</p>
					<p class="text-lg font-bold">{data.pm2Status.handson.uptime}</p>
				</div>
				<div>
					<p class="text-xs text-[var(--text-muted)] mb-1">Restarts</p>
					<p class="text-lg font-bold">{data.pm2Status.handson.restarts}</p>
				</div>
				<div>
					<p class="text-xs text-[var(--text-muted)] mb-1">Memory</p>
					<p class="text-lg font-bold">{data.pm2Status.handson.memory}</p>
				</div>
				<div>
					<p class="text-xs text-[var(--text-muted)] mb-1">CPU</p>
					<p class="text-lg font-bold">{data.pm2Status.handson.cpu}%</p>
				</div>
			</div>
		</div>
	{/if}
</div>
