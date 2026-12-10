/**
 * Builds a PDF from the rendered receipt (inside a ReceiptHtmlFrame iframe) entirely in the browser.
 * Page width = paper width (80mm / 58mm), page height = measured receipt height,
 * so the PDF is one continuous thermal-style page with the exact on-screen design.
 */

export type PaperWidth = '80mm' | '58mm';

export async function buildReceiptPdfBlob(
  iframe: HTMLIFrameElement,
  paperWidth: PaperWidth = '80mm'
): Promise<Blob> {
  const doc = iframe.contentDocument;
  const el = doc?.querySelector<HTMLElement>('.receipt');
  if (!doc || !el) throw new Error('Receipt is not ready yet');

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  if (doc.fonts?.ready) await doc.fonts.ready;
  await Promise.all(
    Array.from(doc.images).map((img) =>
      img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })
    )
  );

  const canvas = await html2canvas(el, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const widthMm = paperWidth === '58mm' ? 58 : 80;
  const heightMm = (canvas.height / canvas.width) * widthMm;

  const pdf = new jsPDF({
    unit: 'mm',
    format: [widthMm, heightMm],
    orientation: heightMm >= widthMm ? 'portrait' : 'landscape',
    compress: true,
  });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, widthMm, heightMm);
  return pdf.output('blob');
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadReceiptPdf(
  iframe: HTMLIFrameElement,
  paperWidth: PaperWidth,
  fileName: string
) {
  saveBlob(await buildReceiptPdfBlob(iframe, paperWidth), fileName);
}

/** Native share sheet with the PDF file (mobile browsers → WhatsApp etc.). Returns false if unsupported. */
export async function shareReceiptPdf(
  iframe: HTMLIFrameElement,
  paperWidth: PaperWidth,
  fileName: string,
  title?: string
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.canShare) return false;
  const probe = new File([''], fileName, { type: 'application/pdf' });
  if (!navigator.canShare({ files: [probe] })) return false;
  const blob = await buildReceiptPdfBlob(iframe, paperWidth);
  await navigator.share({ files: [new File([blob], fileName, { type: 'application/pdf' })], title });
  return true;
}
