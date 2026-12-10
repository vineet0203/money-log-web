"use client";

import React, { useState } from 'react';
import { PosReceiptSettings } from './types';
import { Printer } from 'lucide-react';
import { PosReceipt, PosReceiptData } from '@/components/pos/common/PosReceipt';
import { printThermalReceipt } from '@/lib/posPrint';
import { useGetProfile } from '@/hooks/queries/user';
import { useGetPosProducts } from '@/hooks/queries/posProducts';

interface ReceiptPreviewProps {
  settings: PosReceiptSettings;
  className?: string;
  sampleItems?: Array<{ name: string; qty: number; price: number }>;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  receiptNumber?: string;
  subtotal?: number;
  tax?: number;
  total?: number;
  date?: string;
  mode?: 'interactive' | 'static';
}

export function ReceiptPreview({
  settings,
  className = '',
  sampleItems = [
    { name: 'Wireless Barcode Scanner', qty: 1, price: 45.00 },
    { name: 'Thermal Paper Roll (80mm)', qty: 2, price: 6.50 },
  ],
  customerName = 'Walk-in Customer',
  customerPhone = '+00 000 000 0000',
  customerEmail = 'example@gmail.com',
  receiptNumber = '#INV-10001',
  subtotal,
  tax,
  total,
  date,
  mode = 'interactive',
}: ReceiptPreviewProps) {
  const { data: profile } = useGetProfile();
  const { data: productsRes } = useGetPosProducts({ limit: 3, status: 'active' });
  const effectiveCashier = settings.cashierName?.trim() || profile?.name?.trim() || profile?.email || 'Store Staff';

  const [paperWidth, setPaperWidth] = useState<'80mm' | '58mm'>(
    settings.paperSize === '58mm' ? '58mm' : '80mm'
  );

  const resolvedItems = React.useMemo(() => {
    const catalog = productsRes?.data || [];
    if (catalog.length > 0) {
      const picked: Array<{ name: string; qty: number; price: number }> = [];
      for (const product of catalog) {
        const v = product.variants?.[0];
        if (!v) continue;
        const variantSuffix =
          v.title && v.title !== 'Default' && v.title !== 'Standard' ? ` (${v.title})` : '';
        picked.push({
          name: `${product.name}${variantSuffix}`,
          qty: picked.length === 0 ? 1 : 2,
          price: Number(v.selling_price || 0),
        });
        if (picked.length >= 2) break;
      }
      if (picked.length > 0) return picked;
    }
    return sampleItems;
  }, [productsRes?.data, sampleItems]);

  const calculatedSubtotal = subtotal !== undefined 
    ? subtotal 
    : resolvedItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  
  const taxes = settings.taxes && settings.taxes.length > 0
    ? settings.taxes
    : [{ id: '1', name: 'Sales Tax', percentage: 8.0 }];
  const totalTaxRate = taxes.reduce((sum, t) => sum + (Number(t.percentage) || 0), 0);

  const calculatedTax = tax !== undefined 
    ? tax 
    : (calculatedSubtotal * totalTaxRate) / 100;
    
  const calculatedTotal = total !== undefined 
    ? total 
    : calculatedSubtotal + calculatedTax;

  const receiptData: PosReceiptData = {
    orderNumber: receiptNumber,
    date: date || new Date(),
    registerLabel: 'Terminal #01 (Active)',
    cashierName: effectiveCashier,
    customerName,
    customerPhone,
    customerEmail,
    items: resolvedItems.map((item, idx) => ({
      id: idx,
      name: item.name,
      qty: item.qty,
      price: item.price,
      total: item.price * item.qty,
    })),
    subtotal: calculatedSubtotal,
    taxTotal: calculatedTax,
    taxes: taxes.map((t) => ({
      id: t.id,
      name: t.name,
      percentage: t.percentage,
      amount: (calculatedSubtotal * (Number(t.percentage) || 0)) / 100,
    })),
    grandTotal: calculatedTotal,
    paymentMode: 'Cash',
    cashTendered: Math.ceil(calculatedTotal / 10) * 10,
    changeDue: Math.max(0, Math.ceil(calculatedTotal / 10) * 10 - calculatedTotal),
  };

  const handlePrint = () => {
    printThermalReceipt('pos-thermal-receipt', paperWidth);
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Controls Bar for Preview Mode */}
      {mode === 'interactive' && (
        <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-200 text-xs no-print">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setPaperWidth('80mm')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                paperWidth === '80mm'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Standard 80mm
            </button>
            <button
              type="button"
              onClick={() => setPaperWidth('58mm')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                paperWidth === '58mm'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Compact 58mm
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors flex items-center gap-1.5 font-medium shadow-2xs"
          >
            <Printer size={13} />
            Test Print
          </button>
        </div>
      )}

      {/* Render the unified PosReceipt */}
      <PosReceipt
        data={receiptData}
        settings={settings}
        paperWidth={paperWidth}
        mode="static"
        id="pos-thermal-receipt"
      />
    </div>
  );
}
