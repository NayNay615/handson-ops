<script lang="ts">
	import { Users, TrendingUp, TrendingDown, UserCheck, UserX, Search } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let { data } = $props();
	let search = $state('');
	let sortBy = $state<'created_at' | 'name' | 'asset_count'>('created_at');
	let sortDir = $state<'asc' | 'desc'>('desc');
	let selectedUser = $state<any>(null);
	let userDetail = $state<any>(null);
	let loadingDetail = $state(false);
	let newNote = $state('');
	let savingNote = $state(false);

	let signupChartEl: HTMLCanvasElement;
	let providerChartEl: HTMLCanvasElement;

	const filteredUsers = $derived(
		data.users
			.filter((u: any) => {
				if (!search) return true;
				const q = search.toLowerCase();
				return u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
			})
			.sort((a: any, b: any) => {
				let cmp = 0;
				if (sortBy === 'name') cmp = (a.name ?? '').localeCompare(b.name ?? '');
				else if (sortBy === 'asset_count') cmp = (a.asset_count ?? 0) - (b.asset_count ?? 0);
				else cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
				return sortDir === 'desc' ? -cmp : cmp;
			})
	);

	function toggleSort(col: typeof sortBy) {
		if (sortBy === col) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortBy = col;
			sortDir = 'desc';
		}
	}

	function sortIndicator(col: typeof sortBy): string {
		if (sortBy !== col) return '';
		return sortDir === 'asc' ? ' ↑' : ' ↓';
	}

	async function openUserDetail(user: any) {
		selectedUser = user;
		loadingDetail = true;
		userDetail = null;
		try {
			const res = await fetch(`/api/users/${user.id}`);
			if (res.ok) userDetail = await res.json();
		} finally {
			loadingDetail = false;
		}
	}

	async function addNote() {
		if (!newNote.trim() || !selectedUser) return;
		savingNote = true;
		try {
			const res = await fetch(`/api/users/${selectedUser.id}/notes`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ note: newNote })
			});
			if (res.ok) {
				const { id } = await res.json();
				userDetail.notes = [{ id, note: newNote, created_at: new Date().toISOString() }, ...userDetail.notes];
				newNote = '';
			}
		} finally {
			savingNote = false;
		}
	}

	async function deleteNote(noteId: number) {
		if (!selectedUser) return;
		await fetch(`/api/users/${selectedUser.id}/notes?noteId=${noteId}`, { method: 'DELETE' });
		userDetail.notes = userDetail.notes.filter((n: any) => n.id !== noteId);
	}

	onMount(() => {
		// Signup over time chart
		if (signupChartEl && data.signupsByMonth.length > 0) {
			new Chart(signupChartEl, {
				type: 'bar',
				data: {
					labels: data.signupsByMonth.map((m: any) => m.month),
					datasets: [{
						label: 'New Users',
						data: data.signupsByMonth.map((m: any) => m.count),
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

		// Provider breakdown chart
		if (providerChartEl && data.signupsByProvider.length > 0) {
			const colors: Record<string, string> = {
				google: '#4285f4',
				discord: '#5865f2',
				email: '#22c55e',
				apple: '#a3a3a3',
			};
			new Chart(providerChartEl, {
				type: 'doughnut',
				data: {
					labels: data.signupsByProvider.map((p: any) => p.provider),
					datasets: [{
						data: data.signupsByProvider.map((p: any) => p.count),
						backgroundColor: data.signupsByProvider.map((p: any) => colors[p.provider] ?? '#64748b'),
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: { position: 'bottom', labels: { color: '#94a3b8' } }
					},
				}
			});
		}
	});
</script>

<div class="max-w-7xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<Users size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Users</h2>
	</div>

	<!-- Stat Cards -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Total Users</p>
			<p class="text-3xl font-bold text-[var(--accent)]">{data.totalUsers}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">New This Week</p>
			<p class="text-3xl font-bold text-[var(--success)]">
				{data.newThisWeek}
			</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Active (7d)</p>
			<p class="text-3xl font-bold">{data.activeUsers7d}</p>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-4 border border-[var(--border)]">
			<p class="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-1">Inactive (30d+)</p>
			<p class="text-3xl font-bold text-[var(--text-muted)]">{data.inactiveUsers}</p>
		</div>
	</div>

	<!-- Charts Row -->
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
		<div class="lg:col-span-2 bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Signups Over Time</h3>
			<div class="h-48">
				<canvas bind:this={signupChartEl}></canvas>
			</div>
		</div>
		<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)]">
			<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">By Provider</h3>
			<div class="h-48">
				<canvas bind:this={providerChartEl}></canvas>
			</div>
		</div>
	</div>

	<!-- Provider Breakdown -->
	<div class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] mb-6">
		<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">Signup Method Breakdown</h3>
		<div class="flex flex-wrap gap-4">
			{#each data.signupsByProvider as provider}
				<div class="flex items-center gap-2 bg-[var(--bg-tertiary)] rounded-lg px-3 py-2">
					<span class="text-sm font-medium capitalize">{provider.provider}</span>
					<span class="text-sm text-[var(--accent)] font-bold">{provider.count}</span>
				</div>
			{/each}
		</div>
	</div>

	<!-- User Table -->
	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
		<div class="p-4 border-b border-[var(--border)]">
			<div class="relative">
				<Search size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
				<input
					type="text"
					bind:value={search}
					placeholder="Search users by name or email..."
					class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg pl-9 pr-3 py-2 text-sm"
				/>
			</div>
		</div>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead>
					<tr class="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
						<th class="p-3 cursor-pointer hover:text-[var(--text-primary)]" onclick={() => toggleSort('name')}>
							Name{sortIndicator('name')}
						</th>
						<th class="p-3">Email</th>
						<th class="p-3">Provider</th>
						<th class="p-3 cursor-pointer hover:text-[var(--text-primary)]" onclick={() => toggleSort('created_at')}>
							Signed Up{sortIndicator('created_at')}
						</th>
						<th class="p-3">Last Active</th>
						<th class="p-3 cursor-pointer hover:text-[var(--text-primary)]" onclick={() => toggleSort('asset_count')}>
							Assets{sortIndicator('asset_count')}
						</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredUsers as user}
						<tr
							class="border-b border-[var(--border)]/50 hover:bg-[var(--bg-tertiary)]/30 cursor-pointer"
							onclick={() => openUserDetail(user)}
						>
							<td class="p-3 font-medium">{user.name ?? 'No name'}</td>
							<td class="p-3 text-[var(--text-muted)] font-mono text-xs">{user.email}</td>
							<td class="p-3">
								<span class="capitalize text-xs bg-[var(--bg-tertiary)] px-2 py-0.5 rounded">
									{user.provider ?? 'email'}
								</span>
							</td>
							<td class="p-3 font-mono text-xs">{new Date(user.created_at).toLocaleDateString()}</td>
							<td class="p-3 font-mono text-xs">{user.updated_at ? new Date(user.updated_at).toLocaleDateString() : '—'}</td>
							<td class="p-3 font-mono text-xs text-center">{user.asset_count}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="p-3 text-xs text-[var(--text-muted)] border-t border-[var(--border)]">
			Showing {filteredUsers.length} of {data.users.length} users
		</div>
	</div>
</div>

<!-- User Detail Modal -->
{#if selectedUser}
	<button
		class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
		onclick={() => { selectedUser = null; userDetail = null; newNote = ''; }}
		aria-label="Close modal"
	>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6"
			role="dialog"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.key === 'Escape' && (selectedUser = null)}
		>
			<!-- Header -->
			<div class="flex items-center gap-3 mb-5">
				{#if selectedUser.image}
					<img src={selectedUser.image} alt="" class="w-12 h-12 rounded-full" />
				{:else}
					<div class="w-12 h-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center text-[var(--accent)] font-bold text-lg">
						{(selectedUser.name ?? '?')[0].toUpperCase()}
					</div>
				{/if}
				<div>
					<h3 class="text-lg font-bold">{selectedUser.name ?? 'No name'}</h3>
					<p class="text-sm text-[var(--text-muted)]">{selectedUser.email}</p>
				</div>
			</div>

			<!-- User Info -->
			<div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
				<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
					<p class="text-xs text-[var(--text-muted)]">Provider</p>
					<p class="text-sm font-medium capitalize">{selectedUser.provider ?? 'email'}</p>
				</div>
				<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
					<p class="text-xs text-[var(--text-muted)]">Signed Up</p>
					<p class="text-sm font-medium">{new Date(selectedUser.created_at).toLocaleDateString()}</p>
				</div>
				<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
					<p class="text-xs text-[var(--text-muted)]">Last Active</p>
					<p class="text-sm font-medium">{selectedUser.updated_at ? new Date(selectedUser.updated_at).toLocaleDateString() : '—'}</p>
				</div>
				<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
					<p class="text-xs text-[var(--text-muted)]">Assets</p>
					<p class="text-sm font-bold text-[var(--accent)]">{selectedUser.asset_count}</p>
				</div>
			</div>

			{#if loadingDetail}
				<p class="text-sm text-[var(--text-muted)] text-center py-4">Loading details...</p>
			{:else if userDetail}
				<!-- Assets List -->
				{#if userDetail.assets.length > 0}
					<div class="mb-5">
						<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">Assets</h4>
						<div class="space-y-1">
							{#each userDetail.assets as asset}
								<div class="flex justify-between items-center text-sm bg-[var(--bg-tertiary)]/50 rounded-lg px-3 py-2">
									<span>{asset.name}</span>
									<span class="text-xs text-[var(--text-muted)] capitalize">{asset.type}</span>
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<!-- AI Usage -->
				{#if userDetail.aiUsage.length > 0}
					<div class="mb-5">
						<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">AI Usage</h4>
						<div class="overflow-x-auto">
							<table class="w-full text-xs">
								<thead>
									<tr class="text-[var(--text-muted)] border-b border-[var(--border)]">
										<th class="text-left pb-1">Endpoint</th>
										<th class="text-right pb-1">Calls</th>
										<th class="text-right pb-1">Cost</th>
									</tr>
								</thead>
								<tbody>
									{#each userDetail.aiUsage as usage}
										<tr class="border-b border-[var(--border)]/30">
											<td class="py-1 font-mono">{usage.endpoint}</td>
											<td class="py-1 text-right">{usage.calls}</td>
											<td class="py-1 text-right">${(usage.cost ?? 0).toFixed(4)}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>
				{/if}

				<!-- Errors -->
				{#if userDetail.errors.length > 0}
					<div class="mb-5">
						<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">Recent Errors</h4>
						<div class="space-y-1">
							{#each userDetail.errors as error}
								<div class="text-xs bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
									<div class="flex justify-between mb-1">
										<span class="font-mono text-red-400">{error.endpoint}</span>
										<span class="text-[var(--text-muted)]">{new Date(error.timestamp + 'Z').toLocaleString()}</span>
									</div>
									<p class="text-[var(--text-secondary)] truncate">{error.error_message}</p>
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<!-- Notes -->
				<div>
					<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">Notes</h4>
					<div class="flex gap-2 mb-3">
						<input
							type="text"
							bind:value={newNote}
							placeholder="Add a note about this user..."
							class="flex-1 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm"
							onkeydown={(e) => e.key === 'Enter' && addNote()}
						/>
						<button
							onclick={addNote}
							disabled={savingNote || !newNote.trim()}
							class="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-sm hover:bg-[var(--accent-hover)] disabled:opacity-50"
						>
							{savingNote ? '...' : 'Add'}
						</button>
					</div>
					{#if userDetail.notes.length > 0}
						<div class="space-y-2">
							{#each userDetail.notes as note}
								<div class="flex items-start justify-between gap-2 bg-[var(--bg-tertiary)]/50 rounded-lg px-3 py-2">
									<div>
										<p class="text-sm">{note.note}</p>
										<p class="text-xs text-[var(--text-muted)] mt-1">{new Date(note.created_at + 'Z').toLocaleString()}</p>
									</div>
									<button
										onclick={() => deleteNote(note.id)}
										class="text-[var(--text-muted)] hover:text-red-400 text-xs shrink-0"
									>✕</button>
								</div>
							{/each}
						</div>
					{:else}
						<p class="text-xs text-[var(--text-muted)]">No notes yet.</p>
					{/if}
				</div>
			{/if}

			<div class="mt-4 pt-3 border-t border-[var(--border)]">
				<p class="text-xs text-[var(--text-muted)] font-mono">ID: {selectedUser.id}</p>
			</div>
		</div>
	</button>
{/if}
