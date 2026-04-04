# HandsOn → Ops Dashboard Integration

## Files

- `ops-logger.ts` — Drop into HandsOn at `src/lib/server/ops-logger.ts`
- `post-restart.sh` — Run after PM2 restarts to log the event

## Setup

### 1. Add environment variable to HandsOn

```bash
# .env
OPS_DASHBOARD_URL=http://100.x.x.x:5180  # Your Tailscale IP + dashboard port
```

### 2. Copy the logger

```bash
cp integration/ops-logger.ts ../src/lib/server/ops-logger.ts
```

### 3. Add to hooks.server.ts

Add error logging to the handle hook:

```typescript
import { logError, logPerformance } from '$lib/server/ops-logger';

const handle: Handle = async ({ event, resolve }) => {
  const start = Date.now();
  try {
    const response = await resolve(event);

    // Log performance for API routes
    if (event.url.pathname.startsWith('/api/')) {
      logPerformance({
        endpoint: event.url.pathname,
        method: event.request.method,
        durationMs: Date.now() - start,
        statusCode: response.status,
        userId: event.locals.session?.user?.id,
      });
    }

    return response;
  } catch (error) {
    logError({
      userId: event.locals.session?.user?.id,
      endpoint: event.url.pathname,
      errorMessage: error instanceof Error ? error.message : String(error),
      stackTrace: error instanceof Error ? error.stack : undefined,
    });
    throw error;
  }
};
```

### 4. Add feature usage logging (optional)

In any endpoint where you want to track feature usage:

```typescript
import { logFeatureUsage } from '$lib/server/ops-logger';

// Example in ai-chat endpoint
logFeatureUsage({ userId: user.id, feature: 'ai_chat' });
```

### 5. Set up post-restart logging

```bash
chmod +x integration/post-restart.sh

# Test it
./integration/post-restart.sh manual
```

## Notes

- All logging is fire-and-forget with a 3-second timeout
- If the dashboard is down, HandsOn continues normally
- No data is lost if the dashboard is temporarily unavailable
