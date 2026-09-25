import React, { useState } from 'react';
import {
  Monitor,
  Smartphone,
  ExternalLink,
  Download,
  Copy,
  Check,
  Send,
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
        setPromptFeedback(`השינוי עודכן: "${customPrompt}"`);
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
    <div className="bg-[#ffffff] border border-[#d6d6d6] rounded-[24px] p-6 sm:p-10 space-y-6">
      
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f5f5f7] pb-5">
        <div>
          <h2 className="text-[21px] font-semibold text-[#1d1d1f] tracking-tight">
            תצוגה מקדימה חיה
          </h2>
          <p className="text-[13px] text-[#707070]">עמוד מוצר מלא מוכן לפרסום ומכירה</p>
        </div>

        {/* Action Controls: Device Toggle & Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Responsive Toggle */}
          <div className="bg-[#f5f5f7] p-1 rounded-full flex items-center gap-1 border border-[#d6d6d6]">
            <button
              onClick={() => setDevice('desktop')}
              className={`p-1.5 rounded-full transition ${
                device === 'desktop'
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#707070] hover:text-[#1d1d1f]'
              }`}
              title="תצוגת מחשב"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`p-1.5 rounded-full transition ${
                device === 'mobile'
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#707070] hover:text-[#1d1d1f]'
              }`}
              title="תצוגת נייד"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Refresh Frame */}
          <button
            onClick={() => setIframeKey((prev) => prev + 1)}
            className="p-2 bg-[#f5f5f7] hover:bg-[#e2e2e5] border border-[#d6d6d6] rounded-full text-[#707070] hover:text-[#1d1d1f] transition"
            title="רענן תצוגה מקדימה"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Copy React Code */}
          <button
            onClick={handleCopyReactCode}
            className="px-4 py-2 rounded-full border border-[#0066cc] text-[13px] font-normal text-[#0066cc] hover:bg-[#0066cc]/5 transition flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#34c759]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'הועתק!' : 'העתק קוד React'}</span>
          </button>

          {/* Download HTML */}
          <button
            onClick={handleDownloadHtml}
            className="px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-[13px] font-normal text-white transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>הורד אתר מוכן</span>
          </button>

          {/* Open full tab */}
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 bg-[#f5f5f7] hover:bg-[#e2e2e5] border border-[#d6d6d6] text-[#1d1d1f] rounded-full transition"
            title="פתח בחלון מלא"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex justify-center bg-[#f5f5f7] p-4 sm:p-8 rounded-[20px] overflow-hidden min-h-[600px]">
        <div
          className={`transition-all duration-300 overflow-hidden shadow-sm bg-white ${
            device === 'mobile'
              ? 'w-[375px] h-[667px] rounded-[36px] border-[6px] border-[#1d1d1f]'
              : 'w-full h-[650px] rounded-[16px] border border-[#d6d6d6]'
          }`}
        >
          <iframe
            key={iframeKey}
            src={previewUrl}
            title="Store Preview"
            className="w-full h-full bg-white border-0"
          />
        </div>
      </div>

      {/* Customization Prompt Box */}
      <div className="bg-[#f5f5f7] rounded-[18px] p-5 space-y-3 border border-[#d6d6d6]/60">
        <div>
          <h3 className="text-[15px] font-semibold text-[#1d1d1f]">
            התאמה אישית בפרומפט
          </h3>
          <p className="text-[13px] text-[#707070]">
            כתוב בשפה חופשית את השינויים שתרצה לבצע (למשל: "שנה את הכפתור לכחול כהה", "הוסף ביקורת מלקוח בישראל")
          </p>
        </div>

        <form onSubmit={handleApplyPrompt} className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="למשל: שנה את כותרת המבצע והוסף פירוט על משלוח עד 3 ימים..."
            className="flex-1 bg-white border border-[#d6d6d6] focus:border-[#0071e3] rounded-full px-4 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#858585] outline-none transition"
            disabled={isApplyingPrompt}
          />
          <button
            type="submit"
            disabled={isApplyingPrompt || !customPrompt.trim()}
            className="bg-[#0071e3] hover:bg-[#0077ed] disabled:bg-[#e2e2e5] disabled:text-[#858585] text-white text-[14px] font-normal px-5 py-2.5 rounded-full flex items-center gap-1.5 transition"
          >
            <span>{isApplyingPrompt ? 'מעדכן...' : 'החל'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {promptFeedback && (
          <p className="text-[13px] text-[#0066cc] mt-1 flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            <span>{promptFeedback}</span>
          </p>
        )}
      </div>

    </div>
  );
};
