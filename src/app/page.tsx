'use client';

import { useState } from 'react';
import Dashboard from '@/components/Dashboard';
import SwarmTerminal from '@/components/SwarmTerminal';
import IntakeForm from '@/components/IntakeForm';

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);
  const [resumeData, setResumeData] = useState(null);
  const [reviewAnalysis, setReviewAnalysis] = useState(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [currentAtsScore, setCurrentAtsScore] = useState(0);

  const handleStartProcess = (data: any) => {
    setResumeData({
      ...data,
      previousResumeAnalysis: reviewAnalysis,
    });
    setHasStarted(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-brushed-metal via-dark-silver to-brushed-metal">
      <div className="container mx-auto px-4 py-8">
        {!hasStarted ? (
          <IntakeForm 
            onStart={handleStartProcess}
            onReviewAnalysis={setReviewAnalysis}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SwarmTerminal 
                resumeData={resumeData} 
                onMessagesUpdate={setMessages}
                onAtsScoreUpdate={setCurrentAtsScore}
              />
            </div>
            <div className="lg:col-span-1">
              <Dashboard 
                messages={messages}
                atsScore={currentAtsScore}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
