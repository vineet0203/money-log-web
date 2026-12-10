import { ImageResponse } from 'next/og';

// Rich preview card shown by WhatsApp / iMessage / Slack when the receipt link is shared.
export const alt = 'Receipt · Powered by moneylog.com';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 300;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';
const GREEN = '#159A1D';

type Params = Promise<{ token: string }>;

interface ReceiptMeta {
  orderNumber?: string;
  storeName?: string;
  currencySymbol?: string;
  grandTotal?: number;
  date?: string;
}

export default async function Image({ params }: { params: Params }) {
  const { token } = await params;

  let meta: ReceiptMeta | null = null;
  try {
    const res = await fetch(`${API_URL}/public/receipts/${encodeURIComponent(token)}`, {
      next: { revalidate: 300 },
    });
    if (res.ok) meta = await res.json();
  } catch {
    meta = null;
  }

  const storeName = meta?.storeName || 'moneylog';
  const total = meta
    ? `${meta.currencySymbol || '$'}${Number(meta.grandTotal || 0).toFixed(2)}`
    : '';
  const date = meta?.date
    ? new Date(meta.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 55%, #ecfdf5 100%)',
          fontFamily: 'sans-serif',
          color: '#0f172a',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: GREEN,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            {storeName.charAt(0).toUpperCase()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{storeName}</div>
            <div style={{ fontSize: 26, color: '#64748b' }}>Tax Invoice / Receipt</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {meta?.orderNumber ? (
            <div style={{ fontSize: 30, color: '#475569' }}>
              {`Receipt ${meta.orderNumber}${date ? `  ·  ${date}` : ''}`}
            </div>
          ) : (
            <div style={{ fontSize: 30, color: '#475569' }}>Your receipt is ready</div>
          )}
          {total ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
              <div style={{ fontSize: 34, color: '#64748b' }}>Total Paid</div>
              <div style={{ fontSize: 96, fontWeight: 800, color: GREEN }}>{total}</div>
            </div>
          ) : null}
          <div style={{ fontSize: 28, color: '#334155' }}>Tap to view &amp; download PDF</div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px dashed #cbd5e1',
            paddingTop: 24,
            fontSize: 26,
            color: '#64748b',
          }}
        >
          <div style={{ display: 'flex' }}>Thank you for your purchase!</div>
          <div style={{ display: 'flex', gap: 8 }}>
            Powered by <span style={{ color: GREEN, fontWeight: 700 }}>moneylog.com</span>
          </div>
        </div>
      </div>
    ),
    size
  );
}
