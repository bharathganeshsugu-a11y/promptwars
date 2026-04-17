# Quick Start Guide

## ⚡ Get Running in 5 Minutes

### 1. Clone & Install

```bash
git clone <repo-url>
cd "agentic experiement 101"
npm install
```

### 2. Get Gemini API Key

Visit [ai.google.dev](https://ai.google.dev) and create a free API key.

### 3. Configure Environment

```bash
echo "NEXT_PUBLIC_GEMINI_API_KEY=your_key_here" > .env.local
```

### 4. Run

```bash
npm run dev
# Open http://localhost:3000
```

### 5. Test

Fill the form and click "Start Optimization". Watch the 5 agents work in real-time! 

---

## 🚀 Deploy to Cloud Run (10 Minutes)

```bash
# Install Google Cloud SDK
# https://cloud.google.com/sdk/docs/install

# Login
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Run deploy script
chmod +x deploy.sh
./deploy.sh YOUR_PROJECT_ID "your_gemini_api_key"

# Done! Service URL will be displayed
```

---

## 📁 What's What

- **src/app/page.tsx** - Main UI (Intake Form)
- **src/app/api/optimize** - Agent orchestration
- **src/lib/agents/swarm.ts** - 5-Agent logic
- **Dockerfile** - Cloud Run image
- **README.md** - Full documentation

---

## 🎯 Next Steps

1. **Customize** agent prompts in `src/lib/agents/swarm.ts`
2. **Style** the UI using `tailwind.config.ts`
3. **Monitor** with `gcloud run services logs read assembler`
4. **Scale** by updating Cloud Run settings

---

## 🆘 Troubleshooting

### "API key not configured"
```bash
# Check .env.local exists and has the key
cat .env.local
```

### "Cannot find module '@google/generative-ai'"
```bash
npm install @google/generative-ai
```

### "Port 3000 already in use"
```bash
npm run dev -- -p 3001
```

### "Cloud Run deployment fails"
```bash
# View build logs
gcloud builds log --stream

# Check Docker build
docker build -t test:latest .
```

---

For full documentation, see [README.md](../README.md)  
For GCP deployment details, see [docs/GCP-DEPLOYMENT.md](GCP-DEPLOYMENT.md)  
For security best practices, see [docs/SECURITY.md](SECURITY.md)
