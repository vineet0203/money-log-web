export interface ProductVariant {
  id: string;
  productId: number;
  sku: string;
  barcode?: string;
  name: string;
  attributes: Record<string, string>; // e.g., { Size: 'Medium', Color: 'Black' } or { Volume: '500ml', Flavor: 'Vanilla' }
  costPrice: number;
  mrp: number;
  sellingPrice: number;
  stock: number;
  minStockAlert?: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  costPrice: number;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  stock: number;
  minStockAlert: number;
  unit: string; // 'pcs' | 'kg' | 'pack' | 'box'
  status: 'Active' | 'Draft' | 'Out of Stock';
  hasVariants: boolean;
  variants?: ProductVariant[];
  description?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  productCount: number;
  status: 'Active' | 'Inactive';
}

export interface Brand {
  id: string;
  name: string;
  description: string;
  productCount: number;
  status: 'Active' | 'Inactive';
}
