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
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col font-sans antialiased">
      <Header />

      <main className="flex-1 max-w-[980px] w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
        
        {/* Main Store Form */}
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

        {/* Recent Generated Stores */}
        <ProjectHistory
          onSelectProject={(id) => {
            setActiveProjectId(id);
            setIsCompleted(true);
          }}
          currentProjectId={activeProjectId}
        />

      </main>

      {/* Apple-style Footer */}
      <footer className="border-t border-[#d6d6d6] bg-[#f5f5f7] py-8 text-center text-[12px] text-[#707070] leading-[1.33]">
        <div className="max-w-[980px] mx-auto px-4 space-y-2">
          <p>Dropship AI Studio © 2026. כל הזכויות שמורות. מעוצב בהשראת תפיסת הגלריה הטהורה של Apple.</p>
          <p className="text-[#858585]">מופעל על גבי ארכיטקטורת Event-Driven Microservices עם Kafka, MongoDB ו-React.</p>
        </div>
      </footer>
    </div>
  );
}
