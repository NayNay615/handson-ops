<script lang="ts">
	import {
		LayoutDashboard, Server, Users, Box, Activity,
		AlertTriangle, HardDrive, RotateCw, UserPlus, Plus, Zap
	} from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();

	// Auto-refresh every 30 seconds
	$effect(() => {
		const interval = setInterval(() => invalidateAll(), 30000);
		return () => clearInterval(interval);
	});

	function statusColor(status: string): string {
		if (status === 'healthy') return 'var(--success)';
		if (status === 'warning') return 'var(--warning)';
		return 'var(--danger)';
	}

	function statusDotClass(status: string): string {
		if (status === 'healthy') return 'bg-green-500';
		if (status === 'warning') return 'bg-yellow-500';
		return 'bg-red-500';
	}

	function statusLabel(status: string): string {
		if (status === 'healthy') return 'Healthy';
		if (status === 'warning') return 'Warning';
		return 'Down';
	}
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<LayoutDashboard size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Overview</h2>
	</div>

	<!-- Key Metrics -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<!-- Server Status -->
		<a href="/server" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<div class="flex items-center gap-2 mb-2">
				<div class="w-2.5 h-2.5 rounded-full {statusDotClass(data.metrics.serverStatus)} animate-pulse"></div>
				<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide">Server</p>
			</div>
			<p class="text-lg font-bold" style="color: {statusColor(data.metrics.serverStatus)}">{statusLabel(data.metrics.serverStatus)}</p>
		</a>

		<!-- Active Users Today -->
		<a href="/users" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Active Today</p>
			<p class="text-2xl font-bold text-[var(--accent)]">{data.metrics.activeToday}</p>
		</a>

		<!-- New Users This Week -->
		<a href="/users" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">New This Week</p>
			<p class="text-2xl font-bold text-[var(--success)]">{data.metrics.newThisWeek}</p>
		</a>

		<!-- Total Assets -->
		<a href="/assets" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Total Assets</p>
			<p class="text-2xl font-bold">{data.metrics.totalAssets}</p>
		</a>
	</div>

	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<!-- Total Users -->
		<a href="/users" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Total Users</p>
			<p class="text-2xl font-bold">{data.metrics.totalUsers}</p>
		</a>

		<!-- API Calls Today -->
		<a href="/api-usage" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">API Calls Today</p>
			<p class="text-2xl font-bold">{data.metrics.apiCallsToday}</p>
		</a>

		<!-- Errors Today -->
		<a href="/logs" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Errors Today</p>
			<p class="text-2xl font-bold" style="color: {data.metrics.errorsToday > 0 ? 'var(--danger)' : 'var(--success)'}">
				{data.metrics.errorsToday}
			</p>
		</a>

		<!-- Storage -->
		<a href="/assets" class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Storage</p>
			<p class="text-lg font-bold">{data.metrics.storageUsed}</p>
			<div class="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden mt-1">
				<div
					class="h-full rounded-full"
					style="width: {data.metrics.diskPercent}%; background: {data.metrics.diskPercent > 80 ? 'var(--danger)' : 'var(--success)'}"
				></div>
			</div>
		</a>
	</div>

	<!-- Last Restart -->
	{#if data.metrics.lastRestart}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)] mb-6">
			<div class="flex items-center gap-2 text-sm">
				<RotateCw size={14} class="text-[var(--text-muted)]" />
				<span class="text-[var(--text-muted)]">Last restart:</span>
				<span class="font-mono text-xs">{new Date(data.metrics.lastRestart.timestamp + 'Z').toLocaleString()}</span>
				{#if data.metrics.lastRestart.commit_hash}
					<span class="bg-[var(--bg-tertiary)] px-2 py-0.5 rounded font-mono text-xs">{data.metrics.lastRestart.commit_hash}</span>
				{/if}
				<span class="text-xs px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)]">{data.metrics.lastRestart.triggered_by}</span>
			</div>
		</div>
	{/if}

	<!-- Activity Feed -->
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
		<!-- Recent Signups -->
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3 flex items-center gap-2">
				<UserPlus size={14} />
				Recent Signups
			</h3>
			{#if data.activity.recentSignups.length > 0}
				<div class="space-y-2">
					{#each data.activity.recentSignups as user}
						<div class="flex justify-between items-center text-sm">
							<span class="truncate mr-2">{user.name ?? user.email}</span>
							<span class="text-xs text-[var(--text-muted)] shrink-0">{new Date(user.created_at).toLocaleDateString()}</span>
						</div>
					{/each}
				</div>
			{:else}
				<p class="text-sm text-[var(--text-muted)]">No recent signups</p>
			{/if}
		</div>

		<!-- Recent Assets -->
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3 flex items-center gap-2">
				<Plus size={14} />
				New Assets
			</h3>
			{#if data.activity.recentAssets.length > 0}
				<div class="space-y-2">
					{#each data.activity.recentAssets as asset}
						<div class="flex justify-between items-center text-sm">
							<div class="truncate mr-2">
								<span>{asset.name}</span>
								<span class="text-xs text-[var(--text-muted)] ml-1 capitalize">({asset.type})</span>
							</div>
							<span class="text-xs text-[var(--text-muted)] shrink-0">{asset.user_name ?? 'Unknown'}</span>
						</div>
					{/each}
				</div>
			{:else}
				<p class="text-sm text-[var(--text-muted)]">No recent assets</p>
			{/if}
		</div>

		<!-- Recent Errors -->
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3 flex items-center gap-2">
				<AlertTriangle size={14} />
				Recent Errors
			</h3>
			{#if data.activity.recentErrors.length > 0}
				<div class="space-y-2">
					{#each data.activity.recentErrors as error}
						<div class="text-sm">
							<div class="flex justify-between text-xs mb-0.5">
								<span class="font-mono text-red-400">{error.endpoint}</span>
								<span class="text-[var(--text-muted)]">{new Date(error.timestamp + 'Z').toLocaleString()}</span>
							</div>
							<p class="text-xs text-[var(--text-muted)] truncate">{error.error_message}</p>
						</div>
					{/each}
				</div>
			{:else}
				<p class="text-sm text-[var(--text-muted)]">No recent errors</p>
			{/if}
		</div>
	</div>

	<!-- Quick Actions -->
	<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
		<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3 flex items-center gap-2">
			<Zap size={14} />
			Quick Actions
		</h3>
		<div class="flex flex-wrap gap-3">
			<a href="/server" class="px-4 py-2 bg-[var(--bg-tertiary)] rounded-lg text-sm hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] transition-colors">
				Check Server
			</a>
			<a href="/logs" class="px-4 py-2 bg-[var(--bg-tertiary)] rounded-lg text-sm hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] transition-colors">
				View Logs
			</a>
			<a href="/api-usage" class="px-4 py-2 bg-[var(--bg-tertiary)] rounded-lg text-sm hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] transition-colors">
				API Status
			</a>
			<a href="/server/restarts" class="px-4 py-2 bg-[var(--bg-tertiary)] rounded-lg text-sm hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] transition-colors">
				Restart Log
			</a>
		</div>
	</div>
</div>
