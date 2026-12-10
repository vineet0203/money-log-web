"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Download, Printer, Share2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { ReceiptHtmlFrame } from '@/components/pos/common/ReceiptHtmlFrame';
import { downloadReceiptPdf, shareReceiptPdf, PaperWidth } from '@/lib/receiptPdf';

interface PublicReceiptResponse {
  success: boolean;
  html: string;
  paperWidth: PaperWidth;
  orderNumber: string;
  storeName: string;
  currencySymbol: string;
  grandTotal: number;
}

const noopSubscribe = () => () => {};
function canSharePdfFiles() {
  try {
    return Boolean(
      navigator.canShare?.({ files: [new File([''], 'r.pdf', { type: 'application/pdf' })] })
    );
  } catch {
    return false;
  }
}

export default function PublicReceiptView({ token }: { token: string }) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [paperWidth, setPaperWidth] = useState<PaperWidth | null>(null);
  const [busy, setBusy] = useState<'pdf' | 'share' | null>(null);
  const [loadedHtml, setLoadedHtml] = useState<string | null>(null);
  const canShareFiles = useSyncExternalStore(noopSubscribe, canSharePdfFiles, () => false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-receipt', token, paperWidth],
    queryFn: async () => {
      const { data } = await api.get<PublicReceiptResponse>(
        `/public/receipts/${encodeURIComponent(token)}`,
        { params: paperWidth ? { paperWidth } : undefined, withCredentials: false }
      );
      return data;
    },
    retry: false,
    placeholderData: (prev) => prev,
  });

  const width: PaperWidth = paperWidth || data?.paperWidth || '80mm';
  const fileName = `Receipt-${(data?.orderNumber || 'receipt').replace(/[^\w-]/g, '_')}-${width}.pdf`;

  // The iframe re-renders when html changes; it is "ready" once that html has loaded
  const html = data?.html;
  const frameReady = Boolean(html) && loadedHtml === html;
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame || !html) return;
    const markReady = () => {
      if (frame.contentDocument?.querySelector('.receipt')) setLoadedHtml(html);
    };
    frame.addEventListener('load', markReady);
    if (frame.contentDocument?.readyState === 'complete') queueMicrotask(markReady);
    return () => frame.removeEventListener('load', markReady);
  }, [html]);

  const handleDownload = useCallback(async () => {
    if (!iframeRef.current) return;
    setBusy('pdf');
    try {
      await downloadReceiptPdf(iframeRef.current, width, fileName);
    } catch (err) {
      console.error(err);
      alert('Could not create the PDF. Please try again.');
    } finally {
      setBusy(null);
    }
  }, [width, fileName]);

  const handleShare = async () => {
    if (!iframeRef.current) return;
    setBusy('share');
    try {
      await shareReceiptPdf(iframeRef.current, width, fileName, data?.orderNumber);
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') console.error(err);
    } finally {
      setBusy(null);
    }
  };


  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <p className="text-slate-600 text-sm text-center">
          This receipt link is invalid or has expired.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 flex flex-col items-center">
      <div className="w-full max-w-[440px] flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
          {(['80mm', '58mm'] as PaperWidth[]).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setPaperWidth(w)}
              className={`px-3 py-1.5 rounded-md transition ${
                width === w ? 'bg-[#001c38] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {canShareFiles && (
            <button
              type="button"
              onClick={handleShare}
              disabled={!frameReady || busy !== null}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-60"
            >
              <Share2 size={14} />
              {busy === 'share' ? 'Preparing…' : 'Share'}
            </button>
          )}
          <button
            type="button"
            onClick={() => iframeRef.current?.contentWindow?.print()}
            disabled={!frameReady}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-60"
          >
            <Printer size={14} />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!frameReady || busy !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#001c38] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            <Download size={14} />
            {busy === 'pdf' ? 'Preparing…' : 'Download PDF'}
          </button>
        </div>
      </div>

      <ReceiptHtmlFrame
        html={data?.html}
        isLoading={isLoading}
        paperWidth={width}
        iframeRef={iframeRef}
      />
    </div>
  );
}
