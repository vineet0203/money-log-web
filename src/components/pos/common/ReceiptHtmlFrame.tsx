"use client";

import React, { useCallback, useState } from 'react';

interface ReceiptHtmlFrameProps {
  html?: string | null;
  isLoading?: boolean;
  paperWidth?: '80mm' | '58mm';
  iframeRef?: React.RefObject<HTMLIFrameElement | null>;
  className?: string;
}

export function ReceiptHtmlFrame({
  html,
  isLoading = false,
  paperWidth = '80mm',
  iframeRef,
  className = '',
}: ReceiptHtmlFrameProps) {
  const [height, setHeight] = useState(560);

  const handleLoad = useCallback(
    (e: React.SyntheticEvent<HTMLIFrameElement>) => {
      try {
        const doc = e.currentTarget.contentDocument;
        if (doc?.body) {
          const measured = Math.max(doc.body.scrollHeight, doc.documentElement?.scrollHeight || 0);
          if (measured > 0) {
            setHeight(measured + 12);
          }
        }
      } catch {
        // Ignore cross-origin measurement issues
      }
    },
    []
  );

  if (isLoading || !html) {
    return (
      <div className="py-16 flex items-center justify-center text-slate-400">
        <div className="h-5 w-5 border-2 border-[#159A1D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`w-full flex justify-center ${
        paperWidth === '58mm' ? 'max-w-[320px]' : 'max-w-[440px]'
      } mx-auto ${className}`}
    >
      <iframe
        ref={iframeRef}
        srcDoc={html}
        sandbox="allow-same-origin allow-modals"
        title="Receipt Preview"
        onLoad={handleLoad}
        style={{ height: `${height}px` }}
        className="w-full border-0 bg-transparent overflow-hidden"
      />
    </div>
  );
}
