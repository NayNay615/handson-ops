<script lang="ts">
	import { Box, Image, FileText, HardDrive } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();

	let pieChartEl: HTMLCanvasElement;
	let barChartEl: HTMLCanvasElement;

	onMount(() => {
		// Asset type distribution pie chart
		if (pieChartEl && data.assetsByType.length > 0) {
			const colors = [
				'#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
				'#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
				'#06b6d4', '#d946ef', '#64748b', '#a3e635', '#fb923c',
			];
			new Chart(pieChartEl, {
				type: 'doughnut',
				data: {
					labels: data.assetsByType.map((t: any) => t.type.replace(/_/g, ' ')),
					datasets: [{
						data: data.assetsByType.map((t: any) => t.count),
						backgroundColor: data.assetsByType.map((_: any, i: number) => colors[i % colors.length]),
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: { position: 'right', labels: { color: '#94a3b8', boxWidth: 12, font: { size: 11 } } }
					}
				}
			});
		}

		// Assets over time bar chart
		if (barChartEl && data.assetsByMonth.length > 0) {
			new Chart(barChartEl, {
				type: 'bar',
				data: {
					labels: data.assetsByMonth.map((m: any) => m.month),
					datasets: [{
						label: 'Assets Created',
						data: data.assetsByMonth.map((m: any) => m.count),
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
						y: { ticks: { color: '#64748b' }, grid: { color: '#334155' }, beginAtZero: true },
					}
				}
			});
		}
	});
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<Box size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Assets</h2>
	</div>

	<!-- Stat Cards -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Total Assets</p>
			<p class="text-3xl font-bold text-[var(--accent)]">{data.totalAssets}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Avg Per User</p>
			<p class="text-3xl font-bold">{data.avgAssetsPerUser}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Most Popular</p>
			<p class="text-xl font-bold capitalize">{data.mostPopularType?.type?.replace(/_/g, ' ') ?? '—'}</p>
			{#if data.mostPopularType}
				<p class="text-xs text-[var(--text-muted)]">{data.mostPopularType.count} assets</p>
			{/if}
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Asset Types</p>
			<p class="text-3xl font-bold">{data.assetsByType.length}</p>
		</div>
	</div>

	<!-- Charts -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Type Distribution</h3>
			<div class="h-64">
				<canvas bind:this={pieChartEl}></canvas>
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Assets Created Over Time</h3>
			<div class="h-64">
				<canvas bind:this={barChartEl}></canvas>
			</div>
		</div>
	</div>

	<!-- Type Breakdown Table -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden mb-6">
		<div class="p-4 border-b border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Asset Type Breakdown</h3>
		</div>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead>
					<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
						<th class="p-3">Type</th>
						<th class="p-3 text-right">Count</th>
						<th class="p-3 text-right">%</th>
						<th class="p-3">Distribution</th>
						<th class="p-3 text-right">Avg Work/Asset</th>
					</tr>
				</thead>
				<tbody>
					{#each data.typeBreakdown as type}
						<tr class="border-b border-[var(--border)]/50 hover:bg-[var(--bg-tertiary)]/30">
							<td class="p-3 font-medium capitalize">{type.type.replace(/_/g, ' ')}</td>
							<td class="p-3 text-right font-mono">{type.count}</td>
							<td class="p-3 text-right font-mono text-[var(--text-muted)]">{type.percentage}%</td>
							<td class="p-3">
								<div class="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden w-32">
									<div class="h-full bg-[var(--accent)] rounded-full" style="width: {type.percentage}%"></div>
								</div>
							</td>
							<td class="p-3 text-right font-mono">{type.avgWork}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<!-- Storage Monitor -->
	<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
		<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4 flex items-center gap-2">
			<HardDrive size={16} />
			Disk Usage
		</h3>

		<!-- Disk space bar -->
		<div class="mb-4">
			<div class="flex justify-between text-sm mb-1">
				<span class="text-[var(--text-muted)]">Disk Space</span>
				<span class="font-mono text-xs">
					{data.storage.disk.used} / {data.storage.disk.total}
					({data.storage.disk.percent}%)
				</span>
			</div>
			<div class="h-3 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
				<div
					class="h-full rounded-full transition-all"
					style="width: {data.storage.disk.percent}%; background: {data.storage.disk.percent > 80 ? 'var(--danger)' : data.storage.disk.percent > 60 ? 'var(--warning)' : 'var(--success)'}"
				></div>
			</div>
			{#if data.storage.disk.percent > 80}
				<p class="text-xs text-[var(--danger)] mt-1 font-medium">Warning: Disk usage above 80%</p>
			{/if}
		</div>

		<!-- Data breakdown -->
		<h4 class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">HandsOn Data Breakdown</h4>
		<div class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
			<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
				<p class="text-xs text-[var(--text-muted)]">Database</p>
				<p class="text-sm font-bold">{data.storage.breakdown.database}</p>
			</div>
			<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
				<div class="flex items-center gap-1">
					<Image size={12} class="text-[var(--text-muted)]" />
					<p class="text-xs text-[var(--text-muted)]">Photos ({data.photoCount})</p>
				</div>
				<p class="text-sm font-bold">{data.storage.breakdown.photos}</p>
			</div>
			<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
				<div class="flex items-center gap-1">
					<FileText size={12} class="text-[var(--text-muted)]" />
					<p class="text-xs text-[var(--text-muted)]">Documents ({data.documentCount})</p>
				</div>
				<p class="text-sm font-bold">{data.storage.breakdown.documents}</p>
			</div>
			<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
				<p class="text-xs text-[var(--text-muted)]">Backups</p>
				<p class="text-sm font-bold">{data.storage.breakdown.backups}</p>
			</div>
			<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
				<p class="text-xs text-[var(--text-muted)]">Total Data</p>
				<p class="text-sm font-bold text-[var(--accent)]">{data.storage.breakdown.total}</p>
			</div>
		</div>

		<!-- Recent uploads -->
		{#if data.storage.recentUploads.length > 0}
			<h4 class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">Recent Uploads</h4>
			<div class="space-y-1">
				{#each data.storage.recentUploads as upload}
					<div class="flex justify-between items-center text-xs bg-[var(--bg-tertiary)]/50 rounded px-3 py-1.5">
						<span class="font-mono truncate mr-2">{upload.name}</span>
						<div class="flex items-center gap-3 shrink-0">
							<span class="text-[var(--text-muted)]">{upload.size}</span>
							<span class="text-[var(--text-muted)]">{new Date(upload.date).toLocaleDateString()}</span>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
