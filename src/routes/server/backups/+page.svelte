<script lang="ts">
	import { Database, ArrowLeft, CheckCircle, XCircle, AlertTriangle, Download, RefreshCw } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let triggering = $state(false);

	async function triggerBackup() {
		triggering = true;
		try {
			await fetch('/api/backups/trigger', { method: 'POST' });
			await invalidateAll();
		} finally {
			triggering = false;
		}
	}
</script>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<div class="flex items-center gap-3">
			<a href="/server" class="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
				<ArrowLeft size={20} />
			</a>
			<Database size={24} class="text-[var(--accent)]" />
			<h2 class="text-2xl font-bold">Backups</h2>
		</div>
		<button
			onclick={triggerBackup}
			disabled={triggering}
			class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm hover:bg-[var(--accent-hover)] disabled:opacity-50"
		>
			<RefreshCw size={14} class={triggering ? 'animate-spin' : ''} />
			{triggering ? 'Backing up...' : 'Trigger Backup'}
		</button>
	</div>

	<!-- Backup Health -->
	<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<div class="flex items-center gap-2 mb-2">
				{#if data.health.autoBackupWorking}
					<CheckCircle size={16} class="text-green-500" />
				{:else}
					<XCircle size={16} class="text-red-500" />
				{/if}
				<p class="text-xs text-[var(--text-muted)] uppercase">Auto-backup</p>
			</div>
			<p class="text-sm font-medium">
				{#if data.health.autoBackupWorking}
					Working — latest is {data.health.latestAge}h old
				{:else if data.health.latestAge !== null}
					<span class="text-[var(--danger)]">Stale — latest is {data.health.latestAge}h old</span>
				{:else}
					<span class="text-[var(--danger)]">No backups found</span>
				{/if}
			</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<div class="flex items-center gap-2 mb-2">
				{#if data.health.pruningCorrect}
					<CheckCircle size={16} class="text-green-500" />
				{:else}
					<AlertTriangle size={16} class="text-yellow-500" />
				{/if}
				<p class="text-xs text-[var(--text-muted)] uppercase">Pruning</p>
			</div>
			<p class="text-sm font-medium">
				{data.backupCount} backups ({data.totalSize})
				{#if !data.health.pruningCorrect}
					<span class="text-[var(--warning)]"> — may need cleanup</span>
				{/if}
			</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase mb-2">Latest Backup</p>
			<p class="text-sm font-medium">
				{#if data.latestBackup}
					{data.latestBackup.age} ({data.latestBackup.size})
				{:else}
					None
				{/if}
			</p>
		</div>
	</div>

	<!-- Backup list -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
		<div class="p-4 border-b border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">
				Backup Files
				<span class="text-[var(--text-muted)] font-normal ml-2">{data.backupDir}</span>
			</h3>
		</div>
		{#if data.backups.length === 0}
			<div class="p-8 text-center text-[var(--text-muted)] text-sm">
				{#if data.backupDirExists}
					No backup files found in the backups directory.
				{:else}
					Backup directory does not exist. HandsOn creates it on first startup.
				{/if}
			</div>
		{:else}
			<div class="divide-y divide-[var(--border)]/50">
				{#each data.backups as backup, i}
					<div class="px-5 py-3 flex items-center justify-between hover:bg-[var(--bg-tertiary)]/30">
						<div>
							<p class="text-sm font-mono">{backup.name}</p>
							<p class="text-xs text-[var(--text-muted)]">
								{new Date(backup.created).toLocaleString()} — {backup.age}
							</p>
						</div>
						<div class="flex items-center gap-3">
							<span class="text-xs font-mono text-[var(--text-muted)]">{backup.size}</span>
							{#if i === 0}
								<span class="text-xs px-2 py-0.5 rounded bg-green-500/10 text-green-400">Latest</span>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
