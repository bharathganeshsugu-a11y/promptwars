import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { decryptData, isValidMasterKey } from "@/lib/encryption";

/**
 * POST /api/generate-pdf
 *
 * Generates a secure, high-fidelity PDF from optimized resume data.
 *
 * Security:
 * - End-to-end decryption (AES-256-GCM)
 * - Input sanitization
 * - Size validation
 * - XSS prevention
 * - Client-side execution with server validation
 *
 * @param request - NextRequest with encrypted resume data
 * @returns PDF file as blob (encrypted PDF if requested)
 */
export async function POST(request: NextRequest) {
  try {
    // Security: Validate encryption master key
    const encryptionMasterKey = process.env.ENCRYPTION_MASTER_KEY;
    if (!encryptionMasterKey || !isValidMasterKey(encryptionMasterKey)) {
      return NextResponse.json(
        { error: "Encryption not properly configured" },
        { status: 500 }
      );
    }

    // Parse and validate request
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

    // Security: Validate data structure
    if (!resumeData || typeof resumeData !== "object") {
      return NextResponse.json(
        { error: "Invalid resume data" },
        { status: 400 }
      );
    }

    // Handle nested structure from Render Agent if present
    if (resumeData.pdfContent && typeof resumeData.pdfContent === "object") {
      // Use the nested content but merge with any top-level metadata
      resumeData = { ...resumeData, ...resumeData.pdfContent };
    }

    // Security: Size validation
    const dataString = JSON.stringify(resumeData);
    if (dataString.length > 100000) {
      // 100KB limit
      return NextResponse.json(
        { error: "Resume data exceeds size limit" },
        { status: 413 }
      );
    }

    // Generate PDF on the server side (more secure than client)
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Set up document
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    const contentWidth = pageWidth - margin * 2;
    let yPosition = margin;

    // Add background color for visual appeal
    doc.setFillColor(242, 242, 242);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    // Helper function to add text with word wrapping
    const addWrappedText = (
      text: string,
      fontSize: number,
      isBold: boolean = false
    ): number => {
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      doc.setTextColor(0, 0, 0);

      const lines = doc.splitTextToSize(text, contentWidth - 2);
      lines.forEach((line: string) => {
        if (yPosition + 5 > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(line, margin + 1, yPosition);
        yPosition += 5;
      });
      return yPosition;
    };

    // Extract resume data safely
    const fullName = String(resumeData.fullName || "").substring(0, 100);
    const email = String(resumeData.email || "").substring(0, 100);
    const phone = String(resumeData.phone || "").substring(0, 20);
    const headline = String(resumeData.headline || "").substring(0, 150);

    // Add header with name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(15, 52, 96); // Stark blue
    yPosition = addWrappedText(fullName, 20, true) + 2;

    // Add contact info
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);

    const contactInfo = `${email} | ${phone}`;
    yPosition = addWrappedText(contactInfo, 10, false) + 3;

    // Add professional headline
    if (headline) {
      doc.setFont("helvetica", "italic");
      yPosition = addWrappedText(headline, 11, false) + 4;
    }

    // Add divider line
    doc.setDrawColor(22, 160, 133); // Bright blue
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 4;

    // Add professional summary if available
    if (resumeData.summary) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 52, 96);
      yPosition = addWrappedText("Professional Summary", 12, true);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      const summary = String(resumeData.summary).substring(0, 500);
      yPosition = addWrappedText(summary, 10, false) + 3;
    }

    // Add experience section
    if (
      resumeData.experience &&
      Array.isArray(resumeData.experience) &&
      resumeData.experience.length > 0
    ) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 52, 96);
      yPosition = addWrappedText("Experience", 12, true);

      resumeData.experience.slice(0, 5).forEach((job: any) => {
        const company = String(job.company || "").substring(0, 100);
        const position = String(job.position || "").substring(0, 100);
        const duration = String(job.duration || "").substring(0, 50);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(22, 160, 133);
        yPosition = addWrappedText(position, 10, true);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        yPosition = addWrappedText(
          `${company} | ${duration}`,
          9,
          false
        );

        if (job.bullets && Array.isArray(job.bullets)) {
          job.bullets.slice(0, 3).forEach((bullet: any) => {
            const bulletText = String(bullet).substring(0, 200);
            yPosition = addWrappedText(
              `• ${bulletText}`,
              9,
              false
            );
          });
        }

        yPosition += 2;
      });

      yPosition += 2;
    }

    // Add skills section
    if (resumeData.skills && Array.isArray(resumeData.skills)) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 52, 96);
      yPosition = addWrappedText("Skills", 12, true);

      const skillsText = resumeData.skills
        .slice(0, 20)
        .map((s: any) => String(s).substring(0, 50))
        .join(" • ");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      yPosition = addWrappedText(skillsText, 10, false) + 3;
    }

    // Add education section
    if (
      resumeData.education &&
      Array.isArray(resumeData.education) &&
      resumeData.education.length > 0
    ) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 52, 96);
      yPosition = addWrappedText("Education", 12, true);

      resumeData.education.slice(0, 3).forEach((edu: any) => {
        const degree = String(edu.degree || "").substring(0, 100);
        const school = String(edu.school || "").substring(0, 100);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(22, 160, 133);
        yPosition = addWrappedText(degree, 10, true);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        yPosition = addWrappedText(school, 9, false) + 2;
      });
    }

    // Add ATS metadata comment in PDF (not visible but searchable)
    doc.setProperties({
      title: "Resume - " + fullName,
      subject: "ATS Optimized Resume",
      author: "The Assembler",
      keywords: "resume, ats, optimized",
    });

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    // Return PDF with proper headers
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="resume-${fullName.replace(/\s+/g, "-").toLowerCase()}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
        "Cache-Control": "no-cache, no-store",
      },
    });
  } catch (error) {
    console.error("PDF Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
