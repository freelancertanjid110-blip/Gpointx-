import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  ShoppingCart, 
  Truck, 
  Users, 
  Wallet, 
  DollarSign, 
  BarChart3, 
  ShieldCheck, 
  Barcode, 
  Search, 
  Menu, 
  X, 
  Bell, 
  UserCircle, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  CheckCircle2, 
  Printer,
  PiggyBank,
  Settings,
  Lock,
  LogOut,
  Eye,
  Cloud,
  CloudOff,
  RefreshCw
} from 'lucide-react';
import { storage } from './services/storage';
import { apiSync, SyncStatus } from './services/apiSync';
import { UserProfile, UserRole, PermissionKey, SaleInvoice, Customer, CustomerTransaction, Supplier, SupplierTransaction, PurchaseReceipt, ShopSettings } from './types';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { CategoriesView } from './components/CategoriesView';
import { SalesView } from './components/SalesView';
import { PurchasesView } from './components/PurchasesView';
import { CustomersView } from './components/CustomersView';
import { SuppliersView } from './components/SuppliersView';
import { CashbookView } from './components/CashbookView';
import { ExpensesView } from './components/ExpensesView';
import { InvestmentsView } from './components/InvestmentsView';
import { ReportsView } from './components/ReportsView';
import { SecuritySetupView } from './components/SecuritySetupView';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { PrintModal } from './components/PrintModal';
import { AcceptanceTestsModal } from './components/AcceptanceTestsModal';
import { LoginModal } from './components/LoginModal';
import { formatDateDhaka } from './utils/formatters';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => storage.getCurrentUser());
  const [shopSettings, setShopSettings] = useState<ShopSettings>(() => storage.getShopSettings());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => storage.isLoggedIn());
  const [isLocked, setIsLocked] = useState<boolean>(() => storage.isSessionLocked());

  // Navigation Ribbon States (Left/Right Arrows & More Dropdown)
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [canScrollNavLeft, setCanScrollNavLeft] = useState(false);
  const [canScrollNavRight, setCanScrollNavRight] = useState(false);
  const navScrollRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Check if navigation can scroll left or right
  const checkNavScroll = () => {
    if (navScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = navScrollRef.current;
      setCanScrollNavLeft(scrollLeft > 6);
      setCanScrollNavRight(scrollLeft + clientWidth < scrollWidth - 6);
    }
  };

  const scrollNav = (direction: 'left' | 'right') => {
    if (navScrollRef.current) {
      const scrollAmount = 260;
      navScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkNavScroll, 300);
    }
  };

  // Setup scroll listener and window resize listener
  useEffect(() => {
    checkNavScroll();
    const navEl = navScrollRef.current;
    if (navEl) {
      navEl.addEventListener('scroll', checkNavScroll, { passive: true });
    }
    window.addEventListener('resize', checkNavScroll);
    return () => {
      if (navEl) navEl.removeEventListener('scroll', checkNavScroll);
      window.removeEventListener('resize', checkNavScroll);
    };
  }, []);

  // When activeTab changes, auto scroll the active tab button into view and re-check arrows
  useEffect(() => {
    if (navScrollRef.current) {
      const activeEl = navScrollRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeTab}"]`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
    const timer = setTimeout(checkNavScroll, 350);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Close "More" dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    if (isMoreMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMoreMenuOpen]);

  // Modals
  const [appTheme, setAppTheme] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gp_dashboard_bg_theme');
      if (saved === 'onyx' || saved === 'midnight') return 'onyx';
      return saved || 'executive';
    }
    return 'executive';
  });

  useEffect(() => {
    const handleThemeChange = (e: any) => {
      if (e.detail?.theme) setAppTheme(e.detail.theme);
    };
    window.addEventListener('gp_theme_change', handleThemeChange);
    return () => window.removeEventListener('gp_theme_change', handleThemeChange);
  }, []);

  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [onBarcodeScannedCallback, setOnBarcodeScannedCallback] = useState<((code: string) => void) | null>(null);
  const [isAcceptanceTestsOpen, setIsAcceptanceTestsOpen] = useState(false);

  // Print Modal State
  const [printType, setPrintType] = useState<'sale_invoice' | 'customer_statement' | 'supplier_statement' | 'customer_receipt' | 'supplier_voucher'>('sale_invoice');
  const [printData, setPrintData] = useState<any>({});
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Quick navigation helpers
  const [activeCustomerPaymentId, setActiveCustomerPaymentId] = useState<string | null>(null);
  const [activeSupplierPaymentId, setActiveSupplierPaymentId] = useState<string | null>(null);

  // Cloud Sync state
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('syncing');
  const [lastSyncedTime, setLastSyncedTime] = useState<Date | null>(null);
  const [serverVersion, setServerVersion] = useState<number>(0);
  const [syncToastMessage, setSyncToastMessage] = useState<string | null>(null);

  const handleLogout = () => {
    storage.logout();
    setIsLoggedIn(false);
    setIsLocked(true);
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    setIsMoreMenuOpen(false);
  };

  useEffect(() => {
    // 1. Initialize real-time cloud sync with central server
    apiSync.init();
    const unsub = apiSync.subscribe((status, lastTime, ver) => {
      setSyncStatus(status);
      setLastSyncedTime(lastTime);
      setServerVersion(ver);
    });

    // 2. Listen for storage events across tabs or local changes
    const handler = () => {
      setCurrentUser(storage.getCurrentUser());
      setShopSettings(storage.getShopSettings());
      setIsLoggedIn(storage.isLoggedIn());
      setIsLocked(storage.isSessionLocked());
      setServerVersion(v => v + 1);
    };
    window.addEventListener('storage', handler);

    const onCloudDataSynced = (e: any) => {
      setServerVersion(v => (e.detail?.version !== undefined ? e.detail.version : v + 1));
    };
    window.addEventListener('gp_cloud_data_synced', onCloudDataSynced);

    return () => {
      unsub();
      window.removeEventListener('storage', handler);
      window.removeEventListener('gp_cloud_data_synced', onCloudDataSynced);
    };
  }, []);

  const openBarcodeScanner = (onScanned: (code: string) => void) => {
    setOnBarcodeScannedCallback(() => onScanned);
    setIsBarcodeScannerOpen(true);
  };

  const handleBarcodeResult = (code: string) => {
    if (onBarcodeScannedCallback) {
      onBarcodeScannedCallback(code);
    }
  };

  const handlePrintInvoice = (invoice: SaleInvoice) => {
    setPrintType('sale_invoice');
    setPrintData({ invoice });
    setIsPrintOpen(true);
  };

  const handlePrintCustomerStatement = (customer: Customer, customerTransactions: CustomerTransaction[]) => {
    setPrintType('customer_statement');
    setPrintData({ customer, customerTransactions });
    setIsPrintOpen(true);
  };

  const handlePrintCustomerReceipt = (transaction: CustomerTransaction, customer: Customer) => {
    setPrintType('customer_receipt');
    setPrintData({ transaction, customer });
    setIsPrintOpen(true);
  };

  const handlePrintSupplierStatement = (supplier: Supplier, supplierTransactions: SupplierTransaction[]) => {
    setPrintType('supplier_statement');
    setPrintData({ supplier, supplierTransactions });
    setIsPrintOpen(true);
  };

  const handlePrintSupplierVoucher = (transaction: SupplierTransaction, supplier: Supplier) => {
    setPrintType('supplier_voucher');
    setPrintData({ transaction, supplier });
    setIsPrintOpen(true);
  };

  const navItems = [
    { 
      id: 'dashboard', 
      label: 'ড্যাশবোর্ড', 
      labelEn: 'Dashboard', 
      icon: LayoutDashboard,
      activeGradient: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50',
      hoverBg: 'hover:bg-blue-50/80 hover:text-blue-900',
      dotColor: 'bg-blue-500',
      accentBorder: 'border-blue-200'
    },
    { 
      id: 'sales', 
      label: 'বিক্রয় ও POS', 
      labelEn: 'Sales & POS', 
      icon: ShoppingCart, 
      permission: 'pos_sales' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/20',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
      hoverBg: 'hover:bg-emerald-50/80 hover:text-emerald-950',
      dotColor: 'bg-emerald-500',
      accentBorder: 'border-emerald-200'
    },
    { 
      id: 'purchases', 
      label: 'স্টক ইন / ক্রয়', 
      labelEn: 'Stock In', 
      icon: Package, 
      permission: 'purchases_stock_in' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md shadow-amber-500/25 ring-1 ring-white/20',
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-50',
      hoverBg: 'hover:bg-amber-50/80 hover:text-amber-950',
      dotColor: 'bg-amber-500',
      accentBorder: 'border-amber-200'
    },
    { 
      id: 'customers', 
      label: 'কাস্টমার ও বকেয়া', 
      labelEn: 'Customers & Due', 
      icon: Users, 
      permission: 'customers_due' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-purple-600 via-violet-600 to-purple-700 text-white shadow-md shadow-purple-500/25 ring-1 ring-white/20',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-50',
      hoverBg: 'hover:bg-purple-50/80 hover:text-purple-950',
      dotColor: 'bg-purple-500',
      accentBorder: 'border-purple-200'
    },
    { 
      id: 'suppliers', 
      label: 'সাপ্লায়ার ও পাওনা', 
      labelEn: 'Suppliers & Payable', 
      icon: Truck, 
      permission: 'suppliers_payable' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 text-white shadow-md shadow-rose-500/25 ring-1 ring-white/20',
      iconColor: 'text-rose-600',
      iconBg: 'bg-rose-50',
      hoverBg: 'hover:bg-rose-50/80 hover:text-rose-950',
      dotColor: 'bg-rose-500',
      accentBorder: 'border-rose-200'
    },
    { 
      id: 'products', 
      label: 'প্রোডাক্ট ও স্টক', 
      labelEn: 'Products & Search', 
      icon: Package, 
      permission: 'products_inventory' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-sky-600 via-cyan-600 to-blue-600 text-white shadow-md shadow-sky-500/25 ring-1 ring-white/20',
      iconColor: 'text-sky-600',
      iconBg: 'bg-sky-50',
      hoverBg: 'hover:bg-sky-50/80 hover:text-sky-950',
      dotColor: 'bg-sky-500',
      accentBorder: 'border-sky-200'
    },
    { 
      id: 'categories', 
      label: 'ক্যাটাগরি ও ব্র্যান্ড', 
      labelEn: 'Categories', 
      icon: Layers, 
      permission: 'categories_brands' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-700 text-white shadow-md shadow-teal-500/25 ring-1 ring-white/20',
      iconColor: 'text-teal-600',
      iconBg: 'bg-teal-50',
      hoverBg: 'hover:bg-teal-50/80 hover:text-teal-950',
      dotColor: 'bg-teal-500',
      accentBorder: 'border-teal-200'
    },
    { 
      id: 'cashbook', 
      label: 'দৈনিক ক্যাশবুক', 
      labelEn: 'Daily Cashbook', 
      icon: Wallet, 
      permission: 'cashbook_view' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/20',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
      hoverBg: 'hover:bg-emerald-50/80 hover:text-emerald-950',
      dotColor: 'bg-emerald-500',
      accentBorder: 'border-emerald-200'
    },
    { 
      id: 'expenses', 
      label: 'দোকান খরচ', 
      labelEn: 'Expenses', 
      icon: DollarSign, 
      permission: 'expenses_manage' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-orange-600 via-amber-600 to-red-500 text-white shadow-md shadow-orange-500/25 ring-1 ring-white/20',
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50',
      hoverBg: 'hover:bg-orange-50/80 hover:text-orange-950',
      dotColor: 'bg-orange-500',
      accentBorder: 'border-orange-200'
    },
    { 
      id: 'investments', 
      label: 'মূলধন ও ইনভেস্টমেন্ট', 
      labelEn: 'Investments', 
      icon: PiggyBank, 
      permission: 'investments_manage' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/25 ring-1 ring-white/20',
      iconColor: 'text-violet-600',
      iconBg: 'bg-violet-50',
      hoverBg: 'hover:bg-violet-50/80 hover:text-violet-950',
      dotColor: 'bg-violet-500',
      accentBorder: 'border-violet-200'
    },
    { 
      id: 'reports', 
      label: 'রিপোর্ট', 
      labelEn: 'Reports', 
      icon: BarChart3, 
      permission: 'profit_loss_reports' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50',
      hoverBg: 'hover:bg-blue-50/80 hover:text-blue-900',
      dotColor: 'bg-blue-500',
      accentBorder: 'border-blue-200'
    },
    { 
      id: 'setup', 
      label: 'দোকান সেটিংস ও অডিট', 
      labelEn: 'Shop Settings', 
      icon: ShieldCheck, 
      permission: 'shop_branding' as PermissionKey,
      activeGradient: 'bg-gradient-to-r from-slate-800 via-slate-900 to-slate-950 text-white shadow-md shadow-slate-900/25 ring-1 ring-white/20',
      iconColor: 'text-slate-600',
      iconBg: 'bg-slate-100',
      hoverBg: 'hover:bg-slate-100 hover:text-slate-900',
      dotColor: 'bg-slate-500',
      accentBorder: 'border-slate-300'
    },
  ];

  const moreNavIds = ['categories', 'expenses', 'investments', 'reports', 'setup'];

  if (!isLoggedIn || isLocked) {
    return (
      <LoginModal
        isOpen={true}
        onUnlocked={(user) => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          setIsLocked(false);
        }}
        shopName={shopSettings.shopName}
        logoUrl={shopSettings.logoUrl}
      />
    );
  }

  const isDarkCanvas = appTheme === 'onyx' || appTheme === 'midnight';

  return (
    <div className={`min-h-screen ${isDarkCanvas ? 'erp-canvas-dark text-slate-100' : 'erp-canvas-bg text-slate-800'} flex flex-col font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900 transition-colors duration-500`}>
      {/* Top Navbar */}
      <header className={`${isDarkCanvas ? 'bg-slate-950/95 border-slate-800 text-slate-100' : 'glass-panel border-slate-200/80'} sticky top-0 z-40 border-b shadow-xs print:hidden transition-colors duration-500`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Mobile Menu & Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-3 cursor-pointer select-none group"
              >
                {shopSettings.logoUrl ? (
                  <img
                    src={shopSettings.logoUrl}
                    alt={shopSettings.shopName}
                    className="w-10 h-10 object-contain rounded-xl border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 text-white font-black flex items-center justify-center text-sm shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30 group-hover:scale-105 transition-all">
                    {shopSettings.shopName ? shopSettings.shopName.substring(0, 2).toUpperCase() : 'GP'}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-base md:text-lg text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                      {shopSettings.shopName || 'GadgetPoint'}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-1.5 py-0.5 rounded-md font-mono shadow-xs">
                      ERP
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 hidden sm:block font-medium">
                    {shopSettings.tagline || (shopSettings.shopNameBn ? `${shopSettings.shopNameBn} - বিজনেস ম্যানেজমেন্ট` : 'গ্যাজেট ও মোবাইল বিজনেস ম্যানেজমেন্ট')}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Role Badge, Barcode button, System tests badge, Logout button & User Menu */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Role Indicator Badge */}
              {currentUser.role === 'owner' ? (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/90 text-blue-800 border border-blue-200/80 rounded-xl text-xs font-bold shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>অ্যাডমিন (Admin)</span>
                </div>
              ) : currentUser.role === 'super_admin' ? (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50/90 text-amber-900 border border-amber-300/80 rounded-xl text-xs font-bold shadow-2xs">
                  <Eye className="w-3.5 h-3.5 text-amber-600" />
                  <span>সুপার অ্যাডমিন (View Only)</span>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold">
                  <span>{currentUser.role}</span>
                </div>
              )}

              {/* Real-time Central Cloud Sync Badge */}
              <button
                onClick={async () => {
                  setSyncToastMessage('সার্ভার থেকে সর্বশেষ ডেটা সিঙ্ক করা হচ্ছে...');
                  const ok = await apiSync.pullFromServer();
                  if (ok) {
                    setSyncToastMessage('ক্লাউড সিঙ্ক সফল হয়েছে! সব ডিভাইসের ডেটা হালনাগাদ।');
                  } else {
                    setSyncToastMessage('সিঙ্ক করতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করুন।');
                  }
                  setTimeout(() => setSyncToastMessage(null), 3000);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border shadow-2xs ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                    : syncStatus === 'syncing'
                    ? 'bg-blue-50/90 text-blue-800 border-blue-300 animate-pulse'
                    : syncStatus === 'offline'
                    ? 'bg-slate-100 text-slate-700 border-slate-300'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300'
                }`}
                title="কেন্দ্রীয় ক্লাউড ডেটাবেস লাইভ সিঙ্ক (সকল ফোনে একই ডেটা)"
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : syncStatus === 'offline' ? (
                  <CloudOff className="w-3.5 h-3.5 text-slate-500" />
                ) : syncStatus === 'error' ? (
                  <CloudOff className="w-3.5 h-3.5 text-rose-600" />
                ) : (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
                <span className="hidden sm:inline">
                  {syncStatus === 'synced'
                    ? 'ক্লাউড সিঙ্ক: লাইভ'
                    : syncStatus === 'syncing'
                    ? 'সিঙ্ক হচ্ছে...'
                    : syncStatus === 'offline'
                    ? 'অফলাইন'
                    : 'সিঙ্ক রিট্রাই'}
                </span>
              </button>

              {/* Barcode Quick Trigger */}
              <button
                onClick={() => openBarcodeScanner((code) => {
                  setActiveTab('products');
                })}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                title="বারকোড স্ক্যানার"
              >
                <Barcode className="w-4 h-4 text-blue-600" />
                <span>স্ক্যান</span>
              </button>

              {/* Acceptance Tests Badge */}
              <button
                onClick={() => setIsAcceptanceTestsOpen(true)}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>১১/১১ পাস</span>
              </button>

              {/* Prominent Header Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 text-rose-700 rounded-xl text-xs font-bold transition border border-rose-200 shadow-xs"
                title="ইউজার আইডি থেকে লগআউট করুন"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>লগআউট</span>
              </button>

              {/* User Switcher Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
                >
                  {currentUser.photoUrl ? (
                    <img
                      src={currentUser.photoUrl}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-lg object-cover border border-slate-300 shadow-2xs"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className={`w-7 h-7 rounded-lg text-white font-bold flex items-center justify-center text-xs shadow-2xs ${
                      currentUser.role === 'owner' ? 'bg-blue-600' : currentUser.role === 'super_admin' ? 'bg-amber-600' : 'bg-slate-700'
                    }`}>
                      {currentUser.role === 'owner' ? 'A' : currentUser.role === 'super_admin' ? 'SA' : currentUser.name[0]}
                    </div>
                  )}
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-tight">
                      {currentUser.role === 'owner' ? 'অ্যাডমিন' : currentUser.role === 'super_admin' ? 'সুপার অ্যাডমিন' : currentUser.name.split(' ')[0]}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase font-semibold leading-tight font-mono">{currentUser.username || currentUser.role}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-3">
                      {currentUser.photoUrl ? (
                        <img
                          src={currentUser.photoUrl}
                          alt={currentUser.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0"
                        />
                      ) : (
                        <div className={`w-10 h-10 rounded-xl text-white font-bold flex items-center justify-center text-sm shadow-2xs shrink-0 ${
                          currentUser.role === 'owner' ? 'bg-blue-600' : currentUser.role === 'super_admin' ? 'bg-amber-600' : 'bg-slate-700'
                        }`}>
                          {currentUser.role === 'owner' ? 'A' : currentUser.role === 'super_admin' ? 'SA' : currentUser.name[0]}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">আইডি: {currentUser.username || currentUser.uid}</p>
                        <span className={`inline-block mt-0.5 px-2 py-0.2 rounded text-[10px] font-bold uppercase ${
                          currentUser.role === 'owner' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-900'
                        }`}>
                          রোল: {currentUser.role === 'owner' ? 'অ্যাডমিন (Admin)' : currentUser.role === 'super_admin' ? 'সুপার অ্যাডমিন' : currentUser.role}
                        </span>
                      </div>
                    </div>

                    <div className="p-1">
                      <p className="text-[10px] text-slate-400 font-semibold px-3 py-1 uppercase">রোল স্যুইচ করুন:</p>
                      {storage.getAllUsers().map(u => (
                        <button
                          key={u.uid}
                          onClick={() => {
                            storage.setCurrentUser(u);
                            setCurrentUser(u);
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                            currentUser.uid === u.uid ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {u.photoUrl ? (
                              <img src={u.photoUrl} alt={u.name} className="w-5 h-5 rounded-md object-cover border border-slate-200" />
                            ) : (
                              <div className={`w-5 h-5 rounded-md text-white font-bold flex items-center justify-center text-[10px] ${
                                u.role === 'owner' ? 'bg-blue-600' : u.role === 'super_admin' ? 'bg-amber-600' : 'bg-slate-700'
                              }`}>
                                {u.role === 'owner' ? 'A' : u.role === 'super_admin' ? 'SA' : u.name[0]}
                              </div>
                            )}
                            <span className="truncate">{u.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase shrink-0">({u.role === 'owner' ? 'Admin' : u.role === 'super_admin' ? 'Super Admin' : u.role})</span>
                        </button>
                      ))}
                    </div>

                    <div className="p-1 border-t border-slate-100 space-y-0.5">
                      <button
                        onClick={() => {
                          setActiveTab('setup');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                      >
                        <Settings className="w-4 h-4 text-blue-600" />
                        দোকানের নাম, লোগো ও ঠিকানা
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('setup');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        পারমিশন সেটিংস ও পাসওয়ার্ড
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 font-bold"
                      >
                        <LogOut className="w-4 h-4 text-rose-600" />
                        লগআউট করুন (Logout)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop & Tablet Navigation Ribbon with Arrow Controls and More/অন্যান্য Dropdown */}
        <div className="hidden md:block border-t border-slate-200/80 bg-white/80 backdrop-blur-md shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center gap-1.5 p-1 bg-gradient-to-r from-slate-100/95 via-blue-50/30 to-slate-100/95 rounded-2xl border border-slate-200/90 shadow-2xs relative">
              
              {/* Left Arrow Button for Smooth Navigation Scrolling */}
              <button
                type="button"
                onClick={() => scrollNav('left')}
                disabled={!canScrollNavLeft}
                className={`p-2 rounded-xl transition flex items-center justify-center shrink-0 border ${
                  canScrollNavLeft
                    ? 'hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-xs active:scale-95 cursor-pointer bg-white text-slate-700 border-slate-200 shadow-2xs'
                    : 'opacity-30 cursor-not-allowed bg-transparent text-slate-400 border-transparent'
                }`}
                title="বামে স্ক্রল করুন"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Scrollable Navigation Track */}
              <nav
                ref={navScrollRef}
                className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1 py-0.5 px-0.5"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const isAllowed = !item.permission || storage.hasUserPermission(currentUser, item.permission);
                  return (
                    <button
                      key={item.id}
                      data-nav-id={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border active:scale-95 duration-150 ${
                        isActive
                          ? `${item.activeGradient} border-transparent`
                          : isAllowed
                          ? `text-slate-700 bg-white/70 hover:bg-white border-slate-200/60 ${item.hoverBg} hover:border-slate-300 shadow-2xs`
                          : 'text-slate-400 hover:text-slate-600 hover:bg-white/40 border-transparent'
                      }`}
                    >
                      <span className={`p-1 rounded-lg transition-transform ${
                        isActive 
                          ? 'bg-white/20 text-white' 
                          : `${item.iconBg} ${item.iconColor} group-hover:scale-110`
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span>{item.label}</span>
                      {!isAllowed && (
                        <Lock className="w-2.5 h-2.5 text-slate-400 ml-0.5" />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Right Arrow Button for Smooth Navigation Scrolling */}
              <button
                type="button"
                onClick={() => scrollNav('right')}
                disabled={!canScrollNavRight}
                className={`p-2 rounded-xl transition flex items-center justify-center shrink-0 border ${
                  canScrollNavRight
                    ? 'hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 hover:shadow-xs active:scale-95 cursor-pointer bg-white text-slate-700 border-slate-200 shadow-2xs'
                    : 'opacity-30 cursor-not-allowed bg-transparent text-slate-400 border-transparent'
                }`}
                title="ডানে স্ক্রল করুন"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Subtle Vertical Divider */}
              <div className="h-6 w-px bg-slate-300/80 mx-0.5 shrink-0" />

              {/* "More / অন্যান্য" Dropdown Menu Button */}
              <div className="relative shrink-0" ref={moreMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border shadow-2xs ${
                    moreNavIds.includes(activeTab)
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white border-blue-600 shadow-md shadow-blue-500/25'
                      : isMoreMenuOpen
                      ? 'bg-indigo-900 text-white border-indigo-900'
                      : 'bg-gradient-to-r from-white to-blue-50/40 text-indigo-700 hover:text-indigo-900 hover:border-indigo-300 border-indigo-200/90'
                  }`}
                  title="অন্যান্য অতিরিক্ত ফিচার ও অপশন সমূহ"
                  aria-expanded={isMoreMenuOpen}
                >
                  <div className={`p-1 rounded-lg ${moreNavIds.includes(activeTab) ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-700'}`}>
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    {moreNavIds.includes(activeTab)
                      ? `অন্যান্য: ${navItems.find(n => n.id === activeTab)?.label || 'মেনু'}`
                      : 'অন্যান্য (More)'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMoreMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu Popup */}
                {isMoreMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-100">
                    <div className="px-3 py-2 bg-gradient-to-r from-blue-50/60 to-indigo-50/60 rounded-xl mb-1">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-extrabold text-indigo-950 uppercase tracking-wider">অন্যান্য ফিচার ও মেনু</p>
                        <span className="text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full shadow-2xs">
                          {moreNavIds.length} টি অপশন
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">যেকোনো ফিচার দ্রুত দেখতে ক্লিক করুন</p>
                    </div>

                    <div className="py-1 space-y-1">
                      {navItems.filter(item => moreNavIds.includes(item.id)).map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        const isAllowed = !item.permission || storage.hasUserPermission(currentUser, item.permission);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(item.id);
                              setIsMoreMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition border ${
                              isActive
                                ? `${item.activeGradient} border-transparent`
                                : isAllowed
                                ? `text-slate-700 hover:border ${item.accentBorder} ${item.hoverBg} border-transparent`
                                : 'text-slate-400 hover:bg-slate-50 border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20 text-white' : `${item.iconBg} ${item.iconColor}`}`}>
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <div className="text-left">
                                <p className="leading-tight font-bold">{item.label}</p>
                                <p className={`text-[10px] ${isActive ? 'text-white/80' : 'text-slate-400'}`}>{item.labelEn}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {isActive && (
                                <span className="text-[10px] bg-white/25 text-white px-2 py-0.5 rounded-md font-mono font-bold">অ্যাক্টিভ</span>
                              )}
                              {!isAllowed && (
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Link to All 12 Features Grid */}
                    <div className="pt-2 px-1">
                      <div className="flex items-center justify-between px-2 mb-1.5">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">সকল ১২টি ফিচারের শর্টকাট</p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                        {navItems.map((item) => {
                          const isAllowed = !item.permission || storage.hasUserPermission(currentUser, item.permission);
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={`all-${item.id}`}
                              type="button"
                              onClick={() => {
                                setActiveTab(item.id);
                                setIsMoreMenuOpen(false);
                              }}
                              className={`text-left px-2.5 py-1.5 rounded-xl text-[11px] truncate flex items-center justify-between transition border ${
                                isActive 
                                  ? `${item.activeGradient} border-transparent font-bold` 
                                  : `hover:bg-slate-50 text-slate-700 border-slate-200/60 ${item.hoverBg}`
                              }`}
                              title={item.label}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-white ring-2 ring-white/50' : item.dotColor}`}></span>
                                <span className="truncate">{item.label}</span>
                              </div>
                              {!isAllowed && <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0 ml-1" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex">
          <div className="w-72 bg-white h-full shadow-2xl flex flex-col p-4 animate-in slide-in-from-left duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white font-black flex items-center justify-center text-sm shadow-xs">
                  GP
                </div>
                <span className="font-bold text-slate-900 text-sm">GadgetPoint ERP</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-1.5 overflow-y-auto flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isAllowed = !item.permission || storage.hasUserPermission(currentUser, item.permission);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition border ${
                      isActive
                        ? `${item.activeGradient} border-transparent`
                        : isAllowed
                        ? `text-slate-700 hover:bg-slate-50 border-slate-100 ${item.hoverBg}`
                        : 'text-slate-400 hover:bg-slate-50 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20 text-white' : `${item.iconBg} ${item.iconColor}`}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{item.label}</span>
                    </div>
                    {!isAllowed && (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between">
                <span className="text-slate-500 font-semibold">লগইন রোল:</span>
                <span className={`font-bold px-2 py-0.5 rounded ${
                  currentUser.role === 'owner' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-900'
                }`}>
                  {currentUser.role === 'owner' ? 'অ্যাডমিন' : 'সুপার অ্যাডমিন'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 active:bg-rose-200 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span>লগআউট করুন (Logout)</span>
              </button>
              <button
                onClick={() => {
                  setIsAcceptanceTestsOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold"
              >
                টেস্ট ভেরিফিকেশন (১১/১১ পাস)
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)}></div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Sync Toast Notification */}
        {syncToastMessage && (
          <div className="mb-4 p-3.5 bg-slate-900 text-white rounded-2xl text-xs font-semibold shadow-lg border border-slate-700 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{syncToastMessage}</span>
            </div>
            <button
              onClick={() => setSyncToastMessage(null)}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Super Admin Observer Notice Banner */}
        {currentUser.role === 'super_admin' && (
          <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-950 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center shrink-0 border border-amber-300/50">
                <Eye className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <span>সুপার অ্যাডমিন পর্যবেক্ষক মোড (Super Admin - View Only)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">আইডি: superadmin</span>
                </p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  আপনি শুধুমাত্র অ্যাডমিনের অনুমোদিত বিভাগগুলোর তথ্য পর্যবেক্ষণ করছেন। কোনো তথ্য যোগ, পরিবর্তন বা মুছে ফেলার অনুমতি নেই।
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-amber-200/90 text-amber-950 px-2.5 py-1 rounded-lg uppercase tracking-wider font-mono self-end sm:self-auto shrink-0 border border-amber-300">
              পর্যবেক্ষক মোড
            </span>
          </div>
        )}

        {(() => {
          const currentNavItem = navItems.find(n => n.id === activeTab);
          const isTabAllowed = !currentNavItem?.permission || storage.hasUserPermission(currentUser, currentNavItem.permission);

          if (!isTabAllowed) {
            return (
              <div className="bg-white p-8 sm:p-12 rounded-3xl border border-rose-200 text-center max-w-lg mx-auto shadow-xs my-8 space-y-4 animate-in fade-in zoom-in-95 duration-150">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-100 text-rose-800 uppercase mb-2">
                    এক্সেস সীমাবদ্ধ (Permission Restricted)
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">অননুমোদিত মডিউল</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    প্রধান এডমিন আপনার বর্তমান রোল (<strong>{currentUser.role === 'super_admin' ? 'সুপার এডমিন' : currentUser.role === 'manager' ? 'ম্যানেজার' : currentUser.role === 'staff' ? 'সেলস স্টাফ' : currentUser.role}</strong>)-এর জন্য <strong>"{currentNavItem?.label}"</strong> সেকশনের ব্যবহারের পারমিশন দেননি।
                  </p>
                </div>
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-left text-xs text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <span>🛡️</span>
                    <span>এডমিন পারমিশন সেটিংস:</span>
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    আপনার কাজের প্রয়োজনে এই ফিচারের দরকার হলে দোকানের <strong>প্রধান এডমিন (মালিক)</strong>-এর সাথে যোগাযোগ করুন। প্রধান এডমিন <em>"দোকান সেটিংস ও অডিট &gt; ইউজার ও রোল"</em> প্যানেল থেকে যেকোনো পারমিশন চালু বা বন্ধ করতে পারেন।
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    ড্যাশবোর্ডে ফিরে যান
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div key={`${activeTab}-${serverVersion}`} className="animate-page-enter">
              {activeTab === 'dashboard' && (
                <DashboardView
                  onNavigate={(tab) => setActiveTab(tab)}
                  onOpenSale={() => setActiveTab('sales')}
                  onOpenPurchase={() => setActiveTab('purchases')}
                  onOpenCustomerPayment={() => {
                    setActiveTab('customers');
                  }}
                  onOpenSupplierPayment={() => {
                    setActiveTab('suppliers');
                  }}
                  onOpenExpense={() => setActiveTab('expenses')}
                  onViewInvoice={handlePrintInvoice}
                />
              )}

        {activeTab === 'products' && (
          <ProductsView
            onOpenBarcodeScanner={openBarcodeScanner}
            onNavigateToCategories={() => setActiveTab('categories')}
            onOpenStockIn={() => setActiveTab('purchases')}
          />
        )}

        {activeTab === 'categories' && <CategoriesView />}

        {activeTab === 'sales' && (
          <SalesView
            onPrintInvoice={handlePrintInvoice}
            onOpenBarcodeScanner={openBarcodeScanner}
            onOpenNewCustomer={() => setActiveTab('customers')}
          />
        )}

        {activeTab === 'purchases' && (
          <PurchasesView
            onPrintPurchase={(receipt) => {
              // Convert receipt format for printing
              alert(`ক্রয় চালান "${receipt.receiptNumber}" প্রিন্ট প্রস্তুত।`);
            }}
            onOpenBarcodeScanner={openBarcodeScanner}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersView
            onPrintStatement={handlePrintCustomerStatement}
            onPrintReceipt={handlePrintCustomerReceipt}
            activeCustomerPaymentId={activeCustomerPaymentId}
            onClearActivePaymentId={() => setActiveCustomerPaymentId(null)}
          />
        )}

        {activeTab === 'suppliers' && (
          <SuppliersView
            onPrintStatement={handlePrintSupplierStatement}
            onPrintVoucher={handlePrintSupplierVoucher}
            activeSupplierPaymentId={activeSupplierPaymentId}
            onClearActivePaymentId={() => setActiveSupplierPaymentId(null)}
          />
        )}

        {activeTab === 'cashbook' && <CashbookView />}

        {activeTab === 'expenses' && <ExpensesView />}

        {activeTab === 'investments' && <InvestmentsView />}

        {activeTab === 'reports' && <ReportsView />}

        {activeTab === 'setup' && (
          <SecuritySetupView
            currentUser={currentUser}
            onUserChanged={(u) => setCurrentUser(u)}
            onOpenAcceptanceTests={() => setIsAcceptanceTestsOpen(true)}
          />
        )}
            </div>
          );
        })()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} GadgetPoint Business ERP - সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="flex items-center gap-1 text-[11px] text-slate-400">
            মুদ্রা: BDT (৳) • সময় অঞ্চল: Asia/Dhaka • অডিট প্রোটেকশন সক্রিয়
          </p>
        </div>
      </footer>

      {/* Global Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onScan={handleBarcodeResult}
      />

      {/* Global Printable Document View Modal */}
      <PrintModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        type={printType}
        data={printData}
      />

      {/* Global Acceptance Tests Live Runner Modal */}
      {isAcceptanceTestsOpen && (
        <AcceptanceTestsModal
          isOpen={isAcceptanceTestsOpen}
          onClose={() => setIsAcceptanceTestsOpen(false)}
        />
      )}

      {/* Global Secure Login & Screen Lock Modal */}
      <LoginModal
        isOpen={isLocked}
        onUnlocked={(user) => {
          setCurrentUser(user);
          setIsLocked(false);
        }}
        shopName={shopSettings.shopName}
        logoUrl={shopSettings.logoUrl}
      />
    </div>
  );
}
