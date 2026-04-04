<script lang="ts">
	import DocPage from '$lib/components/DocPage.svelte';
</script>

<DocPage title="Local Deployment Guide">

<h2>1. Prerequisites</h2>
<ul>
	<li><strong>Node.js</strong> v18 or later (<code>node --version</code>)</li>
	<li><strong>npm</strong> (comes with Node.js)</li>
	<li><strong>git</strong> (<code>git --version</code>)</li>
	<li><strong>PM2</strong> process manager (<code>npm install -g pm2</code>)</li>
</ul>

<h2>2. Clone the Repository</h2>
<pre><code>git clone https://github.com/NayNay615/handson.git
cd handson</code></pre>

<h2>3. Install Dependencies</h2>
<pre><code>npm install</code></pre>

<h2>4. Environment Variables</h2>
<p>Create a <code>.env</code> file in the project root (or run <code>node scripts/seed-dev.cjs</code> which creates one with placeholders):</p>
<pre><code># Authentication (required for production)
AUTH_SECRET=&lt;random-32-char-string&gt;
AUTH_TRUST_HOST=true

# Google OAuth
AUTH_GOOGLE_ID=&lt;your-google-client-id&gt;
AUTH_GOOGLE_SECRET=&lt;your-google-client-secret&gt;

# Discord OAuth
AUTH_DISCORD_ID=&lt;your-discord-client-id&gt;
AUTH_DISCORD_SECRET=&lt;your-discord-client-secret&gt;

# Email auth (nodemailer)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=&lt;your-email&gt;
EMAIL_SERVER_PASSWORD=&lt;app-password&gt;
EMAIL_FROM=HandsOn &lt;noreply@handsonassets.com&gt;

# AI
GEMINI_API_KEY=&lt;your-gemini-api-key&gt;

# Affiliate
AFFILIATE_AMAZON_TAG=handson04d-20

# Data directory (production)
DATA_DIR=/Users/iris/handson-data</code></pre>

<h2>5. Database Setup</h2>
<p>The database is created automatically on first startup. The <code>DATA_DIR</code> environment variable controls where data is stored.</p>
<pre><code># For development (uses ./data/ by default)
node scripts/seed-dev.cjs

# For production, create the data directory
mkdir -p /Users/iris/handson-data/db
mkdir -p /Users/iris/handson-data/uploads/photos
mkdir -p /Users/iris/handson-data/uploads/documents
mkdir -p /Users/iris/handson-data/backups</code></pre>

<h2>6. Build for Production</h2>
<pre><code>npm run build</code></pre>
<p>This outputs to the <code>build/</code> directory using <code>@sveltejs/adapter-node</code>.</p>

<h2>7. Run with PM2</h2>
<pre><code># Start with the ecosystem file
pm2 start ecosystem.config.cjs

# Or start manually
pm2 start build/index.js --name handson -- --port 3000

# Save process list for auto-restart on reboot
pm2 save

# Set up PM2 to start on system boot
pm2 startup</code></pre>

<h2>8. Cloudflare Tunnel</h2>
<p>See the <a href="/docs/cloudflare">Cloudflare Tunnel Setup Guide</a> for exposing your local instance to the internet.</p>

<h2>9. Updating the App</h2>
<pre><code># Pull latest changes
cd /path/to/handson
git pull origin main

# Install any new dependencies
npm install

# Rebuild
npm run build

# Restart the process
pm2 restart handson</code></pre>

<p>The database automatically backs up before running any new migrations on startup.</p>

<h2>10. Backup Procedures</h2>
<h3>Automatic Backups</h3>
<p>HandsOn automatically creates a database backup on every application startup. The last 10 backups are retained in <code>DATA_DIR/backups/</code>.</p>

<h3>Manual Backup</h3>
<pre><code># Copy the database file
cp /Users/iris/handson-data/db/handson.db /Users/iris/handson-data/backups/manual-$(date +%Y%m%d-%H%M%S).db

# Or backup the entire data directory
tar -czf handson-backup-$(date +%Y%m%d).tar.gz /Users/iris/handson-data/</code></pre>

<h3>Restore from Backup</h3>
<pre><code># Stop HandsOn first
pm2 stop handson

# Copy backup over current database
cp /Users/iris/handson-data/backups/&lt;backup-file&gt;.db /Users/iris/handson-data/db/handson.db

# Restart
pm2 restart handson</code></pre>

</DocPage>
