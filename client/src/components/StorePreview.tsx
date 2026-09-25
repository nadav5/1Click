import React, { useState } from 'react';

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
        setPromptFeedback(`APPLIED: "${customPrompt}"`);
        setCustomPrompt('');
        setIframeKey((prev) => prev + 1);
      } else {
        setPromptFeedback('FAILED TO UPDATE');
      }
    } catch {
      setPromptFeedback('COMMUNICATION ERROR');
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
    <div className="bg-[#fefefe] border border-[#000000] p-6 sm:p-10 space-y-6" style={{ borderRadius: '3px' }}>
      
      {/* Top Header Bar */}
      <div className="border-b border-[#000000] pb-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.02em] font-medium text-[#666666] block mb-1">
            STAGE PREVIEW [CANVAS]
          </span>
          <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
            EDITORIAL STOREFRONT STAGE
          </h3>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Viewport switch */}
          <div className="flex border border-[#000000]" style={{ borderRadius: '3px' }}>
            <button
              onClick={() => setDevice('desktop')}
              className={`px-3 py-1.5 text-[11px] uppercase font-bold tracking-[0.015em] transition-none ${
                device === 'desktop' ? 'bg-[#000000] text-[#fefefe]' : 'bg-[#fefefe] text-[#000000]'
              }`}
            >
              DESKTOP [1440]
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`px-3 py-1.5 text-[11px] uppercase font-bold tracking-[0.015em] border-r border-[#000000] transition-none ${
                device === 'mobile' ? 'bg-[#000000] text-[#fefefe]' : 'bg-[#fefefe] text-[#000000]'
              }`}
            >
              MOBILE [375]
            </button>
          </div>

          {/* Reload frame */}
          <button
            onClick={() => setIframeKey((prev) => prev + 1)}
            className="px-3 py-1.5 text-[11px] uppercase font-medium tracking-[0.015em] border border-[#c3c3c3] hover:border-[#000000] text-[#000000] bg-[#fefefe] transition-none"
            style={{ borderRadius: '3px' }}
          >
            RELOAD ↺
          </button>

          {/* Copy React Code */}
          <button
            onClick={handleCopyReactCode}
            className="px-3.5 py-1.5 text-[11px] uppercase font-bold tracking-[0.015em] border border-[#000000] bg-[#fefefe] hover:bg-[#000000] text-[#000000] hover:text-[#fefefe] transition-none"
            style={{ borderRadius: '3px' }}
          >
            {copied ? 'COPIED ✓' : 'COPY REACT CODE →'}
          </button>

          {/* Download HTML */}
          <button
            onClick={handleDownloadHtml}
            className="px-3.5 py-1.5 text-[11px] uppercase font-bold tracking-[0.015em] border border-[#000000] bg-[#000000] hover:bg-[#fefefe] text-[#fefefe] hover:text-[#000000] transition-none"
            style={{ borderRadius: '3px' }}
          >
            DOWNLOAD HTML →
          </button>

          {/* Fullscreen */}
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-[11px] uppercase font-bold tracking-[0.015em] border border-[#000000] bg-[#fefefe] hover:bg-[#000000] text-[#000000] hover:text-[#fefefe] transition-none"
            style={{ borderRadius: '3px' }}
          >
            ↗
          </a>
        </div>
      </div>

      {/* Frame Container */}
      <div className="bg-[#e3e2e2] p-4 sm:p-8 flex justify-center border border-[#c3c3c3]" style={{ borderRadius: '3px' }}>
        <div
          className={`transition-none bg-[#fefefe] border border-[#000000] overflow-hidden ${
            device === 'mobile'
              ? 'w-[375px] h-[680px]'
              : 'w-full h-[720px]'
          }`}
          style={{ borderRadius: '3px' }}
        >
          <iframe
            key={iframeKey}
            src={previewUrl}
            title="Store Preview"
            className="w-full h-full border-0 bg-[#fefefe]"
          />
        </div>
      </div>

      {/* Editorial Co-Pilot Prompt Box */}
      <div className="border border-[#c3c3c3] p-5 sm:p-6 bg-[#fefefe] space-y-3" style={{ borderRadius: '3px' }}>
        <div className="flex items-center justify-between">
          <span className="text-[12px] uppercase font-bold tracking-[0.015em] text-[#000000]">
            EDITORIAL CO-PILOT [NATURAL LANGUAGE REVISION]
          </span>
          <span className="text-[10px] uppercase font-mono text-[#666666]">
            ACME ASTRA PROMPT
          </span>
        </div>
        <p className="text-[11px] uppercase tracking-[0.015em] text-[#666666]">
          SUBMIT SPECIFIC PROMPT DIRECTIVES (E.G. "CHANGE CALL-TO-ACTION TO TERRACOTTA", "ADD 3 VERIFIED REVIEWS FROM LONDON").
        </p>

        <form onSubmit={handleApplyPrompt} className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="ENTER REVISION DIRECTIVE..."
            className="flex-1 bg-[#fefefe] border border-[#c3c3c3] focus:border-[#000000] px-4 py-2.5 text-xs text-[#000000] placeholder:text-[#aeaaaa] uppercase tracking-[0.015em] outline-none"
            style={{ borderRadius: '3px' }}
            disabled={isApplyingPrompt}
          />
          <button
            type="submit"
            disabled={isApplyingPrompt || !customPrompt.trim()}
            className="px-5 py-2.5 text-[11px] uppercase font-bold tracking-[0.02em] border border-[#000000] bg-[#000000] hover:bg-[#fefefe] text-[#fefefe] hover:text-[#000000] disabled:bg-[#c3c3c3] disabled:text-[#666666] disabled:border-[#c3c3c3] transition-none"
            style={{ borderRadius: '3px' }}
          >
            {isApplyingPrompt ? 'PROCESSING...' : 'APPLY DIRECTIVE →'}
          </button>
        </form>

        {promptFeedback && (
          <p className="text-[11px] uppercase font-bold tracking-[0.02em] text-[#000000] mt-1">
            ✓ {promptFeedback}
          </p>
        )}
      </div>

    </div>
  );
};
