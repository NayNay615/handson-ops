<script lang="ts">
	import DocPage from '$lib/components/DocPage.svelte';
</script>

<DocPage title="Tailscale Access">

<h2>How the Dashboard is Accessed</h2>
<p>The HandsOn Ops dashboard runs on port <code>5180</code> and is accessible only via Tailscale. It is not exposed to the public internet — only devices on your Tailscale network can reach it.</p>

<h2>Binding Configuration</h2>
<p>The dashboard binds to <code>0.0.0.0:5180</code> (all interfaces) rather than <code>localhost:5180</code>. This is necessary because Tailscale traffic arrives on the Tailscale network interface (e.g., <code>100.x.x.x</code>), not on <code>127.0.0.1</code>.</p>

<pre><code>// vite.config.ts
server: &#123;
  port: 5180,
  host: '0.0.0.0'  // Required for Tailscale access
&#125;</code></pre>

<blockquote>Since you're binding to all interfaces, the dashboard is also accessible on your LAN IP. If this is a concern, use firewall rules to restrict access to only the Tailscale interface.</blockquote>

<h2>Accessing the Dashboard</h2>

<h3>From any device on your Tailscale network</h3>
<pre><code># Find the Tailscale IP of your server
tailscale ip -4

# Access the dashboard
http://100.x.x.x:5180</code></pre>

<h3>Using MagicDNS</h3>
<p>If you have MagicDNS enabled in your Tailscale admin console, you can use the machine name instead of IP:</p>
<pre><code># Example (replace 'macmini' with your machine's Tailscale hostname)
http://macmini:5180</code></pre>

<h3>From your phone</h3>
<ol>
	<li>Install the Tailscale app (iOS or Android)</li>
	<li>Sign in with the same account</li>
	<li>Open Safari/Chrome and navigate to <code>http://100.x.x.x:5180</code></li>
</ol>

<h2>MagicDNS Setup</h2>
<ol>
	<li>Go to the <strong>Tailscale admin console</strong> (login.tailscale.com/admin)</li>
	<li>Click <strong>DNS</strong> in the sidebar</li>
	<li>Enable <strong>MagicDNS</strong></li>
	<li>Your machines are now accessible by name (e.g., <code>macmini.tail12345.ts.net</code>)</li>
</ol>

<h2>Tailscale ACL Recommendations</h2>
<p>For additional security, configure ACLs so only specific devices can access the ops dashboard port:</p>

<pre><code>// tailscale ACL example (in admin console → Access Controls)
&#123;
  "acls": [
    // Allow all traffic between your devices (default)
    &#123;
      "action": "accept",
      "src": ["*"],
      "dst": ["*:*"]
    &#125;
  ]
&#125;</code></pre>

<p>For stricter access, limit dashboard port to specific users:</p>
<pre><code>&#123;
  "acls": [
    // Only admin can access ops dashboard
    &#123;
      "action": "accept",
      "src": ["user@example.com"],
      "dst": ["tag:server:5180"]
    &#125;
  ]
&#125;</code></pre>

<h2>Security Considerations</h2>
<ul>
	<li><strong>Tailscale IS the auth layer.</strong> Only authenticated devices on your Tailscale network can reach the dashboard. No additional login is needed.</li>
	<li>The dashboard has <strong>read-only access</strong> to the HandsOn production database.</li>
	<li>The dashboard's own database (ops.db) stores restart logs, error logs, and settings — not user-sensitive data.</li>
	<li>Never expose port 5180 through Cloudflare Tunnel or any public reverse proxy.</li>
	<li>If you want extra security, add basic auth via a simple middleware in <code>hooks.server.ts</code>.</li>
</ul>

<h3>Optional: Basic Auth</h3>
<p>If you want an extra layer of protection (e.g., shared Tailscale network):</p>
<pre><code>// src/hooks.server.ts
import type &#123; Handle &#125; from '@sveltejs/kit';

const BASIC_AUTH_USER = 'admin';
const BASIC_AUTH_PASS = 'your-password-here';

export const handle: Handle = async (&#123; event, resolve &#125;) => &#123;
  const auth = event.request.headers.get('authorization');
  if (!auth) &#123;
    return new Response('Unauthorized', &#123;
      status: 401,
      headers: &#123; 'WWW-Authenticate': 'Basic realm="HandsOn Ops"' &#125;
    &#125;);
  &#125;

  const [, encoded] = auth.split(' ');
  const decoded = atob(encoded);
  const [user, pass] = decoded.split(':');

  if (user !== BASIC_AUTH_USER || pass !== BASIC_AUTH_PASS) &#123;
    return new Response('Unauthorized', &#123; status: 401 &#125;);
  &#125;

  return resolve(event);
&#125;;</code></pre>

</DocPage>
