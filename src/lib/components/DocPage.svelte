<script lang="ts">
	import { ArrowLeft } from 'lucide-svelte';

	let { title, children } = $props<{ title: string }>();
</script>

<div class="max-w-4xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<a href="/docs" class="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
			<ArrowLeft size={20} />
		</a>
		<h2 class="text-2xl font-bold">{title}</h2>
	</div>

	<div class="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] p-6 md:p-8 prose-custom">
		{@render children()}
	</div>
</div>

<style>
	.prose-custom :global(h2) {
		font-size: 1.25rem;
		font-weight: 700;
		margin-top: 2rem;
		margin-bottom: 0.75rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--border);
		color: var(--text-primary);
	}
	.prose-custom :global(h3) {
		font-size: 1rem;
		font-weight: 600;
		margin-top: 1.5rem;
		margin-bottom: 0.5rem;
		color: var(--text-primary);
	}
	.prose-custom :global(p) {
		margin-bottom: 0.75rem;
		color: var(--text-secondary);
		font-size: 0.875rem;
		line-height: 1.7;
	}
	.prose-custom :global(ol),
	.prose-custom :global(ul) {
		margin-bottom: 0.75rem;
		padding-left: 1.5rem;
		color: var(--text-secondary);
		font-size: 0.875rem;
		line-height: 1.7;
	}
	.prose-custom :global(ol) { list-style: decimal; }
	.prose-custom :global(ul) { list-style: disc; }
	.prose-custom :global(li) { margin-bottom: 0.25rem; }
	.prose-custom :global(pre) {
		background: var(--bg-primary);
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 1rem;
		overflow-x: auto;
		margin-bottom: 1rem;
		font-size: 0.8rem;
	}
	.prose-custom :global(code) {
		font-family: 'JetBrains Mono', monospace;
		font-size: 0.8rem;
		background: var(--bg-tertiary);
		padding: 0.125rem 0.375rem;
		border-radius: 0.25rem;
	}
	.prose-custom :global(pre code) {
		background: none;
		padding: 0;
	}
	.prose-custom :global(a) {
		color: var(--accent);
		text-decoration: underline;
	}
	.prose-custom :global(table) {
		width: 100%;
		margin-bottom: 1rem;
		font-size: 0.8rem;
		border-collapse: collapse;
	}
	.prose-custom :global(th),
	.prose-custom :global(td) {
		padding: 0.5rem;
		border: 1px solid var(--border);
		text-align: left;
	}
	.prose-custom :global(th) {
		background: var(--bg-tertiary);
		font-weight: 600;
	}
	.prose-custom :global(blockquote) {
		border-left: 3px solid var(--accent);
		padding-left: 1rem;
		margin-bottom: 1rem;
		color: var(--text-muted);
		font-style: italic;
	}
</style>
