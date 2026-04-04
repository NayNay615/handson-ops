<script lang="ts">
	import { DollarSign, ArrowLeft, TrendingUp, TrendingDown } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();
	let costChartEl: HTMLCanvasElement;

	function fmt(cost: number): string {
		return '$' + cost.toFixed(4);
	}

	const costChange = data.lastMonthCost > 0
		? ((data.currentMonth.cost - data.lastMonthCost) / data.lastMonthCost * 100)
		: 0;

	onMount(() => {
		if (costChartEl && data.dailyCosts.length > 0) {
			new Chart(costChartEl, {
				type: 'bar',
				data: {
					labels: data.dailyCosts.map((d: any) => d.day.slice(5)),
					datasets: [{
						label: 'Daily Cost',
						data: data.dailyCosts.map((d: any) => d.cost),
						backgroundColor: data.dailyCosts.map((d: any) =>
							d.cost > data.avgDailyCost * 2 ? '#ef4444' :
							d.cost > data.avgDailyCost * 1.5 ? '#f59e0b' : '#22c55e'
						),
						borderRadius: 3,
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: { legend: { display: false } },
					scales: {
						x: { ticks: { color: '#64748b', maxTicksLimit: 10 }, grid: { display: false } },
						y: { ticks: { color: '#64748b', callback: (v) => '$' + Number(v).toFixed(3) }, grid: { color: '#334155' }, beginAtZero: true },
					}
				}
			});
		}
	});
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<a href="/api-usage" class="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
			<ArrowLeft size={20} />
		</a>
		<DollarSign size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Cost Tracking</h2>
	</div>

	<!-- Key Metrics -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Current Month</p>
			<p class="text-3xl font-bold text-[var(--success)]">{fmt(data.currentMonth.cost)}</p>
			<p class="text-xs text-[var(--text-muted)]">Day {data.dayOfMonth} of {data.daysInMonth}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Projected Month-End</p>
			<p class="text-3xl font-bold">{fmt(data.projectedCost)}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">vs Last Month</p>
			<div class="flex items-center gap-1">
				{#if costChange > 0}
					<TrendingUp size={16} class="text-red-400" />
					<span class="text-lg font-bold text-red-400">+{costChange.toFixed(0)}%</span>
				{:else if costChange < 0}
					<TrendingDown size={16} class="text-green-400" />
					<span class="text-lg font-bold text-green-400">{costChange.toFixed(0)}%</span>
				{:else}
					<span class="text-lg font-bold text-[var(--text-muted)]">—</span>
				{/if}
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Avg Daily Cost</p>
			<p class="text-3xl font-bold">{fmt(data.avgDailyCost)}</p>
		</div>
	</div>

	<!-- Daily Cost Chart -->
	<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
		<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Daily Cost (30d)</h3>
		<div class="h-56">
			<canvas bind:this={costChartEl}></canvas>
		</div>
		<p class="text-xs text-[var(--text-muted)] mt-2">
			Red bars indicate spending &gt;2x the daily average. Yellow &gt;1.5x.
		</p>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Cost per 1K requests -->
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Cost per 1,000 Requests</h3>
			</div>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">Endpoint</th>
							<th class="p-3 text-right">Calls</th>
							<th class="p-3 text-right">Total</th>
							<th class="p-3 text-right">Per 1K</th>
						</tr>
					</thead>
					<tbody>
						{#each data.costPer1k as ep}
							<tr class="border-b border-[var(--border)]/50">
								<td class="p-3 font-mono text-xs">{ep.endpoint}</td>
								<td class="p-3 text-right font-mono">{ep.calls}</td>
								<td class="p-3 text-right font-mono text-xs">{fmt(ep.totalCost)}</td>
								<td class="p-3 text-right font-mono text-xs font-bold">{fmt(ep.costPer1k)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<!-- Cost per User -->
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Cost per User (30d)</h3>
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
								<td class="p-3 text-right font-mono text-xs font-bold">{fmt(user.total_cost ?? 0)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>
