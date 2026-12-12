import {
  Category,
  Brand,
  Product,
  Customer,
  CustomerTransaction,
  Supplier,
  SupplierTransaction,
  SaleInvoice,
  PurchaseReceipt,
  StockMovement,
  Expense,
  ExpenseCategory,
  AuditLog,
  UserProfile,
  UserRole,
  PermissionKey,
  RolePermissions,
  InvestmentEntry,
  PartnerDrawing,
  PartnerSummary,
  PartnerTxType,
  PartnerProfitShare,
  PartnerProfitDistributionItem,
  ShopSettings,
  CashClosing,
  ProfitLossReport,
  CategoryProfitItem,
  BrandProfitItem,
  ProductProfitItem
} from '../types';

const STORAGE_KEYS = {
  CATEGORIES: 'gp_categories',
  BRANDS: 'gp_brands',
  PRODUCTS: 'gp_products',
  CUSTOMERS: 'gp_customers',
  CUSTOMER_TX: 'gp_customer_transactions',
  SUPPLIERS: 'gp_suppliers',
  SUPPLIER_TX: 'gp_supplier_transactions',
  SALES: 'gp_sale_invoices',
  PURCHASES: 'gp_purchase_receipts',
  STOCK_MOVEMENTS: 'gp_stock_movements',
  EXPENSES: 'gp_expenses',
  EXPENSE_CATEGORIES: 'gp_expense_categories',
  INVESTMENTS: 'gp_investments',
  PARTNER_DRAWINGS: 'gp_partner_drawings',
  PARTNER_PROFIT_SHARES: 'gp_partner_profit_shares',
  SHOP_SETTINGS: 'gp_shop_settings',
  CASH_CLOSINGS: 'gp_cash_closings',
  AUDIT_LOGS: 'gp_audit_logs',
  USERS: 'gp_users',
  ROLE_PERMISSIONS: 'gp_role_permissions',
  CURRENT_USER: 'gp_current_user',
  IS_LOCKED: 'gp_session_locked',
  IS_LOGGED_IN: 'gp_is_logged_in',
  PROCESSED_IDEMPOTENCY_KEYS: 'gp_idempotency_keys',
  IS_SEEDED: 'gp_data_initialized_v2',
};

export const DEFAULT_INITIAL_CUSTOMERS: Customer[] = [
  {
    customerId: 'CUST-1001',
    name: 'রহমান টেলিকম',
    phone: '01711998877',
    businessName: 'রহমান টেলিকম এন্ড গ্যাজেট',
    address: 'মিরপুর-১০, ঢাকা',
    notes: 'নিয়মিত পাইকারি গ্রাহক',
    openingBalance: 0,
    currentDue: 0,
    totalCreditSales: 0,
    totalPayments: 0,
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    customerId: 'CUST-1002',
    name: 'সুমন আহমেদ',
    phone: '01911445566',
    businessName: 'সুমন গ্যাজেট ওয়ার্ল্ড',
    address: 'উত্তরা সেক্টর ৭, ঢাকা',
    notes: 'খুচরা ক্রেতা',
    openingBalance: 0,
    currentDue: 0,
    totalCreditSales: 0,
    totalPayments: 0,
    createdAt: '2026-10-02T10:00:00.000Z',
    updatedAt: '2026-10-02T10:00:00.000Z',
  }
];

export const DEFAULT_INITIAL_SUPPLIERS: Supplier[] = [
  {
    supplierId: 'SUP-1001',
    name: 'তানভীর আহমেদ',
    company: 'এবিসি টেলিকম লিমিটেড',
    phone: '01811224466',
    address: 'মোতালেব প্লাজা, হাতিরপুল, ঢাকা',
    notes: 'অরিজিনাল মোবাইল ও গ্যাজেট ইমপোর্টার',
    openingPayable: 0,
    currentPayable: 0,
    totalPurchases: 0,
    totalPayments: 0,
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    supplierId: 'SUP-1002',
    name: 'কামাল হোসেন',
    company: 'ঢাকা এক্সেসরিজ হাব',
    phone: '01611335577',
    address: 'ইস্টার্ন প্লাজা, ঢাকা',
    notes: 'চার্জার, ক্যাবল ও পাওয়ারব্যাংক ডিস্ট্রিবিউটর',
    openingPayable: 0,
    currentPayable: 0,
    totalPurchases: 0,
    totalPayments: 0,
    createdAt: '2026-10-02T10:00:00.000Z',
    updatedAt: '2026-10-02T10:00:00.000Z',
  }
];

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopName: 'GadgetPoint',
  shopNameBn: 'গ্যাজেটপয়েন্ট',
  tagline: 'গ্যাজেট ও মোবাইল ফোনের বিশ্বস্ত প্রতিষ্ঠান',
  logoUrl: '',
  phone: '01711-223344',
  email: 'gadgetpoint441@gmail.com',
  address: 'দোকান নং #৪২, লেভেল-২, বসুন্ধরা সিটি / মোতালেব প্লাজা, ঢাকা',
  termsAndConditions: [
    'বিক্রিত পণ্য অপরিবর্তনযোগ্য।',
    'ওয়ারেন্টির ক্ষেত্রে মূল ক্যাশমেমো অবশ্যই প্রদর্শন করতে হবে।',
    'কোনো ডিভাইস ফিজিক্যাল ড্যামেজ বা পানিতে পড়লে ওয়ারেন্টির আওতাভুক্ত হবে না।'
  ]
};

export const DEFAULT_INITIAL_INVESTMENTS: InvestmentEntry[] = [
  {
    id: 'INV-CAP-1001',
    investmentNumber: 'INV-CAP-1001',
    investorName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
    purpose: 'দোকানের এডভান্স / জামানত',
    amount: 500000,
    paymentMethod: 'Bank',
    date: '2026-08-01',
    notes: 'দোকান পজিশন চুক্তিপত্র জামানত বাবদ পরিশোধ',
    createdBy: 'System Init',
    createdAt: '2026-08-01T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1002',
    investmentNumber: 'INV-CAP-1002',
    investorName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
    purpose: 'দোকান ডেকোরেশন ও ফার্নিচার',
    amount: 350000,
    paymentMethod: 'Bank',
    date: '2026-08-15',
    notes: 'গ্লাস ডিসপ্লে কেবিনেট, এলইডি লাইটিং ও সাইনবোর্ড ডেকোরেশন',
    createdBy: 'System Init',
    createdAt: '2026-08-15T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1003',
    investmentNumber: 'INV-CAP-1003',
    investorName: 'রফিকুল ইসলাম (পার্টনার ২)',
    purpose: 'প্রাথমিক মালামাল ক্রয় (Initial Stock)',
    amount: 650000,
    paymentMethod: 'Bank',
    date: '2026-09-01',
    notes: 'এয়ারপডস, চার্জার, ক্যাবল ও স্মার্টওয়াচ পাইকারি লট ক্রয়',
    createdBy: 'System Init',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1004',
    investmentNumber: 'INV-CAP-1004',
    investorName: 'রফিকুল ইসলাম (পার্টনার ২)',
    purpose: 'কম্পিউটার, সিসিটিভি ও পিওএস সেটআপ',
    amount: 100000,
    paymentMethod: 'Cash',
    date: '2026-09-10',
    notes: 'পিসি, বারকোড স্ক্যানার ও সিসিটিভি ক্যামেরা ইনস্টল',
    createdBy: 'System Init',
    createdAt: '2026-09-10T10:00:00.000Z',
  },
];

export const DEFAULT_INITIAL_PARTNER_DRAWINGS: PartnerDrawing[] = [
  {
    id: 'DRW-1001',
    voucherNumber: 'DRW-1001',
    partnerName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
    type: 'drawing',
    amount: 15000,
    paymentMethod: 'Cash',
    date: '2026-10-18',
    reason: 'ব্যক্তিগত জরুরি প্রয়োজন',
    notes: 'ক্যাশ ড্রয়ার থেকে উত্তোলন',
    createdBy: 'System Init',
    createdAt: '2026-10-18T14:30:00.000Z',
  },
  {
    id: 'DRW-1002',
    voucherNumber: 'DRW-1002',
    partnerName: 'রফিকুল ইসলাম (পার্টনার ২)',
    type: 'drawing',
    amount: 20000,
    paymentMethod: 'Bank',
    date: '2026-10-19',
    reason: 'পারিবারিক খরচ',
    notes: 'ব্যাংক একাউন্ট থেকে অনলাইন ট্রান্সফার',
    createdBy: 'System Init',
    createdAt: '2026-10-19T11:00:00.000Z',
  },
  {
    id: 'DRW-1003',
    voucherNumber: 'DRW-1003',
    partnerName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
    type: 'repayment',
    amount: 5000,
    paymentMethod: 'Cash',
    date: '2026-10-20',
    reason: 'উত্তোলিত টাকার ফেরত জমা',
    notes: 'ক্যাশ ড্রয়ারে ফেরত জমা দিয়েছেন',
    createdBy: 'System Init',
    createdAt: '2026-10-20T16:00:00.000Z',
  },
];

export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'exp_cat_tea', name: 'Office Tea/Snacks', nameBn: 'চা ও নাস্তা খরচ', isDefault: true },
  { id: 'exp_cat_rent', name: 'Shop Rent', nameBn: 'দোকান ভাড়া', isDefault: true },
  { id: 'exp_cat_electric', name: 'Electricity & Utilities', nameBn: 'বিদ্যুৎ ও ইউটিলিটি বিল', isDefault: true },
  { id: 'exp_cat_salary', name: 'Staff Salary', nameBn: 'কর্মচারীর বেতন', isDefault: true },
  { id: 'exp_cat_wifi', name: 'Internet & WiFi', nameBn: 'ইন্টারনেট ও ওয়াইফাই বিল', isDefault: true },
  { id: 'exp_cat_ad', name: 'Marketing/Ad', nameBn: 'মার্কেটিং ও বিজ্ঞাপন', isDefault: true },
  { id: 'exp_cat_delivery', name: 'Packaging & Delivery', nameBn: 'প্যাকেজিং ও যাতায়াত/ডেলিভারি', isDefault: true },
  { id: 'exp_cat_repair', name: 'Maintenance', nameBn: 'দোকান মেরামত ও রক্ষণাবেক্ষণ', isDefault: true },
  { id: 'exp_cat_other', name: 'Other', nameBn: 'অন্যান্য আনুষঙ্গিক খরচ', isDefault: true },
];

const DEFAULT_INITIAL_EXPENSES: Expense[] = [
  {
    id: 'EXP-1001',
    expenseNumber: 'EXP-1001',
    category: 'Office Tea/Snacks',
    amount: 20,
    paymentMethod: 'Cash',
    date: new Date().toISOString().split('T')[0],
    notes: 'সকালের চা (২০ টাকা)',
    createdBy: 'Sumon Ahmed (Sales Staff)',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'EXP-1002',
    expenseNumber: 'EXP-1002',
    category: 'Office Tea/Snacks',
    amount: 30,
    paymentMethod: 'Cash',
    date: new Date().toISOString().split('T')[0],
    notes: 'বিকেলের চা ও টোস্ট (৩০ টাকা)',
    createdBy: 'Tariqul Islam (Owner)',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

// Initial default categories
const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat_gadget',
    name: 'Gadget',
    nameBn: 'গ্যাজেট',
    slug: 'gadget',
    subcategories: [
      'Earbuds/TWS',
      'Headphones',
      'Neckbands',
      'Smartwatches',
      'Power Banks',
      'Bluetooth Speakers',
      'Smart Bands',
      'Gimbals & Tripods'
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat_mobile',
    name: 'Mobile',
    nameBn: 'মোবাইল ফোন',
    slug: 'mobile',
    subcategories: [
      'Smartphones',
      'Feature Phones',
      'Tablets/iPads'
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat_accessories',
    name: 'Accessories',
    nameBn: 'এক্সেসরিজ',
    slug: 'accessories',
    subcategories: [
      'Fast Chargers',
      'Type-C Cables',
      'Lightning Cables',
      'Back Covers',
      'Screen Protectors/Glass',
      'Camera Lens Protectors',
      'OTG & Converters',
      'Car Mounts'
    ],
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_BRANDS: Brand[] = [
  { id: 'b_apple', name: 'Apple / iPhone', categoryIds: ['cat_mobile', 'cat_gadget', 'cat_accessories'] },
  { id: 'b_samsung', name: 'Samsung', categoryIds: ['cat_mobile', 'cat_gadget', 'cat_accessories'] },
  { id: 'b_xiaomi', name: 'Xiaomi / Redmi', categoryIds: ['cat_mobile', 'cat_gadget', 'cat_accessories'] },
  { id: 'b_oppo', name: 'OPPO', categoryIds: ['cat_mobile'] },
  { id: 'b_vivo', name: 'Vivo', categoryIds: ['cat_mobile'] },
  { id: 'b_realme', name: 'Realme', categoryIds: ['cat_mobile', 'cat_gadget'] },
  { id: 'b_motorola', name: 'Motorola', categoryIds: ['cat_mobile'] },
  { id: 'b_anker', name: 'Anker / Soundcore', categoryIds: ['cat_gadget', 'cat_accessories'] },
  { id: 'b_baseus', name: 'Baseus', categoryIds: ['cat_gadget', 'cat_accessories'] },
  { id: 'b_haylou', name: 'Haylou', categoryIds: ['cat_gadget'] },
  { id: 'b_oraimo', name: 'Oraimo', categoryIds: ['cat_gadget', 'cat_accessories'] },
  { id: 'b_joyroom', name: 'Joyroom', categoryIds: ['cat_gadget', 'cat_accessories'] },
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    productId: 'PRD-1001',
    name: 'Apple AirPods Pro 2 (Type-C)',
    sku: 'APP-AP2-WHT',
    barcode: '195949052552',
    category: 'Gadget',
    subcategory: 'Earbuds/TWS',
    brand: 'Apple / iPhone',
    model: 'AirPods Pro 2nd Gen',
    color: 'White',
    condition: 'Official',
    unit: 'Pcs',
    purchaseCost: 24500,
    sellingPrice: 28500,
    stock: 12,
    lowStockThreshold: 3,
    notes: 'ANC, MagSafe Type-C Case',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
  {
    productId: 'PRD-1002',
    name: 'Samsung Galaxy S24 Ultra',
    sku: 'SAM-S24U-512-TI',
    barcode: '880609536894',
    category: 'Mobile',
    subcategory: 'Smartphones',
    brand: 'Samsung',
    model: 'Galaxy S24 Ultra',
    ramRom: '12GB/512GB',
    color: 'Titanium Gray',
    condition: 'Official',
    unit: 'Pcs',
    purchaseCost: 142000,
    sellingPrice: 158000,
    stock: 4,
    lowStockThreshold: 2,
    notes: 'Snapdragon 8 Gen 3 with S-Pen',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
  {
    productId: 'PRD-1003',
    name: 'Anker Nano 3 30W Fast Charger',
    sku: 'ANK-NANO3-30W-BLK',
    barcode: '194644099510',
    category: 'Accessories',
    subcategory: 'Fast Chargers',
    brand: 'Anker / Soundcore',
    model: 'Nano 3 (A2147)',
    color: 'Phantom Black',
    condition: 'Brand New',
    unit: 'Pcs',
    purchaseCost: 1650,
    sellingPrice: 2200,
    stock: 25,
    lowStockThreshold: 5,
    notes: 'GaN III technology',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
  {
    productId: 'PRD-1004',
    name: 'Redmi Note 13 Pro 4G',
    sku: 'RED-N13P-8-256-GRN',
    barcode: '6941812759902',
    category: 'Mobile',
    subcategory: 'Smartphones',
    brand: 'Xiaomi / Redmi',
    model: 'Redmi Note 13 Pro',
    ramRom: '8GB/256GB',
    color: 'Forest Green',
    condition: 'Official',
    unit: 'Pcs',
    purchaseCost: 26500,
    sellingPrice: 29999,
    stock: 8,
    lowStockThreshold: 3,
    notes: '200MP Camera, 67W Turbo Charge',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
  {
    productId: 'PRD-1005',
    name: 'Haylou Solar Plus RT3 Smartwatch',
    sku: 'HAY-RT3-BLK',
    barcode: '6973210459821',
    category: 'Gadget',
    subcategory: 'Smartwatches',
    brand: 'Haylou',
    model: 'Solar Plus RT3',
    color: 'Black',
    condition: 'Brand New',
    unit: 'Pcs',
    purchaseCost: 3200,
    sellingPrice: 4250,
    stock: 15,
    lowStockThreshold: 4,
    notes: 'AMOLED Bluetooth Calling',
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  }
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  owner: {
    pos_sales: true,
    sales_return: true,
    purchases_stock_in: true,
    customers_due: true,
    suppliers_payable: true,
    products_inventory: true,
    categories_brands: true,
    category_create: true,
    category_edit: true,
    category_delete: true,
    subcategory_create: true,
    subcategory_edit: true,
    subcategory_delete: true,
    cashbook_view: true,
    cash_closing: true,
    accounts_delete: true,
    expenses_manage: true,
    investments_manage: true,
    profit_loss_reports: true,
    data_export: true,
    shop_branding: true,
    user_management: true,
  },
  // সুপার এডমিন কেবল অনুমোদিত তথ্য দেখতে পারবে। কোনো ডেটা পরিবর্তন বা ডিলিট করতে পারবে না
  super_admin: {
    pos_sales: true,
    sales_return: false,
    purchases_stock_in: false,
    customers_due: false,
    suppliers_payable: false,
    products_inventory: true,
    categories_brands: false,
    category_create: false,
    category_edit: false,
    category_delete: false,
    subcategory_create: false,
    subcategory_edit: false,
    subcategory_delete: false,
    cashbook_view: true,
    cash_closing: false,
    accounts_delete: false,
    expenses_manage: false,
    investments_manage: false,
    profit_loss_reports: false,
    data_export: false,
    shop_branding: false,
    user_management: false,
  },
  manager: {
    pos_sales: true,
    sales_return: true,
    purchases_stock_in: true,
    customers_due: true,
    suppliers_payable: true,
    products_inventory: true,
    categories_brands: true,
    category_create: true,
    category_edit: true,
    category_delete: false,
    subcategory_create: true,
    subcategory_edit: true,
    subcategory_delete: false,
    cashbook_view: true,
    cash_closing: true,
    accounts_delete: false,
    expenses_manage: true,
    investments_manage: false,
    profit_loss_reports: false,
    data_export: true,
    shop_branding: false,
    user_management: false,
  },
  staff: {
    pos_sales: true,
    sales_return: false,
    purchases_stock_in: false,
    customers_due: true,
    suppliers_payable: false,
    products_inventory: false,
    categories_brands: false,
    category_create: false,
    category_edit: false,
    category_delete: false,
    subcategory_create: false,
    subcategory_edit: false,
    subcategory_delete: false,
    cashbook_view: false,
    cash_closing: false,
    accounts_delete: false,
    expenses_manage: false,
    investments_manage: false,
    profit_loss_reports: false,
    data_export: false,
    shop_branding: false,
    user_management: false,
  },
};

export const DEFAULT_USERS: UserProfile[] = [
  {
    uid: 'user_admin',
    name: 'তরিকুল ইসলাম (অ্যাডমিন)',
    email: 'admin@gadgetpoint.com',
    username: 'admin',
    password: 'admin123',
    role: 'owner',
    phone: '01711223344',
    pin: '1234',
  },
  {
    uid: 'user_super_admin',
    name: 'কামরুল হাসান (সুপার অ্যাডমিন)',
    email: 'superadmin@gadgetpoint.com',
    username: 'superadmin',
    password: 'super123',
    role: 'super_admin',
    phone: '01799223344',
    pin: '5678',
  },
];

export class StorageEngine {
  private memoryStore: Map<string, string> = new Map();

  constructor(
    private prefix: string = '',
    public readonly isMemoryOnly: boolean = false
  ) {}

  private getKey(key: string): string {
    return this.prefix ? `${this.prefix}_${key}` : key;
  }

  private isBrowserStorageAvailable(): boolean {
    return !this.isMemoryOnly && typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  private hasKey(key: string): boolean {
    const storageKey = this.getKey(key);
    if (!this.isBrowserStorageAvailable()) {
      return this.memoryStore.has(storageKey);
    }
    try {
      return localStorage.getItem(storageKey) !== null;
    } catch {
      return this.memoryStore.has(storageKey);
    }
  }

  private get<T>(key: string, defaultValue: T): T {
    try {
      const storageKey = this.getKey(key);
      const data = this.isBrowserStorageAvailable()
        ? localStorage.getItem(storageKey)
        : this.memoryStore.get(storageKey);
      if (!data) return defaultValue;
      return JSON.parse(data) as T;
    } catch {
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    this.setLocalOnly(key, value);

    // If updating a persistent business collection, schedule automatic sync to central cloud database
    const syncableKeys = [
      STORAGE_KEYS.CATEGORIES,
      STORAGE_KEYS.BRANDS,
      STORAGE_KEYS.PRODUCTS,
      STORAGE_KEYS.CUSTOMERS,
      STORAGE_KEYS.CUSTOMER_TX,
      STORAGE_KEYS.SUPPLIERS,
      STORAGE_KEYS.SUPPLIER_TX,
      STORAGE_KEYS.SALES,
      STORAGE_KEYS.PURCHASES,
      STORAGE_KEYS.STOCK_MOVEMENTS,
      STORAGE_KEYS.EXPENSES,
      STORAGE_KEYS.EXPENSE_CATEGORIES,
      STORAGE_KEYS.INVESTMENTS,
      STORAGE_KEYS.PARTNER_DRAWINGS,
      STORAGE_KEYS.SHOP_SETTINGS,
      STORAGE_KEYS.CASH_CLOSINGS,
      STORAGE_KEYS.USERS,
      STORAGE_KEYS.ROLE_PERMISSIONS,
    ];
    if (syncableKeys.includes(key)) {
      this.scheduleServerSync();
    }
  }

  public setLocalOnly<T>(key: string, value: T): void {
    const storageKey = this.getKey(key);
    const serialized = JSON.stringify(value);
    if (!this.isBrowserStorageAvailable()) {
      this.memoryStore.set(storageKey, serialized);
    } else {
      try {
        localStorage.setItem(storageKey, serialized);
      } catch {
        this.memoryStore.set(storageKey, serialized);
      }
    }
  }

  private syncDebounceTimer: any = null;

  public syncToServerNow() {
    if (this.isMemoryOnly) return;
    try {
      const performingUser = this.getCurrentUser();
      const updates = {
        categories: this.getCategories(),
        brands: this.getBrands(),
        products: this.getProducts(),
        customers: this.getCustomers(),
        customerTransactions: this.getCustomerTransactions(),
        suppliers: this.getSuppliers(),
        supplierTransactions: this.getSupplierTransactions(),
        saleInvoices: this.getSaleInvoices(),
        purchaseReceipts: this.getPurchaseReceipts(),
        stockMovements: this.getStockMovements(),
        expenses: this.getExpenses(),
        expenseCategories: this.getExpenseCategories(),
        investments: this.getInvestments(),
        partnerDrawings: this.getPartnerDrawings(),
        shopSettings: this.getShopSettings(),
        cashClosings: this.getCashClosings(),
        auditLogs: this.getAuditLogs(),
        users: this.getAllUsers(),
        rolePermissions: this.getRolePermissions(),
      };
      import('./apiSync').then(({ apiSync }) => {
        apiSync.pushBatch(updates, performingUser);
      }).catch(err => {
        console.warn('Sync to server failed:', err);
      });
    } catch {}
  }

  private scheduleServerSync() {
    if (this.isMemoryOnly) return;
    if (this.syncDebounceTimer) clearTimeout(this.syncDebounceTimer);
    this.syncDebounceTimer = setTimeout(() => {
      this.syncToServerNow();
    }, 250);
  }

  public applyServerSnapshot(serverData: any) {
    if (!serverData || typeof serverData !== 'object') return;
    if (serverData.categories) this.setLocalOnly(STORAGE_KEYS.CATEGORIES, serverData.categories);
    if (serverData.brands) this.setLocalOnly(STORAGE_KEYS.BRANDS, serverData.brands);
    if (serverData.products) this.setLocalOnly(STORAGE_KEYS.PRODUCTS, serverData.products);
    if (serverData.customers) this.setLocalOnly(STORAGE_KEYS.CUSTOMERS, serverData.customers);
    if (serverData.customerTransactions) this.setLocalOnly(STORAGE_KEYS.CUSTOMER_TX, serverData.customerTransactions);
    if (serverData.suppliers) this.setLocalOnly(STORAGE_KEYS.SUPPLIERS, serverData.suppliers);
    if (serverData.supplierTransactions) this.setLocalOnly(STORAGE_KEYS.SUPPLIER_TX, serverData.supplierTransactions);
    if (serverData.saleInvoices) this.setLocalOnly(STORAGE_KEYS.SALES, serverData.saleInvoices);
    if (serverData.purchaseReceipts) this.setLocalOnly(STORAGE_KEYS.PURCHASES, serverData.purchaseReceipts);
    if (serverData.stockMovements) this.setLocalOnly(STORAGE_KEYS.STOCK_MOVEMENTS, serverData.stockMovements);
    if (serverData.expenses) this.setLocalOnly(STORAGE_KEYS.EXPENSES, serverData.expenses);
    if (serverData.expenseCategories) this.setLocalOnly(STORAGE_KEYS.EXPENSE_CATEGORIES, serverData.expenseCategories);
    if (serverData.investments) this.setLocalOnly(STORAGE_KEYS.INVESTMENTS, serverData.investments);
    if (serverData.partnerDrawings) this.setLocalOnly(STORAGE_KEYS.PARTNER_DRAWINGS, serverData.partnerDrawings);
    if (serverData.shopSettings) this.setLocalOnly(STORAGE_KEYS.SHOP_SETTINGS, serverData.shopSettings);
    if (serverData.cashClosings) this.setLocalOnly(STORAGE_KEYS.CASH_CLOSINGS, serverData.cashClosings);
    if (serverData.auditLogs) this.setLocalOnly(STORAGE_KEYS.AUDIT_LOGS, serverData.auditLogs);
    if (serverData.users) this.setLocalOnly(STORAGE_KEYS.USERS, serverData.users);
    if (serverData.rolePermissions) this.setLocalOnly(STORAGE_KEYS.ROLE_PERMISSIONS, serverData.rolePermissions);
  }

  /**
   * Purge any test data previously left behind by test executions on live storage.
   * This immediately clears duplicated ৳10,000 balances or test customers/suppliers.
   */
  public purgeAutoGeneratedTestData(): void {
    try {
      // 1. Remove test customers created by AcceptanceTest or containing (Test)
      const customers = this.get<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
      const cleanCustomers = customers.filter(c => 
        !c.name.includes('(Test)') && 
        !c.name.includes('Temp Customer') &&
        c.phone !== '01799001122' && 
        c.phone !== '01599332211' && 
        c.phone !== '01499998877'
      );
      if (cleanCustomers.length !== customers.length) {
        this.set(STORAGE_KEYS.CUSTOMERS, cleanCustomers);
      }

      // 2. Remove test suppliers created by AcceptanceTest
      const suppliers = this.get<Supplier[]>(STORAGE_KEYS.SUPPLIERS, []);
      const cleanSuppliers = suppliers.filter(s => 
        (s.company !== 'ABC Telecom Ltd' || s.phone !== '01899112233') && 
        s.company !== 'Temp Supplier Ltd' &&
        s.phone !== '01899112233' && 
        s.phone !== '01488887766'
      );
      if (cleanSuppliers.length !== suppliers.length) {
        this.set(STORAGE_KEYS.SUPPLIERS, cleanSuppliers);
      }

      // 3. Remove test transactions (with AcceptanceTest createdBy or TEST- reference)
      const custTxs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
      const cleanCustTxs = custTxs.filter(t => 
        t.createdBy !== 'AcceptanceTest' && 
        !(t.idempotencyKey && t.idempotencyKey.startsWith('TEST-')) &&
        t.idempotencyKey !== 'UNIQUE-RETRY-KEY-777'
      );
      if (cleanCustTxs.length !== custTxs.length) {
        this.set(STORAGE_KEYS.CUSTOMER_TX, cleanCustTxs);
      }

      const supTxs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
      const cleanSupTxs = supTxs.filter(t => 
        t.createdBy !== 'AcceptanceTest' && 
        !(t.idempotencyKey && t.idempotencyKey.startsWith('TEST-'))
      );
      if (cleanSupTxs.length !== supTxs.length) {
        this.set(STORAGE_KEYS.SUPPLIER_TX, cleanSupTxs);
      }

      // 4. Remove test sales & test purchases
      const sales = this.get<SaleInvoice[]>(STORAGE_KEYS.SALES, []);
      const cleanSales = sales.filter(s => 
        s.createdBy !== 'AcceptanceTest' && 
        !(s.idempotencyKey && s.idempotencyKey.startsWith('TEST-'))
      );
      if (cleanSales.length !== sales.length) {
        this.set(STORAGE_KEYS.SALES, cleanSales);
      }

      const purchases = this.get<PurchaseReceipt[]>(STORAGE_KEYS.PURCHASES, []);
      const cleanPurchases = purchases.filter(p => 
        p.createdBy !== 'AcceptanceTest' && 
        !(p.idempotencyKey && p.idempotencyKey.startsWith('TEST-'))
      );
      if (cleanPurchases.length !== purchases.length) {
        this.set(STORAGE_KEYS.PURCHASES, cleanPurchases);
      }

      // 5. Remove test stock movements
      const movements = this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
      const cleanMovements = movements.filter(m => m.createdBy !== 'AcceptanceTest');
      if (cleanMovements.length !== movements.length) {
        this.set(STORAGE_KEYS.STOCK_MOVEMENTS, cleanMovements);
      }

      // 6. Remove test product
      const products = this.get<Product[]>(STORAGE_KEYS.PRODUCTS, []);
      const cleanProducts = products.filter(p => p.productId !== 'PRD-TEMP-DEL' && p.sku !== 'TMP-DEL-999');
      if (cleanProducts.length !== products.length) {
        this.set(STORAGE_KEYS.PRODUCTS, cleanProducts);
      }
    } catch (e) {
      console.warn('Error during purgeAutoGeneratedTestData:', e);
    }
  }

  // --- Initialize Default Data ---
  public initialize() {
    // 1. Purge any auto-generated test garbage from live storage
    if (!this.isMemoryOnly) {
      this.purgeAutoGeneratedTestData();
    }

    // 2. Base Catalog & System Entities
    if (!this.hasKey(STORAGE_KEYS.CATEGORIES)) {
      this.setLocalOnly(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    }
    if (!this.hasKey(STORAGE_KEYS.BRANDS)) {
      this.setLocalOnly(STORAGE_KEYS.BRANDS, DEFAULT_BRANDS);
    }
    if (!this.hasKey(STORAGE_KEYS.PRODUCTS)) {
      this.setLocalOnly(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }
    if (!this.hasKey(STORAGE_KEYS.USERS)) {
      this.setLocalOnly(STORAGE_KEYS.USERS, DEFAULT_USERS);
    } else {
      // Ensure existing stored users have username, password, and default pins
      const currentUsers = this.get<UserProfile[]>(STORAGE_KEYS.USERS, []);
      let needsSave = false;
      const updated = currentUsers.map(u => {
        let modified = false;
        let username = u.username;
        let password = u.password;
        if (!username) {
          if (u.role === 'owner') username = 'admin';
          else if (u.role === 'super_admin') username = 'superadmin';
          else username = u.email ? u.email.split('@')[0] : u.uid;
          modified = true;
        }
        if (!password) {
          if (u.role === 'owner') password = 'admin123';
          else if (u.role === 'super_admin') password = 'super123';
          else password = '1234';
          modified = true;
        }
        if (!u.pin) {
          u.pin = '1234';
          modified = true;
        }
        if (modified) {
          needsSave = true;
          return { ...u, username, password };
        }
        return u;
      });
      if (!updated.some(u => u.username === 'admin' || u.role === 'owner')) {
        needsSave = true;
        updated.unshift(DEFAULT_USERS[0]);
      }
      if (!updated.some(u => u.username === 'superadmin' || u.role === 'super_admin')) {
        needsSave = true;
        updated.push(DEFAULT_USERS[1]);
      }
      if (needsSave) {
        this.setLocalOnly(STORAGE_KEYS.USERS, updated);
      }
    }
    if (!this.hasKey(STORAGE_KEYS.ROLE_PERMISSIONS)) {
      this.setLocalOnly(STORAGE_KEYS.ROLE_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS);
    }
    if (!this.hasKey(STORAGE_KEYS.CURRENT_USER)) {
      this.setLocalOnly(STORAGE_KEYS.CURRENT_USER, DEFAULT_USERS[0]);
    }
    if (!this.hasKey(STORAGE_KEYS.PROCESSED_IDEMPOTENCY_KEYS)) {
      this.setLocalOnly(STORAGE_KEYS.PROCESSED_IDEMPOTENCY_KEYS, []);
    }
    if (!this.hasKey(STORAGE_KEYS.EXPENSE_CATEGORIES)) {
      this.setLocalOnly(STORAGE_KEYS.EXPENSE_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES);
    }
    if (!this.hasKey(STORAGE_KEYS.EXPENSES)) {
      this.setLocalOnly(STORAGE_KEYS.EXPENSES, DEFAULT_INITIAL_EXPENSES);
    }
    if (!this.hasKey(STORAGE_KEYS.SHOP_SETTINGS)) {
      this.setLocalOnly(STORAGE_KEYS.SHOP_SETTINGS, DEFAULT_SHOP_SETTINGS);
    }
    if (!this.hasKey(STORAGE_KEYS.INVESTMENTS)) {
      this.setLocalOnly(STORAGE_KEYS.INVESTMENTS, DEFAULT_INITIAL_INVESTMENTS);
    }
    if (!this.hasKey(STORAGE_KEYS.PARTNER_DRAWINGS)) {
      this.setLocalOnly(STORAGE_KEYS.PARTNER_DRAWINGS, DEFAULT_INITIAL_PARTNER_DRAWINGS);
    }
    if (!this.hasKey(STORAGE_KEYS.CASH_CLOSINGS)) {
      this.setLocalOnly(STORAGE_KEYS.CASH_CLOSINGS, []);
    }

    // 3. One-Time First-Time Seeding for Customers and Suppliers
    // Checks IS_SEEDED flag in localStorage: only loads default customers/suppliers on the very first visit!
    // If the user later deletes any or all customers/suppliers, they stay permanently deleted!
    const alreadySeeded = this.hasKey(STORAGE_KEYS.IS_SEEDED);
    if (!alreadySeeded) {
      if (!this.hasKey(STORAGE_KEYS.CUSTOMERS)) {
        this.setLocalOnly(STORAGE_KEYS.CUSTOMERS, DEFAULT_INITIAL_CUSTOMERS);
      }
      if (!this.hasKey(STORAGE_KEYS.SUPPLIERS)) {
        this.setLocalOnly(STORAGE_KEYS.SUPPLIERS, DEFAULT_INITIAL_SUPPLIERS);
      }
      this.setLocalOnly(STORAGE_KEYS.IS_SEEDED, 'true');
    }
  }

  // --- Auth & User Management ---
  public getCurrentUser(): UserProfile {
    return this.get<UserProfile>(STORAGE_KEYS.CURRENT_USER, DEFAULT_USERS[0]);
  }

  public setCurrentUser(user: UserProfile): void {
    this.set(STORAGE_KEYS.CURRENT_USER, user);
    this.logAudit('USER_SWITCH', 'security', user.uid, `Switched active user to ${user.name} (${user.role})`);
  }

  public getAllUsers(): UserProfile[] {
    return this.get<UserProfile[]>(STORAGE_KEYS.USERS, DEFAULT_USERS);
  }

  public updateRole(targetUid: string, newRole: UserRole, performingUser: UserProfile): boolean {
    if (performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: শুধুমাত্র দোকানের মালিক ইউজার রোল পরিবর্তন করতে পারবেন।');
    }
    const users = this.getAllUsers().map(u => u.uid === targetUid ? { ...u, role: newRole } : u);
    this.set(STORAGE_KEYS.USERS, users);
    if (this.getCurrentUser().uid === targetUid) {
      this.set(STORAGE_KEYS.CURRENT_USER, { ...this.getCurrentUser(), role: newRole });
    }
    this.logAudit('ROLE_CHANGE', 'security', targetUid, `Role updated to ${newRole} by ${performingUser.name}`);
    return true;
  }

  // --- Admin Role & Granular Permission Management ---
  public getRolePermissions(): Record<UserRole, RolePermissions> {
    const perms = this.get<Record<UserRole, RolePermissions>>(STORAGE_KEYS.ROLE_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS);
    return {
      owner: { ...DEFAULT_ROLE_PERMISSIONS.owner, ...(perms.owner || {}) },
      super_admin: { ...DEFAULT_ROLE_PERMISSIONS.super_admin, ...(perms.super_admin || {}) },
      manager: { ...DEFAULT_ROLE_PERMISSIONS.manager, ...(perms.manager || {}) },
      staff: { ...DEFAULT_ROLE_PERMISSIONS.staff, ...(perms.staff || {}) },
    };
  }

  public saveRolePermissions(newPermissions: Record<UserRole, RolePermissions>, performingUser: UserProfile): void {
    if (performingUser.role === 'super_admin') {
      throw new Error('বিশেষ শর্ত: অ্যাডমিনের অনুমতি পরিবর্তন করার ক্ষমতা শুধু অ্যাডমিনের হাতেই থাকবে। সুপার অ্যাডমিন নিজের অনুমতি নিজে পরিবর্তন করতে পারবে না।');
    }
    if (performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: শুধুমাত্র অ্যাডমিন রোল পারমিশন পরিবর্তন করতে পারবেন।');
    }
    // Admin always retains all permissions
    newPermissions.owner = { ...DEFAULT_ROLE_PERMISSIONS.owner };
    this.set(STORAGE_KEYS.ROLE_PERMISSIONS, newPermissions);
    this.logAudit('PERMISSIONS_UPDATED', 'security', 'role_permissions', `এডমিন কর্তৃক রোল পারমিশন আপডেট করা হয়েছে: ${performingUser.name}`);
  }

  public updateUserCustomPermissions(targetUid: string, customPermissions: Partial<RolePermissions>, performingUser: UserProfile): void {
    if (performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: শুধুমাত্র প্রধান এডমিন / মালিক ইউজারের কাস্টম পারমিশন পরিবর্তন করতে পারবেন।');
    }
    const users = this.getAllUsers();
    const user = users.find(u => u.uid === targetUid);
    if (!user) throw new Error('ইউজার খুঁজে পাওয়া যায়নি।');
    if (user.role === 'owner') {
      throw new Error('প্রধান এডমিনের কোনো পারমিশন সীমাবদ্ধ করা যাবে না।');
    }
    user.customPermissions = customPermissions;
    this.set(STORAGE_KEYS.USERS, users);
    if (this.getCurrentUser().uid === targetUid) {
      this.set(STORAGE_KEYS.CURRENT_USER, user);
    }
    this.logAudit('USER_PERMISSIONS_UPDATED', 'security', targetUid, `এডমিন ${user.name}-এর জন্য নির্দিষ্ট পারমিশন কনফিগার করেছেন`);
  }

  public hasUserPermission(user: UserProfile, permission: PermissionKey): boolean {
    if (user.role === 'owner') {
      return true; // Admin has full access to everything
    }
    // Check individual override first
    if (user.customPermissions && user.customPermissions[permission] !== undefined) {
      return !!user.customPermissions[permission];
    }
    // Otherwise check role permissions
    const rolePerms = this.getRolePermissions();
    return !!rolePerms[user.role]?.[permission];
  }

  // --- Auth Session & User ID / Password Login ---
  public isLoggedIn(): boolean {
    return this.get<boolean>(STORAGE_KEYS.IS_LOGGED_IN, false);
  }

  public isSessionLocked(): boolean {
    // If not logged in, consider it locked / protected
    return !this.isLoggedIn() || this.get<boolean>(STORAGE_KEYS.IS_LOCKED, false);
  }

  public lockSession(): void {
    this.set(STORAGE_KEYS.IS_LOCKED, true);
    this.logAudit('SESSION_LOCKED', 'security', this.getCurrentUser().uid, `Session locked by ${this.getCurrentUser().name}`);
  }

  public logout(): void {
    const user = this.getCurrentUser();
    this.set(STORAGE_KEYS.IS_LOGGED_IN, false);
    this.set(STORAGE_KEYS.IS_LOCKED, true);
    this.logAudit('USER_LOGOUT', 'security', user.uid, `User logged out: ${user.name} (${user.role})`);
  }

  public loginWithCredentials(usernameInput: string, passwordInput: string): { success: boolean; message?: string; user?: UserProfile } {
    const cleanUser = usernameInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();
    if (!cleanUser || !cleanPass) {
      return { success: false, message: 'ইউজার আইডি এবং পাসওয়ার্ড উভয়ই সঠিকভাবে পূরণ করুন।' };
    }
    const users = this.getAllUsers();
    const user = users.find(u => 
      (u.username && u.username.toLowerCase() === cleanUser) ||
      (u.email && u.email.toLowerCase() === cleanUser) ||
      (u.uid && u.uid.toLowerCase() === cleanUser)
    );
    if (!user) {
      this.logAudit('FAILED_LOGIN', 'security', cleanUser, `Failed login attempt: User ID not found (${cleanUser})`);
      return { success: false, message: 'ইউজার আইডি খুঁজে পাওয়া যায়নি! সঠিক আইডি দিন (যেমন: admin অথবা superadmin)।' };
    }
    const expectedPassword = user.password || user.pin || (user.role === 'super_admin' ? 'super123' : 'admin123');
    if (cleanPass !== expectedPassword) {
      this.logAudit('FAILED_LOGIN', 'security', user.uid, `Failed login attempt: Incorrect password for ${user.username || user.name}`);
      return { success: false, message: 'ভুল পাসওয়ার্ড! পুনরায় সঠিক পাসওয়ার্ড দিয়ে চেষ্টা করুন।' };
    }
    this.setCurrentUser(user);
    this.set(STORAGE_KEYS.IS_LOGGED_IN, true);
    this.set(STORAGE_KEYS.IS_LOCKED, false);
    this.logAudit('SUCCESSFUL_LOGIN', 'security', user.uid, `User logged in via User ID & Password: ${user.name} (${user.role})`);
    return { success: true, user };
  }

  public loginWithPin(uid: string, pin: string): { success: boolean; message?: string; user?: UserProfile } {
    const users = this.getAllUsers();
    const user = users.find(u => u.uid === uid);
    if (!user) {
      return { success: false, message: 'ইউজার খুঁজে পাওয়া যায়নি!' };
    }
    const expectedPin = user.pin || '1234';
    if (pin.trim() !== expectedPin.trim()) {
      this.logAudit('FAILED_LOGIN', 'security', uid, `Failed login attempt with incorrect PIN for ${user.name}`);
      return { success: false, message: 'ভুল পিন নম্বর! পুনরায় সঠিক পিন দিন।' };
    }
    this.setCurrentUser(user);
    this.set(STORAGE_KEYS.IS_LOCKED, false);
    this.logAudit('SUCCESSFUL_LOGIN', 'security', uid, `User logged in: ${user.name} (${user.role})`);
    return { success: true, user };
  }

  public unlockSession(pin: string): { success: boolean; message?: string } {
    const user = this.getCurrentUser();
    const expectedPin = user.pin || '1234';
    if (pin.trim() !== expectedPin.trim()) {
      this.logAudit('FAILED_UNLOCK', 'security', user.uid, `Failed unlock attempt for ${user.name}`);
      return { success: false, message: 'ভুল পিন কোড! সঠিক পিন দিন।' };
    }
    this.set(STORAGE_KEYS.IS_LOCKED, false);
    this.logAudit('SESSION_UNLOCKED', 'security', user.uid, `Session unlocked by ${user.name}`);
    return { success: true };
  }

  public changePin(uid: string, oldPin: string, newPin: string, performingUser: UserProfile): { success: boolean; message?: string } {
    if (performingUser.role !== 'owner' && performingUser.uid !== uid) {
      throw new Error('অননুমোদিত: শুধুমাত্র নিজ পিন অথবা মালিক অন্য ইউজারের পিন পরিবর্তন করতে পারবেন।');
    }
    if (!newPin || newPin.trim().length < 4) {
      return { success: false, message: 'নতুন পিন কোড কমপক্ষে ৪ ডিজিটের হতে হবে।' };
    }
    const users = this.getAllUsers();
    const user = users.find(u => u.uid === uid);
    if (!user) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };
    
    // If not owner overriding, check old pin
    if (performingUser.role !== 'owner' || performingUser.uid === uid) {
      if ((user.pin || '1234') !== oldPin.trim()) {
        return { success: false, message: 'বর্তমান পিনটি সঠিক নয়।' };
      }
    }

    user.pin = newPin.trim();
    this.set(STORAGE_KEYS.USERS, users);
    if (this.getCurrentUser().uid === uid) {
      this.set(STORAGE_KEYS.CURRENT_USER, user);
    }
    this.logAudit('PIN_CHANGED', 'security', uid, `PIN changed for user ${user.name}`);
    return { success: true, message: 'পিন কোড সফলভাবে পরিবর্তন করা হয়েছে!' };
  }

  public changePassword(uid: string, oldPass: string, newPass: string, performingUser: UserProfile): { success: boolean; message?: string } {
    if (performingUser.role !== 'owner' && performingUser.uid !== uid) {
      throw new Error('অননুমোদিত: শুধুমাত্র নিজ পাসওয়ার্ড অথবা অ্যাডমিন অন্য ইউজারের পাসওয়ার্ড পরিবর্তন করতে পারবেন।');
    }
    if (!newPass || newPass.trim().length < 4) {
      return { success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' };
    }
    const users = this.getAllUsers();
    const user = users.find(u => u.uid === uid);
    if (!user) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };
    
    // If not admin overriding, check old password
    if (performingUser.role !== 'owner' || performingUser.uid === uid) {
      const currentPass = user.password || user.pin || '1234';
      if (currentPass !== oldPass.trim()) {
        return { success: false, message: 'বর্তমান পাসওয়ার্ডটি সঠিক নয়।' };
      }
    }

    user.password = newPass.trim();
    this.set(STORAGE_KEYS.USERS, users);
    if (this.getCurrentUser().uid === uid) {
      this.set(STORAGE_KEYS.CURRENT_USER, user);
    }
    this.logAudit('PASSWORD_CHANGED', 'security', uid, `Password changed for user ${user.name}`);
    return { success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!' };
  }

  public updateUserProfile(
    uid: string,
    updates: {
      name?: string;
      username?: string;
      password?: string;
      email?: string;
      phone?: string;
      pin?: string;
      photoUrl?: string;
    },
    performingUser: UserProfile
  ): { success: boolean; message: string; user?: UserProfile } {
    if (performingUser.role !== 'owner' && performingUser.uid !== uid) {
      throw new Error('অননুমোদিত: শুধুমাত্র অ্যাডমিন অথবা নিজ অ্যাকাউন্টের নাম ও পাসওয়ার্ড পরিবর্তন করা যাবে।');
    }

    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.uid === uid);
    if (userIndex === -1) {
      return { success: false, message: 'ইউজার খুঁজে পাওয়া যায়নি!' };
    }

    const targetUser = { ...users[userIndex] };

    // If changing username, check uniqueness
    if (updates.username && updates.username.trim()) {
      const cleanUsername = updates.username.trim().toLowerCase();
      const existingOther = users.find(u => u.uid !== uid && (u.username?.toLowerCase() === cleanUsername));
      if (existingOther) {
        return { success: false, message: `এই ইউজার আইডি (${updates.username}) ইতিমধ্যে ব্যবহৃত হচ্ছে! অনুগ্রহ করে অন্য আইডি দিন।` };
      }
      targetUser.username = cleanUsername;
    }

    // Name update
    if (updates.name && updates.name.trim()) {
      targetUser.name = updates.name.trim();
    }

    // Password update
    if (updates.password !== undefined && updates.password.trim()) {
      if (updates.password.trim().length < 4) {
        return { success: false, message: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' };
      }
      targetUser.password = updates.password.trim();
    }

    // Email update
    if (updates.email !== undefined && updates.email.trim()) {
      targetUser.email = updates.email.trim();
    }

    // Phone update
    if (updates.phone !== undefined && updates.phone.trim()) {
      targetUser.phone = updates.phone.trim();
    }

    // PIN update
    if (updates.pin !== undefined && updates.pin.trim()) {
      targetUser.pin = updates.pin.trim();
    }

    // Profile Photo update
    if (updates.photoUrl !== undefined) {
      targetUser.photoUrl = updates.photoUrl.trim();
    }

    users[userIndex] = targetUser;
    this.set(STORAGE_KEYS.USERS, users);

    // If updated user is current active session, update CURRENT_USER
    if (this.getCurrentUser().uid === uid) {
      this.set(STORAGE_KEYS.CURRENT_USER, targetUser);
    }

    this.logAudit(
      'UPDATE_USER_PROFILE',
      'security',
      uid,
      `ইউজার প্রোফাইল তথ্য পরিবর্তন: ${targetUser.name} (${targetUser.role}, আইডি: ${targetUser.username}) - দ্বারা: ${performingUser.name}`
    );

    return {
      success: true,
      message: `${targetUser.role === 'owner' ? 'অ্যাডমিন' : 'ইউজার'} নাম ও পাসওয়ার্ড সফলভাবে আপডেট করা হয়েছে!`,
      user: targetUser,
    };
  }

  // --- Audit Log ---
  public logAudit(action: string, entityType: AuditLog['entityType'], entityId: string, details: string): void {
    const user = this.getCurrentUser();
    const logs = this.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    const newLog: AuditLog = {
      id: 'LOG-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      action,
      entityType,
      entityId,
      details,
      performedBy: user.name,
      role: user.role,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    // Keep last 1000 logs
    if (logs.length > 1000) logs.pop();
    this.set(STORAGE_KEYS.AUDIT_LOGS, logs);
  }

  public getAuditLogs(): AuditLog[] {
    return this.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  }

  // --- Idempotency Guard ---
  public checkAndRegisterIdempotency(key?: string): boolean {
    if (!key) return true; // no idempotency key provided
    const keys = new Set(this.get<string[]>(STORAGE_KEYS.PROCESSED_IDEMPOTENCY_KEYS, []));
    if (keys.has(key)) {
      return false; // Already processed! Prevents duplicate execution
    }
    keys.add(key);
    this.set(STORAGE_KEYS.PROCESSED_IDEMPOTENCY_KEYS, Array.from(keys));
    return true;
  }

  // --- Categories & Brands ---
  public getCategories(): Category[] {
    return this.get<Category[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  }

  public saveCategory(category: Category): void {
    const categories = this.getCategories();
    const idx = categories.findIndex(c => c.id === category.id);
    if (idx >= 0) {
      categories[idx] = category;
    } else {
      categories.push(category);
    }
    this.set(STORAGE_KEYS.CATEGORIES, categories);
    this.logAudit('SAVE_CATEGORY', 'category', category.id, `Category ${category.name} (${category.nameBn}) saved.`);
  }

  public deleteCategory(catId: string, performingUser: UserProfile, force: boolean = false): { success: boolean; message: string; affectedProducts: number } {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিনের কোনো ক্যাটাগরি ডিলিট করার অনুমতি নেই।');
    }
    if (!this.hasUserPermission(performingUser, 'category_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার ক্যাটাগরি ডিলিট করার অনুমতি নেই। প্রধান অ্যাডমিনের সাথে যোগাযোগ করুন।');
    }
    const categories = this.getCategories();
    const cat = categories.find(c => c.id === catId);
    if (!cat) {
      throw new Error('ক্যাটাগরি খুঁজে পাওয়া যায়নি!');
    }

    // Check products associated with this category
    const products = this.getProducts();
    const matchingProducts = products.filter(p => 
      (p.category && p.category.toLowerCase() === cat.name.toLowerCase()) || 
      (p.category && cat.nameBn && p.category.toLowerCase() === cat.nameBn.toLowerCase()) ||
      (p.category && cat.slug && p.category.toLowerCase() === cat.slug.toLowerCase())
    );

    if (matchingProducts.length > 0 && !force) {
      return {
        success: false,
        message: `সতর্কতা: এই ক্যাটাগরির অধীনে ${matchingProducts.length}টি সক্রিয় পণ্য রয়েছে! ক্যাটাগরি ডিলিট করলে পণ্যগুলোর তথ্য ও বিক্রয় মেমো সংরক্ষিত থাকবে তবে ক্যাটাগরি তালিকা থেকে এটি মুছে যাবে।`,
        affectedProducts: matchingProducts.length,
      };
    }

    const filtered = categories.filter(c => c.id !== catId);
    this.set(STORAGE_KEYS.CATEGORIES, filtered);
    this.logAudit(
      'DELETE_CATEGORY',
      'category',
      cat.id,
      `Category ${cat.name} (${cat.nameBn}) deleted by ${performingUser.name}. Linked products count: ${matchingProducts.length}`
    );
    return {
      success: true,
      message: `ক্যাটাগরি "${cat.name}" সফলভাবে ডিলিট করা হয়েছে।`,
      affectedProducts: matchingProducts.length,
    };
  }

  public deleteSubcategory(catId: string, subcategoryName: string, performingUser: UserProfile, force: boolean = false): { success: boolean; message: string; affectedProducts: number } {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিনের কোনো সাব-ক্যাটাগরি ডিলিট করার অনুমতি নেই।');
    }
    if (!this.hasUserPermission(performingUser, 'subcategory_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার সাব-ক্যাটাগরি ডিলিট করার অনুমতি নেই। প্রধান অ্যাডমিনের সাথে যোগাযোগ করুন।');
    }
    const categories = this.getCategories();
    const cat = categories.find(c => c.id === catId);
    if (!cat) {
      throw new Error('ক্যাটাগরি খুঁজে পাওয়া যায়নি!');
    }

    // Check products associated with this subcategory
    const products = this.getProducts();
    const matchingProducts = products.filter(p => 
      p.subcategory && p.subcategory.trim().toLowerCase() === subcategoryName.trim().toLowerCase()
    );

    if (matchingProducts.length > 0 && !force) {
      return {
        success: false,
        message: `সতর্কতা: এই সাব-ক্যাটাগরির অধীনে ${matchingProducts.length}টি পণ্য রয়েছে!`,
        affectedProducts: matchingProducts.length,
      };
    }

    cat.subcategories = cat.subcategories.filter(s => s !== subcategoryName);
    this.saveCategory(cat);
    this.logAudit(
      'DELETE_SUBCATEGORY',
      'category',
      cat.id,
      `Subcategory "${subcategoryName}" of ${cat.name} deleted by ${performingUser.name}. Linked products: ${matchingProducts.length}`
    );
    return {
      success: true,
      message: `সাব-ক্যাটাগরি "${subcategoryName}" সফলভাবে ডিলিট করা হয়েছে।`,
      affectedProducts: matchingProducts.length,
    };
  }

  public getBrands(): Brand[] {
    return this.get<Brand[]>(STORAGE_KEYS.BRANDS, DEFAULT_BRANDS);
  }

  public saveBrand(brand: Brand): void {
    const brands = this.getBrands();
    const idx = brands.findIndex(b => b.id === brand.id);
    if (idx >= 0) {
      brands[idx] = brand;
    } else {
      brands.push(brand);
    }
    this.set(STORAGE_KEYS.BRANDS, brands);
    this.logAudit('SAVE_BRAND', 'product', brand.id, `Brand ${brand.name} saved.`);
  }

  // --- Products & Inventory ---
  public getProducts(): Product[] {
    return this.get<Product[]>(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  }

  public findProductBySku(sku: string): Product | undefined {
    return this.getProducts().find(p => p.sku.trim().toLowerCase() === sku.trim().toLowerCase());
  }

  public findProductByBarcode(barcode: string): Product | undefined {
    if (!barcode) return undefined;
    return this.getProducts().find(p => p.barcode && p.barcode.trim() === barcode.trim());
  }

  public saveProduct(product: Product): Product {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো পণ্য পরিবর্তন বা যুক্ত করার অনুমতি নেই।');
    }
    const products = this.getProducts();
    const existingIndex = products.findIndex(p => p.productId === product.productId);
    
    // Check for duplicate SKU among other products
    const skuConflict = products.find(p => p.productId !== product.productId && p.sku.trim().toLowerCase() === product.sku.trim().toLowerCase());
    if (skuConflict) {
      throw new Error(`SKU "${product.sku}" ইতিমধ্যে "${skuConflict.name}" প্রোডাক্টে ব্যবহৃত হয়েছে! ভিন্ন SKU দিন।`);
    }

    if (existingIndex >= 0) {
      product.updatedAt = new Date().toISOString();
      products[existingIndex] = product;
      this.logAudit('UPDATE_PRODUCT', 'product', product.productId, `Updated ${product.name} (Stock: ${product.stock}, Price: ${product.sellingPrice})`);
    } else {
      product.createdAt = new Date().toISOString();
      product.updatedAt = product.createdAt;
      products.push(product);
      this.logAudit('CREATE_PRODUCT', 'product', product.productId, `Created new product ${product.name} (SKU: ${product.sku})`);
    }
    this.set(STORAGE_KEYS.PRODUCTS, products);
    return product;
  }

  public deleteProduct(productId: string, performingUser: UserProfile): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন বা স্টাফ কোনো পণ্য ডিলিট করতে পারবেন না।');
    }
    const products = this.getProducts();
    const product = products.find(p => p.productId === productId);
    if (!product) {
      throw new Error('পণ্যটি খুঁজে পাওয়া যায়নি!');
    }
    const updated = products.filter(p => p.productId !== productId);
    this.set(STORAGE_KEYS.PRODUCTS, updated);
    this.logAudit('DELETE_PRODUCT', 'product', productId, `Deleted product ${product.name} (SKU: ${product.sku}, Stock: ${product.stock}) by ${performingUser.name}`);
    return true;
  }

  // --- Customers & Due Ledger ---
  public getCustomers(): Customer[] {
    return this.get<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
  }

  public getCustomerById(customerId: string): Customer | undefined {
    return this.getCustomers().find(c => c.customerId === customerId);
  }

  public findCustomerByPhone(phone: string): Customer | undefined {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) return undefined;
    return this.getCustomers().find(c => c.phone.replace(/[^0-9]/g, '') === cleanPhone);
  }

  public getCustomerTransactions(customerId?: string): CustomerTransaction[] {
    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    if (!customerId) return txs;
    return txs.filter(t => t.customerId === customerId);
  }

  /**
   * Atomic Customer Creation
   * Formula: closing receivable = opening receivable + credit sales - allocated customer payments - eligible sales returns, with adjustments explicitly recorded.
   */
  public createCustomer(
    data: {
      name: string;
      phone: string;
      businessName?: string;
      address?: string;
      notes?: string;
      openingBalance?: number;
      allowDuplicatePhone?: boolean;
    },
    createdBy: string
  ): Customer {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো কাস্টমার যোগ করার অনুমতি নেই।');
    }
    const existingPhone = this.findCustomerByPhone(data.phone);
    if (existingPhone && !data.allowDuplicatePhone) {
      throw new Error(`DUPLICATE_PHONE:${existingPhone.name} (${existingPhone.phone}) গ্রাহকের সাথে নম্বর মিলে গেছে।`);
    }

    const customers = this.getCustomers();
    const customerId = 'CUST-' + (1001 + customers.length);
    const openingDue = Number(data.openingBalance) || 0;
    const now = new Date().toISOString();

    const newCustomer: Customer = {
      customerId,
      name: data.name.trim(),
      phone: data.phone.trim(),
      businessName: data.businessName?.trim() || '',
      address: data.address?.trim() || '',
      notes: data.notes?.trim() || '',
      openingBalance: openingDue,
      currentDue: openingDue,
      totalCreditSales: 0,
      totalPayments: 0,
      createdAt: now,
      updatedAt: now,
    };

    customers.push(newCustomer);
    this.set(STORAGE_KEYS.CUSTOMERS, customers);

    // If opening due > 0, record initial transaction
    if (openingDue > 0) {
      const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
      const opTx: CustomerTransaction = {
        id: 'CTX-' + Date.now(),
        transactionId: 'CTX-OP-' + (1001 + txs.length),
        customerId,
        customerName: newCustomer.name,
        type: 'opening_balance',
        amount: openingDue,
        referenceId: 'OPENING-DUE',
        date: now.split('T')[0],
        paymentMethod: 'Credit',
        notes: 'পূর্ববর্তী বকেয়া (Opening Balance)',
        createdBy,
        balanceAfter: openingDue,
        createdAt: now,
      };
      txs.unshift(opTx);
      this.set(STORAGE_KEYS.CUSTOMER_TX, txs);
    }

    this.logAudit('CREATE_CUSTOMER', 'customer', customerId, `Created customer ${newCustomer.name} with opening due ৳${openingDue}`);
    return newCustomer;
  }

  /**
   * Atomic Customer Payment Recording with Invoice Allocation
   * Decreases currentDue. Does NOT count as income twice.
   */
  public recordCustomerPayment(
    data: {
      customerId: string;
      amount: number;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card';
      date: string;
      notes?: string;
      idempotencyKey?: string;
      allocatedInvoiceIds?: string[];
    },
    createdBy: string
  ): { customer: Customer; transaction: CustomerTransaction } {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো কাস্টমার পেমেন্ট সংগ্রহ করার অনুমতি নেই।');
    }
    if (data.idempotencyKey && !this.checkAndRegisterIdempotency(data.idempotencyKey)) {
      // Find existing transaction
      const existingTx = this.getCustomerTransactions().find(t => t.idempotencyKey === data.idempotencyKey);
      const cust = this.getCustomerById(data.customerId)!;
      return { customer: cust, transaction: existingTx! };
    }

    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === data.customerId);
    if (!customer) {
      throw new Error('গ্রাহক পাওয়া যায়নি!');
    }
    if (data.amount <= 0) {
      throw new Error('পেমেন্ট এর পরিমাণ ধনাত্মক (০ এর বেশি) হতে হবে।');
    }

    // Update customer balance:
    // currentDue decreases by payment amount
    const oldDue = customer.currentDue;
    const newDue = Math.max(0, oldDue - data.amount);
    customer.currentDue = newDue;
    customer.totalPayments = (customer.totalPayments || 0) + data.amount;
    customer.lastPaymentDate = data.date;
    customer.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.CUSTOMERS, customers);

    // Allocate payment to unpaid sales invoices if specified or automatic oldest first
    const sales = this.getSaleInvoices();
    let remainingPayment = data.amount;
    const allocatedInvoices: string[] = [];

    // Filter customer unpaid invoices
    const customerInvoices = sales.filter(s => s.customerId === data.customerId && s.dueAmount > 0 && !s.isReversed);
    for (const inv of customerInvoices) {
      if (remainingPayment <= 0) break;
      if (data.allocatedInvoiceIds && data.allocatedInvoiceIds.length > 0 && !data.allocatedInvoiceIds.includes(inv.id)) {
        continue;
      }
      const payTowardsThis = Math.min(inv.dueAmount, remainingPayment);
      inv.paidAmount += payTowardsThis;
      inv.dueAmount = Math.max(0, inv.grandTotal - inv.paidAmount);
      inv.paymentStatus = inv.dueAmount === 0 ? 'paid' : 'partial';
      remainingPayment -= payTowardsThis;
      allocatedInvoices.push(inv.invoiceNumber);
    }
    this.set(STORAGE_KEYS.SALES, sales);

    // Record Customer Transaction
    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    const transaction: CustomerTransaction = {
      id: 'CTX-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      transactionId: 'CTX-PAY-' + (1001 + txs.length),
      customerId: customer.customerId,
      customerName: customer.name,
      type: 'customer_payment',
      amount: data.amount,
      referenceId: allocatedInvoices.length > 0 ? `INV:${allocatedInvoices.join(',')}` : 'GENERAL-PAYMENT',
      date: data.date,
      paymentMethod: data.paymentMethod,
      notes: data.notes || (allocatedInvoices.length > 0 ? `বকেয়া সমন্বয়: ${allocatedInvoices.join(', ')}` : 'বকেয়া পরিষদ'),
      createdBy,
      idempotencyKey: data.idempotencyKey,
      allocatedInvoiceIds: allocatedInvoices,
      balanceAfter: newDue,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(transaction);
    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);

    this.logAudit('CUSTOMER_PAYMENT', 'customer', customer.customerId, `Payment ৳${data.amount} received from ${customer.name}. New Due: ৳${newDue}`);
    return { customer, transaction };
  }

  public deleteCustomer(customerId: string, performingUser: UserProfile): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কাস্টমার ডিলিট করার অনুমতি নেই।');
    }
    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === customerId);
    if (!customer) {
      throw new Error('কাস্টমার খুঁজে পাওয়া যায়নি!');
    }
    const updated = customers.filter(c => c.customerId !== customerId);
    this.set(STORAGE_KEYS.CUSTOMERS, updated);

    // Also remove customer's transactions so they don't linger in cashbook or audit balances
    const txs = this.getCustomerTransactions().filter(t => t.customerId !== customerId);
    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);

    this.logAudit('DELETE_CUSTOMER', 'customer', customerId, `Deleted customer ${customer.name} (Phone: ${customer.phone}, Due: ৳${customer.currentDue}) by ${performingUser.name}`);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return true;
  }

  public updateCustomer(
    customerId: string,
    data: {
      name: string;
      phone: string;
      businessName?: string;
      address?: string;
      notes?: string;
      openingBalance?: number;
      allowDuplicatePhone?: boolean;
    },
    updatedBy: string
  ): Customer {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কাস্টমার তথ্য এডিট করার অনুমতি নেই।');
    }

    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === customerId);
    if (!customer) {
      throw new Error('কাস্টমার খুঁজে পাওয়া যায়নি!');
    }

    // Phone duplicate validation excluding this customer
    const existingPhone = this.getCustomers().find(c => c.customerId !== customerId && c.phone === data.phone.trim());
    if (existingPhone && !data.allowDuplicatePhone) {
      throw new Error(`DUPLICATE_PHONE:${existingPhone.name} (${existingPhone.phone}) গ্রাহকের সাথে নম্বর মিলে গেছে।`);
    }

    const oldName = customer.name;
    const oldOpening = customer.openingBalance || 0;
    const newOpening = data.openingBalance !== undefined ? Math.max(0, Number(data.openingBalance)) : oldOpening;
    const openingDiff = newOpening - oldOpening;

    customer.name = data.name.trim();
    customer.phone = data.phone.trim();
    customer.businessName = data.businessName?.trim() || '';
    customer.address = data.address?.trim() || '';
    customer.notes = data.notes?.trim() || '';
    customer.openingBalance = newOpening;
    customer.currentDue = Math.max(0, customer.currentDue + openingDiff);
    customer.updatedAt = new Date().toISOString();

    this.set(STORAGE_KEYS.CUSTOMERS, customers);

    // Adjust customer opening balance transaction
    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    let opTx = txs.find(t => t.customerId === customerId && t.type === 'opening_balance');
    if (opTx) {
      opTx.amount = newOpening;
      opTx.balanceAfter = newOpening;
      opTx.customerName = customer.name;
    } else if (newOpening > 0) {
      opTx = {
        id: 'CTX-' + Date.now(),
        transactionId: 'CTX-OP-' + (1001 + txs.length),
        customerId,
        customerName: customer.name,
        type: 'opening_balance',
        amount: newOpening,
        referenceId: 'OPENING-DUE',
        date: customer.createdAt.split('T')[0],
        paymentMethod: 'Credit',
        notes: 'পূর্ববর্তী বকেয়া (Opening Balance)',
        createdBy: updatedBy,
        balanceAfter: newOpening,
        createdAt: new Date().toISOString(),
      };
      txs.push(opTx);
    }

    // If name changed, update customerName on all transactions
    if (oldName !== customer.name) {
      for (const t of txs) {
        if (t.customerId === customerId) {
          t.customerName = customer.name;
        }
      }
    }

    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);
    this.logAudit('UPDATE_CUSTOMER', 'customer', customerId, `Updated customer ${customer.name} (Phone: ${customer.phone}, Opening: ৳${newOpening}, Due: ৳${customer.currentDue}) by ${updatedBy}`);
    
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return customer;
  }

  public updateCustomerPayment(
    transactionId: string,
    data: {
      amount: number;
      date: string;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card';
      notes?: string;
    },
    updatedBy: string
  ): { customer: Customer; transaction: CustomerTransaction } {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, পেমেন্ট ডকুমেন্ট এডিট করার অনুমতি নেই।');
    }

    if (data.amount <= 0) {
      throw new Error('পেমেন্ট এর পরিমাণ ০ এর বেশি হতে হবে।');
    }

    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    const tx = txs.find(t => t.id === transactionId || t.transactionId === transactionId);
    if (!tx) {
      throw new Error('পেমেন্ট লেনদেন ডকুমেন্ট পাওয়া যায়নি!');
    }
    if (tx.type !== 'customer_payment') {
      throw new Error('শুধুমাত্র কাস্টমার টাকা জমার ডকুমেন্ট এডিট করা সম্ভব।');
    }

    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === tx.customerId);
    if (!customer) {
      throw new Error('সংশ্লিষ্ট কাস্টমার পাওয়া যায়নি!');
    }

    const oldAmount = tx.amount;
    const diff = data.amount - oldAmount; // positive if paid more, negative if paid less

    // Adjust customer currentDue and totalPayments
    customer.currentDue = Math.max(0, customer.currentDue - diff);
    customer.totalPayments = Math.max(0, (customer.totalPayments || 0) + diff);
    customer.lastPaymentDate = data.date;
    customer.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.CUSTOMERS, customers);

    // Update transaction
    tx.amount = data.amount;
    tx.date = data.date;
    tx.paymentMethod = data.paymentMethod;
    if (data.notes !== undefined) {
      tx.notes = data.notes;
    }
    tx.balanceAfter = customer.currentDue;
    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);

    this.logAudit('UPDATE_CUSTOMER_PAYMENT', 'customer', customer.customerId, `Edited payment voucher ${tx.transactionId} from ৳${oldAmount} to ৳${data.amount} for ${customer.name}. New Due: ৳${customer.currentDue} by ${updatedBy}`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return { customer, transaction: tx };
  }

  public deleteCustomerPayment(transactionId: string, deletedBy: string): Customer {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin' || currentUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: পেমেন্ট ডকুমেন্ট ডিলিট করার অনুমতি শুধুমাত্র অ্যাডমিনের রয়েছে।');
    }

    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    const txIndex = txs.findIndex(t => t.id === transactionId || t.transactionId === transactionId);
    if (txIndex === -1) {
      throw new Error('পেমেন্ট লেনদেন পাওয়া যায়নি!');
    }
    const tx = txs[txIndex];
    if (tx.type !== 'customer_payment') {
      throw new Error('শুধুমাত্র টাকা জমার ডকুমেন্ট মোছা যাবে।');
    }

    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === tx.customerId);
    if (!customer) {
      throw new Error('কাস্টমার খুঁজে পাওয়া যায়নি!');
    }

    // Revert payment: add amount back to due
    customer.currentDue += tx.amount;
    customer.totalPayments = Math.max(0, (customer.totalPayments || 0) - tx.amount);
    customer.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.CUSTOMERS, customers);

    txs.splice(txIndex, 1);
    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);

    this.logAudit('DELETE_CUSTOMER_PAYMENT', 'customer', customer.customerId, `Deleted payment voucher ${tx.transactionId} (৳${tx.amount}) of ${customer.name}. Restored Due: ৳${customer.currentDue} by ${deletedBy}`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return customer;
  }

  // --- Suppliers & Payable Ledger ---
  public getSuppliers(): Supplier[] {
    return this.get<Supplier[]>(STORAGE_KEYS.SUPPLIERS, []);
  }

  public getSupplierById(supplierId: string): Supplier | undefined {
    return this.getSuppliers().find(s => s.supplierId === supplierId);
  }

  public findSupplierByPhone(phone: string): Supplier | undefined {
    const clean = phone.replace(/[^0-9]/g, '');
    if (!clean) return undefined;
    return this.getSuppliers().find(s => s.phone.replace(/[^0-9]/g, '') === clean);
  }

  public getSupplierTransactions(supplierId?: string): SupplierTransaction[] {
    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    if (!supplierId) return txs;
    return txs.filter(t => t.supplierId === supplierId);
  }

  /**
   * Atomic Supplier Creation
   * Formula: closing payable = opening payable + credit purchases - supplier payments - eligible purchase returns, with adjustments explicitly recorded.
   */
  public createSupplier(
    data: {
      name: string;
      company: string;
      phone: string;
      address?: string;
      notes?: string;
      openingPayable?: number;
    },
    createdBy: string
  ): Supplier {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো সাপ্লায়ার যোগ করার অনুমতি নেই।');
    }
    const suppliers = this.getSuppliers();
    const supplierId = 'SUP-' + (1001 + suppliers.length);
    const openingPayable = Number(data.openingPayable) || 0;
    const now = new Date().toISOString();

    const newSupplier: Supplier = {
      supplierId,
      name: data.name.trim(),
      company: data.company.trim(),
      phone: data.phone.trim(),
      address: data.address?.trim() || '',
      notes: data.notes?.trim() || '',
      openingPayable,
      currentPayable: openingPayable,
      totalPurchases: 0,
      totalPayments: 0,
      createdAt: now,
      updatedAt: now,
    };

    suppliers.push(newSupplier);
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);

    if (openingPayable > 0) {
      const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
      const opTx: SupplierTransaction = {
        id: 'STX-' + Date.now(),
        transactionId: 'STX-OP-' + (1001 + txs.length),
        supplierId,
        supplierName: newSupplier.name,
        type: 'opening_payable',
        amount: openingPayable,
        referenceId: 'OPENING-PAYABLE',
        date: now.split('T')[0],
        paymentMethod: 'Credit',
        notes: 'পূর্ববর্তী পাওনা (Opening Payable)',
        createdBy,
        balanceAfter: openingPayable,
        createdAt: now,
      };
      txs.unshift(opTx);
      this.set(STORAGE_KEYS.SUPPLIER_TX, txs);
    }

    this.logAudit('CREATE_SUPPLIER', 'supplier', supplierId, `Created supplier ${newSupplier.company} (${newSupplier.name}) with opening payable ৳${openingPayable}`);
    return newSupplier;
  }

  /**
   * Atomic Supplier Payment Recording
   * Decreases currentPayable. Partial payments supported.
   */
  public recordSupplierPayment(
    data: {
      supplierId: string;
      amount: number;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card';
      date: string;
      notes?: string;
      idempotencyKey?: string;
      purchaseReceiptId?: string;
    },
    createdBy: string
  ): { supplier: Supplier; transaction: SupplierTransaction } {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো সাপ্লায়ার পেমেন্ট সম্পন্ন করার অনুমতি নেই।');
    }
    if (data.idempotencyKey && !this.checkAndRegisterIdempotency(data.idempotencyKey)) {
      const existingTx = this.getSupplierTransactions().find(t => t.idempotencyKey === data.idempotencyKey);
      const sup = this.getSupplierById(data.supplierId)!;
      return { supplier: sup, transaction: existingTx! };
    }

    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === data.supplierId);
    if (!supplier) {
      throw new Error('সাপ্লায়ার পাওয়া যায়নি!');
    }
    if (data.amount <= 0) {
      throw new Error('পেমেন্ট এর পরিমাণ ধনাত্মক (০ এর বেশি) হতে হবে।');
    }

    const oldPayable = supplier.currentPayable;
    const newPayable = Math.max(0, oldPayable - data.amount);
    supplier.currentPayable = newPayable;
    supplier.totalPayments = (supplier.totalPayments || 0) + data.amount;
    supplier.lastPaymentDate = data.date;
    supplier.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);

    // If linked to a purchase receipt with unpaid balance, adjust receipt
    if (data.purchaseReceiptId) {
      const purchases = this.getPurchaseReceipts();
      const pur = purchases.find(p => p.id === data.purchaseReceiptId || p.receiptNumber === data.purchaseReceiptId);
      if (pur && pur.payableAmount > 0) {
        const payAmount = Math.min(pur.payableAmount, data.amount);
        pur.paidAmount += payAmount;
        pur.payableAmount = Math.max(0, pur.grandTotal - pur.paidAmount);
        this.set(STORAGE_KEYS.PURCHASES, purchases);
      }
    }

    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    const transaction: SupplierTransaction = {
      id: 'STX-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      transactionId: 'STX-PAY-' + (1001 + txs.length),
      supplierId: supplier.supplierId,
      supplierName: supplier.name,
      type: 'supplier_payment',
      amount: data.amount,
      referenceId: data.purchaseReceiptId || 'PAYMENT-SLIP',
      date: data.date,
      paymentMethod: data.paymentMethod,
      notes: data.notes || 'সাপ্লায়ার পাওনা পরিশোধ',
      createdBy,
      idempotencyKey: data.idempotencyKey,
      balanceAfter: newPayable,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(transaction);
    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);

    this.logAudit('SUPPLIER_PAYMENT', 'supplier', supplier.supplierId, `Paid ৳${data.amount} to supplier ${supplier.company}. New Payable: ৳${newPayable}`);
    return { supplier, transaction };
  }

  public deleteSupplier(supplierId: string, performingUser: UserProfile): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো সাপ্লায়ার ডিলিট করার অনুমতি নেই।');
    }
    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === supplierId);
    if (!supplier) {
      throw new Error('সাপ্লায়ার খুঁজে পাওয়া যায়নি!');
    }
    const updated = suppliers.filter(s => s.supplierId !== supplierId);
    this.set(STORAGE_KEYS.SUPPLIERS, updated);

    // Also remove supplier's transactions
    const txs = this.getSupplierTransactions().filter(t => t.supplierId !== supplierId);
    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);

    this.logAudit('DELETE_SUPPLIER', 'supplier', supplierId, `Deleted supplier ${supplier.company} (${supplier.name}, Phone: ${supplier.phone}, Payable: ৳${supplier.currentPayable}) by ${performingUser.name}`);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return true;
  }

  public updateSupplier(
    supplierId: string,
    data: {
      name: string;
      company: string;
      phone: string;
      address?: string;
      notes?: string;
      openingPayable?: number;
    },
    updatedBy: string
  ): Supplier {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, সাপ্লায়ার তথ্য এডিট করার অনুমতি নেই।');
    }

    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === supplierId);
    if (!supplier) {
      throw new Error('সাপ্লায়ার খুঁজে পাওয়া যায়নি!');
    }

    const oldCompany = supplier.company;
    const oldOpening = supplier.openingPayable || 0;
    const newOpening = data.openingPayable !== undefined ? Math.max(0, Number(data.openingPayable)) : oldOpening;
    const openingDiff = newOpening - oldOpening;

    supplier.name = data.name.trim();
    supplier.company = data.company.trim();
    supplier.phone = data.phone.trim();
    supplier.address = data.address?.trim() || '';
    supplier.notes = data.notes?.trim() || '';
    supplier.openingPayable = newOpening;
    supplier.currentPayable = Math.max(0, supplier.currentPayable + openingDiff);
    supplier.updatedAt = new Date().toISOString();

    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);

    // Adjust supplier opening payable transaction
    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    let opTx = txs.find(t => t.supplierId === supplierId && t.type === 'opening_payable');
    if (opTx) {
      opTx.amount = newOpening;
      opTx.balanceAfter = newOpening;
      opTx.supplierName = supplier.company;
    } else if (newOpening > 0) {
      opTx = {
        id: 'STX-' + Date.now(),
        transactionId: 'STX-OP-' + (1001 + txs.length),
        supplierId,
        supplierName: supplier.company,
        type: 'opening_payable',
        amount: newOpening,
        referenceId: 'OPENING-PAYABLE',
        date: supplier.createdAt.split('T')[0],
        paymentMethod: 'Credit',
        notes: 'পূর্ববর্তী পাওনা (Opening Payable)',
        createdBy: updatedBy,
        balanceAfter: newOpening,
        createdAt: new Date().toISOString(),
      };
      txs.push(opTx);
    }

    if (oldCompany !== supplier.company) {
      for (const t of txs) {
        if (t.supplierId === supplierId) {
          t.supplierName = supplier.company;
        }
      }
    }

    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);
    this.logAudit('UPDATE_SUPPLIER', 'supplier', supplierId, `Updated supplier ${supplier.company} (Opening: ৳${newOpening}, Payable: ৳${supplier.currentPayable}) by ${updatedBy}`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return supplier;
  }

  public updateSupplierPayment(
    transactionId: string,
    data: {
      amount: number;
      date: string;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card';
      notes?: string;
    },
    updatedBy: string
  ): { supplier: Supplier; transaction: SupplierTransaction } {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, পেমেন্ট ডকুমেন্ট এডিট করার অনুমতি নেই।');
    }

    if (data.amount <= 0) {
      throw new Error('পেমেন্ট এর পরিমাণ ০ এর বেশি হতে হবে।');
    }

    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    const tx = txs.find(t => t.id === transactionId || t.transactionId === transactionId);
    if (!tx) {
      throw new Error('পেমেন্ট ভাউচার ডকুমেন্ট পাওয়া যায়নি!');
    }
    if (tx.type !== 'supplier_payment') {
      throw new Error('শুধুমাত্র সাপ্লায়ার পাওনা পরিশোধের ডকুমেন্ট এডিট করা সম্ভব।');
    }

    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === tx.supplierId);
    if (!supplier) {
      throw new Error('সংশ্লিষ্ট সাপ্লায়ার পাওয়া যায়নি!');
    }

    const oldAmount = tx.amount;
    const diff = data.amount - oldAmount; // positive if paid more, negative if paid less

    supplier.currentPayable = Math.max(0, supplier.currentPayable - diff);
    supplier.totalPayments = Math.max(0, (supplier.totalPayments || 0) + diff);
    supplier.lastPaymentDate = data.date;
    supplier.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);

    tx.amount = data.amount;
    tx.date = data.date;
    tx.paymentMethod = data.paymentMethod;
    if (data.notes !== undefined) {
      tx.notes = data.notes;
    }
    tx.balanceAfter = supplier.currentPayable;
    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);

    this.logAudit('UPDATE_SUPPLIER_PAYMENT', 'supplier', supplier.supplierId, `Edited payment voucher ${tx.transactionId} from ৳${oldAmount} to ৳${data.amount} for ${supplier.company}. New Payable: ৳${supplier.currentPayable} by ${updatedBy}`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return { supplier, transaction: tx };
  }

  public deleteSupplierPayment(transactionId: string, deletedBy: string): Supplier {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin' || currentUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: পেমেন্ট ডকুমেন্ট ডিলিট করার অনুমতি শুধুমাত্র অ্যাডমিনের রয়েছে।');
    }

    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    const txIndex = txs.findIndex(t => t.id === transactionId || t.transactionId === transactionId);
    if (txIndex === -1) {
      throw new Error('পেমেন্ট ভাউচার পাওয়া যায়নি!');
    }
    const tx = txs[txIndex];
    if (tx.type !== 'supplier_payment') {
      throw new Error('শুধুমাত্র পাওনা পরিশোধের ভাউচার মোছা যাবে।');
    }

    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === tx.supplierId);
    if (!supplier) {
      throw new Error('সাপ্লায়ার খুঁজে পাওয়া যায়নি!');
    }

    supplier.currentPayable += tx.amount;
    supplier.totalPayments = Math.max(0, (supplier.totalPayments || 0) - tx.amount);
    supplier.updatedAt = new Date().toISOString();
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);

    txs.splice(txIndex, 1);
    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);

    this.logAudit('DELETE_SUPPLIER_PAYMENT', 'supplier', supplier.supplierId, `Deleted payment voucher ${tx.transactionId} (৳${tx.amount}) of ${supplier.company}. Restored Payable: ৳${supplier.currentPayable} by ${deletedBy}`);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    return supplier;
  }

  // --- Purchase Receipts & Stock In (Atomic) ---
  public getPurchaseReceipts(): PurchaseReceipt[] {
    return this.get<PurchaseReceipt[]>(STORAGE_KEYS.PURCHASES, []);
  }

  /**
   * Atomic Purchase Receipt:
   * 1. Increases stock of products.
   * 2. Recalculates weighted-average purchase cost:
   *    newAvgCost = (oldStock * oldCost + newQty * newCost) / (oldStock + newQty)
   * 3. Records stock movement entry for audit trail.
   * 4. Checks payment:
   *    If cash/paid in full: payable = 0, no payable recorded.
   *    If unpaid/partial: records supplier payable ONLY for the unpaid portion (payableAmount).
   * 5. Protects against retries using idempotency key.
   */
  public recordPurchaseReceipt(
    data: {
      supplierId: string;
      items: Array<{
        productId?: string;
        name: string;
        sku: string;
        category: string;
        subcategory: string;
        brand: string;
        model: string;
        ramRom?: string;
        color?: string;
        condition: 'Brand New' | 'Official' | 'Unofficial' | 'Pre-owned/Refurbished';
        quantity: number;
        unitCost: number;
        sellingPrice: number;
      }>;
      shippingOrOtherCost?: number;
      paidAmount: number;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Credit';
      date: string;
      notes?: string;
      idempotencyKey?: string;
    },
    createdBy: string
  ): PurchaseReceipt {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো ক্রয় বা স্টক-ইন যুক্ত করার অনুমতি নেই।');
    }
    if (data.idempotencyKey && !this.checkAndRegisterIdempotency(data.idempotencyKey)) {
      const existing = this.getPurchaseReceipts().find(p => p.idempotencyKey === data.idempotencyKey);
      if (existing) return existing;
    }

    const supplier = this.getSupplierById(data.supplierId);
    if (!supplier) {
      throw new Error('সাপ্লায়ার নির্বাচন করুন!');
    }

    if (!data.items || data.items.length === 0) {
      throw new Error('অন্তত একটি প্রোডাক্ট যোগ করুন!');
    }

    const products = this.getProducts();
    const stockMovements = this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
    const purchaseReceipts = this.getPurchaseReceipts();
    const receiptNumber = 'PUR-' + new Date().getFullYear() + '-' + (1001 + purchaseReceipts.length);
    const receiptId = 'REC-' + Date.now();

    let subtotal = 0;
    const finalItems = [];

    // Process each item atomically
    for (const item of data.items) {
      if (item.quantity <= 0) throw new Error('প্রোডাক্ট সংখ্যা ০ এর বেশি হতে হবে!');
      if (item.unitCost < 0) throw new Error('ক্রয়মূল্য ঋণাত্মক হতে পারে না!');
      const itemTotal = item.quantity * item.unitCost;
      subtotal += itemTotal;

      // Check if product exists by productId, or SKU
      let existingProd = item.productId ? products.find(p => p.productId === item.productId) : undefined;
      if (!existingProd && item.sku) {
        existingProd = products.find(p => p.sku.trim().toLowerCase() === item.sku.trim().toLowerCase());
      }

      let targetProduct: Product;
      const isExisting = !!existingProd;

      if (existingProd) {
        // Weighted Average Cost formula:
        const oldStock = Math.max(0, existingProd.stock);
        const oldCost = existingProd.purchaseCost || item.unitCost;
        const totalNewQty = oldStock + item.quantity;
        const weightedCost = totalNewQty > 0
          ? Math.round(((oldStock * oldCost) + (item.quantity * item.unitCost)) / totalNewQty)
          : item.unitCost;

        existingProd.stock = oldStock + item.quantity;
        existingProd.purchaseCost = weightedCost;
        if (item.sellingPrice > 0) {
          existingProd.sellingPrice = item.sellingPrice;
        }
        existingProd.updatedAt = new Date().toISOString();
        targetProduct = existingProd;
      } else {
        // Create new product
        const newProdId = 'PRD-' + (1001 + products.length);
        targetProduct = {
          productId: newProdId,
          name: item.name.trim(),
          sku: item.sku.trim(),
          category: item.category,
          subcategory: item.subcategory,
          brand: item.brand,
          model: item.model,
          ramRom: item.ramRom,
          color: item.color,
          condition: item.condition,
          unit: 'Pcs',
          purchaseCost: item.unitCost,
          sellingPrice: item.sellingPrice || Math.round(item.unitCost * 1.15),
          stock: item.quantity,
          lowStockThreshold: 3,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        products.push(targetProduct);
      }

      // Record stock movement
      const movement: StockMovement = {
        id: 'SM-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
        productId: targetProduct.productId,
        productName: targetProduct.name,
        sku: targetProduct.sku,
        type: 'purchase_in',
        quantity: item.quantity,
        previousStock: isExisting ? targetProduct.stock - item.quantity : 0,
        newStock: targetProduct.stock,
        unitCost: item.unitCost,
        referenceId: receiptNumber,
        date: data.date,
        notes: `ক্রয় চালান: ${receiptNumber} (সাপ্লায়ার: ${supplier.company})`,
        createdBy,
        createdAt: new Date().toISOString(),
      };
      stockMovements.unshift(movement);

      finalItems.push({
        productId: targetProduct.productId,
        productName: targetProduct.name,
        sku: targetProduct.sku,
        brand: targetProduct.brand,
        model: targetProduct.model,
        quantity: item.quantity,
        unitCost: item.unitCost,
        total: itemTotal,
        isExistingProduct: isExisting,
      });
    }

    const shipping = Number(data.shippingOrOtherCost) || 0;
    const grandTotal = subtotal + shipping;
    const paidAmount = Math.min(grandTotal, Math.max(0, Number(data.paidAmount) || 0));
    const payableAmount = grandTotal - paidAmount;

    // Save updated products and stock movements
    this.set(STORAGE_KEYS.PRODUCTS, products);
    this.set(STORAGE_KEYS.STOCK_MOVEMENTS, stockMovements);

    // Save Purchase Receipt
    const receipt: PurchaseReceipt = {
      id: receiptId,
      receiptNumber,
      supplierId: supplier.supplierId,
      supplierName: supplier.company || supplier.name,
      supplierPhone: supplier.phone,
      items: finalItems,
      subtotal,
      shippingOrOtherCost: shipping,
      grandTotal,
      paidAmount,
      payableAmount,
      paymentMethod: data.paymentMethod,
      date: data.date,
      notes: data.notes || '',
      createdBy,
      idempotencyKey: data.idempotencyKey || receiptId,
      createdAt: new Date().toISOString(),
    };
    purchaseReceipts.unshift(receipt);
    this.set(STORAGE_KEYS.PURCHASES, purchaseReceipts);

    // Supplier Ledger Updates:
    // Update supplier totalPurchases
    const suppliers = this.getSuppliers();
    const supIdx = suppliers.findIndex(s => s.supplierId === supplier.supplierId);
    if (supIdx >= 0) {
      suppliers[supIdx].totalPurchases = (suppliers[supIdx].totalPurchases || 0) + grandTotal;

      // Only unpaid amount (payableAmount) increases currentPayable!
      // A cash purchase paid in full must NOT create a payable.
      if (payableAmount > 0) {
        suppliers[supIdx].currentPayable += payableAmount;
      }
      if (paidAmount > 0) {
        suppliers[supIdx].totalPayments = (suppliers[supIdx].totalPayments || 0) + paidAmount;
        suppliers[supIdx].lastPaymentDate = data.date;
      }
      suppliers[supIdx].updatedAt = new Date().toISOString();
      this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
    }

    // Record Supplier Transaction:
    // If there is an unpaid balance, record credit_purchase for the unpaid portion
    const supTxs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    if (payableAmount > 0) {
      const supTx: SupplierTransaction = {
        id: 'STX-' + Date.now() + '-CR',
        transactionId: 'STX-PUR-' + (1001 + supTxs.length),
        supplierId: supplier.supplierId,
        supplierName: supplier.name,
        type: 'credit_purchase',
        amount: payableAmount,
        referenceId: receiptNumber,
        date: data.date,
        paymentMethod: 'Credit',
        notes: `ক্রয় চালান ${receiptNumber} (বকেয়া অংশ ৳${payableAmount})`,
        createdBy,
        balanceAfter: suppliers[supIdx]?.currentPayable ?? payableAmount,
        createdAt: new Date().toISOString(),
      };
      supTxs.unshift(supTx);
    }
    this.set(STORAGE_KEYS.SUPPLIER_TX, supTxs);

    this.logAudit(
      'RECORD_PURCHASE',
      'purchase',
      receiptNumber,
      `Purchase ${receiptNumber} from ${supplier.company}. Total: ৳${grandTotal}, Paid: ৳${paidAmount}, Payable: ৳${payableAmount}`
    );

    return receipt;
  }

  // --- Sale Invoices & Stock Out (Atomic) ---
  public getSaleInvoices(): SaleInvoice[] {
    return this.get<SaleInvoice[]>(STORAGE_KEYS.SALES, []);
  }

  /**
   * Atomic Sale Invoice:
   * 1. Validates stock availability.
   * 2. Decrements stock and records stock movement.
   * 3. Calculates grand total, paid, and due.
   * 4. If dueAmount > 0:
   *    Requires a linked customer!
   *    Increases customer currentDue by dueAmount.
   *    Records customer credit_sale transaction.
   * 5. If paid in full: dueAmount = 0, no customer due created.
   * 6. Protects against duplicate retry via idempotencyKey.
   */
  public recordSaleInvoice(
    data: {
      customerId?: string;
      customerName: string;
      customerPhone?: string;
      customerAddress?: string;
      items: Array<{
        productId: string;
        quantity: number;
        unitPrice: number;
      }>;
      discount?: number;
      paidAmount: number;
      paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Split' | 'Credit';
      date: string;
      dueDate?: string;
      notes?: string;
      idempotencyKey?: string;
    },
    createdBy: string
  ): SaleInvoice {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো বিক্রয় বা ইনভয়েস তৈরি করার অনুমতি নেই।');
    }
    if (data.idempotencyKey && !this.checkAndRegisterIdempotency(data.idempotencyKey)) {
      const existing = this.getSaleInvoices().find(s => s.idempotencyKey === data.idempotencyKey);
      if (existing) return existing;
    }

    if (!data.items || data.items.length === 0) {
      throw new Error('চালানে অন্তত একটি প্রোডাক্ট থাকতে হবে!');
    }

    const products = this.getProducts();
    const stockMovements = this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
    const sales = this.getSaleInvoices();
    const invoiceNumber = 'INV-' + new Date().getFullYear() + '-' + (1001 + sales.length);
    const invoiceId = 'INV-' + Date.now();

    let subtotal = 0;
    const finalItems = [];

    // Verify stock and calculate subtotal
    for (const item of data.items) {
      if (item.quantity <= 0) throw new Error('বিক্রির পরিমাণ ০ এর বেশি হতে হবে!');
      const prod = products.find(p => p.productId === item.productId);
      if (!prod) throw new Error(`প্রোডাক্ট আইডি ${item.productId} পাওয়া যায়নি!`);
      if (prod.stock < item.quantity) {
        throw new Error(`অপর্যাপ্ত স্টক: "${prod.name}"-এর স্টকে আছে মাত্র ${prod.stock} টি, বিক্রির চেষ্টা ${item.quantity} টি!`);
      }

      const itemTotal = item.quantity * item.unitPrice;
      subtotal += itemTotal;

      // Decrement stock
      const prevStock = prod.stock;
      prod.stock = prevStock - item.quantity;
      prod.updatedAt = new Date().toISOString();

      // Record stock movement
      const movement: StockMovement = {
        id: 'SM-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
        productId: prod.productId,
        productName: prod.name,
        sku: prod.sku,
        type: 'sale_out',
        quantity: -item.quantity,
        previousStock: prevStock,
        newStock: prod.stock,
        unitCost: prod.purchaseCost,
        referenceId: invoiceNumber,
        date: data.date,
        notes: `বিক্রয় চালান: ${invoiceNumber} (ক্রেতা: ${data.customerName})`,
        createdBy,
        createdAt: new Date().toISOString(),
      };
      stockMovements.unshift(movement);

      finalItems.push({
        productId: prod.productId,
        productName: prod.name,
        sku: prod.sku,
        brand: prod.brand,
        variantInfo: [prod.ramRom, prod.color].filter(Boolean).join(' - '),
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        costPrice: prod.purchaseCost,
        total: itemTotal,
      });
    }

    const discount = Number(data.discount) || 0;
    const grandTotal = Math.max(0, subtotal - discount);
    const paidAmount = Math.min(grandTotal, Math.max(0, Number(data.paidAmount) || 0));
    const dueAmount = grandTotal - paidAmount;

    if (dueAmount > 0 && !data.customerId) {
      throw new Error('বকেয়া বিক্রির ক্ষেত্রে অবশ্যই নির্দিষ্ট গ্রাহক (Customer) নির্বাচন করতে হবে!');
    }

    const paymentStatus: 'paid' | 'partial' | 'due' = dueAmount === 0 ? 'paid' : (paidAmount > 0 ? 'partial' : 'due');

    // Save updated products and stock movements
    this.set(STORAGE_KEYS.PRODUCTS, products);
    this.set(STORAGE_KEYS.STOCK_MOVEMENTS, stockMovements);

    // Save Sale Invoice
    const invoice: SaleInvoice = {
      id: invoiceId,
      invoiceNumber,
      customerId: data.customerId,
      customerName: data.customerName.trim(),
      customerPhone: data.customerPhone?.trim() || '',
      customerAddress: data.customerAddress?.trim() || '',
      items: finalItems,
      subtotal,
      discount,
      grandTotal,
      paidAmount,
      dueAmount,
      paymentMethod: data.paymentMethod,
      paymentStatus,
      date: data.date,
      dueDate: data.dueDate,
      notes: data.notes || '',
      createdBy,
      idempotencyKey: data.idempotencyKey || invoiceId,
      createdAt: new Date().toISOString(),
    };
    sales.unshift(invoice);
    this.set(STORAGE_KEYS.SALES, sales);

    // If there is customer due, atomically update Customer Ledger
    if (dueAmount > 0 && data.customerId) {
      const customers = this.getCustomers();
      const customer = customers.find(c => c.customerId === data.customerId);
      if (customer) {
        customer.currentDue += dueAmount;
        customer.totalCreditSales = (customer.totalCreditSales || 0) + dueAmount;
        customer.updatedAt = new Date().toISOString();
        this.set(STORAGE_KEYS.CUSTOMERS, customers);

        // Record customer credit_sale transaction
        const custTxs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
        const custTx: CustomerTransaction = {
          id: 'CTX-' + Date.now() + '-SL',
          transactionId: 'CTX-SL-' + (1001 + custTxs.length),
          customerId: customer.customerId,
          customerName: customer.name,
          type: 'credit_sale',
          amount: dueAmount,
          referenceId: invoiceNumber,
          date: data.date,
          paymentMethod: 'Credit',
          notes: `বাকিতে বিক্রয় চালান: ${invoiceNumber} (মোট: ৳${grandTotal}, পরিশোধ: ৳${paidAmount}, বকেয়া: ৳${dueAmount})`,
          createdBy,
          balanceAfter: customer.currentDue,
          createdAt: new Date().toISOString(),
        };
        custTxs.unshift(custTx);
        this.set(STORAGE_KEYS.CUSTOMER_TX, custTxs);
      }
    }

    this.logAudit(
      'RECORD_SALE',
      'sale',
      invoiceNumber,
      `Sale ${invoiceNumber} to ${data.customerName}. Total: ৳${grandTotal}, Paid: ৳${paidAmount}, Due: ৳${dueAmount}`
    );

    return invoice;
  }

  // --- Auditable Reversals (Returns & Corrections) ---
  public reverseSaleInvoice(invoiceId: string, reason: string, performingUser: UserProfile): SaleInvoice {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, বিক্রয় চালান বাতিল বা রিভার্স করার অনুমতি নেই।');
    }
    const sales = this.getSaleInvoices();
    const inv = sales.find(s => s.id === invoiceId || s.invoiceNumber === invoiceId);
    if (!inv) throw new Error('বিক্রয় চালান পাওয়া যায়নি!');
    if (inv.isReversed) throw new Error('এই চালানটি আগেই রিভার্স করা হয়েছে!');

    // 1. Return stock to products
    const products = this.getProducts();
    const movements = this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
    for (const item of inv.items) {
      const p = products.find(prod => prod.productId === item.productId);
      if (p) {
        const prev = p.stock;
        p.stock += item.quantity;
        p.updatedAt = new Date().toISOString();
        movements.unshift({
          id: 'SM-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
          productId: p.productId,
          productName: p.name,
          sku: p.sku,
          type: 'sale_return_in',
          quantity: item.quantity,
          previousStock: prev,
          newStock: p.stock,
          unitCost: p.purchaseCost,
          referenceId: `REV-${inv.invoiceNumber}`,
          date: new Date().toISOString().split('T')[0],
          notes: `বিক্রয় বাতিল রিভার্সাল: ${reason}`,
          createdBy: performingUser.name,
          createdAt: new Date().toISOString(),
        });
      }
    }
    this.set(STORAGE_KEYS.PRODUCTS, products);
    this.set(STORAGE_KEYS.STOCK_MOVEMENTS, movements);

    // 2. If customer due was created, reverse it
    if (inv.dueAmount > 0 && inv.customerId) {
      const customers = this.getCustomers();
      const c = customers.find(cust => cust.customerId === inv.customerId);
      if (c) {
        c.currentDue = Math.max(0, c.currentDue - inv.dueAmount);
        c.totalCreditSales = Math.max(0, (c.totalCreditSales || 0) - inv.dueAmount);
        c.updatedAt = new Date().toISOString();
        this.set(STORAGE_KEYS.CUSTOMERS, customers);

        const custTxs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
        custTxs.unshift({
          id: 'CTX-REV-' + Date.now(),
          transactionId: 'CTX-REV-' + (1001 + custTxs.length),
          customerId: c.customerId,
          customerName: c.name,
          type: 'sales_return',
          amount: inv.dueAmount,
          referenceId: `REV-${inv.invoiceNumber}`,
          date: new Date().toISOString().split('T')[0],
          paymentMethod: 'Adjustment',
          notes: `চালান বাতিলের সমন্বয় (${inv.invoiceNumber}): ${reason}`,
          createdBy: performingUser.name,
          balanceAfter: c.currentDue,
          createdAt: new Date().toISOString(),
        });
        this.set(STORAGE_KEYS.CUSTOMER_TX, custTxs);
      }
    }

    inv.isReversed = true;
    inv.reversalReason = reason;
    this.set(STORAGE_KEYS.SALES, sales);

    this.logAudit('REVERSE_SALE', 'sale', inv.invoiceNumber, `Reversed invoice ${inv.invoiceNumber}. Reason: ${reason}`);
    return inv;
  }

  public reversePurchaseReceipt(receiptId: string, reason: string, performingUser: UserProfile): PurchaseReceipt {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, ক্রয় চালান বাতিল বা রিভার্স করার অনুমতি নেই।');
    }
    if (!this.hasUserPermission(performingUser, 'accounts_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার ক্রয় রেকর্ড বাতিল বা রিভার্স করার অনুমতি নেই।');
    }
    const purchases = this.getPurchaseReceipts();
    const pur = purchases.find(p => p.id === receiptId || p.receiptNumber === receiptId);
    if (!pur) throw new Error('ক্রয় চালান পাওয়া যায়নি!');
    if (pur.isReversed) throw new Error('এই চালানটি আগেই রিভার্স করা হয়েছে!');

    // 1. Deduct stock from products
    const products = this.getProducts();
    const movements = this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
    for (const item of pur.items) {
      const p = products.find(prod => prod.productId === item.productId);
      if (p) {
        const prev = p.stock;
        p.stock = Math.max(0, p.stock - item.quantity);
        p.updatedAt = new Date().toISOString();
        movements.unshift({
          id: 'SM-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
          productId: p.productId,
          productName: p.name,
          sku: p.sku,
          type: 'purchase_return_out',
          quantity: item.quantity,
          previousStock: prev,
          newStock: p.stock,
          unitCost: item.unitCost,
          referenceId: `REV-${pur.receiptNumber}`,
          date: new Date().toISOString().split('T')[0],
          notes: `ক্রয় চালান বাতিল রিভার্সাল: ${reason}`,
          createdBy: performingUser.name,
          createdAt: new Date().toISOString(),
        });
      }
    }
    this.set(STORAGE_KEYS.PRODUCTS, products);
    this.set(STORAGE_KEYS.STOCK_MOVEMENTS, movements);

    // 2. Adjust supplier balance if unpaid
    if (pur.payableAmount > 0 && pur.supplierId) {
      const suppliers = this.getSuppliers();
      const sup = suppliers.find(s => s.supplierId === pur.supplierId);
      if (sup) {
        sup.currentPayable = Math.max(0, sup.currentPayable - pur.payableAmount);
        sup.totalPurchases = Math.max(0, (sup.totalPurchases || 0) - pur.grandTotal);
        if (pur.paidAmount > 0) {
          sup.totalPayments = Math.max(0, (sup.totalPayments || 0) - pur.paidAmount);
        }
        sup.updatedAt = new Date().toISOString();
        this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
      }
    }

    pur.isReversed = true;
    pur.reversalReason = reason;
    this.set(STORAGE_KEYS.PURCHASES, purchases);

    this.logAudit('REVERSE_PURCHASE', 'purchase', pur.receiptNumber, `Reversed purchase ${pur.receiptNumber}. Reason: ${reason}`);
    return pur;
  }

  public cancelCustomerPayment(txId: string, performingUser: UserProfile, reason: string = 'ভুল এন্ট্রি বাতিল'): boolean {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন পেমেন্ট রেকর্ড ডিলিট বা বাতিল করতে পারবেন না।');
    }
    if (!this.hasUserPermission(performingUser, 'accounts_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার কাস্টমার পেমেন্ট রেকর্ড ডিলিট করার অনুমতি নেই।');
    }
    const txs = this.get<CustomerTransaction[]>(STORAGE_KEYS.CUSTOMER_TX, []);
    const txIndex = txs.findIndex(t => t.id === txId || t.transactionId === txId);
    if (txIndex === -1) {
      throw new Error('পেমেন্ট লেনদেন রেকর্ড খুঁজে পাওয়া যায়নি!');
    }
    const targetTx = txs[txIndex];
    if (targetTx.type !== 'customer_payment') {
      throw new Error('শুধুমাত্র কাস্টমার পেমেন্ট রেকর্ড বাতিল করা যাবে।');
    }

    // 1. Revert customer balance: add back due, deduct from totalPayments
    const customers = this.getCustomers();
    const customer = customers.find(c => c.customerId === targetTx.customerId);
    if (customer) {
      customer.currentDue = customer.currentDue + targetTx.amount;
      customer.totalPayments = Math.max(0, (customer.totalPayments || 0) - targetTx.amount);
      customer.updatedAt = new Date().toISOString();
      this.set(STORAGE_KEYS.CUSTOMERS, customers);
    }

    // 2. Adjust allocated sales invoices if any
    if (targetTx.allocatedInvoiceIds && targetTx.allocatedInvoiceIds.length > 0) {
      const sales = this.getSaleInvoices();
      let remainingToUnpay = targetTx.amount;
      for (const invNum of targetTx.allocatedInvoiceIds) {
        if (remainingToUnpay <= 0) break;
        const inv = sales.find(s => s.invoiceNumber === invNum);
        if (inv) {
          const deduct = Math.min(inv.paidAmount, remainingToUnpay);
          inv.paidAmount = Math.max(0, inv.paidAmount - deduct);
          inv.dueAmount = Math.max(0, inv.grandTotal - inv.paidAmount);
          inv.paymentStatus = inv.dueAmount === 0 ? 'paid' : (inv.paidAmount === 0 ? 'due' : 'partial');
          remainingToUnpay -= deduct;
        }
      }
      this.set(STORAGE_KEYS.SALES, sales);
    }

    // 3. Remove transaction so liquid cash balances recalculate immediately
    txs.splice(txIndex, 1);
    this.set(STORAGE_KEYS.CUSTOMER_TX, txs);

    // 4. Audit Log
    this.logAudit(
      'CANCEL_CUSTOMER_PAYMENT',
      'payment',
      targetTx.transactionId,
      `কাস্টমার পেমেন্ট বাতিল: ${targetTx.customerName} (রশিদ: ${targetTx.transactionId}, টাকা: ৳${targetTx.amount})। বকেয়া পুনঃস্থাপিত। কারণ: ${reason} (দ্বারা: ${performingUser.name})`
    );
    return true;
  }

  public cancelSupplierPayment(txId: string, performingUser: UserProfile, reason: string = 'ভুল এন্ট্রি বাতিল'): boolean {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন সাপ্লায়ার পেমেন্ট ডিলিট বা বাতিল করতে পারবেন না।');
    }
    if (!this.hasUserPermission(performingUser, 'accounts_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার সাপ্লায়ার পেমেন্ট রেকর্ড ডিলিট করার অনুমতি নেই।');
    }
    const txs = this.get<SupplierTransaction[]>(STORAGE_KEYS.SUPPLIER_TX, []);
    const txIndex = txs.findIndex(t => t.id === txId || t.transactionId === txId);
    if (txIndex === -1) {
      throw new Error('সাপ্লায়ার পেমেন্ট লেনদেন রেকর্ড খুঁজে পাওয়া যায়নি!');
    }
    const targetTx = txs[txIndex];
    if (targetTx.type !== 'supplier_payment') {
      throw new Error('শুধুমাত্র সাপ্লায়ার পেমেন্ট রেকর্ড বাতিল করা যাবে।');
    }

    // 1. Revert supplier balance: add back payable, deduct from totalPayments
    const suppliers = this.getSuppliers();
    const supplier = suppliers.find(s => s.supplierId === targetTx.supplierId);
    if (supplier) {
      supplier.currentPayable = supplier.currentPayable + targetTx.amount;
      supplier.totalPayments = Math.max(0, (supplier.totalPayments || 0) - targetTx.amount);
      supplier.updatedAt = new Date().toISOString();
      this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
    }

    // 2. Remove transaction so liquid cash balances recalculate immediately
    txs.splice(txIndex, 1);
    this.set(STORAGE_KEYS.SUPPLIER_TX, txs);

    // 3. Audit Log
    this.logAudit(
      'CANCEL_SUPPLIER_PAYMENT',
      'payment',
      targetTx.transactionId,
      `সাপ্লায়ার পেমেন্ট বাতিল: ${targetTx.supplierName} (ভাউচার: ${targetTx.transactionId}, টাকা: ৳${targetTx.amount})। পাওনা পুনঃস্থাপিত। কারণ: ${reason} (দ্বারা: ${performingUser.name})`
    );
    return true;
  }

  // --- Expenses & Categories ---
  public getExpenseCategories(): ExpenseCategory[] {
    return this.get<ExpenseCategory[]>(STORAGE_KEYS.EXPENSE_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES);
  }

  public saveExpenseCategory(cat: ExpenseCategory): ExpenseCategory {
    const list = this.getExpenseCategories();
    const existingIndex = list.findIndex(c => c.id === cat.id || c.name.toLowerCase() === cat.name.toLowerCase() || c.nameBn.trim() === cat.nameBn.trim());
    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...cat };
    } else {
      list.push(cat);
    }
    this.set(STORAGE_KEYS.EXPENSE_CATEGORIES, list);
    this.logAudit('SAVE_EXPENSE_CATEGORY', 'expense', cat.id, `Saved expense category: ${cat.nameBn} (${cat.name})`);
    return cat;
  }

  public deleteExpenseCategory(catId: string, performingUser: UserProfile): boolean {
    if (performingUser.role === 'staff') {
      throw new Error('অননুমোদিত: খরচের খাত ডিলিট করার অনুমতি শুধুমাত্র ওনার বা ম্যানেজারের রয়েছে।');
    }
    let list = this.getExpenseCategories();
    list = list.filter(c => c.id !== catId);
    this.set(STORAGE_KEYS.EXPENSE_CATEGORIES, list);
    this.logAudit('DELETE_EXPENSE_CATEGORY', 'expense', catId, `Deleted expense category ID: ${catId}`);
    return true;
  }

  public getExpenses(): Expense[] {
    return this.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  }

  public recordExpense(data: Omit<Expense, 'id' | 'expenseNumber' | 'createdAt'>, createdBy: string): Expense {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন শুধুমাত্র তথ্য দেখতে পারেন, কোনো খরচ যুক্ত করার অনুমতি নেই।');
    }
    if (data.amount <= 0) throw new Error('খরচের পরিমাণ ০ এর বেশি হতে হবে!');
    const expenses = this.getExpenses();
    const newExp: Expense = {
      ...data,
      id: 'EXP-' + Date.now(),
      expenseNumber: 'EXP-' + (1001 + expenses.length),
      createdAt: new Date().toISOString(),
    };
    expenses.unshift(newExp);
    this.set(STORAGE_KEYS.EXPENSES, expenses);
    this.logAudit('RECORD_EXPENSE', 'expense', newExp.expenseNumber, `Expense: ৳${data.amount} for ${data.category} (${data.notes || 'No note'})`);
    return newExp;
  }

  public deleteExpense(expenseId: string, performingUser: UserProfile, reason: string = 'অ্যাডমিন কর্তৃক ডিলিট'): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন বা স্টাফ খরচ ডিলিট করতে পারবেন না।');
    }
    if (!this.hasUserPermission(performingUser, 'accounts_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার খরচের রেকর্ড ডিলিট করার অনুমতি নেই।');
    }
    let expenses = this.getExpenses();
    const exp = expenses.find(e => e.id === expenseId || e.expenseNumber === expenseId);
    if (!exp) return false;
    expenses = expenses.filter(e => e.id !== expenseId && e.expenseNumber !== expenseId);
    this.set(STORAGE_KEYS.EXPENSES, expenses);
    this.logAudit('DELETE_EXPENSE', 'expense', exp.expenseNumber, `Deleted expense ৳${exp.amount} (${exp.category}). Reason: ${reason} by ${performingUser.name}`);
    return true;
  }

  // --- Shop Settings (Branding, Logo, Address, Terms) ---
  public getShopSettings(): ShopSettings {
    return this.get<ShopSettings>(STORAGE_KEYS.SHOP_SETTINGS, DEFAULT_SHOP_SETTINGS);
  }

  public saveShopSettings(settings: ShopSettings, performingUser: UserProfile): void {
    if (performingUser.role === 'super_admin' || performingUser.role === 'staff') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: শুধুমাত্র অ্যাডমিন সেটিংস পরিবর্তন করতে পারবেন।');
    }
    this.set(STORAGE_KEYS.SHOP_SETTINGS, settings);
    this.logAudit('UPDATE_SETTINGS', 'settings', 'SHOP_INFO', `Updated shop settings: ${settings.shopName} by ${performingUser.name}`);
  }

  // --- Business Investments & Capital ---
  public getInvestments(): InvestmentEntry[] {
    return this.get<InvestmentEntry[]>(STORAGE_KEYS.INVESTMENTS, DEFAULT_INITIAL_INVESTMENTS);
  }

  public recordInvestment(data: Omit<InvestmentEntry, 'id' | 'investmentNumber' | 'createdAt'>, createdBy: string): InvestmentEntry {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin' || currentUser.role !== 'owner') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: শুধুমাত্র অ্যাডমিন ইনভেস্টমেন্ট এন্ট্রি করতে পারবেন।');
    }
    if (data.amount <= 0) throw new Error('ইনভেস্টমেন্টের পরিমাণ ০ এর বেশি হতে হবে!');
    const investments = this.getInvestments();
    const newInv: InvestmentEntry = {
      ...data,
      id: 'INV-CAP-' + Date.now(),
      investmentNumber: 'INV-CAP-' + (1001 + investments.length),
      createdAt: new Date().toISOString(),
    };
    investments.unshift(newInv);
    this.set(STORAGE_KEYS.INVESTMENTS, investments);
    this.logAudit('RECORD_INVESTMENT', 'investment', newInv.investmentNumber, `Investment ৳${data.amount} by ${data.investorName} for ${data.purpose}`);
    return newInv;
  }

  public deleteInvestment(id: string, performingUser: UserProfile): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role !== 'owner') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: শুধুমাত্র অ্যাডমিন ইনভেস্টমেন্ট মুছে ফেলতে পারবেন।');
    }
    let investments = this.getInvestments();
    const found = investments.find(i => i.id === id || i.investmentNumber === id);
    if (!found) return false;
    investments = investments.filter(i => i.id !== id && i.investmentNumber !== id);
    this.set(STORAGE_KEYS.INVESTMENTS, investments);
    this.logAudit('DELETE_INVESTMENT', 'investment', found.investmentNumber, `Deleted investment ৳${found.amount} (${found.investorName})`);
    return true;
  }

  // --- Partner Drawings & Withdrawals (পার্টনারদের টাকা নেওয়া ও উত্তোলন হিসাব) ---
  public getPartnerDrawings(): PartnerDrawing[] {
    return this.get<PartnerDrawing[]>(STORAGE_KEYS.PARTNER_DRAWINGS, DEFAULT_INITIAL_PARTNER_DRAWINGS);
  }

  public recordPartnerDrawing(
    data: Omit<PartnerDrawing, 'id' | 'voucherNumber' | 'createdAt'>,
    createdBy: string
  ): PartnerDrawing {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন পার্টনার উত্তোলন এন্ট্রি করতে পারবেন না।');
    }
    if (data.amount <= 0) throw new Error('টাকার পরিমাণ ০ এর বেশি হতে হবে!');
    if (!data.partnerName?.trim()) throw new Error('পার্টনারের নাম প্রদান করুন!');

    const drawings = this.getPartnerDrawings();
    const prefix = data.type === 'repayment' ? 'REP' : 'DRW';
    const newDrawing: PartnerDrawing = {
      ...data,
      id: `${prefix}-` + Date.now(),
      voucherNumber: `${prefix}-` + (1001 + drawings.length),
      createdAt: new Date().toISOString(),
    };
    drawings.unshift(newDrawing);
    this.set(STORAGE_KEYS.PARTNER_DRAWINGS, drawings);

    const actionText = data.type === 'repayment' ? 'ফেরত জমা' : data.type === 'profit_share' ? 'মুনাফা বন্টন' : 'উত্তোলন';
    this.logAudit(
      'RECORD_PARTNER_DRAWING',
      'partner_drawing',
      newDrawing.voucherNumber,
      `পার্টনার ${actionText}: ৳${data.amount} (${data.partnerName}) - ${data.reason} [${data.paymentMethod}]`
    );
    return newDrawing;
  }

  public deletePartnerDrawing(id: string, performingUser: UserProfile, reason: string = 'অ্যাডমিন কর্তৃক ডিলিট'): boolean {
    if (performingUser.role === 'super_admin' || performingUser.role !== 'owner') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: শুধুমাত্র অ্যাডমিন পার্টনার লেনদেন রেকর্ড ডিলিট করতে পারবেন।');
    }
    let drawings = this.getPartnerDrawings();
    const found = drawings.find(d => d.id === id || d.voucherNumber === id);
    if (!found) return false;
    drawings = drawings.filter(d => d.id !== id && d.voucherNumber !== id);
    this.set(STORAGE_KEYS.PARTNER_DRAWINGS, drawings);
    this.logAudit(
      'DELETE_PARTNER_DRAWING',
      'partner_drawing',
      found.voucherNumber,
      `Deleted partner entry ${found.voucherNumber} ৳${found.amount} (${found.partnerName}). Reason: ${reason}`
    );
    return true;
  }

  // --- Partner Profit Sharing Ratios (চুক্তিবদ্ধ মুনাফা বণ্টন শতকরা হার) ---
  public getPartnerProfitShares(): PartnerProfitShare[] {
    const deletedPartners = this.get<string[]>('erp_deleted_partners', []);
    const isDeleted = (name: string) => deletedPartners.includes(name.trim().toLowerCase());

    const defaultShares: PartnerProfitShare[] = [
      {
        partnerName: 'তারেকুল ইসলাম (মালিক / পার্টনার ১)',
        sharePercentage: 60,
        notes: 'পারস্পরিক চুক্তি অনুযায়ী মুনাফা অনুপাত (৬০%)',
      },
      {
        partnerName: 'রফিকুল ইসলাম (পার্টনার ২)',
        sharePercentage: 40,
        notes: 'পারস্পরিক চুক্তি অনুযায়ী মুনাফা অনুপাত (৪০%)',
      },
    ].filter(s => !isDeleted(s.partnerName));

    const stored = this.get<PartnerProfitShare[]>(STORAGE_KEYS.PARTNER_PROFIT_SHARES, defaultShares);
    return stored.filter(s => !isDeleted(s.partnerName));
  }

  public getPartnerProfitSharePercentage(partnerName: string): number {
    const shares = this.getPartnerProfitShares();
    const cleanName = partnerName.trim().toLowerCase();
    const found = shares.find(s => s.partnerName.trim().toLowerCase() === cleanName);
    if (found && typeof found.sharePercentage === 'number') {
      return found.sharePercentage;
    }
    return 0;
  }

  public savePartnerProfitShares(
    shares: { partnerName: string; sharePercentage: number; notes?: string }[],
    updatedBy: string = 'মালিক'
  ): boolean {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন মুনাফা অনুপাত পরিবর্তন করতে পারবেন না।');
    }
    if (currentUser.role !== 'owner' && !this.hasUserPermission(currentUser, 'investments_manage')) {
      throw new Error('অননুমোদিত: মুনাফা বণ্টনের শতকরা হার পরিবর্তনের অনুমতি আপনার নেই।');
    }

    const now = new Date().toISOString();
    const sanitizedShares: PartnerProfitShare[] = shares.map(s => ({
      partnerName: s.partnerName.trim(),
      sharePercentage: Math.max(0, Math.min(100, Number(s.sharePercentage) || 0)),
      notes: s.notes || '',
      updatedAt: now,
      updatedBy,
    }));

    this.set(STORAGE_KEYS.PARTNER_PROFIT_SHARES, sanitizedShares);
    
    const summaryLog = sanitizedShares.map(s => `${s.partnerName}: ${s.sharePercentage}%`).join(', ');
    this.logAudit(
      'UPDATE_PARTNER_PROFIT_RATIO',
      'partner_drawing',
      'ALL',
      `পার্টনার মুনাফা বণ্টন অনুপাত আপডেট করা হয়েছে (${summaryLog}) - দ্বারা: ${updatedBy}`
    );
    return true;
  }

  public getDeletedPartners(): string[] {
    return this.get<string[]>('erp_deleted_partners', []);
  }

  public deletePartner(partnerName: string, performingUser: UserProfile, reason: string = 'পার্টনার তালিকা থেকে অপসারণ'): boolean {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন পার্টনার ডিলিট করতে পারবেন না।');
    }
    if (performingUser.role !== 'owner' && !this.hasUserPermission(performingUser, 'investments_manage')) {
      throw new Error('অননুমোদিত: পার্টনার ডিলিট করার অনুমতি আপনার নেই।');
    }
    const cleanName = partnerName.trim().toLowerCase();

    // 1. Add to blacklist of deleted partners
    const deletedPartners = this.getDeletedPartners();
    if (!deletedPartners.includes(cleanName)) {
      deletedPartners.push(cleanName);
      this.set('erp_deleted_partners', deletedPartners);
    }

    // 2. Remove from profit shares list
    const shares = this.getPartnerProfitShares().filter(s => s.partnerName.trim().toLowerCase() !== cleanName);
    this.set(STORAGE_KEYS.PARTNER_PROFIT_SHARES, shares);

    // 3. Remove partner investment records
    let investments = this.getInvestments();
    investments = investments.filter(inv => inv.investorName.trim().toLowerCase() !== cleanName);
    this.set(STORAGE_KEYS.INVESTMENTS, investments);

    // 4. Remove partner drawings and repayments
    let drawings = this.getPartnerDrawings();
    drawings = drawings.filter(d => d.partnerName.trim().toLowerCase() !== cleanName);
    this.set(STORAGE_KEYS.PARTNER_DRAWINGS, drawings);

    this.logAudit(
      'DELETE_PARTNER',
      'partner_drawing',
      partnerName,
      `পার্টনার '${partnerName}' কে স্থায়ীভাবে মুছে ফেলা হয়েছে। কারণ: ${reason} (দ্বারা: ${performingUser.name})`
    );
    return true;
  }

  public getPartnersSummary(): PartnerSummary[] {
    const investments = this.getInvestments();
    const drawings = this.getPartnerDrawings();
    const configuredShares = this.getPartnerProfitShares();
    const deletedPartners = this.get<string[]>('erp_deleted_partners', []);
    const isDeleted = (name: string) => deletedPartners.includes(name.trim().toLowerCase());

    // Unique partners list
    const partnerSet = new Set<string>();
    investments.forEach(inv => {
      if (!isDeleted(inv.investorName)) partnerSet.add(inv.investorName.trim());
    });
    drawings.forEach(d => {
      if (!isDeleted(d.partnerName)) partnerSet.add(d.partnerName.trim());
    });
    configuredShares.forEach(s => {
      if (!isDeleted(s.partnerName)) partnerSet.add(s.partnerName.trim());
    });

    if (partnerSet.size === 0 && !isDeleted('তারেকুল ইসলাম (মালিক / পার্টনার ১)') && !isDeleted('রফিকুল ইসলাম (পার্টনার ২)')) {
      partnerSet.add('তারেকুল ইসলাম (মালিক / পার্টনার ১)');
      partnerSet.add('রফিকুল ইসলাম (পার্টনার ২)');
    }

    const totalAllCapital = investments.reduce((acc, i) => acc + i.amount, 0);
    const summaries: PartnerSummary[] = [];

    partnerSet.forEach(partnerName => {
      const partnerInvestments = investments.filter(inv => inv.investorName.trim().toLowerCase() === partnerName.toLowerCase());
      const partnerTxs = drawings.filter(d => d.partnerName.trim().toLowerCase() === partnerName.toLowerCase());

      const totalInvested = partnerInvestments.reduce((acc, i) => acc + i.amount, 0);
      const totalDrawings = partnerTxs.filter(d => d.type === 'drawing').reduce((acc, d) => acc + d.amount, 0);
      const totalRepayments = partnerTxs.filter(d => d.type === 'repayment').reduce((acc, d) => acc + d.amount, 0);
      const netDrawings = totalDrawings - totalRepayments;
      const netEquity = totalInvested - netDrawings;
      const capitalRatioPct = totalAllCapital > 0 ? (totalInvested / totalAllCapital) * 100 : 0;
      const profitSharePercentage = this.getPartnerProfitSharePercentage(partnerName);

      summaries.push({
        partnerName,
        totalInvested,
        totalDrawings,
        totalRepayments,
        netDrawings,
        netEquity,
        transactionsCount: partnerTxs.length,
        profitSharePercentage,
        capitalRatioPct,
      });
    });

    return summaries.sort((a, b) => b.totalInvested - a.totalInvested);
  }

  // --- Day-End Cash Closings ---
  public getCashClosings(): CashClosing[] {
    return this.get<CashClosing[]>(STORAGE_KEYS.CASH_CLOSINGS, []);
  }

  public recordCashClosing(data: Omit<CashClosing, 'id' | 'closingNumber' | 'createdAt'>, closedBy: string): CashClosing {
    const currentUser = this.getCurrentUser();
    if (currentUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন ক্যাশ ক্লোজিং রেকর্ড করতে পারবেন না।');
    }
    const closings = this.getCashClosings();
    const newClosing: CashClosing = {
      ...data,
      id: 'CLS-' + Date.now(),
      closingNumber: 'CLS-' + (1001 + closings.length),
      createdAt: new Date().toISOString(),
    };
    closings.unshift(newClosing);
    this.set(STORAGE_KEYS.CASH_CLOSINGS, closings);
    this.logAudit('RECORD_CASH_CLOSING', 'cash_closing', newClosing.closingNumber, `Day-end cash closed: ৳${data.totalClosingBalance} by ${closedBy}`);
    return newClosing;
  }

  public deleteCashClosing(closingId: string, performingUser: UserProfile, reason: string = 'অ্যাডমিন কর্তৃক ডিলিট'): boolean {
    if (performingUser.role === 'super_admin') {
      throw new Error('নিরাপত্তা নিষেধাজ্ঞা: সুপার অ্যাডমিন ক্যাশ ক্লোজিং ডিলিট করতে পারবেন না।');
    }
    if (!this.hasUserPermission(performingUser, 'accounts_delete') && performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: আপনার ক্যাশ ক্লোজিং রেকর্ড ডিলিট করার অনুমতি নেই।');
    }
    let closings = this.getCashClosings();
    const closing = closings.find(c => c.id === closingId || c.closingNumber === closingId);
    if (!closing) {
      throw new Error('ক্যাশ ক্লোজিং রেকর্ড খুঁজে পাওয়া যায়নি!');
    }
    closings = closings.filter(c => c.id !== closingId && c.closingNumber !== closingId);
    this.set(STORAGE_KEYS.CASH_CLOSINGS, closings);
    this.logAudit(
      'DELETE_CASH_CLOSING',
      'cash_closing',
      closing.closingNumber,
      `ক্যাশ ক্লোজিং ${closing.closingNumber} (তারিখ: ${closing.date}, পরিমাণ: ৳${closing.totalClosingBalance}) মুছে ফেলা হয়েছে। কারণ: ${reason} (দ্বারা: ${performingUser.name})`
    );
    return true;
  }

  // --- Liquid Balance Breakdown (ক্যাশ, ব্যাংক, বিকাশ, নগদ, অন্যান্য) ---
  public getLiquidBalanceBreakdown() {
    const breakdown = {
      cash: 0,
      bank: 0,
      bkash: 0,
      nagad: 0,
      other: 0,
      total: 0,
    };

    const addByMethod = (method: string, amount: number) => {
      const m = (method || '').toLowerCase();
      if (m.includes('cash') || (m.includes('নগদ') && !m.includes('nagad'))) {
        breakdown.cash += amount;
      } else if (m.includes('bank') || m.includes('ব্যাংক') || m.includes('card') || m.includes('cheque')) {
        breakdown.bank += amount;
      } else if (m.includes('bkash') || m.includes('বিকাশ')) {
        breakdown.bkash += amount;
      } else if (m.includes('nagad') || m.includes('নগদ')) {
        breakdown.nagad += amount;
      } else {
        breakdown.other += amount;
      }
    };

    // 1. Initial Investment Capital (inflows)
    for (const inv of this.getInvestments()) {
      addByMethod(inv.paymentMethod, inv.amount);
    }

    // 2. Sales Cash Received (inflows)
    for (const s of this.getSaleInvoices()) {
      if (!s.isReversed && s.paidAmount > 0) {
        addByMethod(s.paymentMethod, s.paidAmount);
      }
    }

    // 3. Customer Payments Received (inflows)
    for (const t of this.getCustomerTransactions()) {
      if (t.type === 'customer_payment' && t.amount > 0) {
        addByMethod(t.paymentMethod, t.amount);
      }
    }

    // 4. Purchases Cash Paid (outflows)
    for (const p of this.getPurchaseReceipts()) {
      if (!p.isReversed && p.paidAmount > 0) {
        addByMethod(p.paymentMethod, -p.paidAmount);
      }
    }

    // 5. Supplier Payments Made (outflows)
    for (const st of this.getSupplierTransactions()) {
      if (st.type === 'supplier_payment' && st.amount > 0) {
        addByMethod(st.paymentMethod, -st.amount);
      }
    }

    // 6. Shop Expenses (outflows)
    for (const e of this.getExpenses()) {
      if (e.amount > 0) {
        addByMethod(e.paymentMethod, -e.amount);
      }
    }

    // 7. Partner Drawings (outflows) & Partner Repayments (inflows)
    for (const d of this.getPartnerDrawings()) {
      if (d.type === 'drawing') {
        addByMethod(d.paymentMethod, -d.amount);
      } else if (d.type === 'repayment') {
        addByMethod(d.paymentMethod, d.amount);
      }
    }

    breakdown.total = breakdown.cash + breakdown.bank + breakdown.bkash + breakdown.nagad + breakdown.other;
    return breakdown;
  }

  // --- Stock Movements ---
  public getStockMovements(): StockMovement[] {
    return this.get<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
  }

  // --- Reports & Accounting Analytics ---
  public getDashboardStats(targetDateStr?: string) {
    const today = targetDateStr || new Date().toISOString().split('T')[0];

    const sales = this.getSaleInvoices().filter(s => !s.isReversed);
    const purchases = this.getPurchaseReceipts().filter(p => !p.isReversed);
    const custTxs = this.getCustomerTransactions();
    const supTxs = this.getSupplierTransactions();
    const expenses = this.getExpenses();
    const products = this.getProducts();
    const customers = this.getCustomers();
    const suppliers = this.getSuppliers();
    const partnerDrawings = this.getPartnerDrawings();

    // Today's Sales: sum of grandTotal of sales created today
    const salesToday = sales
      .filter(s => s.date === today)
      .reduce((acc, s) => acc + s.grandTotal, 0);

    // Cash received today from new sales
    const salesCashReceivedToday = sales
      .filter(s => s.date === today)
      .reduce((acc, s) => acc + s.paidAmount, 0);

    // Customer payments received today (from customer due collections)
    const customerPaymentsToday = custTxs
      .filter(t => t.type === 'customer_payment' && t.date === today)
      .reduce((acc, t) => acc + t.amount, 0);

    // Partner drawings and repayments today
    const partnerDrawingsToday = partnerDrawings
      .filter(d => d.type === 'drawing' && d.date === today)
      .reduce((acc, d) => acc + d.amount, 0);
    const partnerRepaymentsToday = partnerDrawings
      .filter(d => d.type === 'repayment' && d.date === today)
      .reduce((acc, d) => acc + d.amount, 0);

    const totalPartnerDrawingsAllTime = partnerDrawings
      .filter(d => d.type === 'drawing')
      .reduce((acc, d) => acc + d.amount, 0);
    const totalPartnerRepaymentsAllTime = partnerDrawings
      .filter(d => d.type === 'repayment')
      .reduce((acc, d) => acc + d.amount, 0);
    const netPartnerDrawingsOutstanding = totalPartnerDrawingsAllTime - totalPartnerRepaymentsAllTime;

    // Total Cash Inflow today = sales paid cash + customer due collections + partner repayments
    const totalCashInflowToday = salesCashReceivedToday + customerPaymentsToday + partnerRepaymentsToday;

    // Supplier purchases today
    const supplierPurchasesToday = purchases
      .filter(p => p.date === today)
      .reduce((acc, p) => acc + p.grandTotal, 0);

    // Supplier payments made today (from both direct purchase cash and payable payments)
    const directPurchasePaidToday = purchases
      .filter(p => p.date === today)
      .reduce((acc, p) => acc + p.paidAmount, 0);

    const supplierPaymentsLedgerToday = supTxs
      .filter(t => t.type === 'supplier_payment' && t.date === today)
      .reduce((acc, t) => acc + t.amount, 0);

    const totalSupplierPaymentsToday = directPurchasePaidToday + supplierPaymentsLedgerToday;

    // Expenses recorded today
    const expensesToday = expenses
      .filter(e => e.date === today)
      .reduce((acc, e) => acc + e.amount, 0);

    // Total Cash Outflow today = supplier payments + expenses + partner drawings
    const totalCashOutflowToday = totalSupplierPaymentsToday + expensesToday + partnerDrawingsToday;

    // Net Daily Cash balance movement
    const netDailyCash = totalCashInflowToday - totalCashOutflowToday;

    // Today's Profit & Loss calculations
    const salesListToday = sales.filter(s => s.date === today);
    const todayCostOfGoodsSold = salesListToday.reduce((acc, s) => {
      return acc + s.items.reduce((iAcc, item) => iAcc + ((item.costPrice || 0) * item.quantity), 0);
    }, 0);
    const todayGrossProfit = salesToday - todayCostOfGoodsSold;
    const todayNetProfit = todayGrossProfit - expensesToday;
    const todayIsProfit = todayNetProfit >= 0;

    // Global Receivables & Payables
    const totalCustomerDue = customers.reduce((acc, c) => acc + c.currentDue, 0);
    const totalSupplierPayable = suppliers.reduce((acc, s) => acc + s.currentPayable, 0);

    // Inventory Valuation at weighted average cost
    const totalInventoryQty = products.reduce((acc, p) => acc + p.stock, 0);
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.stock * p.purchaseCost), 0);
    const lowStockCount = products.filter(p => p.stock <= p.lowStockThreshold).length;

    return {
      today,
      salesToday,
      salesCashReceivedToday,
      customerPaymentsToday,
      partnerRepaymentsToday,
      totalCashInflowToday,
      supplierPurchasesToday,
      totalSupplierPaymentsToday,
      expensesToday,
      partnerDrawingsToday,
      totalCashOutflowToday,
      netDailyCash,
      todayCostOfGoodsSold,
      todayGrossProfit,
      todayNetProfit,
      todayIsProfit,
      totalCustomerDue,
      totalSupplierPayable,
      totalInventoryQty,
      totalInventoryValue,
      lowStockCount,
      totalPartnerDrawingsAllTime,
      totalPartnerRepaymentsAllTime,
      netPartnerDrawingsOutstanding,
      activeCustomerCount: customers.length,
      activeSupplierCount: suppliers.length,
    };
  }

  // --- Comprehensive Profit & Loss Analytics ---
  public getProfitAndLossReport(startDate?: string, endDate?: string): ProfitLossReport {
    const today = new Date().toISOString().split('T')[0];
    const sDate = startDate || '2000-01-01';
    const eDate = endDate || today;
    const sales = this.getSaleInvoices().filter(s => !s.isReversed && s.date >= sDate && s.date <= eDate);
    const expenses = this.getExpenses().filter(e => e.date >= sDate && e.date <= eDate);
    const products = this.getProducts();
    const categories = this.getCategories();

    let totalSalesRevenue = 0;
    let totalCostOfGoodsSold = 0;
    let totalDiscounts = 0;
    let totalItemsSoldCount = 0;

    const categoryMap: { [cat: string]: { quantitySold: number; salesRevenue: number; costPrice: number } } = {};
    const brandMap: { [brand: string]: { quantitySold: number; salesRevenue: number; costPrice: number } } = {};
    const productMap: { [prodId: string]: ProductProfitItem } = {};

    for (const inv of sales) {
      totalSalesRevenue += inv.grandTotal;
      totalDiscounts += (inv.discount || 0);

      for (const item of inv.items) {
        const itemRevenue = item.total || (item.quantity * item.unitPrice);
        const itemCost = item.costPrice ? (item.quantity * item.costPrice) : 0;
        
        totalCostOfGoodsSold += itemCost;
        totalItemsSoldCount += item.quantity;

        // Find category from catalog or fallback
        const pObj = products.find(p => p.productId === item.productId || p.sku === item.sku);
        const categoryName = pObj?.category || 'Gadget';
        const brandName = item.brand || pObj?.brand || 'Other Brand';

        // Accumulate Category
        if (!categoryMap[categoryName]) {
          categoryMap[categoryName] = { quantitySold: 0, salesRevenue: 0, costPrice: 0 };
        }
        categoryMap[categoryName].quantitySold += item.quantity;
        categoryMap[categoryName].salesRevenue += itemRevenue;
        categoryMap[categoryName].costPrice += itemCost;

        // Accumulate Brand
        if (!brandMap[brandName]) {
          brandMap[brandName] = { quantitySold: 0, salesRevenue: 0, costPrice: 0 };
        }
        brandMap[brandName].quantitySold += item.quantity;
        brandMap[brandName].salesRevenue += itemRevenue;
        brandMap[brandName].costPrice += itemCost;

        // Accumulate Product
        const pKey = item.productId || item.sku || item.productName;
        if (!productMap[pKey]) {
          productMap[pKey] = {
            productId: item.productId || item.sku,
            name: item.productName,
            sku: item.sku,
            category: categoryName,
            brand: brandName,
            quantitySold: 0,
            salesRevenue: 0,
            costPrice: 0,
            grossProfit: 0,
            marginPct: 0,
          };
        }
        productMap[pKey].quantitySold += item.quantity;
        productMap[pKey].salesRevenue += itemRevenue;
        productMap[pKey].costPrice += itemCost;
      }
    }

    const grossProfit = totalSalesRevenue - totalCostOfGoodsSold;
    const grossProfitMarginPct = totalSalesRevenue > 0 ? (grossProfit / totalSalesRevenue) * 100 : 0;
    const totalOperatingExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfitOrLoss = grossProfit - totalOperatingExpenses;
    const isProfit = netProfitOrLoss >= 0;
    const netProfitMarginPct = totalSalesRevenue > 0 ? (netProfitOrLoss / totalSalesRevenue) * 100 : 0;

    // Build Category Profit Breakdown
    const categoryBreakdown: CategoryProfitItem[] = Object.keys(categoryMap).map(catName => {
      const data = categoryMap[catName];
      const profit = data.salesRevenue - data.costPrice;
      const margin = data.salesRevenue > 0 ? (profit / data.salesRevenue) * 100 : 0;
      const catObj = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
      return {
        categoryName: catName,
        categoryNameBn: catObj ? catObj.nameBn : catName,
        quantitySold: data.quantitySold,
        salesRevenue: data.salesRevenue,
        costPrice: data.costPrice,
        grossProfit: profit,
        marginPct: margin,
      };
    }).sort((a, b) => b.grossProfit - a.grossProfit);

    // Build Brand Profit Breakdown
    const brandBreakdown: BrandProfitItem[] = Object.keys(brandMap).map(brandName => {
      const data = brandMap[brandName];
      const profit = data.salesRevenue - data.costPrice;
      const margin = data.salesRevenue > 0 ? (profit / data.salesRevenue) * 100 : 0;
      return {
        brandName,
        quantitySold: data.quantitySold,
        salesRevenue: data.salesRevenue,
        costPrice: data.costPrice,
        grossProfit: profit,
        marginPct: margin,
      };
    }).sort((a, b) => b.grossProfit - a.grossProfit);

    // Build Top Profitable Products
    const topProfitableProducts: ProductProfitItem[] = Object.values(productMap).map(p => {
      const profit = p.salesRevenue - p.costPrice;
      const margin = p.salesRevenue > 0 ? (profit / p.salesRevenue) * 100 : 0;
      return {
        ...p,
        grossProfit: profit,
        marginPct: margin,
      };
    }).sort((a, b) => b.grossProfit - a.grossProfit).slice(0, 10);

    // Build Partner Profit Distribution based on Agreed Ratio
    const partnerSummaries = this.getPartnersSummary();
    const partnerProfitDistribution: PartnerProfitDistributionItem[] = partnerSummaries.map(p => {
      const sharePercentage = p.profitSharePercentage || 0;
      const shareAmount = (netProfitOrLoss * sharePercentage) / 100;
      const remainingProfitBalance = shareAmount - p.netDrawings;
      return {
        partnerName: p.partnerName,
        sharePercentage,
        shareAmount,
        totalInvested: p.totalInvested,
        capitalRatioPct: p.capitalRatioPct || 0,
        totalDrawings: p.totalDrawings,
        totalRepayments: p.totalRepayments,
        netDrawings: p.netDrawings,
        remainingProfitBalance,
      };
    });

    return {
      startDate: sDate,
      endDate: eDate,
      totalSalesRevenue,
      totalCostOfGoodsSold,
      totalDiscounts,
      grossProfit,
      grossProfitMarginPct,
      totalOperatingExpenses,
      netProfitOrLoss,
      isProfit,
      netProfitMarginPct,
      totalInvoicesCount: sales.length,
      totalItemsSoldCount,
      categoryBreakdown,
      brandBreakdown,
      topProfitableProducts,
      partnerProfitDistribution,
    };
  }

  // --- Backup & Restore ---
  public exportDataJSON(): string {
    const data = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      categories: this.getCategories(),
      brands: this.getBrands(),
      products: this.getProducts(),
      customers: this.getCustomers(),
      customerTransactions: this.getCustomerTransactions(),
      suppliers: this.getSuppliers(),
      supplierTransactions: this.getSupplierTransactions(),
      saleInvoices: this.getSaleInvoices(),
      purchaseReceipts: this.getPurchaseReceipts(),
      stockMovements: this.getStockMovements(),
      expenses: this.getExpenses(),
      investments: this.getInvestments(),
      partnerDrawings: this.getPartnerDrawings(),
      partnerProfitShares: this.getPartnerProfitShares(),
      auditLogs: this.getAuditLogs(),
    };
    return JSON.stringify(data, null, 2);
  }

  public importDataJSON(jsonStr: string, performingUser: UserProfile): boolean {
    if (performingUser.role !== 'owner') {
      throw new Error('অননুমোদিত: ব্যাকআপ রিস্টোর করার অনুমতি শুধুমাত্র মালিকের রয়েছে।');
    }
    const data = JSON.parse(jsonStr);
    if (!data.products || !data.customers || !data.suppliers) {
      throw new Error('অবৈধ ব্যাকআপ ফাইল ফরম্যাট!');
    }
    if (data.categories) this.set(STORAGE_KEYS.CATEGORIES, data.categories);
    if (data.brands) this.set(STORAGE_KEYS.BRANDS, data.brands);
    if (data.products) this.set(STORAGE_KEYS.PRODUCTS, data.products);
    if (data.customers) this.set(STORAGE_KEYS.CUSTOMERS, data.customers);
    if (data.customerTransactions) this.set(STORAGE_KEYS.CUSTOMER_TX, data.customerTransactions);
    if (data.suppliers) this.set(STORAGE_KEYS.SUPPLIERS, data.suppliers);
    if (data.supplierTransactions) this.set(STORAGE_KEYS.SUPPLIER_TX, data.supplierTransactions);
    if (data.saleInvoices) this.set(STORAGE_KEYS.SALES, data.saleInvoices);
    if (data.purchaseReceipts) this.set(STORAGE_KEYS.PURCHASES, data.purchaseReceipts);
    if (data.stockMovements) this.set(STORAGE_KEYS.STOCK_MOVEMENTS, data.stockMovements);
    if (data.expenses) this.set(STORAGE_KEYS.EXPENSES, data.expenses);
    if (data.investments) this.set(STORAGE_KEYS.INVESTMENTS, data.investments);
    if (data.partnerDrawings) this.set(STORAGE_KEYS.PARTNER_DRAWINGS, data.partnerDrawings);
    if (data.partnerProfitShares) this.set(STORAGE_KEYS.PARTNER_PROFIT_SHARES, data.partnerProfitShares);
    this.logAudit('IMPORT_BACKUP', 'security', 'ALL', `Restored database backup by ${performingUser.name}`);
    return true;
  }
}

export const storage = new StorageEngine();
storage.initialize();

/**
 * Creates a dedicated isolated in-memory StorageEngine instance.
 * Acceptance tests execute against this sandbox instance without touching production localStorage.
 */
export function createIsolatedTestStorage(): StorageEngine {
  const sandbox = new StorageEngine('sandbox_test_', true);
  sandbox.initialize();
  return sandbox;
}

