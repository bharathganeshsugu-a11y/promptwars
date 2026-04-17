import React, { useState } from "react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";

interface ResumeReviewerProps {
  onAnalysisComplete?: (analysis: any) => void;
  isLoading?: boolean;
}

/**
 * Resume Reviewer Component
 * Allows users to upload old resume for analysis
 */
export function ResumeReviewer({
  onAnalysisComplete,
  isLoading = false,
}: ResumeReviewerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [initialScore, setInitialScore] = useState<number | null>(null);
  const [scoreReasoning, setScoreReasoning] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type (allow .txt and .pdf)
    const allowedTypes = ["text/plain", "application/pdf"];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError(
        "Supported file types: .txt, .pdf. Please upload a valid file."
      );
      return;
    }

    // Validate file size (5MB max)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File too large. Maximum 5MB allowed.");
      return;
    }

    setFile(selectedFile);
    setError(null);
  };



  const handleUpload = async () => {
    try {
      setIsReviewing(true);
      setError(null);
      setSuccess(null);

      if (!file) {
        setError("Please upload a resume file (.txt or .pdf)");
        setIsReviewing(false);
        return;
      }

      const formData = new FormData();
      if (file.type === "application/pdf") {
        formData.append("resume", file, file.name);
      } else {
        const textContent = await file.text();
        if (textContent.length < 50) {
          setError("Resume content too short. Please provide a valid file.");
          setIsReviewing(false);
          return;
        }
        formData.append("resume", new Blob([textContent], { type: "text/plain" }));
      }

      const response = await fetch("/api/review-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
          `Upload failed with status ${response.status}`
        );
      }

      const result = await response.json();
      setSuccess("Resume analyzed! Insights will enhance your final resume.");

      if (result.initialAtsScore !== undefined) {
        setInitialScore(result.initialAtsScore);
      }
      if (result.scoreReasoning) {
        setScoreReasoning(result.scoreReasoning);
      }
      if (result.recommendations) {
        setRecommendations(result.recommendations);
      }
      if (result.keywords) {
        setKeywords(result.keywords);
      }

      // Parse encrypted analysis
      let analysis = result.data;
      if (typeof analysis === "string") {
        try {
          analysis = JSON.parse(analysis);
        } catch {
          // Analysis is already an object or encrypted
        }
      }

      // Call parent callback
      if (onAnalysisComplete) {
        onAnalysisComplete(analysis);
      }

      // Clear form
      setFile(null);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to analyze resume";
      setError(errorMsg);
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <Card className="p-6 mb-6 border-l-4 border-l-blue-500">

      <p className="text-gray-400 text-sm mb-4">
        Upload your old resume so our Reviewer Agent can analyze it and extract
        the best content to enhance your final resume.
      </p>


      {/* File Upload */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Upload file (.txt, .pdf):
        </label>
        <input
          type="file"
          accept=".txt,.pdf"
          onChange={handleFileChange}
          className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 focus:outline-none cursor-pointer"
          disabled={isReviewing || isLoading}
        />
        <p className="text-xs text-gray-500 mt-2">
          {file ? `Selected: ${file.name}` : "Maximum 5MB, .txt or .pdf format"}
        </p>
      </div>

      {/* Success Message & ATS Score */}
      {(success || initialScore !== null) && (
        <div className="mb-6 fade-in">
          {success && (
            <div className="p-3 bg-green-900/30 border border-green-700 rounded-lg mb-4">
              <p className="text-green-300 text-sm">✓ {success}</p>
            </div>
          )}
          
          {initialScore !== null && (
            <div className={`p-4 rounded-lg border-2 flex items-center justify-between ${
              initialScore >= 85 ? 'border-green-500 bg-green-950/20' : 'border-yellow-600 bg-yellow-950/20'
            }`}>
              <div>
                <h4 className="text-white font-bold text-lg mb-1">Initial ATS Analysis</h4>
                <p className="text-gray-400 text-xs">Based on current document structure and metrics</p>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-black ${initialScore >= 85 ? 'text-green-400' : 'text-yellow-500'}`}>
                  {initialScore}/100
                </div>
                <div className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded mt-1 ${
                  initialScore >= 85 ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'
                }`}>
                  {initialScore >= 85 ? 'PASS' : 'NEEDS OPTIMIZATION'}
                </div>
              </div>
            </div>
          )}

          {/* Reasoning */}
          {scoreReasoning && (
            <div className="mt-4 p-4 bg-gray-900 border border-gray-700 rounded-lg">
              <h4 className="text-gray-300 font-bold text-sm uppercase tracking-wider mb-2">
                Analysis Reasoning
              </h4>
              <p className="text-sm text-gray-400">
                {scoreReasoning}
              </p>
            </div>
          )}

          {/* Detailed Recommendations */}
          {recommendations.length > 0 && (
            <div className="mt-4 p-4 bg-stark-blue/10 border border-stark-blue/30 rounded-lg">
              <h4 className="text-bright-blue font-bold text-sm uppercase tracking-wider mb-3">
                Optimization Roadmap
              </h4>
              <ul className="space-y-2">
                {recommendations.slice(0, 4).map((rec: any, i: number) => {
                  let displayText = "";
                  if (typeof rec === "string") {
                    displayText = rec;
                  } else if (typeof rec === "object" && rec !== null) {
                    // If LLM returns an object like {category: "...", points: "..."}
                    displayText = Object.values(rec).join(" - ");
                  } else {
                    displayText = String(rec);
                  }
                  
                  return (
                    <li key={i} className="text-silver/80 text-sm flex items-start gap-2">
                      <span className="text-bright-blue mt-1">•</span>
                      {displayText}
                    </li>
                  );
                })}
              </ul>
              
              {keywords.length > 0 && (
                <div className="mt-4 pt-4 border-t border-silver/10">
                  <h5 className="text-silver/60 text-xs font-bold uppercase mb-2">Target Keywords for Swarm:</h5>
                  <div className="flex flex-wrap gap-2">
                    {keywords.slice(0, 6).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-accent/20 text-accent text-[10px] rounded border border-accent/30">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg">
          <p className="text-red-300 text-sm">⚠️ {error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg">
          <p className="text-green-300 text-sm">✓ {success}</p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        onClick={handleUpload}
        disabled={isReviewing || isLoading || !file}
        className={`w-full ${isReviewing || isLoading
            ? "opacity-50 cursor-not-allowed"
            : "hover:bg-blue-600"
          }`}
      >
        {isReviewing ? "🔍 Analyzing..." : "📊 Analyze Previous Resume"}
      </Button>

      {/* Info Box */}
      <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700/50 rounded-lg">
        <p className="text-blue-300 text-xs">
          💡 <strong>Tip:</strong> Our Reviewer Agent will extract your best
          achievements, technical skills, and patterns to enhance your new
          resume with proven career highlights.
        </p>
      </div>
    </Card>
  );
}
