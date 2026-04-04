<script lang="ts">
	import { Settings, ChevronDown, ChevronRight } from 'lucide-svelte';

	let { data } = $props();
	let expandedType = $state<string | null>(null);
	let search = $state('');

	const filteredTypes = $derived(
		data.assetTypes.filter((t: any) => {
			if (!search) return true;
			return t.key.toLowerCase().includes(search.toLowerCase());
		})
	);

	function toggleType(key: string) {
		expandedType = expandedType === key ? null : key;
	}

	function formatLabel(key: string): string {
		return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
	}
</script>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<Settings size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Config</h2>
	</div>

	<!-- Tab navigation -->
	<div class="flex gap-2 mb-6">
		<a href="/config" class="px-4 py-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] text-sm font-medium">
			Asset Types
		</a>
		<a href="/config/settings" class="px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-sm hover:text-[var(--text-primary)]">
			App Settings
		</a>
	</div>

	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] p-5 mb-6">
		<p class="text-sm text-[var(--text-muted)] mb-2">
			Showing asset types from HandsOn's <code class="text-xs bg-[var(--bg-tertiary)] px-1.5 py-0.5 rounded">constants.ts</code>.
			{data.assetTypes.length} types configured.
		</p>
		<input
			type="text"
			bind:value={search}
			placeholder="Filter asset types..."
			class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm mt-2"
		/>
	</div>

	<!-- Asset Type List -->
	<div class="space-y-2">
		{#each filteredTypes as type}
			<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] overflow-hidden">
				<button
					class="w-full flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-tertiary)]/30 transition-colors text-left"
					onclick={() => toggleType(type.key)}
				>
					<div class="flex items-center gap-3">
						{#if expandedType === type.key}
							<ChevronDown size={16} class="text-[var(--text-muted)]" />
						{:else}
							<ChevronRight size={16} class="text-[var(--text-muted)]" />
						{/if}
						<span class="font-medium">{formatLabel(type.key)}</span>
						<span class="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-2 py-0.5 rounded">{type.key}</span>
					</div>
					<div class="flex items-center gap-3 text-xs text-[var(--text-muted)]">
						{#if type.usageMetric}
							<span class="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">{type.usageMetric}</span>
						{/if}
						<span>{type.categories.length} categories</span>
						<span>{type.lineItemTypes.length} item types</span>
					</div>
				</button>

				{#if expandedType === type.key}
					<div class="border-t border-[var(--border)] px-5 py-4 space-y-4">
						<!-- Basic Info -->
						<div class="grid grid-cols-2 md:grid-cols-4 gap-3">
							<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
								<p class="text-xs text-[var(--text-muted)]">Usage Metric</p>
								<p class="text-sm font-medium">{type.usageMetric || 'None'}</p>
							</div>
							<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
								<p class="text-xs text-[var(--text-muted)]">Cost Label</p>
								<p class="text-sm font-medium">{type.costLabel}</p>
							</div>
							<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
								<p class="text-xs text-[var(--text-muted)]">Categories</p>
								<p class="text-sm font-medium">{type.categories.length}</p>
							</div>
							<div class="bg-[var(--bg-tertiary)] rounded-lg p-3">
								<p class="text-xs text-[var(--text-muted)]">Line Item Types</p>
								<p class="text-sm font-medium">{type.lineItemTypes.length}</p>
							</div>
						</div>

						<!-- Categories -->
						<div>
							<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">Work Categories</h4>
							<div class="flex flex-wrap gap-1.5">
								{#each type.categories as cat}
									<span class="text-xs bg-[var(--bg-tertiary)] px-2 py-1 rounded">{formatLabel(cat)}</span>
								{/each}
							</div>
						</div>

						<!-- Line Item Types -->
						<div>
							<h4 class="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-2">Line Item Types</h4>
							<div class="flex flex-wrap gap-1.5">
								{#each type.lineItemTypes as lit}
									<span class="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded">{lit}</span>
								{/each}
							</div>
						</div>
					</div>
				{/if}
			</div>
		{/each}
	</div>

	{#if filteredTypes.length === 0}
		<div class="bg-[var(--bg-secondary)] rounded-xl p-8 border border-[var(--border)] text-center">
			<p class="text-[var(--text-muted)]">
				{#if search}
					No asset types match "{search}"
				{:else}
					Could not read asset types from HandsOn constants.ts
				{/if}
			</p>
		</div>
	{/if}
</div>
