import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  AlertCircle,
  ExternalLink,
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
    title: 'שליפת נתונים ותמונות מאליאקספרס',
    service: 'Service A (Scraper)',
    description: 'מחלץ כותרת, מפרט טכני, מחיר ותמונות מקור ברזולוציה גבוהה',
  },
  {
    id: 'COPYWRITING',
    title: 'קופירייטינג שיווקי ויצירת מותג ב-AI',
    service: 'Service B (AI Copywriter)',
    description: 'מייצר שם מותג יוקרתי, כותרות שיווקיות (Hooks), תיאור כאב-פתרון ו-FAQs',
  },
  {
    id: 'IMAGE_GENERATION',
    title: 'עיבוד תמונות אווירה (Lifestyle & Before/After)',
    service: 'Service C (AI Image Studio)',
    description: 'מסיר רקעים, משלב בסביבות שימוש ומפיק כרטיסי השוואה ויזואליים',
  },
  {
    id: 'UI_BUILDING',
    title: 'הרכבת קוד חנות React ממירה',
    service: 'Service D (UI Builder)',
    description: 'מרכיב את רכיבי המסטר פרומפט: Hero, טיימר, ביקורות, שאלות נפוצות וכפתור רכישה צף',
  },
];

export const LiveProgress: React.FC<LiveProgressProps> = ({ projectId, onCompleted }) => {
  const [currentStatus, setCurrentStatus] = useState<string>('PENDING');
  const [currentStep, setCurrentStep] = useState<string>('STORE_REQUEST_RECEIVED');
  const [liveMessage, setLiveMessage] = useState<string>('בקשה נשלחה לתור Kafka. ממתין למעבד...');
  const [logHistory, setLogHistory] = useState<Array<{ text: string; time: string }>>([]);
  const [isDone, setIsDone] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);

  useEffect(() => {
    console.log(`Connecting to SSE stream for project ${projectId}...`);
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
      // Fallback polling if SSE disconnects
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
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8 backdrop-blur-xl">
      
      {/* Top Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-400">
              מזהה פרויקט: {projectId.slice(-8)}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
            <span className="text-xs text-slate-400 font-mono">Kafka Event-Driven Stream</span>
          </div>
          <h3 className="text-2xl font-black text-white mt-1">
            {isDone ? '🎉 החנות הושלמה בהצלחה!' : 'מייצר את החנות שלך בזמן אמת...'}
          </h3>
          <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
            {!isDone && <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>}
            <span>{liveMessage}</span>
          </p>
        </div>

        {isDone && (
          <div className="flex items-center gap-3">
            <a
              href={`/api/projects/${projectId}/preview`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition"
            >
              <span>פתח בחלון מלא</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* 4 Pipeline Steps Visual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PIPELINE_STEPS.map((step, idx) => {
          const state = getStepState(step.id);

          return (
            <div
              key={step.id}
              className={`p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                state === 'completed'
                  ? 'bg-slate-950/60 border-emerald-500/40 shadow-emerald-500/5'
                  : state === 'active'
                  ? 'bg-indigo-950/40 border-indigo-500 shadow-lg shadow-indigo-500/10'
                  : 'bg-slate-950/30 border-slate-800/80 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 font-mono">0{idx + 1}</span>
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{step.service}</span>
                  </div>
                  <h4 className="text-base font-bold text-white">{step.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
                </div>

                <div className="shrink-0 mt-1">
                  {state === 'completed' ? (
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : state === 'active' ? (
                    <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 animate-spin">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-slate-800 text-slate-600 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Event Terminal Feed */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800/80 p-4 font-mono text-xs text-slate-400 space-y-2 max-h-40 overflow-y-auto">
        <div className="flex items-center justify-between text-slate-500 border-b border-slate-800/60 pb-1.5 mb-2">
          <span>יומן אירועים חי (Live Kafka Event Feed)</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">SSE Stream Active</span>
        </div>
        {logHistory.length === 0 ? (
          <p className="text-slate-600 italic">ממתין להגעת אירועים מהמיקרו-שירותים...</p>
        ) : (
          logHistory.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-slate-600">[{item.time}]</span>
              <span className="text-indigo-400">➜</span>
              <span className="text-slate-200">{item.text}</span>
            </div>
          ))
        )}
      </div>

      {hasError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>אירעה שגיאה בעיבוד: {hasError}</span>
        </div>
      )}

    </div>
  );
};
