# 🎯 Complete Setup & Testing Workflow

**Total Time**: 15 minutes  
**Complexity**: Beginner-friendly  

---

## 📋 Pre-Flight Checklist

Before starting, verify you have:
- [ ] Node.js installed (`node --version`)
- [ ] Gemini API key from [ai.google.dev](https://ai.google.dev)
- [ ] Git cloned the project
- [ ] Code editor (VS Code recommended)
- [ ] Terminal/Command line access

---

## 🚀 **STEP 1: Generate Encryption Keys**

```bash
npm run generate-encryption-key
```

**Output Example**:
```
🔐 Generated Encryption Master Key:

a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6

📋 Add this to your .env.local:

ENCRYPTION_MASTER_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6

⚠️  IMPORTANT:
1. Keep this key secret - do NOT commit to git
2. Use same key in development, staging, and production
3. For Cloud Run: Store in GCP Secret Manager
4. For backups: Save this key securely
```

**✅ Copy the generated key** (you'll need it in Step 2)

---

## 🔑 **STEP 2: Create .env.local File**

Create a file named `.env.local` in the **project root** with:

```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_GEMINI_API_KEY=paste_your_gemini_api_key_here
ENCRYPTION_MASTER_KEY=paste_your_generated_encryption_key_here
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_TELEMETRY_DISABLED=1
NODE_ENV=development
EOF
```

**Verify it worked**:
```bash
cat .env.local
```

Should show all 5 variables without errors.

---

## ✅ **STEP 3: Start Development Server**

```bash
npm run dev
```

**Expected Output**:
```
> next dev

  ▲ Next.js 15.5.15

  Local:        http://localhost:3000
  Environments: .env.local

 ✓ Ready in 1.8s
```

---

## 🌐 **STEP 4: Open Application in Browser**

Open: **http://localhost:3000**

You should see:
- Dark theme UI
- "The Assembler" title (gradient blue)
- Intake form with fields
- "Previous Resume (Optional)" section at bottom

---

## 📝 **STEP 5: Fill the Intake Form**

### Quick Test Data:
```
Full Name: John Doe
Email: john.doe@example.com
Phone: (555) 123-4567
Current Job Title: Senior Software Engineer
Years of Experience: 5
Technical Skills: React, TypeScript, Node.js, AWS, Docker
Professional Summary: (leave empty for AI to generate)

Key Achievements:
- Led migration from monolith to microservices, reducing latency by 40%
- Managed team of 3 engineers, mentored 2 junior developers
- Implemented CI/CD pipeline reducing deployment time from 2 hours to 15 minutes
- Designed and built real-time notification system serving 1M+ events/day
```

---

## 📄 **STEP 6: (Optional) Upload Previous Resume**

### Option A: Paste Text
1. Click "Paste your old resume here"
2. Copy-paste content from your old resume (minimum 50 characters)
3. Click "📊 Analyze Previous Resume"

**Wait for**: `✓ Resume analyzed! Insights will enhance your final resume.`

### Option B: Upload File
1. Click "Upload file (.txt)"
2. Select a .txt file with old resume content
3. Click "📊 Analyze Previous Resume"

### What Happens:
- ✅ Reviewer Agent analyzes old resume
- ✅ Extracts best achievements
- ✅ Identifies technical skills
- ✅ Finds keywords and patterns
- ✅ Provides enhancement recommendations

---

## 🚀 **STEP 7: Start Optimization**

Click **"Start Optimization"** button

---

## 👀 **STEP 8: Watch Real-Time Agent Processing**

You'll see messages like:

```
[Intake] - Analyzing resume data...
⏳ Processing...

[Expert] - Enriching with 2026 industry keywords...
⏳ Processing...
Found: AI/ML, Cloud Architecture, DevOps, Microservices

[Forge] - Optimizing content with STAR methodology...
⏳ Processing...
Rewrite: 4 achievement bullets

[Audit] - Evaluating resume quality (Attempt 1/3)...
ATS Score: 78/100 - ❌ Not approved
Feedback: Add more quantifiable metrics

[Expert] - Re-enriching content: Adding metrics...
[Forge] - Re-optimizing with STAR methodology...

[Audit] - Evaluating resume quality (Attempt 2/3)...
ATS Score: 87/100 - ✅ APPROVED!

[Render] - Preparing high-fidelity PDF output...
✅ Complete!
```

**Total Time**: 40-70 seconds depending on Gemini API response

---

## 📊 **STEP 9: Check ATS Score**

Right panel should show:
- **Circular gauge** showing ATS Score (goal: 85+)
- **Score breakdown**: Keyword Density, Format, Metrics, Industry Relevance
- **Agent pipeline** showing which agents completed

---

## 📥 **STEP 10: Download PDF**

Click **"📥 Download Optimized Resume"**

PDF should contain:
- ✅ Professional header with name
- ✅ Contact information
- ✅ Professional summary
- ✅ Experience (STAR-formatted)
- ✅ Technical skills (organized)
- ✅ Education
- ✅ ATS Score: 87/100 badge

---

## 🔍 **STEP 11: Verify Network Encryption**

Open **Browser DevTools**: F12 → Network Tab

### Before clicking "Start Optimization":
1. Open DevTools Network tab
2. Click "Start Optimization"
3. Look for POST requests:

```
POST /api/optimize
Response Type: event-stream
Size: ~2-5 KB (encrypted messages)

POST /api/generate-pdf  
Response Type: application/pdf
Size: ~100-200 KB
```

**Encrypted messages** should look like:
```json
{
  "encrypted": true,
  "data": "eyJpdiI6IjEyMz...[encrypted]...XYZ"
}
```

---

## 🧪 **STEP 12: Test Error Scenarios**

### Test 1: Missing API Key
```bash
# Edit .env.local and remove GEMINI key value
NEXT_PUBLIC_GEMINI_API_KEY=

# Restart server: npm run dev
# Click Start Optimization
# Should see: "API key not configured"
```

### Test 2: Wrong Encryption Key
```bash
# Edit .env.local 
ENCRYPTION_MASTER_KEY=wrongkeyxxxxxxxxxxxxxxxxxxxxxxxx

# Restart server: npm run dev
# Fill form and submit
# Should see: "Failed to decrypt resume data"
```

### Test 3: Empty Form
```bash
# Don't fill any fields
# Click "Start Optimization"
# Should show validation message
```

---

## ✨ **STEP 13: Test All 6 Agents**

After first successful run, test with different data:

### Test Case: Career Changer
```
Current Role: Data Analyst (3 years)
Skills: SQL, Python, Tableau, Excel
Achievements: Reduced reporting time by 60%, automated 5 dashboards
```

Expected: More emphasis on transferable skills + learning mindset

### Test Case: Fresh Graduate  
```
Current Role: Graduate (0 years)
Skills: JavaScript, React, Node.js
Achievements: Built 2 projects, completed bootcamp
```

Expected: Emphasis on projects + learning attitude

### Test Case: Executive
```
Current Role: Engineering Manager (10 years)
Skills: Team leadership, architecture, DevOps
Achievements: Led team of 15, $2M budget ownership
```

Expected: Leadership tones + business impact metrics

---

## 📈 **STEP 14: Monitor Console Logs**

Press F12 → Console Tab

Look for encryption debug messages:
```
[Encryption] Decrypted message successfully
[Agent] Intake processing: ...
[API] Streaming response: ...
```

---

## 🎯 **STEP 15: Full Checklist**

- [ ] Dev server starts without errors
- [ ] Page loads at http://localhost:3000
- [ ] Form renders with all fields
- [ ] Resume Reviewer section visible
- [ ] Can fill and submit form
- [ ] Agent messages stream in real-time (5 agents)
- [ ] ATS score displays (85+)
- [ ] PDF downloads successfully
- [ ] PDF opens and has expected content
- [ ] No errors in browser console
- [ ] Network tab shows encrypted payloads
- [ ] Build passes: `npm run build`
- [ ] Linting clean: `npm run lint`

---

## 🚀 **STEP 16: Deploy to Cloud Run**

Once testing is complete:

```bash
./deploy.sh YOUR_PROJECT_ID "your_gemini_api_key"
```

Deploy script will:
1. Create GCP Secret Manager secrets
2. Build Docker image
3. Push to Artifact Registry
4. Deploy to Cloud Run
5. Show live service URL

---

## 🐛 **Troubleshooting**

| Issue | Solution |
|-------|----------|
| "Port 3000 in use" | `npm run dev -- -p 3001` |
| "Cannot find module" | `npm install` then `npm run dev` |
| "Encryption key not found" | Run `npm run generate-encryption-key` again |
| "API key not configured" | Check `.env.local` has `NEXT_PUBLIC_GEMINI_API_KEY` |
| "PDF is blank" | Check browser console for errors |
| "Agents not processing" | Check Gemini API quota/rate limits |
| "Build fails" | `rm -rf .next node_modules` then `npm install` |

---

## 📚 **Documentation References**

- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Detailed testing scenarios
- **[docs/ENCRYPTION.md](./docs/ENCRYPTION.md)** - Encryption specs
- **[README.md](./README.md)** - Full system overview
- **[docs/GCP-DEPLOYMENT.md](./docs/GCP-DEPLOYMENT.md)** - Cloud Run setup

---

## ✅ **Success Indicators**

You'll know it's working when:

1. ✅ Agent messages stream in real-time
2. ✅ Audit Agent shows 85+ ATS score
3. ✅ PDF downloads with formatted resume
4. ✅ No errors in console
5. ✅ Network shows encrypted data
6. ✅ All 6 agents complete successfully
7. ✅ Resume feels more professional

---

## 📞 **Next Steps**

1. ✅ Complete all 16 steps above
2. ✅ Test with your own resume data
3. ✅ Try uploading a previous resume
4. ✅ Deploy to Cloud Run: `./deploy.sh`
5. ✅ Share with others
6. ✅ Collect feedback
7. ✅ Iterate based on results

---

**Ready? Start here:**
```bash
npm run generate-encryption-key
# Copy output
# Create .env.local
# npm run dev
# Open http://localhost:3000
```

🎉 **Happy optimizing!**
