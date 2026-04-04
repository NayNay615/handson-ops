<script lang="ts">
	import DocPage from '$lib/components/DocPage.svelte';
</script>

<DocPage title="Cloudflare Tunnel Setup">

<h2>1. What is Cloudflare Tunnel?</h2>
<p>Cloudflare Tunnel (formerly Argo Tunnel) creates an encrypted, outbound-only connection from your server to Cloudflare's edge. This means you can expose your locally-hosted HandsOn instance to the internet without opening any inbound ports, no port forwarding, no firewall holes. Cloudflare handles SSL, DDoS protection, and caching automatically.</p>

<h2>2. Prerequisites</h2>
<ul>
	<li>A Cloudflare account (free tier works)</li>
	<li>A domain added to Cloudflare (e.g., <code>handsonassets.com</code>)</li>
	<li>The domain's nameservers pointed to Cloudflare</li>
	<li>HandsOn running locally on port 3000 (production) or 5174 (dev)</li>
</ul>

<h2>3. Install cloudflared CLI</h2>
<h3>macOS</h3>
<pre><code>brew install cloudflare/cloudflare/cloudflared</code></pre>

<h3>Linux (Debian/Ubuntu)</h3>
<pre><code># Add Cloudflare's GPG key
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg > /dev/null

# Add the repository
echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/cloudflared.list

# Install
sudo apt update && sudo apt install cloudflared</code></pre>

<h3>Verify installation</h3>
<pre><code>cloudflared --version</code></pre>

<h2>4. Authenticate and Create a Tunnel</h2>
<pre><code># Login to Cloudflare (opens browser)
cloudflared tunnel login

# Create a new tunnel
cloudflared tunnel create handson

# This creates a credentials file at:
# ~/.cloudflared/&lt;TUNNEL_ID&gt;.json</code></pre>

<p>Note the <strong>Tunnel ID</strong> — you'll need it for the config file.</p>

<h2>5. Configure the Tunnel</h2>
<p>Create the config file at <code>~/.cloudflared/config.yml</code>:</p>
<pre><code>tunnel: &lt;TUNNEL_ID&gt;
credentials-file: /Users/iris/.cloudflared/&lt;TUNNEL_ID&gt;.json

ingress:
  - hostname: handsonassets.com
    service: http://localhost:3000
  - hostname: www.handsonassets.com
    service: http://localhost:3000
  - service: http_status:404</code></pre>

<blockquote>The last <code>- service: http_status:404</code> is a required catch-all rule.</blockquote>

<h2>6. Set Up DNS Records</h2>
<pre><code># Create CNAME records pointing to the tunnel
cloudflared tunnel route dns handson handsonassets.com
cloudflared tunnel route dns handson www.handsonassets.com</code></pre>

<p>This creates CNAME records in Cloudflare DNS pointing to <code>&lt;TUNNEL_ID&gt;.cfargotunnel.com</code>.</p>

<h2>7. PM2 Configuration</h2>
<p>Add the tunnel to your PM2 ecosystem file so it starts automatically:</p>
<pre><code>// ecosystem.config.cjs
module.exports = &#123;
  apps: [
    &#123;
      name: 'handson',
      script: 'build/index.js',
      env: &#123;
        PORT: 3000,
        NODE_ENV: 'production',
        // ... other env vars
      &#125;
    &#125;,
    &#123;
      name: 'cloudflare-tunnel',
      script: 'cloudflared',
      args: 'tunnel run handson',
      autorestart: true,
      max_restarts: 10,
    &#125;
  ]
&#125;;</code></pre>

<pre><code># Start both with PM2
pm2 start ecosystem.config.cjs
pm2 save</code></pre>

<h2>8. Troubleshooting</h2>
<ul>
	<li><strong>Tunnel not connecting:</strong> Check <code>cloudflared tunnel info handson</code> and verify the credentials file exists</li>
	<li><strong>502 errors:</strong> HandsOn isn't running on the expected port. Check <code>pm2 status</code></li>
	<li><strong>DNS not resolving:</strong> Wait 5-10 minutes for DNS propagation. Verify with <code>dig handsonassets.com</code></li>
	<li><strong>SSL errors:</strong> Cloudflare handles SSL. Set SSL mode to "Full" in Cloudflare dashboard (SSL/TLS &gt; Overview)</li>
	<li><strong>Tunnel keeps restarting:</strong> Check logs with <code>pm2 logs cloudflare-tunnel</code></li>
</ul>

<h2>9. Check Tunnel Status</h2>
<pre><code># List all tunnels
cloudflared tunnel list

# Check specific tunnel info
cloudflared tunnel info handson

# View real-time logs
pm2 logs cloudflare-tunnel --lines 50</code></pre>

<h2>10. Rotate Credentials</h2>
<pre><code># Delete old tunnel (stops it first)
cloudflared tunnel delete handson

# Create new tunnel with same name
cloudflared tunnel create handson

# Update config.yml with new TUNNEL_ID
# Re-route DNS
cloudflared tunnel route dns handson handsonassets.com

# Restart
pm2 restart cloudflare-tunnel</code></pre>

</DocPage>
