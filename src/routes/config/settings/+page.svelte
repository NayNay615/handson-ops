<script lang="ts">
	import { Settings, Save, AlertTriangle } from 'lucide-svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();
	let saving = $state<string | null>(null);
	let confirmDangerous = $state<string | null>(null);

	async function updateSetting(key: string, value: any, dangerous?: boolean) {
		if (dangerous && confirmDangerous !== key) {
			confirmDangerous = key;
			return;
		}
		confirmDangerous = null;
		saving = key;
		try {
			await fetch('/api/settings', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ key, value })
			});
			await invalidateAll();
		} finally {
			saving = null;
		}
	}

	function handleInput(setting: any, e: Event) {
		const target = e.target as HTMLInputElement | HTMLSelectElement;
		let value: any;
		if (setting.type === 'boolean') {
			value = (target as HTMLInputElement).checked;
		} else if (setting.type === 'number') {
			value = parseFloat(target.value) || 0;
		} else {
			value = target.value;
		}
		updateSetting(setting.key, value, setting.dangerous);
	}
</script>

<div class="max-w-5xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<Settings size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Config</h2>
	</div>

	<!-- Tab navigation -->
	<div class="flex gap-2 mb-6">
		<a href="/config" class="px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-sm hover:text-[var(--text-primary)]">
			Asset Types
		</a>
		<a href="/config/settings" class="px-4 py-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] text-sm font-medium">
			App Settings
		</a>
	</div>

	<p class="text-sm text-[var(--text-muted)] mb-6">
		Manage application settings. Changes are stored in the ops database. Settings marked with a warning require confirmation.
	</p>

	{#each Object.entries(data.categories) as [category, settings]}
		<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] mb-6 overflow-hidden">
			<div class="px-5 py-3 border-b border-[var(--border)]">
				<h3 class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">{category}</h3>
			</div>
			<div class="divide-y divide-[var(--border)]/50">
				{#each settings as setting}
					<div class="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
						<div class="flex-1 min-w-0">
							<div class="flex items-center gap-2">
								<p class="text-sm font-medium">{setting.label}</p>
								{#if setting.dangerous}
									<AlertTriangle size={14} class="text-[var(--warning)]" />
								{/if}
								{#if saving === setting.key}
									<span class="text-xs text-[var(--accent)]">Saving...</span>
								{/if}
							</div>
							<p class="text-xs text-[var(--text-muted)]">{setting.description}</p>
							{#if setting.lastChanged}
								<p class="text-xs text-[var(--text-muted)] mt-0.5">Last changed: {new Date(setting.lastChanged + 'Z').toLocaleString()}</p>
							{/if}
						</div>
						<div class="sm:w-48 shrink-0">
							{#if setting.type === 'boolean'}
								{#if confirmDangerous === setting.key}
									<div class="flex items-center gap-2">
										<button
											onclick={() => updateSetting(setting.key, !setting.currentValue, false)}
											class="px-3 py-1 bg-[var(--danger)] text-white text-xs rounded-lg"
										>Confirm</button>
										<button
											onclick={() => confirmDangerous = null}
											class="px-3 py-1 bg-[var(--bg-tertiary)] text-xs rounded-lg"
										>Cancel</button>
									</div>
								{:else}
									<label class="flex items-center gap-2 cursor-pointer">
										<input
											type="checkbox"
											checked={setting.currentValue}
											onchange={(e) => handleInput(setting, e)}
											class="w-4 h-4 rounded border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--accent)]"
										/>
										<span class="text-sm text-[var(--text-muted)]">{setting.currentValue ? 'Enabled' : 'Disabled'}</span>
									</label>
								{/if}
							{:else if setting.type.startsWith('select:')}
								<select
									value={setting.currentValue}
									onchange={(e) => handleInput(setting, e)}
									class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm"
								>
									{#each setting.type.replace('select:', '').split(',') as opt}
										<option value={opt}>{opt}</option>
									{/each}
								</select>
							{:else if setting.type === 'number'}
								<input
									type="number"
									value={setting.currentValue}
									onchange={(e) => handleInput(setting, e)}
									class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm font-mono"
								/>
							{:else}
								<input
									type="text"
									value={setting.currentValue}
									onchange={(e) => handleInput(setting, e)}
									class="w-full bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm font-mono"
								/>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/each}
</div>
