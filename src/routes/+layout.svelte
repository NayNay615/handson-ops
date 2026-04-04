<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';
	import {
		LayoutDashboard, Users, Box, Activity, Server,
		AlertTriangle, Settings, BookOpen, ChevronLeft, ChevronRight, Menu, X
	} from 'lucide-svelte';

	let { children } = $props();

	let collapsed = $state(false);
	let mobileOpen = $state(false);

	const navItems = [
		{ href: '/', label: 'Overview', icon: LayoutDashboard },
		{ href: '/users', label: 'Users', icon: Users },
		{ href: '/assets', label: 'Assets', icon: Box },
		{ href: '/api-usage', label: 'API Usage', icon: Activity },
		{ href: '/server', label: 'Server', icon: Server },
		{ href: '/logs', label: 'Logs', icon: AlertTriangle },
		{ href: '/config', label: 'Config', icon: Settings },
		{ href: '/docs', label: 'Docs', icon: BookOpen },
	];

	function isActive(href: string, currentPath: string): boolean {
		if (href === '/') return currentPath === '/';
		return currentPath.startsWith(href);
	}
</script>

<div class="flex h-screen overflow-hidden">
	<!-- Mobile overlay -->
	{#if mobileOpen}
		<button
			class="fixed inset-0 bg-black/50 z-40 md:hidden"
			onclick={() => mobileOpen = false}
			aria-label="Close menu"
		></button>
	{/if}

	<!-- Sidebar -->
	<aside
		class="fixed md:relative z-50 h-full flex flex-col bg-[var(--bg-secondary)] border-r border-[var(--border)] transition-all duration-200
			{collapsed ? 'w-16' : 'w-56'}
			{mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}"
	>
		<!-- Logo -->
		<div class="flex items-center gap-2 px-4 h-14 border-b border-[var(--border)] shrink-0">
			{#if !collapsed}
				<span class="text-lg font-bold text-[var(--accent)]">HandsOn</span>
				<span class="text-sm text-[var(--text-secondary)]">Ops</span>
			{:else}
				<span class="text-lg font-bold text-[var(--accent)] mx-auto">H</span>
			{/if}
		</div>

		<!-- Nav items -->
		<nav class="flex-1 overflow-y-auto py-2">
			{#each navItems as item}
				{@const active = isActive(item.href, $page.url.pathname)}
				<a
					href={item.href}
					onclick={() => mobileOpen = false}
					class="flex items-center gap-3 mx-2 px-3 py-2 rounded-lg text-sm transition-colors
						{active
							? 'bg-[var(--accent)]/10 text-[var(--accent)]'
							: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'}
						{collapsed ? 'justify-center' : ''}"
					title={collapsed ? item.label : undefined}
				>
					<item.icon size={18} />
					{#if !collapsed}
						<span>{item.label}</span>
					{/if}
				</a>
			{/each}
		</nav>

		<!-- Collapse toggle (desktop only) -->
		<button
			class="hidden md:flex items-center justify-center h-10 border-t border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
			onclick={() => collapsed = !collapsed}
		>
			{#if collapsed}
				<ChevronRight size={16} />
			{:else}
				<ChevronLeft size={16} />
			{/if}
		</button>
	</aside>

	<!-- Main content -->
	<div class="flex-1 flex flex-col overflow-hidden">
		<!-- Top bar -->
		<header class="flex items-center gap-3 h-14 px-4 border-b border-[var(--border)] bg-[var(--bg-secondary)] shrink-0">
			<button
				class="md:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
				onclick={() => mobileOpen = !mobileOpen}
			>
				{#if mobileOpen}
					<X size={20} />
				{:else}
					<Menu size={20} />
				{/if}
			</button>
			<h1 class="text-sm font-medium text-[var(--text-secondary)]">
				{navItems.find(i => isActive(i.href, $page.url.pathname))?.label ?? 'HandsOn Ops'}
			</h1>
		</header>

		<!-- Page content -->
		<main class="flex-1 overflow-y-auto p-4 md:p-6">
			{@render children()}
		</main>
	</div>
</div>
