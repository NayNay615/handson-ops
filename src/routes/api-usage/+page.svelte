<script lang="ts">
	import { Activity, TrendingUp, DollarSign, Clock, CheckCircle, Gauge } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();
	let period = $state<'today' | 'week' | 'month'>('month');
	let callsChartEl: HTMLCanvasElement;
	let costChartEl: HTMLCanvasElement;

	function formatCost(cost: number | null): string {
		return '$' + (cost ?? 0).toFixed(4);
	}

	function formatTokens(n: number | null): string {
		if (!n) return '0';
		if (n > 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
		if (n > 1000) return (n / 1000).toFixed(1) + 'K';
		return n.toString();
	}

	const currentStats = $derived(data.stats[period] ?? data.stats.month);
	const currentByEndpoint = $derived(period === 'today' ? data.byEndpointToday : data.byEndpointMonth);

	onMount(() => {
		if (callsChartEl && data.byDay.length > 0) {
			new Chart(callsChartEl, {
				type: 'line',
				data: {
					labels: data.byDay.map((d: any) => d.day.slice(5)),
					datasets: [{
						label: 'API Calls',
						data: data.byDay.map((d: any) => d.calls),
						borderColor: '#3b82f6',
						backgroundColor: 'rgba(59, 130, 246, 0.1)',
						fill: true,
						tension: 0.3,
						pointRadius: 2,
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: { legend: { display: false } },
					scales: {
						x: { ticks: { color: '#64748b', maxTicksLimit: 10 }, grid: { display: false } },
						y: { ticks: { color: '#64748b' }, grid: { color: '#334155' }, beginAtZero: true },
					}
				}
			});
		}

		if (costChartEl && data.byDay.length > 0) {
			new Chart(costChartEl, {
				type: 'line',
				data: {
					labels: data.byDay.map((d: any) => d.day.slice(5)),
					datasets: [{
						label: 'Cost ($)',
						data: data.byDay.map((d: any) => d.cost ?? 0),
						borderColor: '#22c55e',
						backgroundColor: 'rgba(34, 197, 94, 0.1)',
						fill: true,
						tension: 0.3,
						pointRadius: 2,
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: { legend: { display: false } },
					scales: {
						x: { ticks: { color: '#64748b', maxTicksLimit: 10 }, grid: { display: false } },
						y: { ticks: { color: '#64748b', callback: (v) => '$' + Number(v).toFixed(2) }, grid: { color: '#334155' }, beginAtZero: true },
					}
				}
			});
		}
	});
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div class="flex items-center gap-3">
			<Activity size={24} class="text-[var(--accent)]" />
			<h2 class="text-2xl font-bold">API Usage</h2>
		</div>
		<div class="flex gap-2 mr-2">
			<a href="/api-usage/performance" class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
				<Gauge size={14} />
				Performance
			</a>
			<a href="/api-usage/costs" class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
				<DollarSign size={14} />
				Costs
			</a>
			<a href="/api-usage/features" class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
				Features
			</a>
		</div>
		<div class="flex gap-1 bg-[var(--bg-tertiary)] rounded-lg p-0.5">
			{#each (['today', 'week', 'month'] as const) as p}
				<button
					onclick={() => period = p}
					class="px-3 py-1 rounded-md text-xs transition-colors {period === p ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
				>
					{p === 'today' ? 'Today' : p === 'week' ? '7 Days' : '30 Days'}
				</button>
			{/each}
		</div>
	</div>

	<!-- Stat Cards -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Total Calls</p>
			<p class="text-3xl font-bold text-[var(--accent)]">{currentStats.total_calls ?? 0}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Success Rate</p>
			<p class="text-3xl font-bold text-[var(--success)]">{data.successRate}%</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Total Tokens</p>
			<p class="text-2xl font-bold">
				{formatTokens((currentStats.total_tokens_in ?? 0) + (currentStats.total_tokens_out ?? 0))}
			</p>
			<p class="text-xs text-[var(--text-muted)]">
				In: {formatTokens(currentStats.total_tokens_in)} / Out: {formatTokens(currentStats.total_tokens_out)}
			</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Estimated Cost</p>
			<p class="text-3xl font-bold text-[var(--success)]">{formatCost(currentStats.total_cost)}</p>
		</div>
	</div>

	<!-- Charts -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Calls Over Time (30d)</h3>
			<div class="h-48">
				<canvas bind:this={callsChartEl}></canvas>
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Cost Over Time (30d)</h3>
			<div class="h-48">
				<canvas bind:this={costChartEl}></canvas>
			</div>
		</div>
	</div>

	<!-- By Endpoint -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden mb-6">
		<div class="p-4 border-b border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">By Endpoint</h3>
		</div>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead>
					<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
						<th class="p-3">Endpoint</th>
						<th class="p-3 text-right">Calls</th>
						<th class="p-3 text-right">Tokens In</th>
						<th class="p-3 text-right">Tokens Out</th>
						<th class="p-3 text-right">Cost</th>
					</tr>
				</thead>
				<tbody>
					{#each currentByEndpoint as ep}
						<tr class="border-b border-[var(--border)]/50">
							<td class="p-3 font-mono text-xs">{ep.endpoint}</td>
							<td class="p-3 text-right font-mono">{ep.calls}</td>
							<td class="p-3 text-right font-mono text-xs">{formatTokens(ep.tokens_in)}</td>
							<td class="p-3 text-right font-mono text-xs">{formatTokens(ep.tokens_out)}</td>
							<td class="p-3 text-right font-mono text-xs">{formatCost(ep.cost)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<!-- Top Users & Recent Calls side by side -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Top Users -->
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Top Users (30d)</h3>
			</div>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">User</th>
							<th class="p-3 text-right">Calls</th>
							<th class="p-3 text-right">Cost</th>
						</tr>
					</thead>
					<tbody>
						{#each data.topUsers as user}
							<tr class="border-b border-[var(--border)]/50">
								<td class="p-3 text-xs">{user.name ?? user.email ?? user.user_id?.slice(0, 8)}</td>
								<td class="p-3 text-right font-mono">{user.calls}</td>
								<td class="p-3 text-right font-mono text-xs">{formatCost(user.total_cost)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<!-- Recent Calls -->
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Recent Calls</h3>
			</div>
			<div class="overflow-x-auto max-h-80 overflow-y-auto">
				<table class="w-full text-xs">
					<thead class="sticky top-0 bg-[var(--bg-secondary)]">
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-2">Time</th>
							<th class="p-2">Endpoint</th>
							<th class="p-2">User</th>
							<th class="p-2 text-right">Tokens</th>
						</tr>
					</thead>
					<tbody>
						{#each data.recentCalls as call}
							<tr class="border-b border-[var(--border)]/30">
								<td class="p-2 font-mono whitespace-nowrap">{new Date(call.timestamp).toLocaleTimeString()}</td>
								<td class="p-2 font-mono">{call.endpoint}</td>
								<td class="p-2 truncate max-w-[100px]">{call.user_name ?? '—'}</td>
								<td class="p-2 text-right font-mono">{(call.tokens_in ?? 0) + (call.tokens_out ?? 0)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>
