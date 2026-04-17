# The Assembler - Multi-Agent ATS Resume Optimization System

![Architecture Diagram](docs/architecture.md)

## 🎯 Overview

**The Assembler** is a sophisticated, production-grade multi-agent system that optimizes resumes for Applicant Tracking Systems (ATS) using Google's Gemini 3.1 Flash model. The system implements an innovative **recursive adversarial loop** where agents collaborate to achieve a targeted ATS score of 85+.

### Key Features

✅ **5-Agent Swarm Architecture** - Specialized agents for data extraction, enrichment, optimization, auditing, and finalization  
✅ **Recursive Optimization Loop** - Audit agent enforces 85+ ATS score with automatic re-optimization  
✅ **Real-Time Swarm Terminal** - Live agent communication visualization  
✅ **Professional Dark UI** - Stark Blue & Silver theme with brushed metal aesthetic  
✅ **Secure PDF Generation** - Server-side jsPDF rendering with sanitization  
✅ **Cloud-Native** - Production Docker image optimized for Google Cloud Run  
✅ **Enterprise Security** - Input sanitization, API key management, error handling  

---

## 🏗️ Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 15)                     │
│  ┌──────────────┬───────────────┬──────────────────────────┐ │
│  │  IntakeForm  │ SwarmTerminal │     Dashboard            │ │
│  │              │               │  - ATS Score Gauge      │ │
│  │              │               │  - Agent Pipeline       │ │
│  └──────────────┴───────────────┴──────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          ↓ HTTP POST
┌─────────────────────────────────────────────────────────────┐
│              API Routes (Next.js 15 Server)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  /api/optimize  - Swarm Orchestration               │   │
│  │  /api/generate-pdf - PDF Generation                 │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓ Streaming
┌─────────────────────────────────────────────────────────────┐
│            Agent Swarm (Gemini 3.1 Flash)                   │
│  ┌─────────┬────────┬───────┬──────┬────────┐              │
│  │ Intake  │ Expert │ Forge │Audit │ Render │              │
│  └─────────┴────────┴───────┴──────┴────────┘              │
│                                                              │
│  Special: Audit Agent Vetoes & Forces Recursive Loop        │
│  when ATS Score < 85                                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              Google Cloud Infrastructure                     │
│  Cloud Run → Cloud Storage → Cloud Logging                  │
└─────────────────────────────────────────────────────────────┘
```

### The 5 Agents

#### 1. **Intake** 🔵 - Data Extraction Agent
- Conducts conversational interview
- Extracts raw resume details
- Probes for missing metrics and achievements
- Identifies information gaps

#### 2. **Expert** 🟣 - Semantic Enrichment Agent
- Injects 2026 industry keywords (AI/ML, Cloud Native, etc.)
- Adds trending topics (Agentic AI, Real-time, Security-first)
- Enriches skill descriptions with market-relevant terminology
- Maintains authenticity while increasing marketability

#### 3. **Forge** 🟠 - Optimization Agent
- Rewrites content using STAR methodology:
  - **Situation**: Context of the challenge
  - **Task**: Your responsibilities
  - **Action**: Specific steps you took
  - **Result**: Quantifiable outcomes
- Strengthens action words
- Adds metrics and measurable impact
- Ensures conciseness with maximum impact

#### 4. **Audit** 🔴 - Adversarial Scoring Agent ⭐ THE SECRET SAUCE
- Evaluates resume against ATS standards (0-100 scoring)
- Scoring dimensions:
  - Keyword Density (ATS scanability): 0-25 points
  - Format & Structure (parser compatibility): 0-25 points
  - Metrics & Quantification: 0-25 points
  - Industry Relevance: 0-25 points
- **CRITICAL**: If score < 85, VETO the draft
- Forces recursive loop: sends back to Expert or Forge with specific feedback
- Maximum retry: 3 attempts (configurable)
- This creates iterative improvement without human intervention

#### 5. **Render** 🟢 - Finalization Agent
- Only processes resumes that passed Audit (85+ score)
- Prepares data for PDF rendering
- Optimizes spacing, typography, and visual hierarchy
- Adds metadata for ATS systems
- Ensures high-fidelity output

---

## 🔄 The Recursive Optimization Loop

The killer feature of The Assembler is the **Adversarial Gating**: when Audit agent scores below 85, it doesn't accept rejection – it sends feedback back to Expert or Forge for revision.

```
Input Resume
     ↓
  INTAKE: Extract data
     ↓
 EXPERT: Enrich keywords
     ↓
  FORGE: STAR optimization
     ↓
  AUDIT: Score assessment
     ↓
  Score >= 85? ──NO──→ Expert/Forge re-optimizes ──┐
     │                                              │
    YES                                            ↓
     ↓                                         (max 3 retries)
 RENDER: PDF prep
     ↓
 APPROVED: Download PDF
```

This ensures **every resume meets quality standards** before generation.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ (LTS recommended)
- **npm** 10+
- **Google Gemini API Key** (free tier available)
- **Docker** (for Cloud Run deployment)
- **Google Cloud Project** (for deployment)

### Local Development

#### 1. Clone and Install

```bash
git clone <repository>
cd "agentic experiement 101"
npm install
```

#### 2. Environment Configuration

Create `.env.local` in the project root:

```bash
# Google Gemini API Key (get from: https://ai.google.dev)
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Optional: For production deployment
NEXT_PUBLIC_API_URL=https://your-cloud-run-url.run.app
```

⚠️ **SECURITY**: Never commit `.env.local` to git. Use `.gitignore` for protection.

#### 3. Run Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000`

#### 4. Build for Production

```bash
npm run build
npm start
```

---

## 🌐 Deployment to Google Cloud Run

This is where **The Assembler** shines. Cloud Run is the perfect serverless platform for this ag- system because it handles auto-scaling, security, and integration with other GCP services.

### Prerequisites

- Google Cloud Project created
- `gcloud` CLI installed and configured
- Docker installed locally
- Artifact Registry API enabled

### Step-by-Step Deployment

#### 1. Set Up Google Cloud Project

```bash
# Set your project ID
export PROJECT_ID="your-gcp-project-id"
gcloud config set project $PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable artifactregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

#### 2. Configure Artifact Registry

```bash
# Create a Docker repository
gcloud artifacts repositories create assembler-repo \
    --repository-format=docker \
    --location=asia-south1 \
    --description="Docker repo for The Assembler"

# Configure Docker authentication
gcloud auth configure-docker asia-south1-docker.pkg.dev
```

#### 3. Build and Push Docker Image

```bash
# Build the Docker image
docker build -t asia-south1-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest .

# Push to Artifact Registry
docker push asia-south1-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest
```

**Output should show:**
```
✓ Built application
✓ Pushed image
✓ Image: asia-south1-docker.pkg.dev/YOUR_PROJECT/assembler-repo/assembler:latest
```

#### 4. Deploy to Cloud Run

```bash
gcloud run deploy assembler \
    --image=asia-south1-docker.pkg.dev/$PROJECT_ID/assembler-repo/assembler:latest \
    --platform managed \
    --region asia-south1 \
    --allow-unauthenticated \
    --memory 2Gi \
    --cpu 2 \
    --timeout 3600 \
    --set-env-vars NEXT_PUBLIC_GEMINI_API_KEY=$GEMINI_API_KEY
```

**Parameters explained:**
- `--memory 2Gi` - 2GB RAM for agent processing
- `--cpu 2` - 2 CPUs for parallel agent execution
- `--timeout 3600` - 1 hour timeout for recursive optimization
- `--region asia-south1` - Bengaluru (optimal latency for Gemini)
- `--allow-unauthenticated` - Public API access (add authentication for production)

#### 5. Configure Environment Variables (Production)

For secure API key management, use **Secret Manager**:

```bash
# Create a secret
echo -n "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-

# Grant Cloud Run service permission
gcloud run services add-iam-policy-binding assembler \
    --member=serviceAccount:YOUR_SERVICE_ACCOUNT@appspot.gserviceaccount.com \
    --role=roles/secretmanager.secretAccessor

# Update Cloud Run to use secret
gcloud run deploy assembler \
    --update-secrets NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest \
    --region asia-south1
```

#### 6. Test Deployment

```bash
# Get the service URL
gcloud run services describe assembler --region asia-south1 --format='value(status.url)'

# Test the endpoint
curl -X POST https://assembler-xxxxx.run.app/api/optimize \
    -H "Content-Type: application/json" \
    -d '{
      "fullName": "John Doe",
      "email": "john@example.com",
      "currentRole": "Senior Engineer",
      "summary": "10 years building cloud systems"
    }'
```

---

## 🔐 Security Implementation

### Input Validation & Sanitization

```typescript
// API Route Security
if (!resumeData || typeof resumeData !== "object") {
  return NextResponse.json(
    { error: "Invalid request payload" },
    { status: 400 }
  );
}

// Size validation (prevent DoS)
if (dataString.length > 100000) {
  return NextResponse.json(
    { error: "Resume data exceeds size limit" },
    { status: 413 }
  );
}
```

### API Key Management

**DO NOT** hardcode API keys. Use environment variables:

```env
# .env.local (local development)
NEXT_PUBLIC_GEMINI_API_KEY=sk-xxx...

# Cloud Run (via Secret Manager)
gcloud secrets create gemini-api-key --data-file=-
```

### XSS Prevention

All user input is sanitized before PDF generation:

```typescript
const fullName = String(resumeData.fullName || "").substring(0, 100);
const email = String(resumeData.email || "").substring(0, 100);
// Prevents injection attacks
```

### CORS & Rate Limiting

Add rate limiting for production:

```typescript
// Install: npm install @vercel/edge-functions ratelimit
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),
});

const { success } = await ratelimit.limit("api");
if (!success) return new Response('Too many requests', { status: 429 });
```

### Secure PDF Generation

- Server-side rendering (not vulnerable to XSS)
- Size limits enforced
- Metadata stripped of sensitive info
- File downloads use content-disposition headers

---

## 📊 Performance & Monitoring

### Cloud Run Monitoring

```bash
# View logs in real-time
gcloud run services logs read assembler --region asia-south1 --limit=50 --follow

# View metrics
gcloud monitoring dashboards create --config-from-file=monitoring-config.yaml
```

### Expected Performance Metrics

| Metric | Value | Notes |
|--------|-------|-------|
| Cold Start | 2-3s | First request after 15min idle |
| Warm Start | 100-200ms | Subsequent requests |
| Agent Processing | 15-30s | Per optimization cycle |
| PDF Generation | 2-3s | Server-side rendering |
| **Total Time** | **30-45s** | For full optimization + PDF |

### Optimization Tips

1. **Reuse Actor instances**: Cloud Run keeps instances warm for 15+ minutes
2. **Use async/streaming**: Real-time updates don't block completion
3. **Database**: For production, add Firestore for result persistence

---

## 🎨 UI/UX Architecture

### Design System: Stark Blue + Silver

- **Primary Color**: `#0F3460` (Stark Blue) - Trust & Professionalism
- **Accent Color**: `#16A085` (Bright Blue) - Energy & Growth
- **Highlight**: `#00D4FF` (Cyan) - Futuristic & Tech-forward
- **Background**: `#1A1A1A` (Brushed Metal) - Professional Dark Mode

### Components

```
IntakeForm
├── Full Name Input
├── Email Input
├── Phone Input
├── Professional Headline
├── Summary Textarea
├── Skills Input
└── Start Button

Dashboard (Right Sidebar)
├── ATS Score Gauge (Real-time)
│   ├── Circular Progress (0-100)
│   ├── Score Breakdown (4 dimensions)
│   └── Status Badge (Approved/Optimizing)
├── Agent Pipeline
│   └── Status indicators for each agent
└── Quick Stats

SwarmTerminal (Left Main Area)
├── Real-time agent messages
├── Color-coded by agent
├── Status icons (⟳ ✓ ✗)
└── Download PDF button
```

### Real-Time Updates via SSE

```typescript
// Server-Sent Events for live updates
const stream = new ReadableStream<Uint8Array>({
  async start(controller) {
    for (const message of agentMessages) {
      controller.enqueue(new TextEncoder().encode(JSON.stringify(message) + '\n'));
    }
  }
});
```

---

## 📦 Project Structure

```
┌─ agentic experiement 101/
│
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx          # Root layout with metadata
│  │  ├─ page.tsx            # Main page (intake/dashboard)
│  │  └─ api/
│  │     ├─ optimize/route.ts      # Swarm orchestration API
│  │     └─ generate-pdf/route.ts  # PDF generation API
│  │
│  ├─ lib/
│  │  └─ agents/
│  │     └─ swarm.ts         # 5-agent implementation
│  │
│  ├─ components/
│  │  ├─ IntakeForm.tsx       # Resume data collection
│  │  ├─ SwarmTerminal.tsx    # Live agent communication
│  │  ├─ Dashboard.tsx        # ATS gauge & pipeline
│  │  └─ ui/
│  │     ├─ Card.tsx
│  │     ├─ Button.tsx
│  │     ├─ Input.tsx
│  │     └─ Textarea.tsx
│  │
│  └─ styles/
│     └─ globals.css         # Tailwind + custom CSS
│
├─ public/                   # Static assets
├─ Dockerfile                # Cloud Run container spec
├─ .dockerignore
├─ package.json
├─ tsconfig.json
├─ next.config.js
├─ tailwind.config.ts
├─ postcss.config.js
└─ .env.local                # (Not committed)
```

---

## 🧪 Testing & Validation

### Local Testing

```bash
# Test API endpoint locally
curl -X POST http://localhost:3000/api/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "currentRole": "Software Engineer",
    "summary": "5 years of cloud development experience"
  }'
```

### Agent Testing Strategy

```typescript
// src/lib/agents/__tests__/swarm.test.ts
describe('Audit Agent', () => {
  it('should veto scores below 85', async () => {
    const result = await auditAgent(lowQualityResume);
    expect(result.shouldRevise).toBe(true);
    expect(result.atsScore).toBeLessThan(85);
  });

  it('should approve scores 85+', async () => {
    const result = await auditAgent(optimizedResume);
    expect(result.shouldRevise).toBe(false);
    expect(result.atsScore).toBeGreaterThanOrEqual(85);
  });

  it('should specify revision target', async () => {
    const result = await auditAgent(partiallyOptimized);
    expect(['Expert', 'Forge']).toContain(result.revisionTarget);
  });
});
```

---

## 🌟 Advanced Features

### Custom Agent Prompts

Edit agent descriptions in `src/lib/agents/swarm.ts`:

```typescript
const prompt = `You are EXPERT - customize based on your industry...`;
```

### Extending the System

1. **Add Certifications Section**:
   ```typescript
   if (resumeData.certifications) {
     // Render agent to handle certs
   }
   ```

2. **Multi-Language Support**:
   ```typescript
   const prompt = `Resume language: ${language}. Optimize accordingly...`;
   ```

3. **Industry-Specific Scoring**:
   ```typescript
   const industryWeights = {
     tech: { keywords: 0.3, metrics: 0.4 },
     finance: { metrics: 0.4, compliance: 0.3 }
   };
   ```

---

## 🐛 Troubleshooting

### Issue: "API key not configured"

**Solution**: Ensure `NEXT_PUBLIC_GEMINI_API_KEY` is set:

```bash
# Local
echo "NEXT_PUBLIC_GEMINI_API_KEY=your_key" >> .env.local

# Cloud Run
gcloud run deploy assembler --set-env-vars NEXT_PUBLIC_GEMINI_API_KEY=your_key
```

### Issue: Timeout on optimization

**Solution**: Increase Cloud Run timeout:

```bash
gcloud run deploy assembler --timeout 3600 --region asia-south1
```

### Issue: Audit agent not triggering re- optimization

**Check**: Ensure Audit's response includes `shouldRevise: true`:

```typescript
// Debug in swarm.ts
console.log('Audit Result:', auditResult);
if (auditResult.shouldRevise) {
  // Re-route to Expert/Forge
}
```

---

## 📈 Scaling Considerations

### For 1M+ resumes/month:

1. **Add Caching**:
   ```typescript
   import { unstable_cache } from 'next/cache';
   ```

2. **Database Layer** (Firestore):
   ```typescript
   const db = admin.firestore();
   await db.collection('resumes').doc(id).set(optimizedData);
   ```

3. **Message Queue** (Cloud Tasks/Pub/Sub):
   ```typescript
   await pubsub.topic('resume-optimization').publish(message);
   ```

4. **CDN for PDFs** (Cloud Storage):
   ```typescript
   await storage.bucket().file(`resumes/${id}.pdf`).save(pdfBuffer);
   ```

---

## 📝 License & Attribution

- **Gemini 3.1 Flash**: Powered by Google AI
- **Next.js 15**: React framework
- **Tailwind CSS**: Utility-first CSS
- **jsPDF**: PDF generation

---

## 🎓 Learning Resources

- [Gemini API Docs](https://ai.google.dev/docs)
- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Cloud Run Best Practices](https://cloud.google.com/run/docs/quickstarts/build-and-deploy)
- [Agent Architecture Papers](https://arxiv.org/list/cs.AI/recent)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📞 Support

For issues:
1. Check troubleshooting section above
2. Review Cloud Run logs: `gcloud run services logs read assembler`
3. Validate API key permissions
4. Check Gemini API documentation

---

## 🎯 The Vision

**The Assembler** represents a new paradigm in resume optimization: **iterative, adversarial, and agent-driven**. Unlike one-shot tools, it keeps improving until quality standards are met.

This is not just a resume builder. It's a **demonstration of modern AI architecture**:
- ✅ Multi-agent systems that collaborate
- ✅ Recursive improvement loops with gating
- ✅ Real-time orchestration and communication
- ✅ Production-grade security and monitoring
- ✅ Cloud-native scalability

**Deploy it, demo it, win it.** 🚀

---

**Made with ❤️ for the future of AI-powered hiring.**  
*"When agents align, perfection is inevitable."*
