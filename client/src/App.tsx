import React, { useState } from 'react';
import { Header } from './components/Header';
import { StoreForm } from './components/StoreForm';
import { LiveProgress } from './components/LiveProgress';
import { StorePreview } from './components/StorePreview';
import { ProjectHistory } from './components/ProjectHistory';
import { Sparkles, CheckCircle2 } from 'lucide-react';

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
        alert(data.error || 'שגיאה בשליחת הבקשה');
      }
    } catch (err) {
      console.error('Failed to submit store generation:', err);
      alert('שגיאה בתקשורת עם השרת');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePipelineCompleted = (projectId: string) => {
    setIsCompleted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Main Store Form */}
        <StoreForm onSubmit={handleStartGeneration} isLoading={isSubmitting} />

        {/* Live Interactive Progress Screen (PRD Requirement) */}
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

        {/* Recent Generated Stores */}
        <ProjectHistory
          onSelectProject={(id) => {
            setActiveProjectId(id);
            setIsCompleted(true);
          }}
          currentProjectId={activeProjectId}
        />

      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600">
        <p>Dropship AI Studio © 2026 • Powered by Express, TypeScript, Kafka, MongoDB & React</p>
      </footer>
    </div>
  );
}
