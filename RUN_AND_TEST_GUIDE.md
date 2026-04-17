# 🚀 Run & Test Guide - The Assembler

**Quick Start**: Complete setup in 10 minutes  
**Date**: April 17, 2026

---

## 📋 Prerequisites Check

Before starting, verify you have:

```bash
# Check Node.js version (need 18+)
node --version        # ✅ Should be v18.0.0 or higher

# Check npm version (need 9+)
npm --version        # ✅ Should be v9.0.0 or higher

# Check git (optional, for version control)
git --version
```

---

## 🔧 Step 1: Setup Environment (2 minutes)

### 1.1 Generate Encryption Master Key

```bash
npm run generate-encryption-key
```

**Output:**
```
🔐 Generated Encryption Master Key:

c42af064dc601d2e779f1ffd01127714ab3ad9f01f55d1ec5270f12027fb54ef

📋 Add this to your .env.local:

ENCRYPTION_MASTER_KEY=c42af064dc601d2e779f1ffd01127714ab3ad9f01f55d1ec5270f12027fb54ef
```

**Copy the key** - you'll need it in next step.

### 1.2 Create .env.local File

```bash
# Copy template
cp .env.local.example .env.local

# Edit .env.local and add:
# 1. Your Gemini API key from https://ai.google.dev
# 2. The encryption key generated above
```

**Final .env.local should look like:**
```
NEXT_PUBLIC_GEMINI_API_KEY=AIzaSy...your_actual_key...
ENCRYPTION_MASTER_KEY=c42af064dc601d2e779f1ffd01127714ab3ad9f01f55d1ec5270f12027fb54ef
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_TELEMETRY_DISABLED=1
NODE_ENV=development
```

### 1.3 Verify Setup

```bash
# Check keys are loaded
echo $NEXT_PUBLIC_GEMINI_API_KEY    # Should show your API key
echo $ENCRYPTION_MASTER_KEY         # Should show encryption key

# If empty, run:
source .env.local  # (on Linux/Mac)
# or
# Set-Content .env.local (on Windows)
```

---

## ▶️ Step 2: Start Development Server (1 minute)

```bash
# Install dependencies (if not already done)
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
> the-assembler@1.0.0 dev
> next dev

  ▲ Next.js 15.5.15
  - Local:        http://localhost:3000
  
  ✓ Ready in 2.3s
```

**Open Browser**: `http://localhost:3000`

---

## 🧪 Step 3: Test the System (5 minutes)

### Test 1: Fill the Resume Form

1. Open http://localhost:3000 in your browser
2. Fill in the form:
   ```
   Full Name: John Doe
   Email: john@example.com
   Phone: +1-555-1234
   Current Role: Senior Software Engineer
   Years of Experience: 8
   Technical Skills: Python, JavaScript, React, AWS, Docker
   
   Current/Recent Experience:
   "Led development of microservices architecture, 
    reducing latency by 40% and cutting infrastructure 
    costs by $200k annually"
   ```

3. Click **"Start Optimization"**

### Test 2: Watch the Agent Pipeline

You should see **real-time messages** from 5 agents:

```
🟢 Intake: Analyzing resume data...
🟢 Expert: Enriching with 2026 industry keywords...
🟢 Forge: Optimizing content with STAR methodology...
🟢 Audit: Evaluating resume quality (Attempt 1/3)...
   ATS Score: 78/100 - Re-enriching content...
🟢 Expert: Re-enriching content: Add more technical keywords
🟢 Audit: Evaluating resume quality (Attempt 2/3)...
   ATS Score: 86/100 - Approved ✅
🟢 Render: Preparing high-fidelity PDF output...

✅ Complete! ATS Score: 86/100
```

### Test 3: Download Optimized PDF

1. Scroll to **Dashboard** section
2. See ATS score gauge (circular progress 0-100)
3. Click **"Download PDF"**
4. File should download as `resume-optimized.pdf`
5. Open it in PDF reader - should show formatted resume

### Test 4: Verify Encryption is Working

**Check Browser Console** (F12 → Console):

```javascript
// Encrypted data should be sent (not readable)
// Open Network tab and inspect POST /api/optimize
// Should see: "encrypted": true in request body
// Should see: encryptedData, iv, salt, authTag fields
```

**Check Terminal Output**:
```bash
# You should see no errors like:
# - "API key not configured"
# - "Encryption key not configured"
# - "Failed to decrypt"
```

---

## 🔍 Advanced Testing

### Test 5: Check API Response Streaming

```bash
# In terminal, test API directly
curl -X POST http://localhost:3000/api/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "encrypted": false,
    "data": {
      "name": "Test User",
      "email": "test@example.com",
      "skills": "Python, JavaScript",
      "experience": "5 years in software development"
    }
  }' \
  | head -50  # Show first 50 lines

# Should see encrypted streamed messages
```

### Test 6: Verify All Agents are Working

Check server logs for all 5 agents:

```
✓ intakeAgent - Data extraction complete
✓ expertAgent - Keywords enriched
✓ forgeAgent - STAR optimization done
✓ auditAgent - Score: 86/100, Approved
✓ renderAgent - PDF ready
```

### Test 7: Check Build & Linting

```bash
# Verify build works
npm run build

# Verify no linting errors
npm run lint

# Expected output:
# ✓ Compiled successfully in X.Xs
# ✓ No ESLint warnings or errors
```

---

## ✅ Troubleshooting

### Issue 1: "API key not configured"

**Solution:**
```bash
# Check .env.local exists
cat .env.local

# Should see NEXT_PUBLIC_GEMINI_API_KEY=AIza...

# If empty, add it:
echo "NEXT_PUBLIC_GEMINI_API_KEY=your_key_here" >> .env.local

# Restart dev server
npm run dev
```

### Issue 2: "Encryption key not configured"

**Solution:**
```bash
# Generate key
npm run generate-encryption-key

# Add to .env.local
echo "ENCRYPTION_MASTER_KEY=<generated_key>" >> .env.local

# Restart dev server
npm run dev
```

### Issue 3: "Cannot find module @google/generative-ai"

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart dev server
npm run dev
```

### Issue 4: Port 3000 already in use

**Solution:**
```bash
# Use different port
npm run dev -- -p 3001

# Open http://localhost:3001
```

### Issue 5: Encryption/decryption errors

**Solution:**
```bash
# Verify master key is same in:
# 1. Request encryption (client side)
# 2. Server decryption

# Check .env.local has correct key
cat .env.local | grep ENCRYPTION_MASTER_KEY

# Restart and try again
npm run dev
```

---

## 📊 Test Checklist

Use this to verify everything works:

### Frontend
- [ ] Page loads at http://localhost:3000
- [ ] Form is visible with all fields
- [ ] Can type in form fields
- [ ] "Start Optimization" button is clickable

### Agents Pipeline
- [ ] Intake agent message appears
- [ ] Expert agent message appears
- [ ] Forge agent message appears
- [ ] Audit agent returns ATS score
- [ ] If score < 85, agents retry (max 3 times)
- [ ] Render agent message appears
- [ ] Final score >= 85 shown as "Complete"

### Encryption
- [ ] Network request shows encrypted data
- [ ] No decryption errors in console
- [ ] Messages stream reliably
- [ ] Server logs show no encryption warnings

### PDF Generation
- [ ] "Download PDF" button appears
- [ ] PDF downloads successfully
- [ ] PDF contains formatted resume
- [ ] PDF shows name, email, skills, experience

### Build & Deployment
- [ ] `npm run build` succeeds
- [ ] `npm run lint` shows no errors
- [ ] `npm run dev` runs without crashes
- [ ] Bundle size is ~106 KB

---

## 🎯 Expected Results

When everything works perfectly:

**Form Input Time**: ~2 seconds  
**Agent Processing**: ~3-8 seconds per retry  
**Total Optimization**: ~5-15 seconds (depending on retries)  
**ATS Score**: 85-100 (after optimization)  
**PDF Download**: Instant  

**Network Traffic**:
- Request: ~2-5 KB (encrypted)
- Response: ~50-100 KB (streamed, encrypted)
- PDF: ~300-500 KB

---

## 🚀 Next: Deploy to Cloud Run

Once local testing passes, deploy:

```bash
# Make sure you're logged into GCP
gcloud auth login

# Deploy
./deploy.sh YOUR_PROJECT_ID "your_gemini_api_key"

# Expected output:
# ✅ Docker image built
# ✅ Pushed to Artifact Registry
# ✅ Cloud Run deployment complete
# Service URL: https://assembler-xxxxx.run.app
```

---

## 📚 Reference

**Useful Commands:**

```bash
npm run dev              # Start development
npm run build           # Build for production
npm run lint            # Check linting
npm run start           # Start production server
npm run generate-encryption-key  # Generate new key

# Debugging
npm run dev -- -p 3001  # Use different port
DEBUG=* npm run dev     # Show all logs
```

**Important Files:**

```
.env.local              # Your secrets (NOT in git)
src/app/page.tsx        # Main UI
src/lib/agents/swarm.ts # 5-Agent system
src/app/api/optimize/route.ts   # Processing API
src/app/api/generate-pdf/route.ts # PDF Generation
```

**Documentation:**

```
README.md                    # Overview
docs/ENCRYPTION.md          # Encryption details
docs/SECURITY.md            # Security practices
docs/GCP-DEPLOYMENT.md      # Cloud Run deployment
ENCRYPTION_IMPLEMENTATION.md # Encryption quick ref
```

---

## 💡 Tips

1. **Keep terminal open**: Errors show in dev server terminal
2. **Check browser console**: React/JS errors show in DevTools
3. **Check network tab**: See encrypted requests/responses
4. **Restart server**: After .env.local changes, restart `npm run dev`
5. **Background jobs**: Agents run server-side, UI updates via stream

---

**Ready to test?** Start with Step 1! 🚀

Made with ❤️ for smooth testing experience.
