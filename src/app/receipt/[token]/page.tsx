import type { Metadata } from 'next';
import PublicReceiptView from './PublicReceiptView';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';
const BRAND = 'moneylog.com';

type Params = Promise<{ token: string }>;

// Link preview for WhatsApp / social. The preview image comes from ./opengraph-image.tsx
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { token } = await params;
  const base: Metadata = {
    robots: { index: false, follow: false },
    applicationName: 'moneylog',
    creator: BRAND,
    publisher: BRAND,
  };

  try {
    const res = await fetch(`${API_URL}/public/receipts/${encodeURIComponent(token)}`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const data = await res.json();
      const total = `${data.currencySymbol}${Number(data.grandTotal || 0).toFixed(2)}`;
      const title = `🧾 Receipt ${data.orderNumber} · ${data.storeName}`;
      const description = `Total ${total} · Tap to view & download your PDF receipt. Powered by ${BRAND}`;
      return {
        ...base,
        title,
        description,
        openGraph: {
          title,
          description,
          type: 'website',
          siteName: `${data.storeName} · Powered by ${BRAND}`,
          url: `/receipt/${token}`,
        },
        twitter: { card: 'summary_large_image', title, description },
      };
    }
  } catch {
    // fall through to default metadata
  }

  const title = 'Your receipt';
  const description = `View & download your receipt. Powered by ${BRAND}`;
  return {
    ...base,
    title,
    description,
    openGraph: { title, description, type: 'website', siteName: `Powered by ${BRAND}` },
  };
}

export default async function PublicReceiptPage({ params }: { params: Params }) {
  const { token } = await params;
  return <PublicReceiptView token={token} />;
}
