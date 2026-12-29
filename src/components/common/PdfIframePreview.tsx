'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

interface PdfIframePreviewProps {
  src: string;
  title?: string;
  className?: string;
  zoomMultiplier?: number;
}

/**
 * Renders a PDF inside an iframe and automatically detects the PDF's /MediaBox
 * width to calculate a numeric #zoom=<pct> so narrow receipts (e.g. 80mm POS)
 * fill the available preview width instead of appearing half-sized.
 */
export default function PdfIframePreview({
  src,
  title = 'PDF Preview',
  className = 'w-full h-full border-0 bg-white',
  zoomMultiplier = 1,
}: PdfIframePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [pdfWidthPt, setPdfWidthPt] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setContainerWidth(w);
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const cleanUrl = src.split('#')[0];

    fetch(cleanUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (cancelled || !buf) return;
        // Inspect the PDF bytes for /MediaBox [x0 y0 x1 y1]
        const slice = buf.byteLength > 131072 ? buf.slice(0, 131072) : buf;
        const text = new TextDecoder('latin1').decode(slice);
        const match = text.match(
          /\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/
        );
        if (match) {
          const x0 = parseFloat(match[1]);
          const x1 = parseFloat(match[3]);
          const widthPt = Math.abs(x1 - x0);
          if (Number.isFinite(widthPt) && widthPt > 20) {
            setPdfWidthPt(widthPt);
          }
        }
      })
      .catch(() => {
        // Fallback silently to default FitH if CORS or network prevents inspection
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  const iframeSrc = useMemo(() => {
    const base = src.split('#')[0];
    if (pdfWidthPt && containerWidth > 0) {
      const pdfCssWidth = pdfWidthPt * (96 / 72);
      const basePct = ((containerWidth - 28) / pdfCssWidth) * 100;
      const finalPct = Math.max(40, Math.min(400, Math.round((basePct * zoomMultiplier) / 5) * 5));
      return `${base}#toolbar=0&navpanes=0&scrollbar=1&zoom=${finalPct}`;
    }
    return `${base}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
  }, [src, pdfWidthPt, containerWidth, zoomMultiplier]);

  return (
    <div ref={containerRef} className="w-full h-full">
      <iframe key={iframeSrc} src={iframeSrc} title={title} className={className} />
    </div>
  );
}
