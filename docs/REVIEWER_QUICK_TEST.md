# 🎯 Reviewer Agent Quick Test Guide

**Time to Complete**: 15-20 minutes  
**Difficulty**: Beginner  
**Prerequisites**: Dev server running (`npm run dev`)

---

## ⚡ Quick Start (5 minutes)

### 1. Start the Server
```bash
npm run dev
# Wait for "ready on http://localhost:3000"
```

### 2. Open App
Open browser: `http://localhost:3000`

### 3. Fill Main Form
```
Full Name: John Software Engineer
Email: john@example.com
Current Role: Senior Developer
Years of Experience: 5
Current Company: TechCorp
Industry: Technology
Current Salary: $120,000
Target Role: Principal Engineer
Target Salary: $200,000
Location: San Francisco, CA
Willing to Relocate: Yes
```

### 4. Scroll Down to "Previous Resume"
You'll see blue card titled: **Previous Resume (Optional)**

### 5. Paste Sample Text
Click textarea and paste:

```
SENIOR SOFTWARE ENGINEER
Skills: React, TypeScript, AWS, Docker, Kubernetes, PostgreSQL

Experience:
- Architected microservices platform handling 5M requests/day
- Led team of 4 engineers on critical path project
- Reduced API latency by 45% through caching optimization
- Implemented automated deployment reducing release time from 4h to 15min
- Mentored 3 junior developers, 2 promoted to senior roles
- Designed real-time notification system for 100K+ concurrent users
```

### 6. Click "📊 Analyze Previous Resume"
- You'll see loading spinner
- Wait ~10 seconds

### 7. Verify Success
Look for green message: **"✓ Resume analyzed! Insights will enhance your final resume."**

### 8. Click "Start Optimization"
Watch all 6 agents work:
1. ✓ Reviewer (done)
2. ⚙️ Intake
3. ⚙️ Expert
4. ⚙️ Forge
5. ⚙️ Audit
6. ⚙️ Render

### 9. Download PDF
Click "📥 Download Resume PDF"

✅ **Success**: Resume downloaded with insights integrated!

---

## 🔍 What to Look For

### In Browser Console (F12)

**Good Logs**:
```
POST /api/review-resume
200 OK
Response: { success: true, data: "encrypted_..." }
```

**Bad Logs**:
```
Error: ENCRYPTION_MASTER_KEY not set
Error: File size exceeds 5MB
```

### In Final PDF

**Should Contain**:
- ✅ Job titles from old resume
- ✅ Numbers/metrics mentioned
- ✅ Skills from old resume
- ✅ Achievement descriptions
- ✅ Combination with new input

---

## 📝 Test Scenarios

### Scenario 1: Simple Text (2 min)

**Paste**:
```
Backend Engineer
5 years at startup
Built API that handles 1M users
Led performance optimization, 40% faster
```

**Expected Result**:
- Green success message ✓
- Full pipeline works ✓
- PDF generated ✓

---

### Scenario 2: Detailed Resume (3 min)

**Paste**:
```
JANE DOE
Senior Product Manager | 8 Years Experience

XYZ Corp (2021-2023)
- Managed product strategy for mobile app (2M MAU)
- Increased daily active users by 150% through feature redesign
- Led cross-functional team of 15 (eng, design, marketing)
- Launched 3 major features, all top 10% revenue impact

ABC Inc (2018-2021)
- Product manager for data analytics platform
- Grew customer base from 50 to 500 in 2 years
- Built ML-based feature recommendation system
- Increased platform usage 300%

Skills: Product Management, SQL, Tableau, Growth Analytics, Leadership, Agile

Certified: Pragmatic Marketing, Lean Six Sigma
```

**Expected Result**:
- Comprehensive analysis ✓
- Multiple achievements captured ✓
- Skills properly identified ✓
- PDF shows depth ✓

---

### Scenario 3: File Upload (3 min)

**Create file**:
```bash
cat > test_resume.txt << 'EOF'
DevOps Engineer | 6 Years

AmazonWeb Services Migration Project
- Migrated 50+ applications to AWS cloud
- Reduced infrastructure costs by 60%
- Implemented CI/CD pipeline, 10x deployment speed

Docker & Kubernetes Implementation
- Containerized monolithic application
- Set up K8s cluster for 200+ microservices
- Reduced deployment failures by 95%

Skills: AWS, Docker, Kubernetes, Terraform, Jenkins, Linux
EOF
```

**Upload**:
1. Click "Upload file (.txt)" button
2. Select `test_resume.txt`
3. Watch upload progress
4. See "✓ Resume analyzed!"

---

## ✅ Validation Checklist

### UI Elements Present
- [ ] Blue "Previous Resume (Optional)" card visible
- [ ] Text input textarea displayed
- [ ] "Upload file (.txt)" button available
- [ ] "📊 Analyze Previous Resume" button clickable

### Functionality Works
- [ ] Can paste text without error
- [ ] Can upload .txt file without error
- [ ] Shows loading spinner during analysis
- [ ] Shows success message (green, checkmark)
- [ ] Message disappears after 5 seconds
- [ ] Can dismiss error with X button if fails

### Integration Works
- [ ] After analysis, "Start Optimization" button works
- [ ] All 6 agents run sequentially
- [ ] No console errors in agent chain
- [ ] PDF generates successfully
- [ ] Downloaded PDF opens in reader

### Security Works
- [ ] Network tab shows encrypted payloads
- [ ] No plain resume text in network requests
- [ ] API responds with `{success: true, data: "encrypted_..."}`
- [ ] Encryption key validated
- [ ] CORS properly configured

---

## 🐛 Troubleshooting

### Issue: "File too large"
**Solution**: 
- File must be under 5MB
- Only .txt files supported
- For Word/PDF: Copy text and paste instead

### Issue: "Content too short"
**Solution**:
- Minimum 50 characters required
- Paste more content from old resume
- Must be actual resume text, not filler

### Issue: "No response / Timeout"
**Solution**:
- Check Gemini API key in `.env.local`
- Verify `NEXT_PUBLIC_GEMINI_API_KEY` is set
- Check browser console for errors
- Try simpler resume text first

### Issue: "Encryption key error"
**Solution**:
```bash
# Regenerate key
npm run generate-encryption-key

# Copy output
# Update .env.local with ENCRYPTION_MASTER_KEY=...
# Restart: npm run dev
```

### Issue: Upload button doesn't work
**Solution**:
- Clear browser cache (Ctrl+Shift+Delete)
- Ensure file is actually .txt format
- Check file permissions

### Issue: Success but nothing happens
**Solution**:
- Check browser console (F12)
- Look for error messages
- Try again with different resume text
- Verify API endpoint is accessible

---

## 📊 Expected Performance

| Step | Time | Status |
|------|------|--------|
| Server startup | 5s | Quick |
| Form fill | 30s | Manual |
| Text paste | <1s | Fast |
| File upload | <2s | Quick |
| Resume analysis | 8-12s | Normal (Gemini API) |
| Display success | <1s | Instant |
| Full optimization | 45-60s | Expected |
| PDF generation | 3-5s | Quick |
| PDF download | <2s | Fast |

**Total Time**: ~15-20 minutes (mostly manual steps)

---

## 📸 Expected States

### State 1: Waiting for Input
```
[Previous Resume (Optional)]
┌─────────────────────────────┐
│ Paste your old resume text  │
│ or upload .txt file to get  │
│ insights for optimization   │
├─────────────────────────────┤
│ [Upload file (.txt)]        │
├─────────────────────────────┤
│ [📊 Analyze Previous Resume]│
└─────────────────────────────┘
```

### State 2: Loading
```
[Previous Resume (Optional)]
┌─────────────────────────────┐
│ ⟳ Analyzing your resume...  │
│ This may take 10-15 seconds │
└─────────────────────────────┘
```

### State 3: Success
```
[Previous Resume (Optional)]
┌─────────────────────────────┐
│ ✓ Resume analyzed!          │
│ Insights will enhance your  │
│ final generated resume.     │
└─────────────────────────────┘
```

### State 4: Ready to Optimize
```
Main Form + Previous Resume Analysis
[Start Optimization] ← Now Click This
```

---

## 🎯 Verification Points

### Point 1: Component Renders
**Check**: Open `http://localhost:3000`  
**Verify**: Blue card visible below form  
**Pass**: ✅ Card shows with title, textarea, button  

### Point 2: Text Input Works
**Check**: Paste text in textarea  
**Verify**: Text appears without errors  
**Pass**: ✅ Text displays, form doesn't crash  

### Point 3: Analysis Works
**Check**: Click analyze button  
**Verify**: Loading indicator shows  
**Pass**: ✅ After 10s, success message appears  

### Point 4: PDF Includes Insights
**Check**: Download PDF after optimization  
**Verify**: Open PDF in reader  
**Pass**: ✅ Resume includes previous achievements + new optimizations  

### Point 5: Error Handling Works
**Check**: Try invalid input (too short)  
**Verify**: Error message displays  
**Pass**: ✅ Red message, clear guidance  

---

## 🚀 Next Steps After Test

If all tests pass:

1. **Test with Real Data**
   - Use actual old resume
   - Compare suggestions
   - Verify relevance

2. **Test Full Pipeline**
   - Multiple agents
   - PDF generation
   - Download and review

3. **Test Edge Cases**
   - Very long resume
   - Different formats/styles
   - Multiple job history

4. **Prepare for Deployment**
   - Review SETUP_AND_TEST_GUIDE.md
   - Prepare Cloud Run deployment
   - Set up monitoring

---

## 💡 Pro Tips

1. **Best Results**:
   - Paste 300-500 words for optimal analysis
   - Include metrics and achievements
   - Mention skills explicitly

2. **Quick Test**:
   - Keep sample text as file on desktop
   - Copy-paste to save time
   - Test upload and text separately

3. **Debugging**:
   - Open DevTools (F12)
   - Watch Network tab during analysis
   - Check Application → Storage for API calls

4. **Iteration**:
   - Test multiple resumes to see variety
   - Note what works best
   - Record good sample text for tutorials

---

**Status**: ✅ Ready to Test  
**Prerequisites Met**: Dev server assumed running  
**Estimated Success Rate**: 95%+ if following guide

Good luck! 🎉
