<script lang="ts">
	import DocPage from '$lib/components/DocPage.svelte';
</script>

<DocPage title="Cloud Deployment Guide">

<h2>1. Choosing a Provider</h2>
<p>HandsOn runs well on any Linux VPS. Recommended providers:</p>
<table>
	<thead><tr><th>Provider</th><th>Min Plan</th><th>Est. Cost</th><th>Notes</th></tr></thead>
	<tbody>
		<tr><td>DigitalOcean</td><td>Basic Droplet</td><td>$6/mo</td><td>Simple, good docs</td></tr>
		<tr><td>Linode (Akamai)</td><td>Nanode 1GB</td><td>$5/mo</td><td>Solid performance</td></tr>
		<tr><td>Hetzner</td><td>CX22</td><td>~$4/mo</td><td>Best value (EU-based)</td></tr>
		<tr><td>Vultr</td><td>Regular Cloud</td><td>$6/mo</td><td>Many locations</td></tr>
	</tbody>
</table>

<h3>Resource Requirements</h3>
<ul>
	<li><strong>CPU:</strong> 1 vCPU (sufficient for moderate traffic)</li>
	<li><strong>RAM:</strong> 1 GB minimum, 2 GB recommended</li>
	<li><strong>Disk:</strong> 25 GB minimum (SSD). More if expecting many photo/doc uploads</li>
	<li><strong>Bandwidth:</strong> 1 TB/month is typically enough</li>
</ul>

<h2>2. Server Setup (Ubuntu 22.04+)</h2>
<pre><code># Update system
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl git build-essential</code></pre>

<h2>3. Install Node.js</h2>
<pre><code># Install Node.js 20 LTS via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version  # v20.x.x
npm --version</code></pre>

<h2>4. Set Up a Non-Root User</h2>
<pre><code># Create user
sudo adduser handson
sudo usermod -aG sudo handson

# Switch to the new user
su - handson</code></pre>

<h2>5. Clone and Configure HandsOn</h2>
<pre><code># Clone repository
git clone https://github.com/NayNay615/handson.git
cd handson

# Install dependencies
npm install

# Create data directories
mkdir -p ~/handson-data/db
mkdir -p ~/handson-data/uploads/photos
mkdir -p ~/handson-data/uploads/documents
mkdir -p ~/handson-data/backups

# Create .env file
cp .env.example .env  # or create manually
nano .env  # Edit with your values</code></pre>

<p>Set <code>DATA_DIR=/home/handson/handson-data</code> in your <code>.env</code>.</p>

<h2>6. Build and Run with PM2</h2>
<pre><code># Install PM2 globally
sudo npm install -g pm2

# Build for production
npm run build

# Start with PM2
pm2 start ecosystem.config.cjs

# Save process list
pm2 save

# Set up auto-start on boot
pm2 startup systemd
# Run the command it outputs (with sudo)</code></pre>

<h2>7. Configure Cloudflare Tunnel</h2>
<p>Follow the <a href="/docs/cloudflare">Cloudflare Tunnel Setup Guide</a>. The steps are identical to the local deployment, just adjust the paths.</p>

<pre><code># Install cloudflared
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg > /dev/null
echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/cloudflared.list
sudo apt update && sudo apt install cloudflared

# Authenticate and create tunnel
cloudflared tunnel login
cloudflared tunnel create handson

# Configure (edit ~/.cloudflared/config.yml)
# Route DNS
cloudflared tunnel route dns handson handsonassets.com

# Add to PM2
pm2 start cloudflared --name cloudflare-tunnel -- tunnel run handson
pm2 save</code></pre>

<h2>8. SSL/Security Considerations</h2>
<ul>
	<li><strong>SSL:</strong> Cloudflare Tunnel handles SSL automatically. Set SSL mode to "Full" in Cloudflare dashboard</li>
	<li><strong>Firewall:</strong> Only SSH needs to be open. No inbound HTTP/HTTPS ports needed with Cloudflare Tunnel</li>
	<li><strong>SSH keys:</strong> Disable password auth and use SSH keys only</li>
	<li><strong>Updates:</strong> Enable unattended security updates: <code>sudo apt install unattended-upgrades</code></li>
</ul>

<pre><code># UFW firewall setup
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status</code></pre>

<h2>9. Monitoring and Maintenance</h2>
<pre><code># Check process status
pm2 status

# View logs
pm2 logs handson --lines 100

# Monitor CPU/memory
pm2 monit

# Check disk space
df -h</code></pre>

<h2>10. Automated Backups</h2>
<p>HandsOn backs up on every restart automatically. For additional safety, add a cron job:</p>
<pre><code># Edit crontab
crontab -e

# Add daily backup at 3 AM
0 3 * * * cp /home/handson/handson-data/db/handson.db /home/handson/handson-data/backups/daily-$(date +\%Y\%m\%d).db

# Add weekly full backup
0 4 * * 0 tar -czf /home/handson/handson-data/backups/weekly-$(date +\%Y\%m\%d).tar.gz /home/handson/handson-data/

# Cleanup backups older than 30 days
0 5 * * 0 find /home/handson/handson-data/backups/ -name "daily-*" -mtime +30 -delete</code></pre>

<blockquote>Estimated total hosting cost: $5-6/month for a basic VPS. Cloudflare Tunnel is free.</blockquote>

</DocPage>
