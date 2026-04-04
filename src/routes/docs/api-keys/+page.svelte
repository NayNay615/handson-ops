<script lang="ts">
	import DocPage from '$lib/components/DocPage.svelte';
</script>

<DocPage title="API Keys Reference">

<h2>Google AI (Gemini)</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>All AI features: chat, autofill, receipt scanning, part suggestions, VIN specs</td></tr>
		<tr><td><strong>Model</strong></td><td>Gemini 2.5 Flash</td></tr>
		<tr><td><strong>Env variable</strong></td><td><code>GEMINI_API_KEY</code></td></tr>
		<tr><td><strong>Pricing</strong></td><td>$0.15/1M input tokens, $0.60/1M output tokens (as of 2025)</td></tr>
		<tr><td><strong>Free tier</strong></td><td>Yes — generous free tier for development</td></tr>
	</tbody>
</table>

<h3>How to get the key</h3>
<ol>
	<li>Go to <strong>Google AI Studio</strong> (aistudio.google.com)</li>
	<li>Sign in with your Google account</li>
	<li>Click "Get API key" in the left sidebar</li>
	<li>Create an API key (or use existing one)</li>
	<li>Copy and add to <code>.env</code></li>
</ol>

<h3>Test the key</h3>
<pre><code>curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '&#123;"contents":[&#123;"parts":[&#123;"text":"Say hello"&#125;]&#125;]&#125;'</code></pre>

<h3>Endpoints using this key</h3>
<ul>
	<li><code>/api/ai-chat</code> — Main conversational AI</li>
	<li><code>/api/ai-autofill</code> — Asset creation auto-fill (+ Google Search grounding)</li>
	<li><code>/api/ai-ask</code> — Spec lookups (+ Google Search grounding)</li>
	<li><code>/api/ai-service</code> — Work entry pre-fill</li>
	<li><code>/api/ai-import</code> — Import from notes/screenshots</li>
	<li><code>/api/ai-add-info</code> — Add info to existing asset</li>
	<li><code>/api/scan-receipt</code> — Receipt/invoice parsing</li>
	<li><code>/api/find-parts</code> — Part recommendations (+ Google Search grounding)</li>
	<li><code>/api/ai-command</code> — NLP command parser</li>
	<li><code>/api/vin</code> — VIN decoder (optional Gemini for specs)</li>
	<li><code>/api/ai-merge-assets</code> — Asset merge logic</li>
</ul>

<hr />

<h2>Google OAuth</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>User authentication ("Sign in with Google")</td></tr>
		<tr><td><strong>Env variables</strong></td><td><code>AUTH_GOOGLE_ID</code>, <code>AUTH_GOOGLE_SECRET</code></td></tr>
		<tr><td><strong>Pricing</strong></td><td>Free</td></tr>
	</tbody>
</table>

<h3>How to get credentials</h3>
<ol>
	<li>Go to <strong>Google Cloud Console</strong> (console.cloud.google.com)</li>
	<li>Create a project (or select existing)</li>
	<li>Go to APIs & Services → Credentials</li>
	<li>Click "Create Credentials" → "OAuth client ID"</li>
	<li>Application type: Web application</li>
	<li>Authorized redirect URIs: <code>https://handsonassets.com/auth/callback/google</code></li>
	<li>Copy Client ID and Client Secret</li>
</ol>

<hr />

<h2>Discord OAuth</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>User authentication ("Sign in with Discord")</td></tr>
		<tr><td><strong>Env variables</strong></td><td><code>AUTH_DISCORD_ID</code>, <code>AUTH_DISCORD_SECRET</code></td></tr>
		<tr><td><strong>Pricing</strong></td><td>Free</td></tr>
	</tbody>
</table>

<h3>How to get credentials</h3>
<ol>
	<li>Go to <strong>Discord Developer Portal</strong> (discord.com/developers)</li>
	<li>Create a new application</li>
	<li>Go to OAuth2 → General</li>
	<li>Add redirect: <code>https://handsonassets.com/auth/callback/discord</code></li>
	<li>Copy Client ID and Client Secret</li>
</ol>

<hr />

<h2>Email (Nodemailer)</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>Magic link email authentication</td></tr>
		<tr><td><strong>Env variables</strong></td><td><code>EMAIL_SERVER_HOST</code>, <code>EMAIL_SERVER_PORT</code>, <code>EMAIL_SERVER_USER</code>, <code>EMAIL_SERVER_PASSWORD</code>, <code>EMAIL_FROM</code></td></tr>
		<tr><td><strong>Pricing</strong></td><td>Free (Gmail app passwords) or use a service like Resend/SendGrid</td></tr>
	</tbody>
</table>

<h3>Gmail setup</h3>
<ol>
	<li>Enable 2FA on your Google account</li>
	<li>Go to myaccount.google.com → Security → App passwords</li>
	<li>Generate an app password for "Mail"</li>
	<li>Use <code>smtp.gmail.com</code> port <code>587</code></li>
</ol>

<hr />

<h2>NHTSA vPIC API</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>VIN decoding (vehicle identification)</td></tr>
		<tr><td><strong>Env variable</strong></td><td>None — no API key needed</td></tr>
		<tr><td><strong>Pricing</strong></td><td>Free, public API</td></tr>
		<tr><td><strong>Rate limits</strong></td><td>None documented, but be reasonable</td></tr>
	</tbody>
</table>

<h3>Test</h3>
<pre><code>curl "https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/1GCUYDED5KZ123456?format=json"</code></pre>

<hr />

<h2>Auth.js Secret</h2>
<table>
	<tbody>
		<tr><td><strong>Used for</strong></td><td>Signing session cookies and tokens</td></tr>
		<tr><td><strong>Env variable</strong></td><td><code>AUTH_SECRET</code></td></tr>
	</tbody>
</table>

<h3>Generate</h3>
<pre><code>openssl rand -base64 32</code></pre>

<hr />

<h2>New Instance Checklist</h2>
<ol>
	<li>Generate <code>AUTH_SECRET</code> (random 32-char string)</li>
	<li>Set up <code>GEMINI_API_KEY</code> from Google AI Studio</li>
	<li>Configure Google OAuth (<code>AUTH_GOOGLE_ID</code>, <code>AUTH_GOOGLE_SECRET</code>)</li>
	<li>Configure Discord OAuth (<code>AUTH_DISCORD_ID</code>, <code>AUTH_DISCORD_SECRET</code>)</li>
	<li>Set up email sending (<code>EMAIL_SERVER_*</code>)</li>
	<li>Set <code>AUTH_TRUST_HOST=true</code></li>
	<li>Set <code>DATA_DIR</code> to your production data path</li>
	<li>Set <code>AFFILIATE_AMAZON_TAG</code> for affiliate revenue</li>
	<li>Start the app and verify each auth provider works</li>
	<li>Test an AI feature to verify the Gemini key works</li>
</ol>

</DocPage>
