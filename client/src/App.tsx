import React, { useState } from 'react';
import { Header } from './components/Header';
import { StoreForm } from './components/StoreForm';
import { LiveProgress } from './components/LiveProgress';
import { StorePreview } from './components/StorePreview';
import { ProjectHistory } from './components/ProjectHistory';

export default function App() {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleStartGeneration = async (params: {
    productUrl: string;
    targetLanguage: string;
    designStyle: string;
  }) => {
    setIsSubmitting(true);
    setIsCompleted(false);

    try {
      const response = await fetch('/api/generate-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      if (data.success && data.data?.projectId) {
        setActiveProjectId(data.data.projectId);
      } else {
        alert(data.error || 'ERROR INITIATING PIPELINE');
      }
    } catch (err) {
      console.error('Failed to submit store generation:', err);
      alert('COMMUNICATION ERROR WITH SERVER');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePipelineCompleted = (projectId: string) => {
    setIsCompleted(true);
  };

  return (
    <div className="min-h-screen bg-[#e3e2e2] text-[#000000] flex flex-col font-sans selection:bg-[#000000] selection:text-[#fefefe]">
      <Header />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 space-y-12">
        
        {/* Main Store Synthesis Form */}
        <StoreForm onSubmit={handleStartGeneration} isLoading={isSubmitting} />

        {/* Live Interactive Progress Screen */}
        {activeProjectId && (
          <LiveProgress
            projectId={activeProjectId}
            onCompleted={handlePipelineCompleted}
          />
        )}

        {/* Live Store Preview & Prompt Customization */}
        {activeProjectId && isCompleted && (
          <StorePreview projectId={activeProjectId} />
        )}

        {/* Project Archive Catalog */}
        <ProjectHistory
          onSelectProject={(id) => {
            setActiveProjectId(id);
            setIsCompleted(true);
          }}
          currentProjectId={activeProjectId}
        />

      </main>

      <footer className="border-t border-[#c3c3c3] bg-[#e3e2e2] py-8 text-center text-[11px] uppercase tracking-[0.02em] text-[#666666]">
        <div className="max-w-[1440px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>ACME STUDIO NEW ZEALAND — EDITORIAL CERAMICS ARCHITECTURE</span>
          <span>SYSTEM RUNNING ON KAFKA, MONGODB & REACT</span>
        </div>
      </footer>
    </div>
  );
}
