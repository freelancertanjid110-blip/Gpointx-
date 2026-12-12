export type UserRole = 'owner' | 'super_admin' | 'manager' | 'staff';

export type PermissionKey =
  | 'pos_sales' // পণ্য বিক্রি ও POS ক্যাশ মেমো
  | 'sales_return' // বিক্রয় চালান বাতিল বা রিটার্ন
  | 'purchases_stock_in' // মাল ক্রয় ও স্টক ইন
  | 'customers_due' // কাস্টমার খাতা ও বকেয়া কালেকশন
  | 'suppliers_payable' // সাপ্লায়ার খাতা ও পাওনা পরিশোধ
  | 'products_inventory' // প্রোডাক্ট ও স্টক ব্যবস্থাপনা
  | 'categories_brands' // ক্যাটাগরি ও ব্র্যান্ড ব্যবস্থাপনা
  | 'category_create' // নতুন ক্যাটাগরি তৈরি
  | 'category_edit' // ক্যাটাগরি সম্পাদনা
  | 'category_delete' // ক্যাটাগরি ডিলিট
  | 'subcategory_create' // সাব-ক্যাটাগরি তৈরি
  | 'subcategory_edit' // সাব-ক্যাটাগরি সম্পাদনা
  | 'subcategory_delete' // সাব-ক্যাটাগরি ডিলিট
  | 'cashbook_view' // দৈনিক ক্যাশবুক দেখা
  | 'cash_closing' // দিন শেষে ক্যাশ ক্লোজিং রেকর্ড
  | 'accounts_delete' // ক্যাশ, লেনদেন ও হিসাবের রেকর্ড ডিলিট বা রিভার্সাল
  | 'expenses_manage' // দোকান পরিচালনা খরচ যুক্ত ও দেখা
  | 'investments_manage' // মূলধন ও ইনভেস্টমেন্ট হিসাব
  | 'profit_loss_reports' // লাভ-ক্ষতি ও ব্যবসায়িক রিপোর্ট
  | 'data_export' // রিপোর্ট ও ব্যাকআপ ডাউনলোড (CSV/JSON)
  | 'shop_branding' // দোকানের নাম, লোগো ও ঠিকানা পরিবর্তন
  | 'user_management'; // ইউজার রোল ও পারমিশন নিয়ন্ত্রণ

export type RolePermissions = Record<PermissionKey, boolean>;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  username: string; // User ID for login (e.g. 'admin', 'superadmin')
  password?: string; // Password for login (e.g. 'admin123', 'super123')
  role: UserRole;
  phone?: string;
  pin?: string;
  photoUrl?: string; // Profile picture / photo (Base64 data or image URL)
  customPermissions?: Partial<RolePermissions>;
}

export interface Category {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  subcategories: string[];
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  categoryIds: string[]; // which categories this brand belongs to
}

export interface Product {
  productId: string; // PRD-1001
  name: string;
  sku: string;
  barcode?: string;
  category: string; // e.g. Gadget, Mobile, Accessories
  subcategory: string; // e.g. Earbuds/TWS, Smartwatches, Chargers
  brand: string; // e.g. Apple, Samsung, Xiaomi, OPPO, Anker
  model: string;
  ramRom?: string; // e.g. "8GB/128GB"
  color?: string; // e.g. "Titanium Black"
  condition: 'Brand New' | 'Official' | 'Unofficial' | 'Pre-owned/Refurbished';
  unit: string; // Pcs, Box, Set
  purchaseCost: number; // weighted average cost
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CustomerTxType = 
  | 'opening_balance' 
  | 'credit_sale' 
  | 'customer_payment' 
  | 'sales_return' 
  | 'authorized_adjustment';

export interface CustomerTransaction {
  id: string;
  transactionId: string; // CTX-1001
  customerId: string;
  customerName: string;
  type: CustomerTxType;
  amount: number;
  referenceId: string; // e.g. INV-1001 or RCP-1001
  date: string; // YYYY-MM-DD
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Adjustment' | 'Credit';
  notes?: string;
  createdBy: string;
  idempotencyKey?: string;
  allocatedInvoiceIds?: string[];
  balanceAfter: number;
  createdAt: string;
}

export interface Customer {
  customerId: string; // CUST-1001
  name: string;
  phone: string;
  businessName?: string;
  address?: string;
  notes?: string;
  openingBalance: number; // opening receivable in BDT
  currentDue: number; // current receivable
  totalCreditSales: number;
  totalPayments: number;
  lastPaymentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type SupplierTxType = 
  | 'opening_payable' 
  | 'credit_purchase' 
  | 'supplier_payment' 
  | 'purchase_return' 
  | 'authorized_adjustment';

export interface SupplierTransaction {
  id: string;
  transactionId: string; // STX-1001
  supplierId: string;
  supplierName: string;
  type: SupplierTxType;
  amount: number;
  referenceId: string; // e.g. PUR-1001 or PAY-1001
  date: string; // YYYY-MM-DD
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Adjustment' | 'Credit';
  notes?: string;
  createdBy: string;
  idempotencyKey?: string;
  balanceAfter: number;
  createdAt: string;
}

export interface Supplier {
  supplierId: string; // SUP-1001
  name: string;
  company: string;
  phone: string;
  address?: string;
  notes?: string;
  openingPayable: number;
  currentPayable: number;
  totalPurchases: number;
  totalPayments: number;
  lastPaymentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  sku: string;
  brand: string;
  variantInfo?: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  total: number;
}

export interface SaleInvoice {
  id: string;
  invoiceNumber: string; // INV-2026-1001
  customerId?: string; // null/empty for walk-in
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number; // grandTotal - paidAmount
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Split' | 'Credit';
  paymentStatus: 'paid' | 'partial' | 'due';
  date: string;
  dueDate?: string;
  notes?: string;
  createdBy: string;
  idempotencyKey: string;
  isReversed?: boolean;
  reversalReason?: string;
  createdAt: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  sku: string;
  brand: string;
  model: string;
  quantity: number;
  unitCost: number;
  total: number;
  isExistingProduct: boolean;
}

export interface PurchaseReceipt {
  id: string;
  receiptNumber: string; // PUR-2026-1001
  supplierId: string;
  supplierName: string;
  supplierPhone?: string;
  items: PurchaseItem[];
  subtotal: number;
  shippingOrOtherCost: number;
  grandTotal: number;
  paidAmount: number;
  payableAmount: number; // grandTotal - paidAmount
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Credit';
  date: string;
  notes?: string;
  createdBy: string;
  idempotencyKey: string;
  isReversed?: boolean;
  reversalReason?: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: 'purchase_in' | 'sale_out' | 'sale_return_in' | 'purchase_return_out' | 'manual_adjustment';
  quantity: number; // can be negative for reductions
  previousStock: number;
  newStock: number;
  unitCost: number;
  referenceId: string;
  date: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  nameBn: string;
  isDefault?: boolean;
}

export interface Expense {
  id: string;
  expenseNumber: string; // EXP-1001
  category: string;
  amount: number;
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card';
  date: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: 'customer' | 'supplier' | 'product' | 'category' | 'sale' | 'purchase' | 'payment' | 'expense' | 'security' | 'investment' | 'partner_drawing' | 'settings' | 'cash_closing';
  entityId: string;
  details: string;
  performedBy: string;
  role: UserRole;
  timestamp: string;
}

export interface InvestmentEntry {
  id: string;
  investmentNumber: string; // INV-CAP-1001
  investorName: string; // e.g. "তরিকুল ইসলাম (Tariqul)"
  purpose: string; // e.g. "দোকান ডেকোরেশন", "দোকানের এডভান্স / জামানত", "প্রাথমিক মাল ক্রয়", etc.
  amount: number;
  paymentMethod: 'Bank' | 'Cash' | 'bKash' | 'Nagad' | 'Cheque';
  date: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export type PartnerTxType = 'drawing' | 'repayment' | 'profit_share';

export interface PartnerDrawing {
  id: string;
  voucherNumber: string; // DRW-1001
  partnerName: string; // e.g. "তরিকুল ইসলাম (Tariqul)", "কামরুল হাসান (Kamrul)"
  type: PartnerTxType; // 'drawing' (উত্তোলন/টাকা নেওয়া) | 'repayment' (উত্তোলন ফেরত জমা) | 'profit_share' (মুনাফা বন্টন)
  amount: number;
  paymentMethod: 'Cash' | 'Bank' | 'bKash' | 'Nagad';
  date: string; // YYYY-MM-DD
  reason: string; // e.g. "ব্যক্তিগত জরুরি প্রয়োজন", "পারিবারিক খরচ", "ব্যক্তিগত কাজ"
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface PartnerProfitShare {
  partnerName: string;
  sharePercentage: number; // e.g. 20, 30, 50, 70 (defined independently of invested capital)
  notes?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface PartnerProfitDistributionItem {
  partnerName: string;
  sharePercentage: number; // চুক্তিবদ্ধ মুনাফা শতকরা হার (e.g. 20%, 30%)
  shareAmount: number; // নিট মুনাফার অংশ (টাকা)
  totalInvested: number; // মোট মূলধন বিনিয়োগ
  capitalRatioPct: number; // মূলধনের শতকরা হার (তুলনার জন্য)
  totalDrawings: number; // মোট উত্তোলন
  totalRepayments: number; // ফেরত জমা
  netDrawings: number; // নিট উত্তোলন
  remainingProfitBalance: number; // মুনাফার অংশ - নিট উত্তোলন
}

export interface PartnerSummary {
  partnerName: string;
  totalInvested: number; // মোট মূলধন বিনিয়োগ
  totalDrawings: number; // মোট টাকা নেওয়া (উত্তোলন)
  totalRepayments: number; // উত্তোলিত টাকা ফেরত জমা
  netDrawings: number; // বর্তমানে তার কাছে পাওনা/উত্তোলনের মোট স্থিতি
  netEquity: number; // ব্যবসায় তার মোট নিট ইকুইটি (মোট মূলধন - নিট উত্তোলন)
  transactionsCount: number;
  profitSharePercentage: number; // চুক্তিবদ্ধ মুনাফা শতকরা হার (যেমন: ২০%, ৩০%)
  capitalRatioPct?: number; // মূলধনের অনুপাত (%)
  projectedProfitShare?: number; // বর্তমান অর্জিত লাভে তার সম্ভাব্য পাওনা
}

export interface ShopSettings {
  shopName: string;
  shopNameBn: string;
  tagline: string;
  logoUrl?: string;
  phone: string;
  email: string;
  address: string;
  termsAndConditions: string[];
}

export interface CashClosing {
  id: string;
  closingNumber: string; // CLS-1001
  date: string;
  cashDrawer: number;
  bankBalance: number;
  bkashBalance: number;
  nagadBalance: number;
  otherBalance: number;
  totalClosingBalance: number;
  systemExpectedCash: number;
  cashDiscrepancy: number; // actual - system
  notes?: string;
  closedBy: string;
  createdAt: string;
}

export interface CategoryProfitItem {
  categoryName: string;
  categoryNameBn: string;
  quantitySold: number;
  salesRevenue: number;
  costPrice: number;
  grossProfit: number;
  marginPct: number;
}

export interface BrandProfitItem {
  brandName: string;
  quantitySold: number;
  salesRevenue: number;
  costPrice: number;
  grossProfit: number;
  marginPct: number;
}

export interface ProductProfitItem {
  productId: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  quantitySold: number;
  salesRevenue: number;
  costPrice: number;
  grossProfit: number;
  marginPct: number;
}

export interface ProfitLossReport {
  startDate: string;
  endDate: string;
  totalSalesRevenue: number;
  totalCostOfGoodsSold: number;
  totalDiscounts: number;
  grossProfit: number;
  grossProfitMarginPct: number;
  totalOperatingExpenses: number;
  netProfitOrLoss: number;
  isProfit: boolean;
  netProfitMarginPct: number;
  totalInvoicesCount: number;
  totalItemsSoldCount: number;
  categoryBreakdown: CategoryProfitItem[];
  brandBreakdown: BrandProfitItem[];
  topProfitableProducts: ProductProfitItem[];
  partnerProfitDistribution?: PartnerProfitDistributionItem[];
}
