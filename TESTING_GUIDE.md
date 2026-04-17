# 🚀 Quick Testing Guide

**Time Required**: 5-10 minutes  
**Prerequisites**: Node.js, Gemini API key  

---

## ✅ **Step 1: Setup Encryption Key**

```bash
# Generate encryption master key
npm run generate-encryption-key

# Output example:
# 🔐 Generated Encryption Master Key:
# c42af064dc601d2e779f1ffd01127714ab3ad9f01f55d1ec5270f12027fb54ef
```

---

## ✅ **Step 2: Configure .env.local**

```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
ENCRYPTION_MASTER_KEY=c42af064dc601d2e779f1ffd01127714ab3ad9f01f55d1ec5270f12027fb54ef
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_TELEMETRY_DISABLED=1
NODE_ENV=development
EOF

# Verify it's set
cat .env.local
```

---

## ✅ **Step 3: Start Development Server**

```bash
npm run dev
```

**Output Should Show**:
```
✓ Ready in 2.1s
  ○ Compiling /
  ○ Compiling /api/optimize
  ○ Compiling /api/generate-pdf
```

---

## ✅ **Step 4: Test in Browser**

### Open Local App
```
http://localhost:3000
```

### You Should See
- Dark theme UI with "The Assembler" title
- **Intake Form** with fields:
  - Full Name
  - Email
  - Phone
  - Current Job Title
  - Experience (years)
  - Technical Skills (textarea)
  - Key Achievements (textarea)

---

## ✅ **Step 5: Test Sample Data**

### Fill the Form with Sample Data
```
Full Name: John Doe
Email: john@example.com
Phone: (555) 123-4567
Current Job Title: Senior Software Engineer
Years of Experience: 5
Technical Skills: React, Node.js, TypeScript, AWS, Docker, PostgreSQL, GraphQL
Key Achievements: 
  - Led team to reduce API response time by 40%
  - Implemented CI/CD pipeline reducing deploy time by 60%
  - Mentored 3 junior developers
```

---

## ✅ **Step 6: Start Optimization**

### Click "Start Optimization"

**You Should See Real-Time Agent Messages**:

```
[Intake] - Analyzing resume data...
[Expert] - Enriching with 2026 industry keywords...
[Forge] - Optimizing content with STAR methodology...
[Audit] - Evaluating resume quality (Attempt 1/3)...
[Audit] - ATS Score: 78/100 - Add more metrics to key achievements
[Expert] - Re-enriching content: Adding quantifiable results...
[Audit] - Evaluating resume quality (Attempt 2/3)...
[Audit] - ATS Score: 87/100 - Approved ✓
[Render] - Preparing high-fidelity PDF output...
```

---

## ✅ **Step 7: Download PDF**

### Click "Download Optimized Resume"

**PDF Should Include**:
- Clean formatting
- Professional header
- Contact info
- Summary
- Experience with STAR methodology
- Skills (organized by category)
- Education section
- ATS Score: 87/100

---

## 🔍 **Step 8: Browser Developer Tools (Chrome DevTools)**

### Open Console: F12 → Console Tab

```javascript
// Check encryption is working
fetch('http://localhost:3000/api/optimize', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    encrypted: true,
    data: "encrypted_payload_here"
  })
}).then(r => r.text()).then(console.log);
```

---

## 🌐 **Step 9: Network Tab Monitoring**

### F12 → Network Tab

**During Optimization**:
1. POST `/api/optimize` request
2. Type: `event-stream` (Server-Sent Events)
3. Response: Multiple encrypted messages
4. Size: ~2-5KB per message

**Expected Network Calls**:
```
POST /api/optimize        - Start optimization
↓ (Streaming responses)
POST /api/generate-pdf    - Generate PDF
⬇ (PDF blob)
```

---

## 🧪 **Step 10: Test Error Scenarios**

### Scenario 1: Missing API Key
```bash
# Remove API key from .env.local
ENCRYPTION_MASTER_KEY=xxx
# Run npm run dev
# Click Start Optimization
# Should see: "API key not configured"
```

### Scenario 2: Wrong Encryption Key
```bash
# Change ENCRYPTION_MASTER_KEY to random value
# Fill form and submit
# Should see: "Failed to decrypt resume data"
```

### Scenario 3: Empty Form
```bash
# Don't fill any fields
# Click "Start Optimization"
# Should show validation error or skip empty fields
```

---

## 📊 **Step 11: Check Build**

```bash
# Verify production build
npm run build

# Expected output:
# ✓ Compiled successfully in 3.5s
# ✓ Linting and checking validity of types
# ✓ Generating static pages (6/6)

# Check bundle size
ls -lh .next/
```

---

## 🔐 **Step 12: Verify Encryption**

```bash
# Start dev server and open browser console
npm run dev

# In browser console:
console.log('Encryption Master Key in use: ' + 
  (localStorage.getItem('encryption_key') ? 'YES' : 'NO'));
```

---

## ✨ **Step 13: Test Real Gemini Integration**

### Fill Form with Your Own Data
```
(Use your actual resume data)
```

### Start Optimization

**Monitor Network Tab**:
- See real Gemini API calls
- Response should be streamed
- Each agent processes data sequentially

### Check Browser Console
```javascript
// See agent execution logs
console.debug('Agent messages received: X');
```

---

## 📱 **Step 14: Test Responsive Design**

### Resize Browser Window
```
Mobile: 375px width
Tablet: 768px width
Desktop: 1920px width
```

**UI Should**:
- ✓ Scale properly
- ✓ Form readable
- ✓ Terminal output scrollable
- ✓ Download button accessible

---

## 🎯 **Step 15: Full End-to-End Test Checklist**

- [ ] Dev server starts successfully
- [ ] Form renders without errors
- [ ] Encryption master key is set
- [ ] Can fill and submit form
- [ ] Agent messages stream in real-time
- [ ] ATS score shows (85+)
- [ ] PDF downloads successfully
- [ ] PDF contains formatted resume
- [ ] No errors in console
- [ ] Network shows encrypted payloads
- [ ] Build compiles successfully
- [ ] Linting passes
- [ ] No TypeScript errors

---

## 📈 **Performance Benchmarks**

| Operation | Expected Time |
|-----------|----------------|
| Dev server startup | 2-3s |
| Page load | <1s |
| Form submission | 30-60s (Gemini processing) |
| PDF generation | 1-2s |
| Total flow | 40-70s |

---

## 🐛 **Troubleshooting**

### "Port 3000 already in use"
```bash
npm run dev -- -p 3001
# Open http://localhost:3001
```

### "Cannot find module '@google/generative-ai'"
```bash
npm install @google/generative-ai
npm run dev
```

### "Encryption key not found"
```bash
# Check .env.local exists
cat .env.local

# Regenerate key if needed
npm run generate-encryption-key
```

### "Built-in CSS support is disabled"
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### "PDF is blank"
```bash
# Check browser console for errors
# Verify resume data passed to PDF generation
# Try smaller resume data first
```

---

## 📞 **Next Steps After Testing**

1. ✅ Test locally (Step 1-15)
2. 🚀 Deploy to Cloud Run (./deploy.sh)
3. 📊 Monitor in production (gcloud logs)
4. 🔄 Add Resume Reviewer Agent (next feature)
5. 📈 Scale based on usage

---

## 💡 **What To Do If Test Fails**

1. **Check .env.local** - Both keys must be set
2. **Check Network** - Gemini API responding?
3. **Check Console** - Any errors visible?
4. **Restart** - Kill dev server, `npm run dev` again
5. **Check Dependencies** - `npm install`
6. **Clear Cache** - `rm -rf node_modules/.cache .next`

---

**Ready? Go test! 🚀**

```bash
npm run dev
# Open http://localhost:3000
```
