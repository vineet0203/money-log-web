import PosSalesManager from '@/components/pos/sales/PosSalesManager';

export const metadata = {
  title: 'Sales & Returns | moneylog POS',
  description: 'Manage sales orders, billing, returns, and exchanges.',
};

export default function PosSalesPage() {
  return <PosSalesManager />;
}
