import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'erp-database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial default seed datasets
const DEFAULT_CATEGORIES = [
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
    subcategories: ['Smartphones', 'Feature Phones', 'Tablets/iPads'],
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

const DEFAULT_BRANDS = [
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

const DEFAULT_PRODUCTS = [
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
  },
];

const DEFAULT_USERS = [
  {
    uid: 'user_admin',
    name: 'তরিকুল ইসলাম (Admin)',
    email: 'admin@gadgetpoint.com',
    username: 'admin',
    password: 'admin123',
    role: 'owner',
    phone: '01711223344',
    pin: '1234',
  },
  {
    uid: 'user_super_admin',
    name: 'কামরুল হাসান (Super Admin)',
    email: 'superadmin@gadgetpoint.com',
    username: 'superadmin',
    password: 'super123',
    role: 'super_admin',
    phone: '01799223344',
    pin: '5678',
  },
];

const DEFAULT_ROLE_PERMISSIONS = {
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

const DEFAULT_SHOP_SETTINGS = {
  shopName: 'GadgetPoint',
  shopNameBn: 'গ্যাজেট পয়েন্ট',
  tagline: 'মোবাইল, গ্যাজেট ও লাইফস্টাইল এক্সেসরিজ রিটেইল স্টোর',
  logoUrl: '',
  phone: '01711-223344',
  email: 'gadgetpoint441@gmail.com',
  address: 'দোকান নং ৪২, ৩য় তলা, মোতালেব প্লাজা, হাতিরপুল, ঢাকা-১২০৫',
  termsAndConditions: [
    'ওয়ারেন্টির ক্ষেত্রে মূল ইনভয়েস অথবা ক্যাশ মেমো প্রদর্শন করতে হবে।',
    'বিক্রিত পণ্য পরিবর্তন বা ফেরত আনতে হলে ৭২ ঘণ্টার মধ্যে সিলসহ আনতে হবে।',
    'বিদ্যুৎ বিভ্রাট, পানি বা ফিজিক্যাল ড্যামেজের ক্ষেত্রে কোনো ওয়ারেন্টি প্রযোজ্য নয়।'
  ],
};

const DEFAULT_INITIAL_CUSTOMERS = [
  {
    customerId: 'CUST-1001',
    name: 'রহমান ট্রেডার্স',
    phone: '01711998877',
    businessName: 'রহমান টেলিকম',
    address: 'মিরপুর-১০, ঢাকা',
    notes: 'নিয়মিত হোলসেল ও রিটেইল গ্রাহক',
    openingBalance: 0,
    currentDue: 0,
    totalCreditSales: 0,
    totalPayments: 0,
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    customerId: 'CUST-1002',
    name: 'তানভীর আহমেদ',
    phone: '01911445566',
    businessName: 'গ্যাজেট জোন',
    address: 'উত্তরা সেক্টর ৭, ঢাকা',
    notes: 'স্মার্টওয়াচ ও এয়ারবাডস ক্রেতা',
    openingBalance: 0,
    currentDue: 0,
    totalCreditSales: 0,
    totalPayments: 0,
    createdAt: '2026-10-02T10:00:00.000Z',
    updatedAt: '2026-10-02T10:00:00.000Z',
  },
];

const DEFAULT_INITIAL_SUPPLIERS = [
  {
    supplierId: 'SUP-1001',
    name: 'আহমেদ হাসান',
    company: 'স্টার টেক এক্সেসরিজ লিমিটেড',
    phone: '01811224466',
    address: 'মাল্টিপ্ল্যান সেন্টার, নিউ এলিফ্যান্ট রোড, ঢাকা',
    notes: 'অরিজিনাল গ্যাজেট ও চার্জার সরবরাহকারী',
    openingPayable: 0,
    currentPayable: 0,
    totalPurchases: 0,
    totalPayments: 0,
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    supplierId: 'SUP-1002',
    name: 'মো. রফিকুল ইসলাম',
    company: 'স্মার্ট ড্রাইভ ডিস্ট্রিবিউশন',
    phone: '01611335577',
    address: 'ইস্টার্ন প্লাজা, হাতিরপুল, ঢাকা',
    notes: 'অফিসিয়াল স্মার্টফোন ও ট্যাবলেট ইম্পোর্টার',
    openingPayable: 0,
    currentPayable: 0,
    totalPurchases: 0,
    totalPayments: 0,
    createdAt: '2026-10-02T10:00:00.000Z',
    updatedAt: '2026-10-02T10:00:00.000Z',
  },
];

const DEFAULT_EXPENSE_CATEGORIES = [
  { id: 'exp_cat_tea', name: 'Office Tea/Snacks', nameBn: 'অফিস চা/নাস্তা', isDefault: true },
  { id: 'exp_cat_rent', name: 'Shop Rent', nameBn: 'দোকান ভাড়া', isDefault: true },
  { id: 'exp_cat_electric', name: 'Electricity & Utilities', nameBn: 'বিদ্যুৎ ও পানি বিল', isDefault: true },
  { id: 'exp_cat_salary', name: 'Staff Salary', nameBn: 'স্টাফ বেতন', isDefault: true },
  { id: 'exp_cat_wifi', name: 'Internet & WiFi', nameBn: 'ইন্টারনেট বিল', isDefault: true },
  { id: 'exp_cat_ad', name: 'Marketing/Ad', nameBn: 'বিজ্ঞাপন ও প্রমোশন', isDefault: true },
  { id: 'exp_cat_delivery', name: 'Packaging & Delivery', nameBn: 'প্যাকেজিং ও ডেলিভারি', isDefault: true },
  { id: 'exp_cat_repair', name: 'Maintenance', nameBn: 'মেরামত ও রক্ষণাবেক্ষণ', isDefault: true },
  { id: 'exp_cat_other', name: 'Other', nameBn: 'অন্যান্য খরচ', isDefault: true },
];

const DEFAULT_INITIAL_EXPENSES = [
  {
    id: 'EXP-1001',
    expenseNumber: 'EXP-1001',
    category: 'Office Tea/Snacks',
    amount: 20,
    paymentMethod: 'Cash',
    date: new Date().toISOString().split('T')[0],
    notes: 'দোকানের সকালের চা ও বিস্কুট',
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
    notes: 'কাস্টমার আপ্যায়ন চা ও নাস্তা',
    createdBy: 'Tariqul Islam (Owner)',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

const DEFAULT_INITIAL_INVESTMENTS = [
  {
    id: 'INV-CAP-1001',
    investmentNumber: 'INV-CAP-1001',
    investorName: 'তরিকুল ইসলাম (Tariqul)',
    purpose: 'দোকান সিকিউরিটি এডভান্স',
    amount: 500000,
    paymentMethod: 'Bank',
    date: '2026-08-01',
    notes: 'দোকান চুক্তির মূল এডভান্স ডিপোজিট',
    createdBy: 'System Init',
    createdAt: '2026-08-01T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1002',
    investmentNumber: 'INV-CAP-1002',
    investorName: 'তরিকুল ইসলাম (Tariqul)',
    purpose: 'দোকান ডেকোরেশন ও ফার্নিচার',
    amount: 350000,
    paymentMethod: 'Bank',
    date: '2026-08-15',
    notes: 'গ্লাস ডিসপ্লে র্যাক ও লাইটিং ডেকোরেশন',
    createdBy: 'System Init',
    createdAt: '2026-08-15T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1003',
    investmentNumber: 'INV-CAP-1003',
    investorName: 'তরিকুল ইসলাম (Tariqul)',
    purpose: 'প্রাথমিক স্টক ক্রয় (Initial Stock)',
    amount: 650000,
    paymentMethod: 'Bank',
    date: '2026-09-01',
    notes: 'দোকান উদ্বোধনের পণ্য স্টক ফান্ড',
    createdBy: 'System Init',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'INV-CAP-1004',
    investmentNumber: 'INV-CAP-1004',
    investorName: 'তরিকুল ইসলাম (Tariqul)',
    purpose: 'চলতি ক্যাশ ব্যাকআপ (Working Capital)',
    amount: 100000,
    paymentMethod: 'Cash',
    date: '2026-09-10',
    notes: 'ক্যাশ ড্রয়ার প্রাথমিক ব্যাকআপ',
    createdBy: 'System Init',
    createdAt: '2026-09-10T10:00:00.000Z',
  },
];

interface DatabaseData {
  version: number;
  lastUpdated: string;
  categories: any[];
  brands: any[];
  products: any[];
  customers: any[];
  customerTransactions: any[];
  suppliers: any[];
  supplierTransactions: any[];
  saleInvoices: any[];
  purchaseReceipts: any[];
  stockMovements: any[];
  expenses: any[];
  expenseCategories: any[];
  investments: any[];
  partnerDrawings: any[];
  shopSettings: any;
  cashClosings: any[];
  auditLogs: any[];
  users: any[];
  rolePermissions: any;
  processedIdempotencyKeys: string[];
}

function getInitialDatabase(): DatabaseData {
  return {
    version: 1,
    lastUpdated: new Date().toISOString(),
    categories: DEFAULT_CATEGORIES,
    brands: DEFAULT_BRANDS,
    products: DEFAULT_PRODUCTS,
    customers: DEFAULT_INITIAL_CUSTOMERS,
    customerTransactions: [],
    suppliers: DEFAULT_INITIAL_SUPPLIERS,
    supplierTransactions: [],
    saleInvoices: [],
    purchaseReceipts: [],
    stockMovements: [],
    expenses: DEFAULT_INITIAL_EXPENSES,
    expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
    investments: DEFAULT_INITIAL_INVESTMENTS,
    partnerDrawings: [],
    shopSettings: DEFAULT_SHOP_SETTINGS,
    cashClosings: [],
    auditLogs: [],
    users: DEFAULT_USERS,
    rolePermissions: DEFAULT_ROLE_PERMISSIONS,
    processedIdempotencyKeys: [],
  };
}

let dbCache: DatabaseData;

function loadDatabase(): DatabaseData {
  if (dbCache) return dbCache;
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      dbCache = parsed;
      return dbCache;
    }
  } catch (err) {
    console.error('Error reading database file:', err);
  }
  dbCache = getInitialDatabase();
  saveDatabase(dbCache);
  return dbCache;
}

function saveDatabase(data: DatabaseData): void {
  dbCache = {
    ...data,
    version: (data.version || 0) + 1,
    lastUpdated: new Date().toISOString(),
  };
  const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(dbCache, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Error writing database file:', err);
    try {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    } catch {}
  }
}

// Initialize on start
loadDatabase();

const app = express();
app.use(express.json({ limit: '20mb' }));

// Enable CORS for all origins, allowing Cloudflare Pages, mobile apps, and remote devices
app.use((req: Request, res: Response, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Client-Version');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// --- REST API Endpoints ---

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.json({
    ok: true,
    version: db.version,
    lastUpdated: db.lastUpdated,
    timestamp: new Date().toISOString(),
  });
});

// 2. Pull entire shared database
app.get('/api/database', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.json(db);
});

// 3. Lightweight version check for client polling
app.get('/api/database/version', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.json({
    version: db.version,
    lastUpdated: db.lastUpdated,
  });
});

// 4. Update specific collection / state with server-side role validation
app.post('/api/database/update', (req: Request, res: Response) => {
  const { entity, data, performingUser, action, details } = req.body;

  if (!entity || data === undefined) {
    return res.status(400).json({ error: 'entity এবং data আবশ্যক।' });
  }

  const currentDb = loadDatabase();

  // Server-Side Role Enforcement
  if (performingUser && performingUser.role === 'super_admin') {
    // Super Admin is strictly View-Only
    return res.status(403).json({
      error: 'সুপার অ্যাডমিন (Super Admin) শুধুমাত্র পর্যবেক্ষক মোডে আছেন। তথ্য যোগ, পরিবর্তন বা মুছে ফেলার অনুমতি নেই।'
    });
  }

  // Check valid entity key
  if (!(entity in currentDb)) {
    return res.status(400).json({ error: `অজানা ডেটাবেস সত্তা: ${entity}` });
  }

  // Update entity
  (currentDb as any)[entity] = data;

  // Add audit log entry
  if (action && performingUser) {
    const newLog = {
      id: 'LOG-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      action,
      entityType: entity,
      entityId: String(req.body.entityId || 'SYNC'),
      details: details || `Updated ${entity} by ${performingUser.name}`,
      performedBy: performingUser.name || 'User',
      role: performingUser.role || 'user',
      timestamp: new Date().toISOString(),
    };
    currentDb.auditLogs.unshift(newLog);
    if (currentDb.auditLogs.length > 1000) currentDb.auditLogs.pop();
  }

  saveDatabase(currentDb);

  res.json({
    success: true,
    version: currentDb.version,
    lastUpdated: currentDb.lastUpdated,
  });
});

// 5. Atomic Batch Sync
app.post('/api/database/batch-sync', (req: Request, res: Response) => {
  const { updates, performingUser, clientVersion } = req.body;

  if (performingUser && performingUser.role === 'super_admin') {
    return res.status(403).json({
      error: 'সুপার অ্যাডমিন (Super Admin) শুধুমাত্র পর্যবেক্ষক মোডে আছেন। ডেটাবেসে পরিবর্তন করার অনুমতি নেই।'
    });
  }

  const currentDb = loadDatabase();

  if (updates && typeof updates === 'object') {
    for (const key of Object.keys(updates)) {
      if (key in currentDb && key !== 'version' && key !== 'lastUpdated') {
        const clientVal = updates[key];
        const serverVal = (currentDb as any)[key];
        // Protect non-empty collections on server from being wiped by empty arrays from an uninitialized client
        if (
          Array.isArray(clientVal) &&
          clientVal.length === 0 &&
          Array.isArray(serverVal) &&
          serverVal.length > 0 &&
          !req.body.forceEmpty
        ) {
          continue;
        }
        (currentDb as any)[key] = clientVal;
      }
    }
  }

  saveDatabase(currentDb);

  res.json({
    success: true,
    version: currentDb.version,
    lastUpdated: currentDb.lastUpdated,
  });
});

// 6. Server-side User Login Authentication
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();

  if (!cleanUser || !cleanPass) {
    return res.status(400).json({ success: false, message: 'ইউজার আইডি এবং পাসওয়ার্ড প্রদান করুন।' });
  }

  const currentDb = loadDatabase();
  const user = currentDb.users.find((u: any) =>
    (u.username && u.username.toLowerCase() === cleanUser) ||
    (u.email && u.email.toLowerCase() === cleanUser) ||
    (u.uid && u.uid.toLowerCase() === cleanUser)
  );

  if (!user) {
    return res.status(401).json({ success: false, message: 'ইউজার আইডি সঠিক নয়।' });
  }

  const expectedPass = user.password || user.pin || (user.role === 'super_admin' ? 'super123' : 'admin123');
  if (cleanPass !== expectedPass) {
    return res.status(401).json({ success: false, message: 'পাসওয়ার্ড সঠিক নয়।' });
  }

  res.json({
    success: true,
    user: {
      uid: user.uid,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      phone: user.phone,
      customPermissions: user.customPermissions,
    },
    version: currentDb.version,
  });
});

// Mount Vite or static files
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[GadgetPoint ERP Server] Running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
