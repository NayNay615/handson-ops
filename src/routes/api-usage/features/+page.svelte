<script lang="ts">
	import { BarChart3, ArrowLeft } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();
	let chartEl: HTMLCanvasElement;

	function formatFeature(name: string): string {
		return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
	}

	onMount(() => {
		if (chartEl && data.byFeature.length > 0) {
			new Chart(chartEl, {
				type: 'bar',
				data: {
					labels: data.byFeature.map((f: any) => formatFeature(f.feature)),
					datasets: [{
						label: 'Usage Count',
						data: data.byFeature.map((f: any) => f.count),
						backgroundColor: '#3b82f6',
						borderRadius: 4,
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					indexAxis: 'y',
					plugins: { legend: { display: false } },
					scales: {
						x: { ticks: { color: '#64748b' }, grid: { color: '#334155' }, beginAtZero: true },
						y: { ticks: { color: '#94a3b8', font: { size: 11 } }, grid: { display: false } },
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
		<BarChart3 size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Feature Usage</h2>
	</div>

	<div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Total Events (30d)</p>
			<p class="text-3xl font-bold text-[var(--accent)]">{data.totalUsageCount}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Features Tracked</p>
			<p class="text-3xl font-bold">{data.byFeature.length}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Active Feature Users</p>
			<p class="text-3xl font-bold">{data.topFeatureUsers.length}</p>
		</div>
	</div>

	<!-- Feature breakdown chart -->
	{#if data.byFeature.length > 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Feature Usage (30d)</h3>
			<div style="height: {Math.max(200, data.byFeature.length * 35)}px">
				<canvas bind:this={chartEl}></canvas>
			</div>
		</div>
	{/if}

	<!-- Feature Table -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden mb-6">
		<div class="p-4 border-b border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Feature Breakdown</h3>
		</div>
		{#if data.byFeature.length === 0}
			<div class="p-8 text-center text-[var(--text-muted)] text-sm">
				No feature usage data yet. Enable <code>logFeatureUsage()</code> in HandsOn to start tracking.
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">Feature</th>
							<th class="p-3 text-right">Usage Count</th>
							<th class="p-3 text-right">Unique Users</th>
							<th class="p-3">Last Used</th>
						</tr>
					</thead>
					<tbody>
						{#each data.byFeature as feature}
							<tr class="border-b border-[var(--border)]/50">
								<td class="p-3 font-medium">{formatFeature(feature.feature)}</td>
								<td class="p-3 text-right font-mono">{feature.count}</td>
								<td class="p-3 text-right font-mono">{feature.unique_users}</td>
								<td class="p-3 text-xs text-[var(--text-muted)]">{new Date(feature.last_used + 'Z').toLocaleString()}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>

	<!-- Add features link to api-usage -->
	{#if data.topFeatureUsers.length > 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Most Active Feature Users (30d)</h3>
			</div>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">User ID</th>
							<th class="p-3 text-right">Total Events</th>
							<th class="p-3 text-right">Features Used</th>
						</tr>
					</thead>
					<tbody>
						{#each data.topFeatureUsers as user}
							<tr class="border-b border-[var(--border)]/50">
								<td class="p-3 font-mono text-xs">{user.user_id?.slice(0, 16)}...</td>
								<td class="p-3 text-right font-mono">{user.total_usage}</td>
								<td class="p-3 text-right font-mono">{user.features_used}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</div>
