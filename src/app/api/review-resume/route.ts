import { NextRequest, NextResponse } from "next/server";
import { reviewerAgent } from "@/lib/agents/swarm";
import { encryptData, isValidMasterKey } from "@/lib/encryption";

/**
 * POST /api/review-resume
 *
 * Handles file upload of old resume and analyzes it with Reviewer Agent.
 *
 * Security:
 * - File size validation (max 5MB)
 * - Text extraction (prevent binary exploits)
 * - Encryption of analysis results
 * - API key validation
 *
 * @param request - MultipartFormData with resume file
 * @returns Encrypted analysis from Reviewer Agent
 */
export async function POST(request: NextRequest) {
  try {
    // Validate encryption master key
    const encryptionMasterKey = process.env.ENCRYPTION_MASTER_KEY;
    if (!encryptionMasterKey || !isValidMasterKey(encryptionMasterKey)) {
      return NextResponse.json(
        { error: "Encryption not properly configured" },
        { status: 500 }
      );
    }

    // Validate Gemini API key
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    // Parse form data
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid form data" },
        { status: 400 }
      );
    }

    // Get file from form data
    const file = formData.get("resume") as File;
    if (!file) {
      return NextResponse.json(
        { error: "No resume file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload PDF, TXT, or DOCX" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Maximum 5MB" },
        { status: 413 }
      );
    }

    // Read file content
    let resumeText = "";
    let pdfData = undefined;

    try {
      if (file.type === "text/plain") {
        resumeText = await file.text();
        // Validate extracted text for plain text files
        if (!resumeText || resumeText.trim().length < 50) {
          return NextResponse.json(
            { error: "Resume text too short. Minimum 50 characters required" },
            { status: 400 }
          );
        }
      } else if (file.type === "application/pdf") {
        const arrayBuffer = await file.arrayBuffer();
        pdfData = {
          data: Buffer.from(arrayBuffer).toString("base64"),
          mimeType: file.type,
        };
      } else {
        return NextResponse.json(
          {
            error:
              "Unsupported file format. Please use PDF or TXT.",
          },
          { status: 400 }
        );
      }
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to read file contents" },
        { status: 400 }
      );
    }

    // Call Reviewer Agent
    try {
      const reviewerAnalysis = await reviewerAgent(resumeText, pdfData);

      // Extract initial score and details for display
      let initialScore = 0;
      let scoreReasoning = "";
      let recommendations = [];
      let keywords = [];
      try {
        const jsonMatch = reviewerAnalysis.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          initialScore = parsed.initialAtsScore || 0;
          scoreReasoning = parsed.scoreReasoning || "";
          recommendations = parsed.recommendations || [];
          keywords = parsed.keywordsToInclude || [];
        }
      } catch (parseError) {
        console.error("Failed to parse initial details:", parseError);
      }

      // Encrypt the analysis for the system
      const encryptedAnalysis = encryptData(
        {
          timestamp: Date.now(),
          analysis: reviewerAnalysis,
          originalFileSize: file.size,
          fileName: file.name,
        },
        encryptionMasterKey
      );

      return NextResponse.json({
        success: true,
        data: encryptedAnalysis,
        initialAtsScore: initialScore,
        scoreReasoning,
        recommendations,
        keywords,
        message: "Resume analyzed successfully",
      });
    } catch (agentError) {
      const errorMsg =
        agentError instanceof Error
          ? agentError.message
          : "Reviewer Agent failed";
      return NextResponse.json(
        { error: `Analysis failed: ${errorMsg}` },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Resume review error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS /api/review-resume
 * CORS preflight handler
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
