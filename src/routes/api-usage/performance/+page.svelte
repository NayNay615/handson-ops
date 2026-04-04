<script lang="ts">
	import { Gauge, ArrowLeft, Clock, Zap } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();
	let latencyChartEl: HTMLCanvasElement;

	onMount(() => {
		if (latencyChartEl && data.latencyByHour.length > 0) {
			new Chart(latencyChartEl, {
				type: 'bar',
				data: {
					labels: data.latencyByHour.map((h: any) => `${h.hour}:00`),
					datasets: [{
						label: 'Avg Latency (ms)',
						data: data.latencyByHour.map((h: any) => h.avg_ms),
						backgroundColor: '#3b82f6',
						borderRadius: 4,
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: { legend: { display: false } },
					scales: {
						x: { ticks: { color: '#64748b' }, grid: { display: false } },
						y: { ticks: { color: '#64748b', callback: (v) => v + 'ms' }, grid: { color: '#334155' }, beginAtZero: true },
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
		<Gauge size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Performance</h2>
	</div>

	<!-- Percentiles -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">P50 Latency</p>
			<p class="text-3xl font-bold">{data.percentiles.p50}<span class="text-sm text-[var(--text-muted)]">ms</span></p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">P95 Latency</p>
			<p class="text-3xl font-bold text-[var(--warning)]">{data.percentiles.p95}<span class="text-sm text-[var(--text-muted)]">ms</span></p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">P99 Latency</p>
			<p class="text-3xl font-bold text-[var(--danger)]">{data.percentiles.p99}<span class="text-sm text-[var(--text-muted)]">ms</span></p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Requests Tracked</p>
			<p class="text-3xl font-bold">{data.totalTracked}</p>
		</div>
	</div>

	<!-- Latency by hour chart -->
	{#if data.latencyByHour.length > 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Latency by Hour (24h)</h3>
			<div class="h-48">
				<canvas bind:this={latencyChartEl}></canvas>
			</div>
		</div>
	{/if}

	<!-- Slowest Endpoints -->
	{#if data.byEndpoint.length > 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden mb-6">
			<div class="p-4 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Slowest Endpoints (7d avg)</h3>
			</div>
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">Endpoint</th>
							<th class="p-3 text-right">Calls</th>
							<th class="p-3 text-right">Avg</th>
							<th class="p-3 text-right">Min</th>
							<th class="p-3 text-right">Max</th>
						</tr>
					</thead>
					<tbody>
						{#each data.byEndpoint as ep}
							<tr class="border-b border-[var(--border)]/50">
								<td class="p-3 font-mono text-xs">{ep.endpoint}</td>
								<td class="p-3 text-right font-mono">{ep.count}</td>
								<td class="p-3 text-right font-mono" style="color: {ep.avg_ms > 1000 ? 'var(--danger)' : ep.avg_ms > 500 ? 'var(--warning)' : 'var(--text-primary)'}">{ep.avg_ms}ms</td>
								<td class="p-3 text-right font-mono text-xs text-[var(--text-muted)]">{ep.min_ms}ms</td>
								<td class="p-3 text-right font-mono text-xs text-[var(--text-muted)]">{ep.max_ms}ms</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}

	<!-- Slow Requests -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
		<div class="p-4 border-b border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Slowest Individual Requests (7d)</h3>
		</div>
		{#if data.slowRequests.length === 0}
			<div class="p-8 text-center text-[var(--text-muted)] text-sm">
				No performance data yet. Enable the ops-logger middleware in HandsOn to start tracking.
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-xs">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">Time</th>
							<th class="p-3">Method</th>
							<th class="p-3">Endpoint</th>
							<th class="p-3 text-right">Duration</th>
							<th class="p-3 text-right">Status</th>
						</tr>
					</thead>
					<tbody>
						{#each data.slowRequests as req}
							<tr class="border-b border-[var(--border)]/30">
								<td class="p-3 font-mono whitespace-nowrap">{new Date(req.timestamp + 'Z').toLocaleString()}</td>
								<td class="p-3 font-mono">{req.method}</td>
								<td class="p-3 font-mono">{req.endpoint}</td>
								<td class="p-3 text-right font-mono font-bold" style="color: {req.duration_ms > 2000 ? 'var(--danger)' : req.duration_ms > 1000 ? 'var(--warning)' : 'var(--text-primary)'}">{Math.round(req.duration_ms)}ms</td>
								<td class="p-3 text-right font-mono">{req.status_code}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</div>
