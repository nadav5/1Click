import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

interface LiveProgressProps {
  projectId: string;
  onCompleted: (projectId: string) => void;
}

interface StepInfo {
  id: string;
  title: string;
  service: string;
  description: string;
}

const PIPELINE_STEPS: StepInfo[] = [
  {
    id: 'SCRAPING',
    title: 'שליפת נתונים מאליאקספרס',
    service: 'Service A (Scraper)',
    description: 'חילוץ כותרת, מפרט, מחיר ותמונות מקור',
  },
  {
    id: 'COPYWRITING',
    title: 'קופירייטינג שיווקי ויצירת מותג ב-AI',
    service: 'Service B (AI Copywriter)',
    description: 'שם מותג, כותרות שיווקיות, תיאור פתרון ושאלות נפוצות',
  },
  {
    id: 'IMAGE_GENERATION',
    title: 'עיבוד תמונות אווירה והסרת רקעים',
    service: 'Service C (AI Image Studio)',
    description: 'הפקת תמונות Lifestyle והשוואת Before & After',
  },
  {
    id: 'UI_BUILDING',
    title: 'הרכבת קוד חנות React ממירה',
    service: 'Service D (UI Builder)',
    description: 'מבנה גלריה נקי, מחיר פסיכולוגי, ביקורות וכפתור רכישה צף',
  },
];

export const LiveProgress: React.FC<LiveProgressProps> = ({ projectId, onCompleted }) => {
  const [currentStatus, setCurrentStatus] = useState<string>('PENDING');
  const [currentStep, setCurrentStep] = useState<string>('STORE_REQUEST_RECEIVED');
  const [liveMessage, setLiveMessage] = useState<string>('ממתין לתחילת העבודה בתור...');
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
          { text: data.message, time: new Date().toLocaleTimeString('he-IL') },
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
    <div className="bg-[#ffffff] border border-[#d6d6d6] rounded-[24px] p-6 sm:p-10 space-y-6">
      
      {/* Top Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#f5f5f7] pb-6">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[#707070]">
            <span>פרויקט: {projectId.slice(-6)}</span>
            <span>•</span>
            <span>זרימת אירועים בזמן אמת</span>
          </div>
          <h2 className="text-[26px] font-semibold text-[#1d1d1f] tracking-tight mt-1">
            {isDone ? 'החנות מוכנה לצפייה' : 'בונה את החנות שלך...'}
          </h2>
          <p className="text-[14px] text-[#707070] mt-1 flex items-center gap-2">
            {!isDone && <span className="w-2 h-2 rounded-full bg-[#0071e3] animate-ping"></span>}
            <span>{liveMessage}</span>
          </p>
        </div>

        {isDone && (
          <a
            href={`/api/projects/${projectId}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-[14px] font-normal py-[11px] px-[21px] flex items-center gap-2 transition"
          >
            <span>פתח בחלון מלא</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* 4 Pipeline Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PIPELINE_STEPS.map((step, idx) => {
          const state = getStepState(step.id);

          return (
            <div
              key={step.id}
              className={`p-5 rounded-[18px] border transition-all ${
                state === 'completed'
                  ? 'bg-[#ffffff] border-[#34c759]/40'
                  : state === 'active'
                  ? 'bg-[#f5f5f7] border-[#0071e3]'
                  : 'bg-[#f5f5f7]/60 border-transparent opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-[#707070]">{step.service}</span>
                  <h3 className="text-[15px] font-semibold text-[#1d1d1f]">{step.title}</h3>
                  <p className="text-[13px] text-[#707070] leading-[1.4]">{step.description}</p>
                </div>

                <div className="shrink-0 mt-1">
                  {state === 'completed' ? (
                    <div className="w-6 h-6 rounded-full bg-[#34c759] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : state === 'active' ? (
                    <div className="w-6 h-6 rounded-full border-2 border-[#0071e3] border-t-transparent animate-spin"></div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#e2e2e5] text-[#858585] flex items-center justify-center">
                      <Clock className="w-3 h-3" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Log */}
      <div className="bg-[#f5f5f7] rounded-[16px] p-4 text-[12px] text-[#505050] font-mono space-y-1.5 max-h-36 overflow-y-auto">
        <div className="text-[11px] font-semibold text-[#707070] pb-1 border-b border-[#e2e2e5] flex items-center justify-between">
          <span>יומן אירועים חי</span>
          <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-[#d6d6d6]">SSE Live</span>
        </div>
        {logHistory.length === 0 ? (
          <p className="text-[#858585] italic pt-1">ממתין לאירועים מהשירותים...</p>
        ) : (
          logHistory.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-[#858585]">[{item.time}]</span>
              <span className="text-[#0071e3]">➜</span>
              <span className="text-[#1d1d1f]">{item.text}</span>
            </div>
          ))
        )}
      </div>

      {hasError && (
        <div className="p-4 rounded-[14px] bg-[#fff2f2] border border-[#ff3b30]/30 text-[#d70015] text-[13px] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>אירעה שגיאה: {hasError}</span>
        </div>
      )}

    </div>
  );
};
