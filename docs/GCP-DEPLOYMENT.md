# GCP Cloud Run Deployment Guide

## Complete Step-by-Step Tutorial

This guide provides everything needed to deploy The Assembler to Google Cloud Run with production-grade configuration.

## Prerequisites

### Local Setup
```bash
# 1. Install Google Cloud SDK
# macOS: brew install --cask google-cloud-sdk
# Ubuntu: curl https://sdk.cloud.google.com | bash
# Windows: Download from https://cloud.google.com/sdk/docs/install

# 2. Initialize gcloud
gcloud init

# 3. Authenticate
gcloud auth login

# 4. Install Docker
# macOS/Ubuntu: https://www.docker.com/products/docker-desktop
```

### GCP Setup
1. Create a GCP project: https://console.cloud.google.com
2. Enable billing (required for Cloud Run)
3. Note your PROJECT_ID

## Deployment Steps

### Step 1: Prepare Environment

```bash
# Set variables (replace with your values)
export PROJECT_ID="your-gcp-project-id"
export GEMINI_API_KEY="your-gemini-api-key-from-ai.google.dev"
export REGION="asia-south1"

# Set as default project
gcloud config set project $PROJECT_ID
```

### Step 2: Enable Required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  container.googleapis.com
```

**What these do:**
- `run.googleapis.com` - Cloud Run service
- `artifactregistry.googleapis.com` - Container registry
- `cloudbuild.googleapis.com` - Build automation
- `secretmanager.googleapis.com` - API key storage

### Step 3: Set Up Artifact Registry

```bash
# Create Docker repository
gcloud artifacts repositories create assembler-repo \
  --repository-format=docker \
  --location=$REGION \
  --description="The Assembler - Resume Optimization"

# Verify creation
gcloud artifacts repositories list --location=$REGION
```

### Step 4: Configure Docker Authentication

```bash
# Authenticate Docker with GCP
gcloud auth configure-docker $REGION-docker.pkg.dev

# Verify connection
docker ps (should work without errors)
```

### Step 5: Build Docker Image

```bash
cd /path/to/agentic\ experiement\ 101

# Build with tag
docker build -t $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest .

# Verify build
docker images | grep assembler
```

**Expected output:**
```
REPOSITORY                                                TAG        IMAGE ID      CREATED      SIZE
asia-south1-docker.pkg.dev/YOUR_PROJECT/assembler-repo/assembler  latest     abc123def45   2 minutes ago   500MB
```

### Step 6: Push Image to Artifact Registry

```bash
# Push image
docker push $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest

# Verify
gcloud artifacts docker images list $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo
```

**Expected output:**
```
IMAGE
asia-south1-docker.pkg.dev/YOUR_PROJECT/assembler-repo/assembler
```

### Step 7: Store API Key in Secret Manager

```bash
# Create secret
echo -n "$GEMINI_API_KEY" | \
  gcloud secrets create gemini-api-key \
  --data-file=- \
  --replication-policy="automatic"

# List secrets
gcloud secrets list
```

### Step 8: Deploy to Cloud Run

**Option A: Command Line**

```bash
gcloud run deploy assembler \
  --image=$REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest \
  --platform=managed \
  --region=$REGION \
  --allow-unauthenticated \
  --memory=2Gi \
  --cpu=2 \
  --timeout=3600 \
  --concurrency=80 \
  --max-instances=100 \
  --update-secrets=NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest

# Wait for deployment to complete...
# This takes 2-3 minutes
```

**Option B: Using cloudbuild.yaml**

```bash
gcloud run deploy assembler \
  --source . \
  --region=$REGION \
  --config=cloudbuild.yaml
```

### Step 9: Verify Deployment

```bash
# Get service URL
SERVICE_URL=$(gcloud run services describe assembler \
  --platform=managed \
  --region=$REGION \
  --format='value(status.url)')

echo "Service URL: $SERVICE_URL"

# Check service status
gcloud run services describe assembler --region=$REGION

# View recent logs
gcloud run services logs read assembler --limit=50 --region=$REGION
```

### Step 10: Test the Deployment

```bash
# Get service URL
SERVICE_URL=$(gcloud run services describe assembler \
  --platform=managed \
  --region=$REGION \
  --format='value(status.url)')

# Test the API
curl -X POST "$SERVICE_URL/api/optimize" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "currentRole": "Software Engineer",
    "summary": "5 years of cloud development"
  }' \
  | head -20  # Show first 20 lines of response

# Expected: Streaming JSON responses with agent messages
```

## Production Configuration

### Auto-Scaling

```bash
# Current settings (from deploy command)
--concurrency=80      # Requests per instance
--max-instances=100   # Maximum instances to create
```

For different traffic patterns:

**Low Traffic** (< 100 requests/day):
```bash
--concurrency=50 --max-instances=5
```

**Medium Traffic** (1000 requests/day):
```bash
--concurrency=80 --max-instances=50  # Current default
```

**High Traffic** (10,000+ requests/day):
```bash
--concurrency=100 --max-instances=200
```

### Memory & CPU

Current: `--memory=2Gi --cpu=2`

Adjust based on agent processing needs:

```bash
# Light load (< 30 agents/hour)
--memory=1Gi --cpu=1

# Standard (> 50 agents/hour)
--memory=2Gi --cpu=2

# Heavy (> 200 agents/hour)
--memory=4Gi --cpu=4
```

### Timeout

Current: `--timeout=3600` (1 hour)

Adjust for optimization time:
```bash
# Fast path only
--timeout=600   # 10 minutes

# Standard with retries
--timeout=3600  # 1 hour (recommended)

# Multiple retries allowed
--timeout=7200  # 2 hours
```

## Monitoring & Logging

### View Logs

```bash
# Real-time logs
gcloud run services logs read assembler \
  --region=$REGION \
  --follow=true

# Search for errors
gcloud run services logs read assembler \
  --region=$REGION \
  --limit=100 | grep ERROR

# View specific time range
gcloud run services logs read assembler \
  --region=$REGION \
  --limit=100 \
  --start-time="2024-01-01T00:00:00Z" \
  --end-time="2024-01-02T00:00:00Z"
```

### Set Up Alerts

```bash
# Create alert policy for high error rate
gcloud alpha monitoring policies create \
  --notification-channels=CHANNEL_ID \
  --display-name="Assembler High Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-threshold-value=5 \
  --condition-threshold-comparator=COMPARISON_GT
```

### Cloud Monitoring Dashboard

```bash
# View metrics
gcloud monitoring dashboards list

# Create custom dashboard (via Console)
# https://console.cloud.google.com/monitoring/dashboards
```

## Updating Deployment

### Update Docker Image

```bash
# 1. Update code
# 2. Build new image
docker build -t $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest .

# 3. Push
docker push $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest

# 4. Deploy
gcloud run deploy assembler \
  --image=$REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest \
  --region=$REGION
```

### Update Environment Variables

```bash
# Update API key
gcloud secrets versions add gemini-api-key \
  --data-file=- \
  <<< "$NEW_API_KEY"

# Deploy uses latest secret version automatically
```

### Update Configuration

```bash
# Change memory/CPU
gcloud run deploy assembler \
  --memory=4Gi \
  --cpu=4 \
  --region=$REGION

# Change timeout
gcloud run deploy assembler \
  --timeout=7200 \
  --region=$REGION
```

## Security Configuration

### Add Authentication

```bash
# Make service private (authenticated access only)
gcloud run deploy assembler \
  --no-allow-unauthenticated \
  --region=$REGION

# Grant access to specific users
gcloud run services add-iam-policy-binding assembler \
  --member=user:user@example.com \
  --role=roles/run.invoker \
  --region=$REGION

# Grant access to service account
gcloud run services add-iam-policy-binding assembler \
  --member=serviceAccount:sa@PROJECT_ID.iam.gserviceaccount.com \
  --role=roles/run.invoker \
  --region=$REGION
```

### Configure CORS (if calling from web)

```bash
 Backend handles CORS in API routes:
```typescript
headers: {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}
```

### Add Custom Domain

```bash
# Via Cloud Run console:
# 1. Go to Cloud Run service
# 2. Click "Manage Custom Domains"
# 3. Add domain
# 4. Update DNS records
```

## Cost Optimization

### Estimate Costs

```bash
# Get current metrics
gcloud run services describe assembler \
  --region=$REGION \
  --format='value(status.traffic[0].latestRevision)'

# View Cloud Billing
# https://console.cloud.google.com/billing
```

### Reduce Costs

1. **Reduce max-instances**:
   ```bash
   --max-instances=20  # from 100
   ```

2. **Reduce memory** if sufficient:
   ```bash
   --memory=1Gi  # from 2Gi
   ```

3. **Cache results** in Cloud Storage:
   ```bash
   # Implement if many duplicate optimizations
   ```

4. **Use lower concurrency**:
   ```bash
   --concurrency=50  # from 80
   ```

## Troubleshooting

### Deployment Fails

```bash
# Check build logs
gcloud run deploy assembler --source . --region=$REGION \
  --verbose

# Check service status
gcloud run services describe assembler --region=$REGION

# View recent errors
gcloud run services logs read assembler \
  --limit=50 \
  --region=$REGION
```

### API Key Not Working

```bash
# Verify secret exists
gcloud secrets list

# Check secret value (last 10 chars)
gcloud secrets versions access latest --secret="gemini-api-key" | tail -c 10

# Update deployment
gcloud run deploy assembler \
  --update-secrets=NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest \
  --region=$REGION
```

### Service Timeout

```bash
# Increase timeout
gcloud run deploy assembler \
  --timeout=7200 \
  --region=$REGION

# Check logs for slow operations
gcloud run services logs read assembler \
  --region=$REGION | grep "duration"
```

### High Memory Usage

```bash
# Monitor memory
gcloud monitoring time-series list \
  --filter='resource.type="cloud_run_revision" AND metric.type="run.googleapis.com/instance_memory_utilization"'

# Increase memory
gcloud run deploy assembler \
  --memory=4Gi \
  --region=$REGION
```

## Cleanup

### Remove Deployment

```bash
# Delete Cloud Run service
gcloud run services delete assembler --region=$REGION

# Delete Docker images
gcloud artifacts docker images delete \
  $REGION-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest

# Delete repository
gcloud artifacts repositories delete assembler-repo \
  --location=$REGION

# Delete secrets
gcloud secrets delete gemini-api-key
```

### Delete Project (Only if needed)

```bash
gcloud projects delete $PROJECT_ID
```

## Support Commands

```bash
# Get service URL
gcloud run services describe assembler \
  --platform=managed \
  --region=$REGION \
  --format='value(status.url)'

# Get service status
gcloud run services describe assembler --region=$REGION

# List all services
gcloud run services list --region=$REGION

# Get regional quotas
gcloud compute project-info describe --project=$PROJECT_ID

# Monitor real-time requests
gcloud run services logs read assembler --region=$REGION --follow
```

---

**For more help**: `gcloud run deploy --help`
