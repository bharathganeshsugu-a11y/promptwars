# Security & Best Practices Guide

## 🔐 Security Overview

The Assembler implements security at multiple layers:

1. **Input Validation** - Sanitize AllData before processing
2. **API Authentication** - Secure endpoint access
3. **Secret Management** - Store API keys safely
4. **Error Handling** - Don't expose sensitive information
5. **Data Encryption** - In transit and at rest

## Input Validation & Sanitization

### Current Implementation

```typescript
// src/app/api/optimize/route.ts

// 1. Type checking
if (!resumeData || typeof resumeData !== "object") {
  return NextResponse.json(
    { error: "Invalid request payload" },
    { status: 400 }
  );
}

// 2. Size validation (prevents DoS)
const dataString = JSON.stringify(resumeData);
if (dataString.length > 100000) {  // 100KB limit
  return NextResponse.json(
    { error: "Payload exceeds maximum size" },
    { status: 413 }
  );
}
```

### Adding Custom Validation

```typescript
// Create src/lib/validation.ts
import { z } from 'zod';

export const ResumeDataSchema = z.object({
  fullName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  headline: z.string().optional(),
  currentRole: z.string().optional(),
  yearsExperience: z.number().min(0).max(70).optional(),
  summary: z.string().max(1000).optional(),
  skills: z.array(z.string()).optional(),
});

export type ResumeData = z.infer<typeof ResumeDataSchema>;

// Usage in API route
try {
  const parsed = ResumeDataSchema.parse(resumeData);
  // Proceed with validated data
} catch (error) {
  return NextResponse.json(
    { error: "Validation failed" },
    { status: 400 }
  );
}
```

## API Key Management

### Local Development

```bash
# .env.local (NEVER commit this)
NEXT_PUBLIC_GEMINI_API_KEY=sk-proj-xxx...

# Or use .env.local.example for documentation
# NEXT_PUBLIC_GEMINI_API_KEY=your_key_here
```

### Production Deployment

```bash
# Store in GCP Secret Manager
gcloud secrets create gemini-api-key \
  --data-file=- \
  <<< "$API_KEY"

# Deploy with secret
gcloud run deploy assembler \
  --update-secrets=NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest
```

### Rotation Strategy

```bash
# Create new version
gcloud secrets versions add gemini-api-key \
  --data-file=- \
  <<< "$NEW_API_KEY"

# Monitor old version usage
gcloud logging read "protoPayload.request.secret_id=gemini-api-key" \
  --limit=10

# Delete old versions after safe period
gcloud secrets versions destroy OLD_VERSION_ID \
  --secret="gemini-api-key"
```

### Least Privilege Access

```bash
# Create service account with minimal permissions
gcloud iam service-accounts create assembler-sa \
  --display-name="The Assembler Service Account"

# Grant only necessary roles
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member=serviceAccount:assembler-sa@$PROJECT_ID.iam.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor

# Use service account in Cloud Run
gcloud run deploy assembler \
  --service-account=assembler-sa@$PROJECT_ID.iam.gserviceaccount.com
```

## Authentication & Authorization

### Option 1: Public API (Current)

```typescript
// src/app/api/optimize/route.ts
// No authentication required - public access

// Mitigate with rate limiting
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, "1 h"),
});

export async function POST(request: NextRequest) {
  const limit = await ratelimit.limit("api");
  if (!limit.success) {
    return new Response('Rate limit exceeded', { status: 429 });
  }
  // Process request
}
```

### Option 2: API Key Authentication

```typescript
// src/app/api/optimize/route.ts
export async function POST(request: NextRequest) {
  // Validate API key
  const apiKey = request.headers.get('X-API-Key');
  
  if (!apiKey || apiKey !== process.env.API_KEY_PRODUCTION) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  // Process request
}
```

### Option 3: OAuth 2.0 (JWT Tokens)

```typescript
// src/lib/auth.ts
import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function verifyAuth(token: string) {
  try {
    const verified = await jwtVerify(token, secret);
    return verified.payload;
  } catch (err) {
    return null;
  }
}

// src/app/api/optimize/route.ts
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const payload = await verifyAuth(token);
  if (!payload) {
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401 }
    );
  }

  // Process request
}
```

## CORS Configuration

### Current Setup

```typescript
// src/app/api/optimize/route.ts
return new NextResponse(stream, {
  headers: {
    "Access-Control-Allow-Origin": "*",  // Allow all origins
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  },
});
```

### Restrictive Setup (Production)

```typescript
const ALLOWED_ORIGINS = [
  'https://theassembler.com',
  'https://app.theassembler.com',
];

const origin = request.headers.get('origin');
if (!ALLOWED_ORIGINS.includes(origin || '')) {
  return new Response('CORS forbidden', { status: 403 });
}

return new NextResponse(stream, {
  headers: {
    "Access-Control-Allow-Origin": origin!,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  },
});
```

## XSS Prevention

### Current Protection

```typescript
// src/app/api/generate-pdf/route.ts
// String validation prevents injection
const fullName = String(resumeData.fullName || "").substring(0, 100);
const email = String(resumeData.email || "").substring(0, 100);
```

### Enhanced Protection

```typescript
// src/lib/sanitize.ts
import DOMPurify from 'isomorphic-dompurify';

export function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });
}

// Usage
const cleanName = sanitizeInput(resumeData.fullName);
```

## Rate Limiting

### IP-Based Rate Limiting

```typescript
// Install: npm install @upstash/ratelimit @upstash/redis
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, "1 h"),
  ephemeralCache: new Map(),
});

export async function POST(request: NextRequest) {
  const ip = request.ip || "127.0.0.1";
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
  }

  // Process request
}
```

### User-Based Rate Limiting

```typescript
// Extract user ID from JWT token
const userId = payload.sub;  // Subject claim
const { success } = await ratelimit.limit(`user:${userId}`);
```

## Error Handling

### Never Expose Internal Details

```typescript
// ❌ BAD - Exposes too much
catch (error) {
  console.log('Database error:', error.message);
  return NextResponse.json(
    { error: error.message },  // Reveals internals
    { status: 500 }
  );
}

// ✅ GOOD - Generic message
catch (error) {
  console.error('API Error:', error);
  return NextResponse.json(
    { error: "An error occurred processing your request" },
    { status: 500 }
  );
}
```

### Logging for Debugging

```typescript
-// src/lib/logger.ts
export function logError(context: string, error: any) {
  const errorInfo = {
    context,
    message: error?.message || 'Unknown error',
    timestamp: new Date().toISOString(),
    // Don't log full error object (could contain sensitive data)
  };
  
  console.error(JSON.stringify(errorInfo));
  
  // Send to external service (e.g., Sentry)
  if (process.env.SENTRY_DSN) {
    // Report to Sentry
  }
}
```

## Data Encryption

### In Transit

```typescript
// Automatically handled by HTTPS
// Cloud Run enforces HTTPS only
// All data encrypted with TLS 1.3+
```

### At Rest

```bash
# Cloud Storage encryption (automatic)
gsutil encryption set gs://bucket-name

# Firestore encryption (always on)
# Data encrypted with Google-managed keys

# Cloud SQL with encryption
gcloud sql instances create \
  --database-version=POSTGRES_15 \
  --storage-auto-increase \
  --encryption-key=projects/PROJECT_ID/locations/global/keyRings/RING/cryptoKeys/KEY
```

## Audit Logging

### Enable GCP Audit Logs

```bash
# Cloud Run activity
gcloud logging read "resource.type=cloud_run_revision" \
  --limit=50

# Filter by error
gcloud logging read "resource.type=cloud_run_revision AND severity=ERROR" \
  --limit=50

# Export to BigQuery for analysis
gcloud logging sinks create cloud-run-sink \
  bigquery.googleapis.com/projects/PROJECT_ID/datasets/logs \
  --log-filter='resource.type=cloud_run_revision'
```

## Compliance Checklist

- [ ] API keys stored in Secret Manager
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose internals
- [ ] HTTPS/TLS enforced
- [ ] Rate limiting implemented
- [ ] Audit logs enabled
- [ ] CORS configured appropriately
- [ ] Authentication method chosen
- [ ] Service account with minimal permissions
- [ ] Regular security updates scheduled
- [ ] Incident response plan documented
- [ ] Data retention policy defined

## Regular Maintenance

### Weekly
- Monitor error rates in logs
- Check rate limiting stats
- Verify API health

###Monthly
- Review access logs
- Rotate API keys
- Update dependencies (`npm audit fix`)
- Test backups

### Quarterly
- Security audit
- Penetration testing
- Review permissions
- Update documentation

## Incident Response

### If API Key Compromised

```bash
# 1. Immediately disable old key
gcloud secrets versions destroy OLD_VERSION \
  --secret="gemini-api-key"

# 2. Create new key
gcloud secrets versions add gemini-api-key \
  --data-file=- \
  <<< "$NEW_KEY"

# 3. Update deployment
gcloud run deploy assembler \
  --update-secrets=NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest \
  --region=asia-south1

# 4. Review logs
gcloud logging read "resource.service=gemini.googleapis.com" \
  --start-time="2 hours ago"
```

### If Service Compromised

```bash
# 1. Scale down instances
gcloud run deploy assembler --max-instances=1

# 2. Investigate logs
gcloud run services logs read assembler --limit=500

# 3. Restore from backup if needed
# 4. Update secret and redeploy
# 5. Scale back up
```

---

**Remember**: Security is not a destination, but a continuous journey. 🔐
