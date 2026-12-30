import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';

export interface ReceiptLineItem {
  name: string;
  qty: number;
  price: number;
}

export interface ReceiptItem {
  id: number;
  userId: number;
  transactionId: number | null;
  folderDate: string;
  receiptDate: string;
  receiptTime?: string | null;
  fileUrl: string | null;
  fileName: string;
  isPdf: boolean;
  merchantName: string;
  amount: number;
  type: 'expense' | 'income';
  categoryId: number | null;
  categoryName: string;
  categoryColor: string;
  paymentMethod: string | null;
  taxAmount: number | null;
  lineItems: ReceiptLineItem[];
  notes: string | null;
  status: 'pending_review' | 'processed' | 'duplicate_flagged' | 'failed';
  duplicateOfTransactionId: number | null;
  createdAt: string;
}

export interface ReceiptFolderSummary {
  date: string;
  count: number;
  total: number;
}

export interface ReceiptPaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
}

export interface ReceiptsOverviewResponse {
  stats: {
    monthlyTotal: number;
    totalCount: number;
    folderCount: number;
    duplicateCount?: number;
  };
  recent: ReceiptItem[];
  duplicates?: ReceiptItem[];
}

export interface ReceiptFoldersResponse {
  data: ReceiptFolderSummary[];
  pagination: ReceiptPaginationMeta;
}

export interface FolderReceiptsResponse {
  date: string;
  data: ReceiptItem[];
  pagination: ReceiptPaginationMeta;
}

export interface ScanReceiptResponse {
  receipt: ReceiptItem;
  extracted: {
    merchantName: string;
    amount: number;
    receiptDate: string;
    receiptTime?: string | null;
    type: 'expense' | 'income';
    matchedCategoryId: number | null;
    suggestedNewCategory: {
      name: string;
      type: 'expense' | 'income';
      color: string;
    } | null;
    paymentMethod: string | null;
    taxAmount: number | null;
    lineItems: ReceiptLineItem[];
    notes: string | null;
    confidence?: {
      level: 'high' | 'medium' | 'low';
      score: number | null;
      reason: string | null;
    } | null;
  };
  isDuplicate: boolean;
  duplicateReason: string | null;
  matchedTransaction: {
    id: number;
    title: string;
    amount: number;
    date: string;
    type: 'expense' | 'income';
  } | null;
}

export const useGetReceiptsOverview = () => {
  return useQuery<ReceiptsOverviewResponse>({
    queryKey: ['receiptsOverview'],
    queryFn: async () => {
      const { data } = await api.get<ReceiptsOverviewResponse>('/receipts/overview');
      return data;
    },
  });
};

export const useGetReceiptFolders = (
  page: number = 1,
  limit: number = 24,
  search: string = '',
  datePreset: 'all' | 'today' | '7d' | '30d' | 'custom' = 'all',
  date: string = ''
) => {
  return useQuery<ReceiptFoldersResponse>({
    queryKey: ['receiptFolders', page, limit, search, datePreset, date],
    queryFn: async () => {
      const { data } = await api.get<ReceiptFoldersResponse>('/receipts/folders', {
        params: {
          page,
          limit,
          datePreset,
          ...(date ? { date } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });
      return data;
    },
  });
};

export const useGetFolderReceipts = (
  folderDate: string | null,
  page: number = 1,
  limit: number = 18,
  search: string = ''
) => {
  return useQuery<FolderReceiptsResponse>({
    queryKey: ['folderReceipts', folderDate, page, limit, search],
    enabled: Boolean(folderDate),
    queryFn: async () => {
      const { data } = await api.get<FolderReceiptsResponse>(`/receipts/folders/${folderDate}`, {
        params: {
          page,
          limit,
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });
      return data;
    },
  });
};

export const useScanReceipt = () => {
  return useMutation<ScanReceiptResponse, any, File>({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('receipt', file);
      const { data } = await api.post<ScanReceiptResponse>('/receipts/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
};

export const useConfirmReceipt = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { message: string; receipt: ReceiptItem; transactionId: number; createdCategory: any },
    any,
    {
      id: number;
      merchantName: string;
      amount: number;
      receiptDate: string;
      receiptTime?: string | null;
      type: 'expense' | 'income';
      categoryId?: number | null;
      createCategory?: boolean;
      newCategoryName?: string;
      newCategoryColor?: string;
      paymentMethod?: string | null;
      notes?: string | null;
    }
  >({
    mutationFn: async ({ id, ...payload }) => {
      const { data } = await api.post(`/receipts/${id}/confirm`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receiptsOverview'] });
      queryClient.invalidateQueries({ queryKey: ['receiptFolders'] });
      queryClient.invalidateQueries({ queryKey: ['folderReceipts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactionStats'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
};

export const useDeleteReceipt = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      payload: number | { id: number; deleteTransaction?: boolean }
    ) => {
      const id = typeof payload === 'number' ? payload : payload.id;
      const deleteTransaction =
        typeof payload === 'object' && payload.deleteTransaction ? 'true' : 'false';
      const { data } = await api.delete(
        `/receipts/${id}?deleteTransaction=${deleteTransaction}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receiptsOverview'] });
      queryClient.invalidateQueries({ queryKey: ['receiptFolders'] });
      queryClient.invalidateQueries({ queryKey: ['folderReceipts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};

export const useDeleteReceiptFolder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      payload: string | { date: string; deleteTransaction?: boolean }
    ) => {
      const date = typeof payload === 'string' ? payload : payload.date;
      const deleteTransaction =
        typeof payload === 'object' && payload.deleteTransaction ? 'true' : 'false';
      const { data } = await api.delete(
        `/receipts/folders/${date}?deleteTransaction=${deleteTransaction}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receiptsOverview'] });
      queryClient.invalidateQueries({ queryKey: ['receiptFolders'] });
      queryClient.invalidateQueries({ queryKey: ['folderReceipts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};
