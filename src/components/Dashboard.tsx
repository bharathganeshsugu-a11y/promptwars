'use client';


import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

interface DashboardProps {
  messages: any[];

  atsScore: number;
}

export default function Dashboard({ messages, atsScore }: DashboardProps) {
  const agents = ['Intake', 'Expert', 'Forge', 'Audit', 'Render'];
  const agentColors: Record<string, string> = {
    'Intake': 'bg-blue-500',
    'Expert': 'bg-purple-500',
    'Forge': 'bg-orange-500',
    'Audit': 'bg-red-500',
    'Render': 'bg-green-500',
  };

  // Derive active agent and completed agents from messages
  const currentAgentMsg = [...messages].reverse().find(m => m.status === 'processing');
  const activeAgent = currentAgentMsg?.agent || null;
  
  const completedAgents = agents.filter(agent => 
    messages.some(m => m.agent === agent && m.status === 'complete')
  );

  const scorePercentage = Math.round(atsScore);
  const lastAudit = [...messages].reverse().find(m => m.agent === 'Audit' && m.breakdown);
  const breakdown = lastAudit?.breakdown || {
    keywordDensity: 0,
    formatStructure: 0,
    metricsQuantification: 0,
    industryRelevance: 0
  };

  const scoreStatus = scorePercentage >= 85 ? 'Approved' : 'Optimizing';
  const scoreColor = scorePercentage >= 85 ? 'text-green-400' : scorePercentage >= 70 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="space-y-6">
      {/* ATS Score Gauge */}
      <Card>
        <CardHeader>
          <CardTitle>ATS Score Gauge</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-4">
            {/* Circular Gauge */}
            <div className="relative w-48 h-48">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="rgba(22, 160, 133, 0.2)"
                  strokeWidth="8"
                />
                {/* Progress circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="rgba(22, 160, 133, 1)"
                  strokeWidth="8"
                  strokeDasharray={`${2.827 * scorePercentage} 282.7`}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              </svg>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-4xl font-bold ${scoreColor}`}>
                  {scorePercentage}
                </div>
                <div className="text-xs text-silver/60">/ 100</div>
              </div>
            </div>

            {/* Status */}
            <div className="text-center">
              <div className={`badge ${scorePercentage >= 85 ? 'badge-success' : 'badge-warning'}`}>
                {scoreStatus}
              </div>
              {scorePercentage < 85 && (
                <div className="text-xs text-silver/60 mt-2">
                  Target: 85+ for approval
                </div>
              )}
            </div>

            {/* Score Breakdown */}
            <div className="w-full space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-silver/60">Keyword Density</span>
                <span className="text-bright-blue">{breakdown.keywordDensity || '--'}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver/60">Format & Structure</span>
                <span className="text-bright-blue">{breakdown.formatStructure || '--'}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver/60">Metrics & Quantification</span>
                <span className="text-bright-blue">{breakdown.metricsQuantification || '--'}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-silver/60">Industry Relevance</span>
                <span className="text-bright-blue">{breakdown.industryRelevance || '--'}/25</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Agent Status */}
      <Card>
        <CardHeader>
          <CardTitle>Agent Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {agents.map((agent, idx) => {
              const isActive = activeAgent === agent;
              const isCompleted = completedAgents.includes(agent);
              const bgColor = agentColors[agent];

              return (
                <div key={agent} className="flex items-center gap-3">
                  {/* Status indicator */}
                  <div className={`w-3 h-3 rounded-full ${
                    isCompleted
                      ? `${bgColor} opacity-100`
                      : isActive
                        ? `${bgColor} opacity-100 pulse-glow`
                        : 'bg-dark-silver opacity-30'
                  }`} />

                  {/* Agent name */}
                  <div className="flex-1">
                    <span className={`text-sm font-medium ${
                      isActive || isCompleted
                        ? 'text-silver'
                        : 'text-silver/50'
                    }`}>
                      {agent}
                    </span>
                  </div>

                  {/* Status badge */}
                  {isCompleted && (
                    <span className="text-xs text-green-400">✓ Complete</span>
                  )}
                  {isActive && (
                    <span className="text-xs text-bright-blue animate-pulse">
                      ⟳ Processing
                    </span>
                  )}

                  {/* Arrow to next */}
                  {idx < agents.length - 1 && (
                    <div className="text-silver/30 text-xs">↓</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Optimization Loop Info */}
          <div className="mt-4 p-3 bg-stark-blue/10 border border-stark-blue/30 rounded text-xs text-silver/70">
            <div className="font-medium text-bright-blue mb-1">Recursive Optimization</div>
            <div>
              If ATS score &lt; 85, Expert or Forge will re-optimize automatically.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-dark-silver/50 rounded p-3">
              <div className="text-2xl font-bold text-bright-blue">0</div>
              <div className="text-xs text-silver/60">Revisions</div>
            </div>
            <div className="bg-dark-silver/50 rounded p-3">
              <div className="text-2xl font-bold text-accent">---</div>
              <div className="text-xs text-silver/60">Processing Time</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
