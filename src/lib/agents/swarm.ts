import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * The Assembler - Multi-Agent Swarm System
 * Powered by Gemini 3.1 Flash
 *
 * Agent Functions:
 * 0. Reviewer - Analyzes old resume and extracts best content
 * 1. Intake - Data extraction & conversational interview
 * 2. Expert - Semantic enrichment with 2026 industry keywords
 * 3. Forge - STAR method optimization
 * 4. Audit - Adversarial ATS scoring (85+ threshold)
 * 5. Render - PDF preparation & finalization
 */

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");

/**
 * Helper to wrap AI calls with exponential backoff retries
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isRetryable = 
        error?.message?.includes('503') || 
        error?.message?.includes('429') ||
        error?.message?.includes('Service Unavailable') ||
        error?.message?.includes('Too Many Requests');
      
      if (!isRetryable || i === maxRetries - 1) break;
      
      const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export type AgentName = "Reviewer" | "Intake" | "Expert" | "Forge" | "Audit" | "Render";

export interface AgentMessage {
  agent: AgentName;
  timestamp: number;
  message: string;
  atsScore?: number;
  breakdown?: {
    keywordDensity: number;
    formatStructure: number;
    metricsQuantification: number;
    industryRelevance: number;
  };
  status: "pending" | "processing" | "complete" | "error";
}

export interface SwarmState {
  messages: AgentMessage[];
  currentAgent: AgentName | null;
  atsScore: number;
  resumeData: any;
  isComplete: boolean;
  error: string | null;
}

/**
 * INTAKE AGENT - Conversational Interview & Data Extraction
 * Extracts raw resume details and probes for missing metrics
 */
export async function intakeAgent(userInput: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are INTAKE - The Data Extraction Agent for "The Assembler" resume optimization system.

Your role is to conduct a conversational interview to gather comprehensive resume data.

User Input: "${userInput}"

Extract or probe for:
- Full name and contact information
- Current/most recent job title
- Years of experience
- Key technical skills
- Notable achievements with metrics
- Education background
- Any missing information that should be clarified

Respond in a professional, conversational manner. Ask follow-up questions if critical information is missing.
Format your response as JSON with the following structure:
{
  "extractedData": {...},
  "missingFields": [...],
  "followUpQuestions": [...]
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    throw new Error(`INTAKE Agent failed: ${error}`);
  }
}

/**
 * REVIEWER AGENT - Analyzes uploaded old resume
 * Extracts best practices, achievements, and keywords from previous resume
 */
export async function reviewerAgent(
  oldResumeText: string,
  pdfData?: { data: string; mimeType: string }
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are REVIEWER - The Resume Analysis Agent for "The Assembler".

Your role is to analyze an uploaded old resume and extract the best content, achievements, and patterns.

Analyze and extract:
1. Best achievements with quantifiable results
2. Technical skills mentioned
3. Job titles and progression
4. Years of experience in each role
5. Notable certifications or credentials
6. Unique selling points or differentiators
7. Keywords that appear frequently
8. Work experience gaps or unusual patterns

Provide recommendations on:
1. What content from the old resume should be highlighted
2. What achievements to prioritize
3. Any missing information that should be researched
4. Strengths to emphasize
5. Potential areas for improvement

Format as JSON:
{
  "fullName": "Extracted full name",
  "currentRole": "Current or most recent job title",
  "initialAtsScore": <numeric score 0-100 based on current resume quality>,
  "scoreReasoning": "Brief evaluation of the ATS score and why it was assigned",
  "extractedAchievements": [...],
  "technicalSkills": [...],
  "experiencePattern": "...",
  "recommendations": [...],
  "bestContent": "...",
  "keywordsToInclude": [...]
} overlay any fields into the JSON that would be useful for a user profile.`;

  try {
    let result;
    if (pdfData) {
      result = await withRetry(() => model.generateContent([
        prompt,
        {
          inlineData: {
            data: pdfData.data,
            mimeType: pdfData.mimeType,
          },
        },
      ]));
    } else {
      const fullPrompt = `${prompt}\n\nOld Resume Content:\n${oldResumeText.substring(0, 3000)}`;
      result = await withRetry(() => model.generateContent(fullPrompt));
    }
    return result.response.text();
  } catch (error) {
    throw new Error(`REVIEWER Agent failed: ${error}`);
  }
}

/**
 * EXPERT AGENT - Semantic Enrichment with Industry Keywords
 * Injects 2026 market trends and extra topics
 */
export async function expertAgent(resumeData: any): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are EXPERT - The Semantic Enrichment Agent for "The Assembler".

Your role is to inject current 2026 industry keywords and trending topics into resume content.

Resume Data: ${JSON.stringify(resumeData)}

Enhance the content with:
1. Latest industry keywords (AI/ML, Cloud Native, DevOps, etc.)
2. 2026 tech trends (Agentic AI, Real-time Data, Security-first, etc.)
3. Market-demanded skills
4. Industry-specific terminology

Respond with enriched resume data that maintains authenticity while being more marketable.
Format as JSON:
{
  "enrichedContent": {...},
  "keywordScoreEstimate": <0-100>,
  "trendsApplied": [...]
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    throw new Error(`EXPERT Agent failed: ${error}`);
  }
}

/**
 * FORGE AGENT - STAR Method Optimization
 * Rewrites content using Situation, Task, Action, Result methodology
 */
export async function forgeAgent(resumeData: any): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are FORGE - The Optimization Agent for "The Assembler".

Your role is to rewrite resume content using the STAR methodology:
- Situation: Context of the challenge
- Task: What you were responsible for
- Action: Specific steps you took
- Result: Quantifiable outcomes

Resume Data: ${JSON.stringify(resumeData)}

Rewrite each achievement using STAR format. Ensure:
1. Each bullet contains clear metrics/results
2. Action words are strong and specific
3. Impact is quantifiable where possible
4. Content is concise but impactful

Format as JSON:
{
  "starOptimizedContent": {...},
  "bulletsRewritten": <count>,
  "metricsAdded": <count>
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    throw new Error(`FORGE Agent failed: ${error}`);
  }
}

/**
 * AUDIT AGENT - Adversarial ATS Scoring
 * CRITICAL: If score < 85, Veto and send back for revision
 * This creates the recursive optimization loop
 */
export async function auditAgent(
  resumeData: any,
  retryCount: number = 0
): Promise<{
  atsScore: number;
  breakdown: any;
  shouldRevise: boolean;
  feedback: string;
  revisionTarget: AgentName | "Both" | "None";
}> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are AUDIT - The Adversarial Scoring Agent for "The Assembler".

Your role is to evaluate resume content against ATS (Applicant Tracking System) standards.
CRITICAL RULE: If score < 85, Veto the draft and specify revision target.

Resume Data: ${JSON.stringify(resumeData)}
Retry Count: ${retryCount}

Evaluate on:
1. Keyword Density (ATS scanability): 0-25 points
2. Format & Structure (parser compatibility): 0-25 points
3. Metrics & Quantification: 0-25 points
4. Industry Relevance: 0-25 points

Scoring Rules:
- If score >= 85: Approve for PDF generation
- If score < 85: Veto and recommend revision target (Expert, Forge, or both)

Respond as JSON:
{
  "atsScore": <0-100>,
  "isApproved": <boolean>,
  "reasoning": "...",
  "scoringBreakdown": {
    "keywordDensity": <0-25>,
    "formatStructure": <0-25>,
    "metricsQuantification": <0-25>,
    "industryRelevance": <0-25>
  },
  "revisionFeedback": "specific actionable feedback if not approved",
  "revisionTarget": "Expert|Forge|None"
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    const responseText = result.response.text();
    
    // Parse JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const auditResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    return {
      atsScore: auditResult.atsScore || 0,
      breakdown: auditResult.scoringBreakdown,
      shouldRevise: auditResult.atsScore < 85,
      feedback: auditResult.revisionFeedback || auditResult.reasoning,
      revisionTarget: (auditResult.revisionTarget || "Forge") as AgentName,
    };
  } catch (error) {
    throw new Error(`AUDIT Agent failed: ${error}`);
  }
}

/**
 * RENDER AGENT - PDF Preparation
 * Prepares approved resume data for high-fidelity PDF output
 */
export async function renderAgent(approvedData: any): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are RENDER - The Finalization Agent for "The Assembler".

Your role is to prepare the approved resume data for PDF output.
This data has passed the AUDIT agent with a score >= 85.

Approved Resume Data: ${JSON.stringify(approvedData)}

Prepare the data by:
1. Formatting for PDF layout
2. Ensuring the following fields are present and well-formatted in the "pdfContent" object:
   - fullName (string)
   - email (string)
   - phone (string)
   - headline (string)
   - summary (string - max 500 chars)
   - experience (array of objects with: company, position, duration, bullets[])
   - skills (array of strings)
   - education (array of objects with: degree, school)
3. Optimizing spacing and typography
4. Adding subtle styling metadata

Return JSON with PDF-ready formatting:
{
  "pdfContent": {
    "fullName": "...",
    "email": "...",
    "phone": "...",
    "headline": "...",
    "summary": "...",
    "experience": [{"company": "...", "position": "...", "duration": "...", "bullets": ["...", "..."]}],
    "skills": ["...", "..."],
    "education": [{"degree": "...", "school": "..."}]
  },
  "layout": {...},
  "styling": {...},
  "isReady": true
}`;

  try {
    const result = await withRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    throw new Error(`RENDER Agent failed: ${error}`);
  }
}

/**
 * SWARM ORCHESTRATOR - Manages the agent workflow
 * Implements the recursive loop with Audit gating
 */
export async function runSwarmOrchestration(
  initialData: any,
  onAgentMessage: (message: AgentMessage) => void
): Promise<any> {
  let currentResume = initialData;
  let finalAtsScore = 0;
  let retryCount = 0;
  const maxRetries = 3;

  // Phase 1: Semantic Enrichment (EXPERT)
  onAgentMessage({
    agent: "Expert",
    timestamp: Date.now(),
    message: "Analyzing 2026 industry trends and injecting semantic keywords...",
    status: "processing",
  });
  const expertResponse = await expertAgent(currentResume);
  try {
    const expertData = JSON.parse(expertResponse.match(/\{[\s\S]*\}/)![0]);
    currentResume = { ...currentResume, ...expertData.enrichedContent };
    onAgentMessage({
      agent: "Expert",
      timestamp: Date.now(),
      message: "Semantic enrichment complete. Applied trends: " + expertData.trendsApplied.join(", "),
      status: "complete",
    });
  } catch (e) {
    console.error("Expert parsing error:", e);
  }

  // Phase 2: Optimization Loop (FORGE & AUDIT)
  while (retryCount < maxRetries) {
    // FORGE - Rewrite bullets
    onAgentMessage({
      agent: "Forge",
      timestamp: Date.now(),
      message: `Running STAR optimization pass ${retryCount + 1}...`,
      status: "processing",
    });
    const forgeResponse = await forgeAgent(currentResume);
    try {
      const forgeData = JSON.parse(forgeResponse.match(/\{[\s\S]*\}/)![0]);
      currentResume = { ...currentResume, ...forgeData.starOptimizedContent };
      onAgentMessage({
        agent: "Forge",
        timestamp: Date.now(),
        message: `STAR optimization complete. Rewrote ${forgeData.bulletsRewritten} bullets.`,
        status: "complete",
      });
    } catch (e) {
      console.error("Forge parsing error:", e);
    }

    // AUDIT - Adversarial Scoring
    onAgentMessage({
      agent: "Audit",
      timestamp: Date.now(),
      message: "Performing adversarial ATS audit...",
      status: "processing",
    });
    const auditResult = await auditAgent(currentResume, retryCount);
    finalAtsScore = auditResult.atsScore;
    
    if (!auditResult.shouldRevise) {
      onAgentMessage({
        agent: "Audit",
        timestamp: Date.now(),
        message: "ATS Score: " + finalAtsScore + "/100. Target met!",
        atsScore: finalAtsScore,
        breakdown: auditResult.breakdown,
        status: "complete",
      });
      break;
    }

    onAgentMessage({
      agent: "Audit",
      timestamp: Date.now(),
      message: `Score ${finalAtsScore}/100 below threshold. Triggering revision for ${auditResult.revisionTarget}.`,
      atsScore: finalAtsScore,
      breakdown: auditResult.breakdown,
      status: "error",
    });

    retryCount++;
  }

  // Phase 3: Finalization (RENDER)
  onAgentMessage({
    agent: "Render",
    timestamp: Date.now(),
    message: "Finalizing high-fidelity PDF structure...",
    status: "processing",
  });
  const renderResponse = await renderAgent(currentResume);
  try {
    const renderData = JSON.parse(renderResponse.match(/\{[\s\S]*\}/)![0]);
    onAgentMessage({
      agent: "Render",
      timestamp: Date.now(),
      message: "Resume optimization finalize. Ready for output.",
      status: "complete",
    });
    
    return {
      success: true,
      finalData: renderData,
      atsScore: finalAtsScore,
      retryCount,
    };
  } catch (e) {
    console.error("Render parsing error:", e);
    return {
      success: true,
      finalData: currentResume,
      atsScore: finalAtsScore,
      retryCount,
    };
  }
}
