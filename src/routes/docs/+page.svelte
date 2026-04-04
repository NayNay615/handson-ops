<script lang="ts">
	import { BookOpen, Cloud, Server, Key, Globe, Shield } from 'lucide-svelte';

	const guides = [
		{ href: '/docs/cloudflare', title: 'Cloudflare Tunnel Setup', description: 'Configure Cloudflare Tunnel for public access', icon: Globe },
		{ href: '/docs/local-deploy', title: 'Local Deployment', description: 'Deploy HandsOn on a local machine with PM2', icon: Server },
		{ href: '/docs/cloud-deploy', title: 'Cloud Deployment', description: 'Deploy HandsOn to a VPS (DigitalOcean, Linode, etc.)', icon: Cloud },
		{ href: '/docs/api-keys', title: 'API Keys Reference', description: 'All API keys needed and how to get them', icon: Key },
		{ href: '/docs/tailscale', title: 'Tailscale Access', description: 'Access the ops dashboard securely via Tailscale', icon: Shield },
	];
</script>

<div class="max-w-4xl mx-auto">
	<div class="flex items-center gap-3 mb-6">
		<BookOpen size={24} class="text-[var(--accent)]" />
		<h2 class="text-2xl font-bold">Documentation</h2>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
		{#each guides as guide}
			<a
				href={guide.href}
				class="bg-[var(--bg-secondary)] rounded-xl p-5 border border-[var(--border)] hover:border-[var(--accent)]/40 transition-colors group"
			>
				<div class="flex items-start gap-3">
					<div class="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] shrink-0">
						<guide.icon size={20} />
					</div>
					<div>
						<h3 class="font-semibold group-hover:text-[var(--accent)] transition-colors">{guide.title}</h3>
						<p class="text-sm text-[var(--text-muted)] mt-1">{guide.description}</p>
					</div>
				</div>
			</a>
		{/each}
	</div>
</div>
