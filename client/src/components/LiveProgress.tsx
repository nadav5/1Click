import React, { useEffect, useState } from 'react';

interface LiveProgressProps {
  projectId: string;
  onCompleted: (projectId: string) => void;
}

interface StepInfo {
  id: string;
  code: string;
  title: string;
  service: string;
  description: string;
}

const PIPELINE_STEPS: StepInfo[] = [
  {
    id: 'SCRAPING',
    code: '01',
    title: 'RAW DATA & SPECIFICATION SCRAPING',
    service: 'SERVICE A: SCRAPER',
    description: 'EXTRACTING TECHNICAL SPECS, ATTRIBUTES, HIGH-RES SOURCE PHOTOGRAPHY',
  },
  {
    id: 'COPYWRITING',
    code: '02',
    title: 'EDITORIAL COPY & BRAND ESSENCE',
    service: 'SERVICE B: COPYWRITER',
    description: 'SYNTHESIZING ARCHITECTURAL BRAND IDENTITY, HOOKS, PAIN-BENEFIT COPY & FAQS',
  },
  {
    id: 'IMAGE_GENERATION',
    code: '03',
    title: 'LIFESTYLE & ISOLATION PHOTOGRAPHY',
    service: 'SERVICE C: IMAGE STUDIO',
    description: 'REMOVING NOISE, FOCUSING COMPOSITION ON PURE PRODUCT FORM',
  },
  {
    id: 'UI_BUILDING',
    code: '04',
    title: 'REACT STOREFRONT COMPILATION',
    service: 'SERVICE D: UI BUILDER',
    description: 'ASSEMBLING EDITORIAL HERO, SOCIAL PROOF, BEFORE/AFTER & STICKY ACTIONS',
  },
];

export const LiveProgress: React.FC<LiveProgressProps> = ({ projectId, onCompleted }) => {
  const [currentStatus, setCurrentStatus] = useState<string>('PENDING');
  const [currentStep, setCurrentStep] = useState<string>('STORE_REQUEST_RECEIVED');
  const [liveMessage, setLiveMessage] = useState<string>('QUEUED IN KAFKA BROKER...');
  const [logHistory, setLogHistory] = useState<Array<{ text: string; time: string }>>([]);
  const [isDone, setIsDone] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);

  useEffect(() => {
    const eventSource = new EventSource(`/api/projects/${projectId}/stream`);

    eventSource.addEventListener('initial', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data);
        setCurrentStatus(data.status);
        setCurrentStep(data.progressStep);
        if (data.status === 'COMPLETED') {
          setIsDone(true);
          onCompleted(projectId);
        }
      } catch (err) {
        console.error('Error parsing SSE initial event:', err);
      }
    });

    eventSource.addEventListener('progress', (e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data);
        setCurrentStatus(data.status);
        setCurrentStep(data.progressStep);
        setLiveMessage(data.message);

        setLogHistory((prev) => [
          ...prev,
          { text: data.message, time: new Date().toLocaleTimeString('en-US', { hour12: false }) },
        ]);

        if (data.status === 'COMPLETED') {
          setIsDone(true);
          onCompleted(projectId);
          eventSource.close();
        } else if (data.status === 'FAILED') {
          setHasError(data.message || 'Pipeline failed');
          eventSource.close();
        }
      } catch (err) {
        console.error('Error parsing SSE progress event:', err);
      }
    });

    eventSource.onerror = () => {
      const pollInterval = setInterval(async () => {
        try {
          const res = await fetch(`/api/projects/${projectId}`);
          const json = await res.json();
          if (json.success && json.data) {
            setCurrentStatus(json.data.status);
            setCurrentStep(json.data.progressStep);
            if (json.data.status === 'COMPLETED') {
              setIsDone(true);
              onCompleted(projectId);
              clearInterval(pollInterval);
            }
          }
        } catch {}
      }, 2500);

      return () => clearInterval(pollInterval);
    };

    return () => {
      eventSource.close();
    };
  }, [projectId, onCompleted]);

  const getStepState = (stepId: string) => {
    const order = ['PENDING', 'SCRAPING', 'SCRAPED', 'COPYWRITING', 'COPY_COMPLETED', 'IMAGE_GENERATION', 'IMAGES_COMPLETED', 'UI_BUILDING', 'COMPLETED'];
    const currentIdx = order.indexOf(currentStatus);
    const stepTargetIdx = order.indexOf(stepId);

    if (currentStatus === 'COMPLETED') return 'completed';
    if (currentIdx > stepTargetIdx) return 'completed';
    if (currentIdx === stepTargetIdx || currentStatus.startsWith(stepId)) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-[#fefefe] border border-[#000000] p-6 sm:p-10 space-y-8" style={{ borderRadius: '3px' }}>
      
      {/* Header Block */}
      <div className="border-b border-[#000000] pb-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.02em] text-[#666666] mb-1 font-mono">
            <span>PROJECT ID [{projectId.slice(-8)}]</span>
            <span>/</span>
            <span>EVENT-DRIVEN STREAM</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
            {isDone ? 'STOREFRONT READY [100%]' : 'GENERATION IN PROGRESS...'}
          </h3>
          <p className="text-xs uppercase font-medium text-[#666666] tracking-[0.015em] mt-1">
            {liveMessage}
          </p>
        </div>

        {isDone && (
          <a
            href={`/api/projects/${projectId}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 border border-[#000000] bg-[#fefefe] hover:bg-[#000000] text-[#000000] hover:text-[#fefefe] text-[12px] uppercase font-bold tracking-[0.015em] transition-none flex items-center gap-2 self-start"
            style={{ borderRadius: '3px' }}
          >
            <span>OPEN FULLSCREEN →</span>
          </a>
        )}
      </div>

      {/* 4 Pipeline Steps Grid (4 Columns, 3px gutters) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[3px] bg-[#000000] border border-[#000000]" style={{ borderRadius: '3px' }}>
        {PIPELINE_STEPS.map((step) => {
          const state = getStepState(step.id);

          return (
            <div
              key={step.id}
              className={`p-5 transition-none flex flex-col justify-between min-h-[160px] ${
                state === 'completed'
                  ? 'bg-[#fefefe]'
                  : state === 'active'
                  ? 'bg-[#e3e2e2]'
                  : 'bg-[#fefefe] opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.02em] border-b border-[#c3c3c3] pb-2 mb-3">
                  <span className="font-bold text-[#000000]">{step.code}</span>
                  <span className="font-medium text-[#000000]">
                    [{state.toUpperCase()}]
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-[0.02em] text-[#666666] block mb-1">
                  {step.service}
                </span>
                <h4 className="text-[13px] font-bold uppercase tracking-[-0.01em] text-[#000000] leading-snug">
                  {step.title}
                </h4>
              </div>

              <p className="text-[10px] uppercase text-[#666666] tracking-[0.015em] leading-relaxed pt-3">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Editorial Event Feed Log */}
      <div className="border border-[#c3c3c3] p-4 bg-[#fefefe] font-mono text-xs space-y-2 max-h-40 overflow-y-auto" style={{ borderRadius: '3px' }}>
        <div className="flex items-center justify-between text-[#666666] border-b border-[#c3c3c3] pb-2 text-[10px] uppercase tracking-[0.02em]">
          <span>AUDIT EVENT JOURNAL</span>
          <span>SSE LIVE STREAM [200 OK]</span>
        </div>
        {logHistory.length === 0 ? (
          <p className="text-[#aeaaaa] uppercase text-[11px]">AWAITING KAFKA BROKER DISPATCH...</p>
        ) : (
          logHistory.map((item, idx) => (
            <div key={idx} className="flex items-baseline gap-3 text-[11px]">
              <span className="text-[#aeaaaa]">[{item.time}]</span>
              <span className="text-[#000000]">→</span>
              <span className="text-[#000000] font-medium">{item.text}</span>
            </div>
          ))
        )}
      </div>

      {hasError && (
        <div className="border border-[#9b1b01] bg-[#fefefe] p-4 text-[#9b1b01] text-xs uppercase font-bold tracking-[0.02em]" style={{ borderRadius: '3px' }}>
          ERROR DETECTED: {hasError}
        </div>
      )}

    </div>
  );
};
