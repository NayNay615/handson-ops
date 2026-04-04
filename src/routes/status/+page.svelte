<script lang="ts">
	import { Shield, CheckCircle, AlertTriangle, XCircle, RefreshCw } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let refreshing = $state(false);

	async function refresh() {
		refreshing = true;
		await invalidateAll();
		refreshing = false;
	}

	// Auto-refresh every 30 seconds
	$effect(() => {
		const interval = setInterval(() => invalidateAll(), 30000);
		return () => clearInterval(interval);
	});

	function statusIcon(status: string) {
		if (status === 'ok') return CheckCircle;
		if (status === 'warning') return AlertTriangle;
		return XCircle;
	}

	function statusColor(status: string): string {
		if (status === 'ok') return 'text-green-500';
		if (status === 'warning') return 'text-yellow-500';
		return 'text-red-500';
	}

	function overallLabel(status: string): string {
		if (status === 'ok') return 'All Systems Operational';
		if (status === 'warning') return 'Minor Issues Detected';
		return 'System Issues Detected';
	}

	function overallBg(status: string): string {
		if (status === 'ok') return 'bg-green-500/10 border-green-500/30';
		if (status === 'warning') return 'bg-yellow-500/10 border-yellow-500/30';
		return 'bg-red-500/10 border-red-500/30';
	}
</script>

<div class="max-w-3xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div class="flex items-center gap-3">
			<Shield size={24} class="text-[var(--accent)]" />
			<h2 class="text-2xl font-bold">System Status</h2>
		</div>
		<button
			onclick={refresh}
			disabled={refreshing}
			class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
		>
			<RefreshCw size={14} class={refreshing ? 'animate-spin' : ''} />
			Refresh
		</button>
	</div>

	<!-- Overall Status -->
	<div class="rounded-xl p-6 border mb-6 {overallBg(data.health.status)}">
		<div class="flex items-center gap-3">
			{#if true}
				{@const Icon = statusIcon(data.health.status)}
				<Icon size={28} class={statusColor(data.health.status)} />
			{/if}
			<div>
				<h3 class="text-lg font-bold {statusColor(data.health.status)}">{overallLabel(data.health.status)}</h3>
				<p class="text-xs text-[var(--text-muted)]">Last checked: {new Date(data.health.timestamp).toLocaleString()}</p>
			</div>
		</div>
	</div>

	<!-- Individual Checks -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
		<div class="divide-y divide-[var(--border)]/50">
			{#each Object.entries(data.health.checks) as [name, check]}
				{@const Icon = statusIcon(check.status)}
				<div class="px-5 py-4 flex items-center justify-between">
					<div class="flex items-center gap-3">
						<Icon size={18} class={statusColor(check.status)} />
						<div>
							<p class="text-sm font-medium capitalize">{name.replace(/_/g, ' ')}</p>
							<p class="text-xs text-[var(--text-muted)]">{check.message}</p>
						</div>
					</div>
					<span class="text-xs px-2 py-0.5 rounded capitalize {
						check.status === 'ok' ? 'bg-green-500/10 text-green-400' :
						check.status === 'warning' ? 'bg-yellow-500/10 text-yellow-400' :
						'bg-red-500/10 text-red-400'
					}">
						{check.status}
					</span>
				</div>
			{/each}
		</div>
	</div>

	<p class="text-xs text-[var(--text-muted)] mt-4 text-center">
		Health endpoint: <code class="bg-[var(--bg-tertiary)] px-1.5 py-0.5 rounded">GET /api/health</code>
		— Use with UptimeRobot, Healthchecks.io, or any external monitor.
	</p>
</div>
