import PosSettingsManager from '@/components/pos/settings/PosSettingsManager';

export const metadata = {
  title: 'Setup your POS System | moneylog POS',
  description: 'Configure store name, receipt branding, UPI QR codes, tax rates, and checkout settings.',
};

export default function PosSettingsPage() {
  return <PosSettingsManager />;
}
