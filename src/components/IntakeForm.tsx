'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { ResumeReviewer } from '@/components/ResumeReviewer';

interface IntakeFormProps {
  onStart: (data: any) => void;
  onReviewAnalysis?: (analysis: any) => void;
}

export default function IntakeForm({ onStart, onReviewAnalysis }: IntakeFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    headline: '',
    summary: '',
    currentRole: '',
    yearsExperience: '',
    skills: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAnalysisComplete = (analysis: any) => {
    if (!analysis) return;

    // Mapping agent analysis to form fields
    setFormData(prev => ({
      ...prev,
      fullName: analysis.fullName || prev.fullName,
      currentRole: analysis.currentRole || analysis.experiencePattern?.split(' at ')[0] || prev.currentRole,
      skills: Array.isArray(analysis.technicalSkills) 
        ? analysis.technicalSkills.join(', ') 
        : prev.skills,
      summary: analysis.bestContent || analysis.experiencePattern || prev.summary,
    }));

    // Scroll to top to show filled fields
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (onReviewAnalysis) {
      onReviewAnalysis(analysis);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email) {
      alert('Please fill in all required fields');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsLoading(true);
    onStart({
      ...formData,
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Header */}
      <div className="max-w-2xl w-full mb-8 text-center">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-bright-blue to-accent mb-2">
          The Assembler
        </h1>
        <p className="text-silver/80 text-lg">
          Multi-Agent Resume Optimization System
        </p>
        <p className="text-silver/60 text-sm mt-2">
          Powered by Gemini 3.1 Flash | ATS Score 85+
        </p>
      </div>

      {/* Main Form Card */}
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Let&apos;s Get Started</CardTitle>
          <CardDescription>
            Provide your basic information and let our agents optimize your resume
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Full Name *
                </label>
                <Input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Email *
                </label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Phone
                </label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1-234-567-8900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Current Role
                </label>
                <Input
                  type="text"
                  name="currentRole"
                  value={formData.currentRole}
                  onChange={handleChange}
                  placeholder="e.g., Senior Developer"
                />
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Years of Experience
                </label>
                <Input
                  type="number"
                  name="yearsExperience"
                  value={formData.yearsExperience}
                  onChange={handleChange}
                  placeholder="5"
                  min="0"
                  max="70"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-silver mb-2">
                  Professional Headline
                </label>
                <Input
                  type="text"
                  name="headline"
                  value={formData.headline}
                  onChange={handleChange}
                  placeholder="Tech leader with 5 years in AI/ML"
                />
              </div>
            </div>

            {/* Professional Summary */}
            <div>
              <label className="block text-sm font-medium text-silver mb-2">
                Professional Summary
              </label>
              <Textarea
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                placeholder="Brief overview of your professional background..."
                rows={4}
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-silver mb-2">
                Key Skills (comma-separated)
              </label>
              <Textarea
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="Python, React, Kubernetes, AWS, ..."
                rows={3}
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 text-lg"
              >
                {isLoading ? 'Starting Optimization...' : 'Start Optimization'}
              </Button>
              <p className="text-xs text-silver/50 mt-4 text-center">
                Your data will be processed by our 5-agent swarm system. Standard Gemini API rates apply.
              </p>
            </div>
          </form>

          {/* Resume Reviewer Section */}
          <div className="mt-8 pt-8 border-t border-silver/20">
            <ResumeReviewer 
              onAnalysisComplete={handleAnalysisComplete}
              isLoading={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Footer Info */}
      <div className="max-w-2xl w-full mt-8 pt-8 border-t border-stark-blue/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-bright-blue font-bold text-2xl">5</div>
            <div className="text-sm text-silver/60">Agent Swarm</div>
          </div>
          <div>
            <div className="text-bright-blue font-bold text-2xl">∞</div>
            <div className="text-sm text-silver/60">Recursive Optimization</div>
          </div>
          <div>
            <div className="text-bright-blue font-bold text-2xl">85+</div>
            <div className="text-sm text-silver/60">ATS Score Target</div>
          </div>
        </div>
      </div>
    </div>
  );
}
