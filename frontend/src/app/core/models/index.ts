// models/index.ts
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AuthResponse {
  token: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  expiresAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  sku: string;
  createdAt: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  status: string;
  notes: string;
  invoiceDate: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  totalInvoices: number;
  totalRevenue: number;
  monthlyRevenue: number;
  dailyRevenue: number;
  lowStockProducts: number;
  recentInvoices: RecentInvoice[];
}

export interface RecentInvoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  total: number;
  status: string;
  invoiceDate: string;
}

export interface DailySales {
  date: string;
  invoiceCount: number;
  totalSales: number;
  totalTax: number;
}

export interface MonthlySales {
  year: number;
  month: number;
  monthName: string;
  invoiceCount: number;
  totalSales: number;
  totalTax: number;
}
