'use client';

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { AgentMessage } from '@/lib/agents/swarm';

interface SwarmTerminalProps {
  resumeData: any;
  onMessagesUpdate?: (messages: AgentMessage[]) => void;
  onProcessingUpdate?: (isProcessing: boolean) => void;
  onAtsScoreUpdate?: (score: number) => void;
}

const AGENT_COLORS: Record<string, string> = {
  'Intake': 'text-blue-400',
  'Expert': 'text-purple-400',
  'Forge': 'text-orange-400',
  'Audit': 'text-red-400',
  'Render': 'text-green-400',
};

export default function SwarmTerminal({ 
  resumeData, 
  onMessagesUpdate, 
  onProcessingUpdate, 
  onAtsScoreUpdate 
}: SwarmTerminalProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [finalData, setFinalData] = useState<any>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [estimatedTime, setEstimatedTime] = useState<number>(0);

  useEffect(() => {
    if (!resumeData) return;

    const startOptimization = async () => {
      setIsProcessing(true);
      setFinalData(null);
      setError(null);
      setMessages([]);

      try {
        const response = await fetch('/api/optimize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(resumeData),
        });

        if (!response.ok) {
          throw new Error('Failed to start optimization');
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response stream');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.trim()) {
              try {
                const data = JSON.parse(line);
                
                if (data.type === 'complete') {
                  setFinalData(data.finalData);
                  setEstimatedTime(0);
                } else if (data.agent) {
                  // It's an AgentMessage
                  setMessages(prev => [...prev, data as AgentMessage]);
                  
                  // Set estimated time based on agent type
                  if (data.status === 'processing') {
                    const times: Record<string, number> = {
                      'Expert': 6,
                      'Forge': 10,
                      'Audit': 5,
                      'Render': 7,
                    };
                    setEstimatedTime(times[data.agent] || 5);
                  }
                }
              } catch (e) {
                console.error('Failed to parse stream line:', line, e);
              }
            }
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        setMessages(prev => [
          ...prev,
          {
            agent: 'Audit',
            timestamp: Date.now(),
            message: `Error: ${errorMessage}`,
            status: 'error',
          } as AgentMessage,
        ]);
      } finally {
        setIsProcessing(false);
      }
    };

    startOptimization();
  }, [resumeData]);

  // Countdown timer logic
  useEffect(() => {
    if (estimatedTime <= 0) return;

    const timer = setInterval(() => {
      setEstimatedTime(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [estimatedTime]);

  useEffect(() => {
    if (onMessagesUpdate) onMessagesUpdate(messages);
  }, [messages, onMessagesUpdate]);

  useEffect(() => {
    if (onProcessingUpdate) onProcessingUpdate(isProcessing);
  }, [isProcessing, onProcessingUpdate]);

  // Extract latest ATS score from messages
  useEffect(() => {
    const lastMessageWithScore = [...messages].reverse().find(m => m.atsScore !== undefined);
    if (lastMessageWithScore && onAtsScoreUpdate) {
      onAtsScoreUpdate(lastMessageWithScore.atsScore || 0);
    }
  }, [messages, onAtsScoreUpdate]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [messages, estimatedTime]);

  const handleDownload = async () => {
    if (!finalData) return;
    
    try {
      setIsDownloading(true);
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: finalData }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-optimized-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Download failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setIsDownloading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return '⟳';
      case 'complete':
        return '✓';
      case 'error':
        return '✗';
      default:
        return '◦';
    }
  };

  const isOptimizationComplete = finalData !== null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Swarm Terminal</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={terminalRef}
          className="bg-black/80 border border-blue-500/30 rounded-lg p-4 font-mono text-sm h-96 overflow-y-auto space-y-2"
        >
          {messages.length === 0 && !isProcessing && (
            <div className="text-gray-500">Waiting for optimization to start...</div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className="fade-in">
              <div className={`${AGENT_COLORS[msg.agent] || 'text-gray-300'} font-bold`}>
                [{msg.agent}] {getStatusIcon(msg.status)}
              </div>
              <div className="text-gray-400 ml-4">
                {msg.message}
              </div>
              {msg.atsScore !== undefined && (
                <div className="text-blue-400 ml-4 font-bold">
                  ATS Score: {msg.atsScore}/100
                </div>
              )}
            </div>
          ))}

          {isProcessing && (
            <div className="text-blue-400/50 animate-pulse ml-4 mt-2 flex items-center gap-3">
              <span>&gt; AI Swarm computing optimized vectors...</span>
              {estimatedTime > 0 && (
                <span className="text-xs bg-blue-900/40 px-2 py-0.5 rounded border border-blue-500/30">
                  ETA: {estimatedTime}s
                </span>
              )}
            </div>
          )}
          
          {isOptimizationComplete && (
            <div className="text-green-400 ml-4 mt-2 font-bold">
              ✓ Optimization cycle finalize. PDF generation engine ready.
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-4 space-y-2">
          {isOptimizationComplete && (
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isDownloading ? (
                <>
                  <span className="animate-spin text-lg">⟳</span>
                  Generating PDF...
                </>
              ) : (
                <>
                  📄 Download Optimized PDF Resume
                </>
              )}
            </button>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-300 rounded-lg p-3 text-sm">
              ⚠️ {error}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
