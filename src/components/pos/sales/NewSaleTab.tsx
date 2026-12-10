"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';
import { 
  ScanBarcode, 
  Plus, 
  Minus, 
  CreditCard, 
  Banknote, 
  User, 
  Smartphone,
  Printer,
  Check,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Barcode,
  Phone,
  Mail,
  Receipt,
} from 'lucide-react';

const WhatsAppIcon = ({ size = 14 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.656-3.109-1.344-5.141-4.484-5.297-4.688-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.625-.391.828-.391.203 0 .422.016.609.016.188 0 .453-.078.703.531.266.625.891 2.188.969 2.344.078.156.125.344.031.547-.109.203-.156.344-.313.516-.156.188-.328.406-.469.547-.156.156-.328.328-.141.641.188.313.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.609 1.609.313.156.5.125.688-.078.188-.203.797-.922 1.016-1.234.219-.313.422-.266.719-.156.297.109 1.875.891 2.188 1.047.313.156.531.234.609.359.078.125.078.734-.172 1.438z" />
  </svg>
);
import { usePosSettings } from '@/components/pos/settings/PosSettingsContext';
import { PosSearchInput, PosReceipt, PosReceiptData, printThermalReceipt } from '@/components/pos/common';
import { Button } from '@/components/ui/button';
import { useGetInfinitePosProducts, useGetPosCategories, PosProduct, PosProductVariant } from '@/hooks/queries/posProducts';
import { useCreatePosOrder, useMarkPosOrderPaid, useCreateReceiptShareLink, PosOrder, CreatePosOrderPayload } from '@/hooks/queries/posOrders';
import { useGetProfile } from '@/hooks/queries/user';
import { buildReceiptShareMessage } from '@/lib/receiptShareText';
import { useSnackbar } from 'notistack';

export interface CartItem {
  productId: number;
  variantId: number;
  productName: string;
  variantTitle: string;
  sku: string;
  barcode?: string | null;
  unitPrice: number;
  unitCost: number;
  qty: number;
  maxStock: number;
}

interface ProductVariantGroup {
  product: PosProduct;
  variants: PosProductVariant[];
}

export default function NewSaleTab() {
  const { enqueueSnackbar } = useSnackbar();
  const { receiptSettings } = usePosSettings();
  const { data: profile } = useGetProfile();
  const effectiveCashier = useMemo(() => {
    return receiptSettings.cashierName?.trim() || profile?.name?.trim() || profile?.email || 'Store Staff';
  }, [receiptSettings.cashierName, profile?.name, profile?.email]);
  const currencySymbol = receiptSettings.currencySymbol || '$';

  // State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | number>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [selectedTender, setSelectedTender] = useState<'Cash' | 'Card' | 'UPI'>('Cash');

  // Scanner modal state
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scanModalInput, setScanModalInput] = useState('');

  // Customer details modal (direct edit)
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // Checkout confirmation modal (asks for customer & payment before checkout)
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Success / Pending Order State
  const [completedOrder, setCompletedOrder] = useState<PosOrder | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PosOrder | null>(null);
  const markOrderPaidMutation = useMarkPosOrderPaid();
  const createReceiptShareLinkMutation = useCreateReceiptShareLink();

  // Debounce search query so backend pagination triggers smoothly
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Backend Infinite Query (Infinite Scroll Pagination inside container)
  const {
    data: infiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isProductsLoading,
  } = useGetInfinitePosProducts({
    search: debouncedSearch.trim() || undefined,
    category_id: activeCategoryId === 'all' ? undefined : activeCategoryId,
    status: 'active',
    limit: 10,
  });

  const { data: categoriesData } = useGetPosCategories();
  const createOrderMutation = useCreatePosOrder();

  // Active Catalog List flattened across all loaded pages (deduplicated by product id)
  const catalogProducts: PosProduct[] = useMemo(() => {
    if (!infiniteData?.pages) return [];
    const seen = new Set<number>();
    const unique: PosProduct[] = [];
    for (const page of infiniteData.pages) {
      if (!page?.data) continue;
      for (const prod of page.data) {
        if (!seen.has(prod.id)) {
          seen.add(prod.id);
          unique.push(prod);
        }
      }
    }
    return unique;
  }, [infiniteData]);

  const totalProductsCount = infiniteData?.pages[0]?.pagination?.total ?? catalogProducts.length;

  // Dedicated container scroll handler for infinite load on scroll
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target.scrollHeight - target.scrollTop <= target.clientHeight + 120) {
      if (hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    }
  };

  // Reset scroll to top when category or search changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeCategoryId, debouncedSearch]);

  // Add a specific variant to the sale ticket
  const addVariantToCart = (product: PosProduct, variant: PosProductVariant) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.variantId === variant.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + 1,
        };
        return updated;
      }

      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id || 0,
          productName: product.name,
          variantTitle: variant.title,
          sku: variant.sku || `SKU-${product.id}`,
          barcode: variant.barcode || null,
          unitPrice: Number(variant.selling_price) || 0,
          unitCost: Number(variant.cost_price) || 0,
          qty: 1,
          maxStock: Number(variant.stock_quantity) || 999,
        },
      ];
    });
  };

  const updateQty = (variantId: number, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.variantId === variantId) {
            const nextQty = item.qty + delta;
            return nextQty > 0 ? { ...item, qty: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (variantId: number) => {
    setCart(prev => prev.filter(item => item.variantId !== variantId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const handleUpdateItemQty = (index: number, newQty: number) => {
    setCart(prev => {
      if (newQty <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      const updated = [...prev];
      updated[index] = { ...updated[index], qty: newQty };
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  // Barcode quick add scanner handler
  const handleBarcodeSearch = (scannedCode: string) => {
    const code = scannedCode.trim().toLowerCase();
    if (!code) return;

    for (const product of catalogProducts) {
      const variants = product.variants || [];
      const match = variants.find(
        v =>
          (v.barcode && String(v.barcode).toLowerCase() === code) ||
          (v.sku && v.sku.toLowerCase() === code)
      );
      if (match) {
        addVariantToCart(product, match);
        return true;
      }
    }
    return false;
  };

  const handleScanInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanModalInput.trim()) return;
    const found = handleBarcodeSearch(scanModalInput);
    if (found) {
      setScanModalInput('');
      setIsScannerModalOpen(false);
    } else {
      enqueueSnackbar(`No product found with barcode/code: "${scanModalInput}"`, { variant: 'warning' });
    }
  };

  // Intercept Enter key in search box for instant barcode scan support
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const found = handleBarcodeSearch(searchQuery);
      if (found) {
        setSearchQuery('');
      }
    }
  };

  // =========================================================================
  // Product & Variant Hierarchical Filter Logic
  // When user searches for code/barcode/variant title:
  // Shows parent product with ONLY the matching variant(s)
  // When user searches product name:
  // Shows parent product with all its variants
  const filteredProductGroups: ProductVariantGroup[] = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    return catalogProducts
      .map(product => {
        // Active variants or fallback standard
        const allVariants: PosProductVariant[] =
          product.variants && product.variants.length > 0
            ? product.variants.filter(v => v.is_active !== false)
            : [
                {
                  id: product.id,
                  product_id: product.id,
                  title: 'Standard',
                  sku: `SKU-${product.id}`,
                  barcode: null,
                  selling_price: product.min_price || 0,
                  cost_price: 0,
                  stock_quantity: product.total_stock || 0,
                  is_active: true,
                } as PosProductVariant,
              ];

        // 1. No search query: return product with all its variants
        if (!q) {
          return {
            product,
            variants: allVariants,
          };
        }

        // 2. Search query is present:
        // Check if specific variants match by barcode, SKU code, or variant title
        const specificMatchingVariants = allVariants.filter(v => {
          const barcodeMatch = v.barcode && String(v.barcode).toLowerCase().includes(q);
          const skuMatch = v.sku && v.sku.toLowerCase().includes(q);
          const titleMatch = v.title && v.title.toLowerCase().includes(q);
          return barcodeMatch || skuMatch || titleMatch;
        });

        // If specific variants match (by barcode/code/title), show the product with ONLY those matching variants!
        if (specificMatchingVariants.length > 0) {
          return {
            product,
            variants: specificMatchingVariants,
          };
        }

        // Otherwise, if parent product name or description matches, show the product with all its variants
        const productNameMatches =
          product.name.toLowerCase().includes(q) ||
          (product.description && product.description.toLowerCase().includes(q));

        if (productNameMatches) {
          return {
            product,
            variants: allVariants,
          };
        }

        return null;
      })
      .filter((group): group is ProductVariantGroup => group !== null);
  }, [catalogProducts, debouncedSearch]);

  // Calculations
  const totalItemsCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  }, [cart]);

  const taxes = receiptSettings.taxes && receiptSettings.taxes.length > 0
    ? receiptSettings.taxes
    : [{ id: 'tax-1', name: 'Sales Tax', percentage: 8.0 }];

  const totalTaxPercentage = taxes.reduce((sum, t) => sum + (Number(t.percentage) || 0), 0);

  const taxAmount = receiptSettings.isTaxInclusive
    ? (subtotal * totalTaxPercentage) / (100 + totalTaxPercentage)
    : (subtotal * totalTaxPercentage) / 100;

  const grandTotal = receiptSettings.isTaxInclusive
    ? subtotal
    : subtotal + taxAmount;

  // Build shareable text summary for WhatsApp / Email
  const buildReceiptShareText = (
    order?: PosOrder | null,
    opts: { link?: string; format?: 'whatsapp' | 'plain' } = {}
  ) =>
    buildReceiptShareMessage({
      storeName: receiptSettings.storeName || 'moneylog POS',
      orderNumber: order?.order_number || '#SALE',
      date: order?.created_at || new Date(),
      customerName: order?.customer_name || customerName.trim() || 'Walk-in Customer',
      paymentMode: order?.payment?.payment_mode || order?.payment_mode || selectedTender,
      items: cart.map(item => ({
        name: `${item.productName}${item.variantTitle && item.variantTitle !== 'Default' && item.variantTitle !== 'Standard' ? ` (${item.variantTitle})` : ''}`,
        qty: item.qty,
        unitPrice: item.unitPrice,
        total: item.unitPrice * item.qty,
      })),
      currencySymbol,
      subtotal,
      tax: taxAmount,
      total: grandTotal,
      totalLabel: 'Total Paid',
      link: opts.link,
      format: opts.format,
    });

  const buildOrderPayload = (status: 'pending' | 'completed'): CreatePosOrderPayload => ({
    customer_name: customerName.trim() || 'Walk-in Customer',
    customer_phone: customerPhone.trim() || undefined,
    customer_email: customerEmail.trim() || undefined,
    register_label: 'Terminal #01',
    subtotal: Number(subtotal.toFixed(2)),
    discount_total: 0.0,
    tax_total: Number(taxAmount.toFixed(2)),
    grand_total: Number(grandTotal.toFixed(2)),
    payment_mode: selectedTender,
    payment_amount: Number(grandTotal.toFixed(2)),
    payment_reference: selectedTender === 'UPI' ? receiptSettings.upiId : undefined,
    status,
    receipt_config: {
      ...receiptSettings,
      cashierName: effectiveCashier,
    },
    items: cart.map(item => ({
      variant_id: item.variantId,
      item_name: `${item.productName}${item.variantTitle && item.variantTitle !== 'Default' && item.variantTitle !== 'Standard' ? ` (${item.variantTitle})` : ''}`,
      sku: item.sku,
      quantity: item.qty,
      unit_price: item.unitPrice,
      unit_cost: item.unitCost,
      discount_amount: 0,
      tax_amount: Number(((item.unitPrice * item.qty * totalTaxPercentage) / 100).toFixed(2)),
      total_amount: Number((item.unitPrice * item.qty).toFixed(2)),
    })),
  });

  // Pre-payment Print / Share: creates a pending order (so it gets a real INV-#), keeps modal open
  const handleShareOrPrintPending = async (action: 'print' | 'whatsapp' | 'email') => {
    if (cart.length === 0 || createOrderMutation.isPending || markOrderPaidMutation.isPending) return;

    try {
      let targetOrder = pendingOrder;
      if (!targetOrder) {
        targetOrder = await createOrderMutation.mutateAsync(buildOrderPayload('pending'));
        setPendingOrder(targetOrder);
        enqueueSnackbar(`Order #${targetOrder.order_number} saved as Pending Payment`, {
          variant: 'info',
        });
      }

      if (action === 'print') {
        printThermalReceipt(
          'pos-thermal-receipt',
          receiptSettings.paperSize === '58mm' ? '58mm' : '80mm'
        );
      } else if (action === 'whatsapp') {
        const shareRes = await createReceiptShareLinkMutation.mutateAsync({
          orderId: targetOrder.id,
          phone: customerPhone.trim() || undefined,
        });
        const digits = customerPhone.replace(/[^\d]/g, '');
        const text = encodeURIComponent(
          buildReceiptShareText(targetOrder, { link: shareRes.pdfUrl })
        );
        const waUrl = digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } else if (action === 'email') {
        const to = encodeURIComponent(customerEmail.trim());
        const subject = encodeURIComponent(
          `${receiptSettings.storeName || 'Receipt'} - Order #${targetOrder.order_number || ''}`
        );
        const body = encodeURIComponent(buildReceiptShareText(targetOrder, { format: 'plain' }));
        window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      }
    } catch (err: unknown) {
      console.error('Failed to prepare pending receipt:', err);
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      enqueueSnackbar(msg || 'Failed to prepare receipt. Please try again.', { variant: 'error' });
    }
  };

  // Final Payment Confirmation: marks pending order paid OR creates completed order directly
  const handleCheckout = async () => {
    if (cart.length === 0 || createOrderMutation.isPending || markOrderPaidMutation.isPending) return;

    try {
      let result: PosOrder;
      if (pendingOrder) {
        result = await markOrderPaidMutation.mutateAsync({
          id: pendingOrder.id,
          payment_mode: selectedTender,
          payment_amount: Number(grandTotal.toFixed(2)),
          payment_reference: selectedTender === 'UPI' ? receiptSettings.upiId : undefined,
        });
      } else {
        result = await createOrderMutation.mutateAsync(buildOrderPayload('completed'));
      }

      if (receiptSettings.autoPrintReceipt) {
        printThermalReceipt(
          'pos-thermal-receipt',
          receiptSettings.paperSize === '58mm' ? '58mm' : '80mm'
        );
      }

      handleStartNextSale();
      enqueueSnackbar(`Order #${result.order_number || ''} completed successfully!`, { variant: 'success' });
    } catch (err: unknown) {
      console.error('Checkout failed:', err);
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      enqueueSnackbar(msg || 'Failed to complete sale. Please try again.', { variant: 'error' });
    }
  };

  const handleStartNextSale = () => {
    setCompletedOrder(null);
    setPendingOrder(null);
    clearCart();
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setCustomerEmail('');
    setIsCheckoutModalOpen(false);
  };

  // Structured Receipt Data for Current Sale
  const currentReceiptData: PosReceiptData = useMemo(() => ({
    orderNumber: pendingOrder?.order_number || '#DRAFT-SALE',
    title: 'Tax Invoice / Current Sale',
    date: new Date(),
    registerLabel: 'Terminal #01 (Active)',
    cashierName: effectiveCashier,
    customerName,
    customerPhone: customerPhone || null,
    customerEmail: customerEmail || null,
    items: cart.map(item => ({
      id: item.variantId,
      name: item.productName,
      variantTitle: item.variantTitle,
      sku: item.sku,
      barcode: item.barcode,
      price: item.unitPrice,
      qty: item.qty,
      total: item.unitPrice * item.qty,
    })),
    subtotal,
    discountTotal: 0,
    taxTotal: taxAmount,
    taxes: taxes.map(t => ({
      id: t.id,
      name: t.name,
      percentage: t.percentage,
      amount: (subtotal * (Number(t.percentage) || 0)) / 100,
    })),
    grandTotal,
    paymentMode: selectedTender,
    paymentReference: selectedTender === 'UPI' ? receiptSettings.upiId : undefined,
  }), [
    customerName,
    customerPhone,
    customerEmail,
    cart,
    subtotal,
    taxAmount,
    taxes,
    grandTotal,
    selectedTender,
    receiptSettings.upiId,
    effectiveCashier,
    pendingOrder?.order_number,
  ]);

  // Structured Receipt Data for Completed Sale
  const completedReceiptData: PosReceiptData | null = useMemo(() => {
    if (!completedOrder) return null;
    return {
      orderNumber: completedOrder.order_number,
      title: 'Tax Invoice / Receipt',
      date: completedOrder.created_at || completedOrder.order_date,
      registerLabel: completedOrder.register_label || 'Terminal #01',
      cashierName: completedOrder.receipt_config?.cashierName || effectiveCashier,
      customerName: completedOrder.customer_name || 'Walk-in Customer',
      customerPhone: completedOrder.customer_phone || customerPhone || null,
      customerEmail: completedOrder.customer_email || customerEmail || null,
      items: (completedOrder.items || []).map(item => ({
        id: item.id,
        name: item.item_name,
        sku: item.sku,
        price: Number(item.unit_price),
        qty: Number(item.quantity),
        total: Number(item.total_amount),
      })),
      subtotal: Number(completedOrder.subtotal),
      discountTotal: Number(completedOrder.discount_total || 0),
      taxTotal: Number(completedOrder.tax_total || 0),
      grandTotal: Number(completedOrder.grand_total),
      paymentMode: completedOrder.payment?.payment_mode || completedOrder.payment_mode || selectedTender,
      paymentReference: completedOrder.payment?.reference_number || undefined,
    };
  }, [completedOrder, customerPhone, customerEmail, selectedTender, effectiveCashier]);

  // Full address format for receipt
  const fullAddress = [
    receiptSettings.addressLine1,
    receiptSettings.addressLine2,
    [receiptSettings.city, receiptSettings.state, receiptSettings.postalCode].filter(Boolean).join(', ')
  ].filter(Boolean).join(', ');

  const currentDateDisplay = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col xl:flex-row gap-6 min-h-[700px] items-start">
      {/* ======================================================== */}
      {/* Left Column: Product & Variant Tree Hierarchy            */}
      {/* Shows Product -> Nested Variants with Barcodes           */}
      {/* ======================================================== */}
      <div className="flex-1 w-full min-w-0 bg-white rounded-2xl shadow-xs border border-slate-200/90 overflow-hidden flex flex-col">
        {/* Top Header & Search Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <PosSearchInput
            placeholder="Search by product name, SKU code, or scan barcode..."
            value={searchQuery}
            onChange={setSearchQuery}
            onKeyDown={handleSearchKeyDown}
            className="flex-1 min-w-[220px]"
          />

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsScannerModalOpen(true)}
              title="Barcode Scanner Quick Input"
              className="gap-2 text-slate-700 hover:text-slate-900 border-slate-200"
            >
              <ScanBarcode size={16} className="text-[#159A1D]" />
              <span className="font-semibold text-xs">Scan Barcode</span>
            </Button>
          </div>
        </div>

        {/* Categories Filter Tabs */}
        <div className="px-4 py-2.5 border-b border-slate-100 flex gap-2 overflow-x-auto bg-slate-50/60 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCategoryId('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategoryId === 'all'
                ? 'bg-[#159A1D] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Items ({totalProductsCount})
          </button>

          {(categoriesData || []).map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategoryId(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategoryId === cat.id
                  ? 'bg-[#159A1D] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.name} {cat.product_count !== undefined ? `(${cat.product_count})` : ''}
            </button>
          ))}
        </div>

        {/* Products & Variants List */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto max-h-[calc(100vh-270px)] min-h-[480px] p-4 space-y-3"
        >
          {isProductsLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <div className="h-6 w-6 border-2 border-[#159A1D] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Loading store inventory...</p>
            </div>
          ) : filteredProductGroups.length === 0 ? (
            <div className="py-24 text-center text-slate-400 space-y-2">
              <ShoppingBag size={36} className="mx-auto text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-700">
                {debouncedSearch || activeCategoryId !== 'all'
                  ? 'No matching products or variants'
                  : 'No products in catalog yet'}
              </p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                {debouncedSearch || activeCategoryId !== 'all'
                  ? 'No items match your code, barcode, or category search.'
                  : 'Add products and inventory in the Products tab to start selling.'}
              </p>
            </div>
          ) : (
            filteredProductGroups.map(group => {
              return (
                <div
                  key={group.product.id}
                  className="border border-slate-200/90 rounded-xl overflow-hidden bg-white shadow-2xs transition-all hover:border-slate-300"
                >
                  {/* Product Header Row */}
                  <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-2 h-2 rounded-full bg-[#159A1D] shrink-0" />
                      <h4 className="font-bold text-slate-800 text-sm truncate">
                        {group.product.name}
                      </h4>
                      {group.product.category_name && (
                        <span className="px-2 py-0.5 bg-white border border-slate-200 text-slate-600 rounded-md text-[10.5px] font-medium shrink-0">
                          {group.product.category_name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs shrink-0 text-slate-500">
                      <span className="text-[11px] font-medium text-slate-400">
                        {group.variants.length} {group.variants.length === 1 ? 'variant' : 'variants'}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[11px] font-semibold text-slate-700">
                        Total Stock: {group.product.total_stock || 0}
                      </span>
                    </div>
                  </div>

                  {/* Variants List Nested Under Product */}
                  <div className="divide-y divide-slate-100">
                    {group.variants.map((v, idx) => {
                      const inCart = cart.find(c => c.variantId === v.id);
                      const isOutOfStock = (v.stock_quantity || 0) <= 0;

                      return (
                        <div
                          key={v.id || idx}
                          onClick={() => !isOutOfStock && addVariantToCart(group.product, v)}
                          className={`px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors cursor-pointer group ${
                            isOutOfStock ? 'opacity-60 cursor-not-allowed bg-slate-50/30' : ''
                          }`}
                        >
                          {/* Left: Variant Name, Barcode & SKU Code */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 font-mono text-xs">↳</span>
                              <span className="font-semibold text-slate-900 text-xs sm:text-sm group-hover:text-[#159A1D] transition-colors">
                                {v.title}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-1 pl-4 text-[11px]">
                              {/* Barcode badge */}
                              {v.barcode ? (
                                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200/80 font-medium">
                                  <Barcode size={13} className="text-slate-600" />
                                  <span>{v.barcode}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 italic">
                                  <Barcode size={12} />
                                  <span>No Barcode</span>
                                </span>
                              )}

                              {/* SKU Code */}
                              {v.sku && (
                                <span className="font-mono text-slate-500 text-[10.5px]">
                                  SKU: {v.sku}
                                </span>
                              )}

                              {/* Stock status */}
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  isOutOfStock
                                    ? 'bg-rose-50 text-rose-700'
                                    : (v.stock_quantity || 0) <= 5
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isOutOfStock
                                      ? 'bg-rose-500'
                                      : (v.stock_quantity || 0) <= 5
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500'
                                  }`}
                                />
                                {isOutOfStock ? 'Out of Stock' : `${v.stock_quantity} in stock`}
                              </span>
                            </div>
                          </div>

                          {/* Right: Price & Add Button */}
                          <div
                            className="flex items-center gap-3 shrink-0 ml-auto"
                            onClick={e => e.stopPropagation()}
                          >
                            <span className="font-bold text-slate-900 font-mono text-sm sm:text-base">
                              ${Number(v.selling_price).toFixed(2)}
                            </span>

                            {inCart && inCart.qty > 0 ? (
                              <div className="inline-flex items-center bg-[#159A1D] text-white rounded-lg shadow-xs overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => v.id && updateQty(v.id, -1)}
                                  aria-label={`Decrease quantity of ${v.title}`}
                                  className="px-2.5 py-1.5 hover:bg-[#128218] transition-colors inline-flex items-center justify-center"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="px-1.5 text-xs font-bold tabular-nums min-w-[22px] text-center select-none">
                                  {inCart.qty}
                                </span>
                                <button
                                  type="button"
                                  disabled={isOutOfStock}
                                  onClick={() => addVariantToCart(group.product, v)}
                                  aria-label={`Increase quantity of ${v.title}`}
                                  className="px-2.5 py-1.5 hover:bg-[#128218] transition-colors inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isOutOfStock}
                                onClick={() => addVariantToCart(group.product, v)}
                                className="px-3 py-1.5 bg-[#159A1D] hover:bg-[#128218] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Plus size={14} />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}

          {/* Infinite Scroll Fetching / End of List Indicator */}
          {isFetchingNextPage && (
            <div className="py-3 flex items-center justify-center gap-2 text-xs font-medium text-[#159A1D] bg-white/80 border border-emerald-100 rounded-xl shadow-2xs">
              <div className="h-4 w-4 border-2 border-[#159A1D] border-t-transparent rounded-full animate-spin" />
              <span>Loading more products...</span>
            </div>
          )}

          {!hasNextPage && catalogProducts.length > 0 && !isProductsLoading && (
            <div className="py-3 text-center text-[11px] font-medium text-slate-400">
              Showing all {totalProductsCount} products
            </div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* Right Column: "Current Sale" Thermal Receipt Format      */}
      {/* Matches the exact UI configured in POS Settings         */}
      <div className={`w-full shrink-0 flex flex-col items-center gap-4 ${
        receiptSettings.paperSize === '58mm' ? 'xl:w-[300px]' : 'xl:w-[420px]'
      }`}>
        <PosReceipt
          data={currentReceiptData}
          mode="interactive"
          id="pos-thermal-receipt"
          settings={receiptSettings}
          className="w-full"
          onEditCustomer={() => setIsCustomerModalOpen(true)}
          onUpdateQty={handleUpdateItemQty}
          onRemoveItem={handleRemoveItem}
        />

        {/* Payment & Action Controls Area - matches exact receipt width */}
        <div 
          className={`bg-white border border-slate-200/90 shadow-md rounded-2xl p-4 sm:p-5 font-sans no-print space-y-3.5 w-full ${
            receiptSettings.paperSize === '58mm' ? 'max-w-[300px]' : 'max-w-[420px]'
          }`}
          style={{
            boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
          }}
        >
          {/* Total Payable Summary */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Payable
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {cart.reduce((sum, item) => sum + item.qty, 0)} {cart.reduce((sum, item) => sum + item.qty, 0) === 1 ? 'item' : 'items'}
              </span>
            </div>
            <span className="text-xl font-extrabold font-mono text-[#159A1D]">
              {currencySymbol}{grandTotal.toFixed(2)}
            </span>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-1.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Payment Method
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedTender('Cash')}
                className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                  selectedTender === 'Cash'
                    ? 'border-[#159A1D] bg-emerald-50/80 text-[#159A1D] shadow-2xs ring-1 ring-[#159A1D]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Banknote size={15} />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTender('Card')}
                className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                  selectedTender === 'Card'
                    ? 'border-[#159A1D] bg-emerald-50/80 text-[#159A1D] shadow-2xs ring-1 ring-[#159A1D]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CreditCard size={15} />
                <span>Card</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTender('UPI')}
                className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                  selectedTender === 'UPI'
                    ? 'border-[#159A1D] bg-emerald-50/80 text-[#159A1D] shadow-2xs ring-1 ring-[#159A1D]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Smartphone size={15} />
                <span>UPI</span>
              </button>
            </div>
          </div>

          {/* Bottom Actions: Clear & Checkout */}
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={cart.length === 0 || createOrderMutation.isPending}
              onClick={clearCart}
              className="gap-1 text-slate-500 hover:text-rose-600 border-slate-200"
              title="Clear current cart"
            >
              <RotateCcw size={14} />
              <span>Clear</span>
            </Button>

            <Button
              type="button"
              disabled={cart.length === 0 || createOrderMutation.isPending}
              onClick={() => setIsCheckoutModalOpen(true)}
              className="flex-1 py-2.5 font-bold text-sm gap-2"
            >
              {createOrderMutation.isPending ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Sale...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>Complete Sale ({currencySymbol}{grandTotal.toFixed(2)})</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* Barcode Scanner Modal Input                              */}
      {/* ======================================================== */}
      <Modal
        isOpen={isScannerModalOpen}
        onClose={() => {
          setIsScannerModalOpen(false);
          setScanModalInput('');
        }}
        title="Scan or Enter Barcode"
        cancelText="Cancel"
      >
        <form onSubmit={handleScanInputSubmit} className="space-y-4 pt-1">
          <p className="text-xs text-slate-500">
            Scan with a handheld laser scanner or manually type the product barcode / SKU code below:
          </p>

          <PosSearchInput
            autoFocus
            leftIcon={ScanBarcode}
            sizeVariant="md"
            placeholder="e.g. 890123328331 or ESP-250G"
            value={scanModalInput}
            onChange={setScanModalInput}
            inputClassName="font-mono"
            className="w-full"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsScannerModalOpen(false);
                setScanModalInput('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-1.5">
              <Plus size={15} />
              <span>Add to Ticket</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ======================================================== */}
      {/* Customer Details Modal (Direct edit from ticket)         */}
      {/* ======================================================== */}
      <Modal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title="Customer Details"
        cancelText="Cancel"
      >
        <div className="space-y-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Walk-in Customer"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCustomerName('Walk-in Customer')}
                className="text-xs"
              >
                Walk-in
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Mobile / Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="tel"
              placeholder="+00 000 000 0000"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Customer Email <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="email"
              placeholder="example@gmail.com"
              value={customerEmail}
              onChange={e => setCustomerEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Saved in sales order record and printed on customer receipt.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              onClick={() => setIsCustomerModalOpen(false)}
              size="sm"
            >
              Save Details
            </Button>
          </div>
        </div>
      </Modal>

      {/* ======================================================== */}
      {/* Checkout & Customer Details Modal                        */}
      {/* Asks for Customer Name and Number before Checkout        */}
      {/* ======================================================== */}
      <Modal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        title="Confirm Sale & Customer Details"
        maxWidth="max-w-lg"
        hideFooter={true}
      >
        <div className="space-y-4 pt-1">
          {/* Customer Details Box */}
          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Customer Information
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomerName('Walk-in Customer');
                  setCustomerPhone('');
                  setCustomerEmail('');
                }}
                className="text-[11px] text-[#159A1D] hover:underline font-semibold"
              >
                Reset to Walk-in
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Customer Name <span className="text-slate-400 font-normal">(Default: Walk-in Customer)</span>
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. John Doe or Walk-in Customer"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mobile / Phone <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="+00 000 000 0000"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="example@gmail.com"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#159A1D]/20 focus:border-[#159A1D]"
                  />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Saved in sales order record and printed on customer receipt.
            </p>
          </div>

          {/* Payment & Amount Confirmation */}
          <div className="p-4 bg-gradient-to-br from-emerald-50/80 to-slate-50 rounded-2xl border border-emerald-200/70 shadow-2xs space-y-2.5 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span className="inline-flex items-center gap-2 font-medium">
                <ShoppingBag size={14} className="text-slate-400" />
                <span>Items in ticket</span>
              </span>
              <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200/80">
                {totalItemsCount} {totalItemsCount === 1 ? 'unit' : 'units'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span className="inline-flex items-center gap-2 font-medium">
                {selectedTender === 'Cash' ? (
                  <Banknote size={14} className="text-emerald-600" />
                ) : selectedTender === 'UPI' ? (
                  <Smartphone size={14} className="text-purple-600" />
                ) : (
                  <CreditCard size={14} className="text-blue-600" />
                )}
                <span>Payment Tender</span>
              </span>
              <span className="font-bold text-slate-900">{selectedTender}</span>
            </div>
            <div className="flex justify-between items-center pt-2.5 border-t border-emerald-200/80">
              <span className="inline-flex items-center gap-2 font-bold text-sm text-slate-900">
                <Receipt size={15} className="text-[#159A1D]" />
                <span>Total Payable</span>
              </span>
              <span className="text-[#159A1D] font-mono font-extrabold text-lg tracking-tight">
                {currencySymbol}{grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {pendingOrder && (
            <div className="px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
              <span className="font-bold text-amber-800">
                Pending Payment • {pendingOrder.order_number}
              </span>
              <span className="text-amber-700 font-medium">Awaiting payment confirmation</span>
            </div>
          )}

          {/* Secondary Quick Actions: Print & Send to WhatsApp / Email (Creates Pending Order, stays open) */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleShareOrPrintPending('print')}
              disabled={createOrderMutation.isPending || markOrderPaidMutation.isPending}
              className="gap-1.5 text-slate-700 font-semibold"
            >
              <Printer size={14} />
              <span>Print Bill</span>
            </Button>

            {customerPhone.trim() && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleShareOrPrintPending('whatsapp')}
                disabled={
                  createOrderMutation.isPending ||
                  markOrderPaidMutation.isPending ||
                  createReceiptShareLinkMutation.isPending
                }
                className="gap-1.5 border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100/70 font-semibold"
              >
                <WhatsAppIcon size={14} />
                <span>
                  {createReceiptShareLinkMutation.isPending ? 'Preparing...' : 'Send WhatsApp'}
                </span>
              </Button>
            )}

            {customerEmail.trim() && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleShareOrPrintPending('email')}
                disabled={createOrderMutation.isPending || markOrderPaidMutation.isPending}
                className="gap-1.5 border-blue-200 bg-blue-50/60 text-blue-700 hover:bg-blue-100/70 font-semibold"
              >
                <Mail size={14} />
                <span>Send Email</span>
              </Button>
            )}
          </div>

          {/* Primary Modal Footer */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCheckoutModalOpen(false)}
              disabled={createOrderMutation.isPending || markOrderPaidMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleCheckout}
              disabled={createOrderMutation.isPending || markOrderPaidMutation.isPending}
              className="gap-1.5 font-bold px-4"
            >
              {createOrderMutation.isPending || markOrderPaidMutation.isPending ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Sale...</span>
                </>
              ) : (
                <>
                  <Check size={15} />
                  <span>Confirm & Complete Sale ({currencySymbol}{grandTotal.toFixed(2)})</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ======================================================== */}
      {/* Sale Completed & Thermal Printable Receipt Modal        */}
      {/* ======================================================== */}
      <Modal
        isOpen={Boolean(completedOrder)}
        onClose={handleStartNextSale}
        title="Sale Completed Successfully"
        cancelText="Close"
      >
        <div className="space-y-4 text-center">
          {/* Success Banner */}
          <div className="flex flex-col items-center justify-center p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl">
            <div className="w-10 h-10 rounded-full bg-[#159A1D] text-white flex items-center justify-center mb-1.5 shadow-sm">
              <Check size={22} strokeWidth={2.5} />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Payment Received!</h3>
            <p className="text-xs text-emerald-800 mt-0.5">
              Receipt #{completedOrder?.order_number} recorded via {completedOrder?.payment?.payment_mode || selectedTender}.
            </p>
          </div>

          {/* Quick Summary Pill */}
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-left grid grid-cols-2 gap-2">
            <div>
              <span className="text-slate-400 block text-[10px]">Customer:</span>
              <span className="font-semibold text-slate-800 truncate block">
                {completedOrder?.customer_name}
              </span>
              {completedOrder?.customer_phone && (
                <span className="font-mono text-slate-500 text-[10.5px] block">
                  {completedOrder.customer_phone}
                </span>
              )}
              {completedOrder?.customer_email && (
                <span className="text-slate-500 text-[10.5px] block truncate">
                  {completedOrder.customer_email}
                </span>
              )}
            </div>
            <div className="text-right">
              <span className="text-slate-400 block text-[10px]">Total Paid:</span>
              <span className="font-bold text-[#159A1D] font-mono text-sm">
                ${completedOrder?.grand_total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Proper Thermal Receipt UI preview & print target */}
          <div className="max-h-[360px] overflow-y-auto rounded-xl border border-slate-200 p-2 bg-slate-50/50 flex justify-center">
            {completedReceiptData && (
              <PosReceipt
                data={completedReceiptData}
                mode="static"
                id="pos-completed-receipt"
                settings={completedOrder?.receipt_config || receiptSettings}
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 no-print">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => printThermalReceipt('pos-completed-receipt')}
              className="gap-2 text-slate-700 font-semibold"
            >
              <Printer size={15} />
              <span>Print Receipt</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleStartNextSale}
              className="gap-2"
            >
              <Sparkles size={15} />
              <span>Start Next Sale</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
