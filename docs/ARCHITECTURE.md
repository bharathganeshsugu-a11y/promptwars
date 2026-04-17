# The Assembler - Architecture Deep Dive

## System Design Principles

1. **Microagent Architecture**: Each agent has a single responsibility
2. **Adversarial Gating**: Audit agent enforces quality standards
3. **Recursive Optimization**: Feedback loops improve output iteratively
4. **Real-Time Streaming**: Client sees agent progress in real-time
5. **Cloud-Native**: Designed for serverless, auto-scaling deployment

## Data Flow

### Request Flow
```
1. User submits resume data (IntakeForm)
   ↓
2. Frontend calls /api/optimize with payload
   ↓
3. API validates & sanitizes input
   ↓
4. Streaming response begins (Server-Sent Events)
   ↓
5. Agent orchestration starts
```

### Agent Execution Flow
```
Resume Data
    ↓
[INTAKE] Extract & structure
    ↓ (enriched data)
[EXPERT] Inject keywords & trends
    ↓ (keyword-rich data)
[FORGE] STAR methodology rewrite
    ↓ (optimized content)
[AUDIT] Score assessment
    ↓ (score >= 85?)
    ├─ NO → Send to Expert or Forge
    │        (retry loop, max 3 times)
    │
    └─ YES → [RENDER] PDF preparation
             ↓
          Final PDF (ready for download)
```

## API Contract

### POST /api/optimize

**Request:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+1-234-567-8900",
  "headline": "Senior Software Engineer",
  "currentRole": "Engineering Manager",
  "yearsExperience": "8",
  "summary": "Leadership and architecture",
  "skills": ["Python", "Kubernetes", "AWS"]
}
```

**Response (Streaming Events):**
```json
{"agent":"Intake","timestamp":1700000000000,"message":"Analyzing...","status":"processing"}
{"agent":"Expert","timestamp":1700000001000,"message":"Enriching...","status":"processing"}
{"agent":"Forge","timestamp":1700000002000,"message":"Optimizing...","status":"processing"}
{"agent":"Audit","timestamp":1700000003000,"message":"Score: 82/100","status":"error","atsScore":82}
{"agent":"Expert","timestamp":1700000004000,"message":"Re-optimizing...","status":"processing"}
{"agent":"Audit","timestamp":1700000005000,"message":"Score: 88/100","status":"complete","atsScore":88}
{"agent":"Render","timestamp":1700000006000,"message":"PDF ready","status":"complete"}
{"type":"complete","success":true,"atsScore":88,"retryCount":1}
```

### POST /api/generate-pdf

**Request:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "headline": "...",
  "summary": "...",
  "experience": [...],
  "skills": [...],
  "education": [...]
}
```

**Response:**
- Content-Type: `application/pdf`
- Binary PDF file

## Database Schema (For Future)

```
Resumes Collection:
├── id: string (UUID)
├── userId: string
├── uploadedAt: timestamp
├── completedAt: timestamp
├── atsScore: number
├── retryCount: number
├── status: 'pending' | 'completed' | 'failed'
├── originalData: JSON
├── optimizedData: JSON
└── pdfURL: string (Cloud Storage path)

AuditScores Collection:
├── resume_id: string (FK)
├── attempt: number
├── keywordDensity: number
├── formatStructure: number
├── metricsQuantification: number
├── industryRelevance: number
├── totalScore: number
└── feedback: string
```

## Security Considerations

### Input Validation
- String length limits (prevents memory exhaustion)
- Type checking (prevents injection)
- Sanitization (XSS prevention)

### API Security
- Rate limiting per IP (prevents abuse)
- Request signing (option with JWT)
- CORS policies

### Deployment Security
- Non-root Docker user
- Secret Manager for API keys
- Cloud Run IAM roles
- VPC isolation (optional)

## Performance Optimization

### Caching Strategy
```
1. Agent Prompts: Cache across sessions
2. Enriched Keywords: Use Redis for frequent skills
3. PDF Templates: Bake into Docker image
```

### Concurrency
- Cloud Run auto-scales instances horizontally
- Actor model for agent isolation
- Streaming to avoid buffering large responses

## Monitoring & Observability

### Metrics to Track
```
- Requests per minute
- Agent processing time (by agent)
- Retry count distribution
- ATS score distribution
- PDF generation latency
- Error rates
- Cost per resume optimization
```

### Logs
```
gcloud run services logs read assembler \
  --limit=100 \
  --follow=true \
  --region=asia-south1
```

## Cost Estimation (GCP)

For 1000 resumes/day:

| Component | Calculation | Cost/Month |
|-----------|-------------|-----------|
| Cloud Run | 1000 * 40s / 3600 * 30 days * $0.00002/s | ~$7 |
| API Calls | 1000 * 5 agents * $0.075/1M calls * 30 | ~$11 |
| Artifact Reg | Storage: ~500MB * $0.026 | ~$13 |
| **Total** | | **~$31/month** |

## Disaster Recovery

### Backup Strategy
1. Store PDFs in Cloud Storage with versioning
2. Export resume data to BigQuery daily
3. Maintain API key rotation schedule

### Failover
1. Primary: asia-south1 (Bengaluru)
2. Secondary: us-central1 (optional)
3. DNS failover via Cloud DNS

## Future Enhancements

1. **Multi-Language Support**: Extend prompts for global resumes
2. **ATS Templates**: Optimize for specific company systems
3. **Skill Market Analysis**: Real-time job market trending
4. **LinkedIn Intelligence**: Extract profile data automatically
5. **Interview Prep**: Generate Q&A from optimized resume
6. **Career Pathing**: Suggest skill gaps for advancement
