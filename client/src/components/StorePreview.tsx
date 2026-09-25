import React, { useState } from 'react';
import {
  Monitor,
  Smartphone,
  ExternalLink,
  Download,
  Copy,
  Check,
  Send,
  Sparkles,
  RotateCw,
} from 'lucide-react';

interface StorePreviewProps {
  projectId: string;
}

export const StorePreview: React.FC<StorePreviewProps> = ({ projectId }) => {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isApplyingPrompt, setIsApplyingPrompt] = useState(false);
  const [promptFeedback, setPromptFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const previewUrl = `/api/projects/${projectId}/preview`;

  const handleApplyPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim() || isApplyingPrompt) return;

    setIsApplyingPrompt(true);
    setPromptFeedback(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/customize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: customPrompt }),
      });
      const data = await res.json();
      if (data.success) {
        setPromptFeedback(`השינוי עודכן בהצלחה: "${customPrompt}"`);
        setCustomPrompt('');
        setIframeKey((prev) => prev + 1);
      } else {
        setPromptFeedback('שגיאה בעדכון השינוי');
      }
    } catch (err) {
      setPromptFeedback('שגיאה בתקשורת עם השרת');
    } finally {
      setIsApplyingPrompt(false);
    }
  };

  const handleCopyReactCode = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/export`);
      const data = await res.json();
      if (data.success && data.data?.reactCode) {
        await navigator.clipboard.writeText(data.data.reactCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleDownloadHtml = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/export`);
      const data = await res.json();
      if (data.success && data.data?.htmlBundle) {
        const blob = new Blob([data.data.htmlBundle], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${data.data.brandName || 'store'}-landing-page.html`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to download html:', err);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 backdrop-blur-xl">
      
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <span>תצוגה מקדימה חיה (Live Store Preview)</span>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
              Interactive
            </span>
          </h3>
          <p className="text-xs text-slate-400">חנות מסחר אלקטרוני ממירה מבוססת React ו-Tailwind</p>
        </div>

        {/* Action Buttons: Device Toggle, Copy, Download, Open */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Responsive Toggle */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setDevice('desktop')}
              className={`p-1.5 rounded-lg transition ${
                device === 'desktop'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת מחשב"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`p-1.5 rounded-lg transition ${
                device === 'mobile'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת נייד"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Refresh Frame */}
          <button
            onClick={() => setIframeKey((prev) => prev + 1)}
            className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition"
            title="רענן תצוגה מקדימה"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Copy React Code */}
          <button
            onClick={handleCopyReactCode}
            className="px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'הועתק!' : 'העתק קוד React'}</span>
          </button>

          {/* Download HTML */}
          <button
            onClick={handleDownloadHtml}
            className="px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>הורד אתר מוכן (HTML)</span>
          </button>

          {/* Open full tab */}
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition"
            title="פתח בחלון מלא"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex justify-center bg-slate-950 p-4 sm:p-6 rounded-2xl border border-slate-800/80 overflow-hidden min-h-[580px]">
        <div
          className={`transition-all duration-300 overflow-hidden shadow-2xl ${
            device === 'mobile'
              ? 'w-[375px] h-[667px] rounded-[40px] border-8 border-slate-800'
              : 'w-full h-[650px] rounded-2xl border border-slate-800'
          }`}
        >
          <iframe
            key={iframeKey}
            src={previewUrl}
            title="Store Preview"
            className="w-full h-full bg-white border-0"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      </div>

      {/* Customization Prompt Box (PRD Feature: "תשנה את הכפתורים לכחול", etc.) */}
      <div className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h4 className="text-sm font-bold text-white">עריכת החנות בפרומפט (AI Customization)</h4>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">Astra Co-Pilot</span>
        </div>
        <p className="text-xs text-slate-400">
          רוצה לשנות משהו? כתוב בשפה חופשית (למשל: "תשנה את כפתור הרכישה לזהב", "תוסיף עוד ביקורת מלקוח בישראל")
        </p>

        <form onSubmit={handleApplyPrompt} className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="למשל: תשנה את הכפתורים לצבע כתום והוסף טיימר של 10 דקות..."
            className="flex-1 bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
            disabled={isApplyingPrompt}
          />
          <button
            type="submit"
            disabled={isApplyingPrompt || !customPrompt.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition"
          >
            <span>{isApplyingPrompt ? 'מעדכן...' : 'החל שינוי'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {promptFeedback && (
          <p className="text-xs font-semibold text-emerald-400 mt-1 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{promptFeedback}</span>
          </p>
        )}
      </div>

    </div>
  );
};
