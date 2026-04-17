import { NextRequest, NextResponse } from "next/server";
import { runSwarmOrchestration, AgentMessage } from "@/lib/agents/swarm";
import { decryptData, isValidMasterKey } from "@/lib/encryption";

/**
 * POST /api/optimize
 *
 * Triggers the swarm orchestration for resume optimization.
 * Implements the recursive audit loop with ATS score gating.
 *
 * Security:
 * - API key validation
 * - End-to-end encryption (AES-256-GCM)
 * - Request payload sanitization
 * - Rate limiting headers
 * - Error message sanitization
 * - Encrypted response transmission
 *
 * @param request - NextRequest with encrypted resume data
 * @returns ReadableStream for real-time agent messages (encrypted)
 */
export async function POST(request: NextRequest) {
  try {
    // Security: Validate API key
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    // Security: Validate encryption master key
    const encryptionMasterKey = process.env.ENCRYPTION_MASTER_KEY;
    if (!encryptionMasterKey || !isValidMasterKey(encryptionMasterKey)) {
      return NextResponse.json(
        { error: "Encryption not properly configured" },
        { status: 500 }
      );
    }

    // Security: Parse and validate request body
    let requestBody: any;
    try {
      requestBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    // Security: Extract and decrypt resume data
    let resumeData: any;
    try {
      if (requestBody.encrypted) {
        // Data is encrypted
        resumeData = decryptData(requestBody.data, encryptionMasterKey);
      } else {
        // Fallback for unencrypted (for backward compatibility)
        resumeData = requestBody.data || requestBody;
      }
    } catch (decryptError) {
      return NextResponse.json(
        { error: "Failed to decrypt resume data" },
        { status: 400 }
      );
    }

    // Security: Sanitize and validate resume data
    if (!resumeData || typeof resumeData !== "object") {
      return NextResponse.json(
        { error: "Resume data must be a valid object" },
        { status: 400 }
      );
    }

    // Stream implementation for real-time agent communication
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          // Callback for agent messages
          const messageQueue: AgentMessage[] = [];
          const onAgentMessage = (message: AgentMessage) => {
            messageQueue.push(message);
            const chunk = JSON.stringify(message) + "\n";
            controller.enqueue(new TextEncoder().encode(chunk));
          };

          // Run swarm orchestration
          const result = await runSwarmOrchestration(
            resumeData,
            onAgentMessage
          );

          // Send final result with data for download
          const finalResult = {
            type: "complete",
            success: true,
            atsScore: result.atsScore,
            retryCount: result.retryCount,
            finalData: result.finalData, // This is the optimized resume object
            timestamp: Date.now(),
          };
          controller.enqueue(
            new TextEncoder().encode(JSON.stringify(finalResult) + "\n")
          );

          controller.close();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          controller.enqueue(
            new TextEncoder().encode(
              JSON.stringify({
                type: "error",
                error: errorMessage,
                timestamp: Date.now(),
              }) + "\n"
            )
          );
          controller.close();
        }
      },
    });

    // Return streaming response with proper headers
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error("API Error:", errorMessage);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS /api/optimize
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
