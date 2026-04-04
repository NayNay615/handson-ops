<script lang="ts">
	import { RotateCw, Plus, ArrowLeft, Clock, GitCommit } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let showLogForm = $state(false);
	let notes = $state('');
	let triggeredBy = $state('manual');
	let logging = $state(false);

	async function logRestart() {
		logging = true;
		try {
			const res = await fetch('/api/restarts', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ triggered_by: triggeredBy, notes: notes || null })
			});
			if (res.ok) {
				showLogForm = false;
				notes = '';
				triggeredBy = 'manual';
				await invalidateAll();
			}
		} finally {
			logging = false;
		}
	}

	function triggerColor(type: string): string {
		if (type === 'crash') return 'text-red-400 bg-red-400/10';
		if (type === 'auto-update') return 'text-blue-400 bg-blue-400/10';
		return 'text-green-400 bg-green-400/10';
	}
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div class="flex items-center gap-3">
			<a href="/server" class="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
				<ArrowLeft size={20} />
			</a>
			<RotateCw size={24} class="text-[var(--accent)]" />
			<h2 class="text-2xl font-bold">Restart Log</h2>
		</div>
		<button
			onclick={() => showLogForm = !showLogForm}
			class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm hover:bg-[var(--accent-hover)] transition-colors"
		>
			<Plus size={14} />
			Log Restart
		</button>
	</div>

	<!-- Log Restart Form -->
	{#if showLogForm}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
			<h3 class="text-sm font-semibold mb-4">Log a Restart</h3>
			<div class="flex flex-col sm:flex-row gap-4">
				<div class="flex-1">
					<label class="block text-xs text-[var(--text-muted)] mb-1">Triggered By</label>
					<select
						bind:value={triggeredBy}
						class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm"
					>
						<option value="manual">Manual</option>
						<option value="crash">Crash</option>
						<option value="auto-update">Auto-update</option>
					</select>
				</div>
				<div class="flex-[2]">
					<label class="block text-xs text-[var(--text-muted)] mb-1">Notes (optional)</label>
					<input
						type="text"
						bind:value={notes}
						placeholder="e.g. Deployed new feature..."
						class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm"
					/>
				</div>
				<div class="flex items-end">
					<button
						onclick={logRestart}
						disabled={logging}
						class="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
					>
						{logging ? 'Logging...' : 'Save'}
					</button>
				</div>
			</div>
		</div>
	{/if}

	<!-- Restart History -->
	{#if data.restarts.length === 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-8 border border-[var(--border)] text-center">
			<p class="text-[var(--text-muted)]">No restarts logged yet. Click "Log Restart" to record one.</p>
		</div>
	{:else}
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
							<th class="p-3">#</th>
							<th class="p-3">Timestamp</th>
							<th class="p-3">Commit</th>
							<th class="p-3">Message</th>
							<th class="p-3">Duration</th>
							<th class="p-3">Trigger</th>
							<th class="p-3">Notes</th>
						</tr>
					</thead>
					<tbody>
						{#each data.restarts as restart}
							<tr class="border-b border-[var(--border)]/50 hover:bg-[var(--bg-tertiary)]/30">
								<td class="p-3 font-mono text-xs text-[var(--accent)]">
									{restart.restart_number != null ? `#${restart.restart_number}` : '—'}
								</td>
								<td class="p-3 font-mono text-xs whitespace-nowrap">
									{new Date(restart.timestamp + 'Z').toLocaleString()}
								</td>
								<td class="p-3">
									{#if restart.commit_hash}
										<span class="inline-flex items-center gap-1 font-mono text-xs bg-[var(--bg-tertiary)] px-2 py-0.5 rounded">
											<GitCommit size={12} />
											{restart.commit_hash}
										</span>
									{:else}
										<span class="text-[var(--text-muted)]">—</span>
									{/if}
								</td>
								<td class="p-3 text-xs max-w-[200px] truncate" title={restart.commit_message}>
									{restart.commit_message || '—'}
								</td>
								<td class="p-3">
									{#if restart.durationSincePrev}
										<span class="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
											<Clock size={12} />
											{restart.durationSincePrev}
										</span>
									{:else}
										<span class="text-[var(--text-muted)]">—</span>
									{/if}
								</td>
								<td class="p-3">
									<span class="inline-block px-2 py-0.5 rounded-full text-xs {triggerColor(restart.triggered_by)}">
										{restart.triggered_by}
									</span>
								</td>
								<td class="p-3 text-xs text-[var(--text-muted)] max-w-[150px] truncate" title={restart.notes}>
									{restart.notes || '—'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</div>
