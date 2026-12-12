import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  Users, 
  Truck, 
  Package, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  Receipt, 
  ShoppingCart, 
  PlusCircle, 
  Layers,
  PiggyBank,
  Landmark,
  Smartphone,
  Coins, 
  Store,
  ChevronRight,
  Palette,
  Type,
  Sparkles,
  Check
} from 'lucide-react';
import { storage } from '../services/storage';
import { formatBDT, formatDateDhaka } from '../utils/formatters';
import { SaleInvoice } from '../types';

export type DashboardBgTheme = 'executive' | 'onyx' | 'emerald' | 'titanium';
export type DashboardFontStyle = 'modern' | 'classic' | 'compact';

export interface ThemeConfig {
  name: string;
  badge: string;
  isDark: boolean;
  wrapperClass: string;
  orb1Class: string;
  orb2Class: string;
  orb3Class: string;
  bannerGradient: string;
  bannerBorder: string;
  cardBg: string;
  cardBorder: string;
  textHeading: string;
  textBody: string;
  textMuted: string;
  subCardBg: string;
  subCardBorder: string;
}

export const THEME_CONFIGS: Record<DashboardBgTheme, ThemeConfig> = {
  executive: {
    name: 'কর্পোরেট স্যাফায়ার (Corporate Sapphire Slate)',
    badge: '🏢 কর্পোরেট স্যুট',
    isDark: false,
    wrapperClass: 'bg-gradient-to-br from-slate-100/90 via-indigo-50/50 to-blue-50/70 border border-slate-200/90 shadow-xl shadow-slate-300/20',
    orb1Class: 'bg-indigo-500/15',
    orb2Class: 'bg-blue-500/15',
    orb3Class: 'bg-slate-400/20',
    bannerGradient: 'bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950',
    bannerBorder: 'border-indigo-900/60 shadow-2xl',
    cardBg: 'bg-white/95 backdrop-blur-md',
    cardBorder: 'border-slate-200/90',
    textHeading: 'text-slate-900',
    textBody: 'text-slate-700',
    textMuted: 'text-slate-500',
    subCardBg: 'bg-slate-50/80',
    subCardBorder: 'border-slate-200/70',
  },
  onyx: {
    name: 'রয়্যাল ওনিক্স ব্ল্যাক (Royal Onyx Executive Dark)',
    badge: '💎 ওনিক্স ডার্ক',
    isDark: true,
    wrapperClass: 'bg-gradient-to-br from-[#080d1a] via-[#0b1224] to-[#0f172a] border border-indigo-500/30 shadow-2xl shadow-black/60',
    orb1Class: 'bg-purple-600/30',
    orb2Class: 'bg-blue-600/30',
    orb3Class: 'bg-emerald-500/20',
    bannerGradient: 'bg-gradient-to-r from-black via-slate-950 to-indigo-950',
    bannerBorder: 'border-white/15 shadow-2xl',
    cardBg: 'bg-slate-900/90 backdrop-blur-md',
    cardBorder: 'border-slate-800/90',
    textHeading: 'text-white',
    textBody: 'text-slate-200',
    textMuted: 'text-slate-400',
    subCardBg: 'bg-slate-800/70',
    subCardBorder: 'border-slate-700/80',
  },
  emerald: {
    name: 'সুইস এমারেল্ড ওয়েলথ (Swiss Emerald Fintech)',
    badge: '🌿 সুইস এমারেল্ড',
    isDark: false,
    wrapperClass: 'bg-gradient-to-br from-emerald-50/90 via-teal-50/40 to-slate-50/80 border border-emerald-200/90 shadow-xl shadow-emerald-500/5',
    orb1Class: 'bg-emerald-500/20',
    orb2Class: 'bg-teal-500/20',
    orb3Class: 'bg-blue-500/15',
    bannerGradient: 'bg-gradient-to-r from-slate-950 via-emerald-950 to-teal-950',
    bannerBorder: 'border-emerald-900/60 shadow-2xl',
    cardBg: 'bg-white/95 backdrop-blur-md',
    cardBorder: 'border-emerald-100',
    textHeading: 'text-slate-900',
    textBody: 'text-slate-700',
    textMuted: 'text-slate-500',
    subCardBg: 'bg-emerald-50/50',
    subCardBorder: 'border-emerald-200/70',
  },
  titanium: {
    name: 'ইম্পেরিয়াল টাইটানিয়াম গোল্ড (Imperial Titanium & Gold)',
    badge: '⚜️ টাইটানিয়াম গোল্ড',
    isDark: false,
    wrapperClass: 'bg-gradient-to-br from-amber-50/80 via-stone-50/60 to-orange-50/50 border border-amber-200/80 shadow-xl shadow-amber-500/5',
    orb1Class: 'bg-amber-500/20',
    orb2Class: 'bg-rose-500/15',
    orb3Class: 'bg-orange-500/15',
    bannerGradient: 'bg-gradient-to-r from-slate-950 via-stone-900 to-amber-950',
    bannerBorder: 'border-amber-900/60 shadow-2xl',
    cardBg: 'bg-white/95 backdrop-blur-md',
    cardBorder: 'border-amber-200/70',
    textHeading: 'text-slate-900',
    textBody: 'text-slate-700',
    textMuted: 'text-slate-500',
    subCardBg: 'bg-amber-50/40',
    subCardBorder: 'border-amber-200/60',
  },
};

export const FONT_CONFIGS: Record<DashboardFontStyle, {
  name: string;
  badge: string;
  fontClass: string;
  description: string;
}> = {
  modern: {
    name: 'মডার্ন কর্পোরেট (Plus Jakarta & Noto Bengali)',
    badge: '⚡ মডার্ন স্যান্স',
    fontClass: 'font-sans',
    description: 'আধুনিক জ্যামিতিক ও ক্রিস্প ডিজাইন',
  },
  classic: {
    name: 'মার্জিত ক্লাসিক (Hind Siliguri & Inter)',
    badge: '🖋️ ক্লাসিক বেঙ্গলি',
    fontClass: 'font-bengali',
    description: 'মসৃণ বাংলা ক্যালিগ্রাফি স্টাইল',
  },
  compact: {
    name: 'ডাটা ফোকাস ফিন্যান্সিয়াল (JetBrains & Tabular)',
    badge: '📊 ডাটা ফোকাস',
    fontClass: 'font-financial-num',
    description: 'সংখ্যা ও হিসাবের সর্বাধিক নির্ভুল দৃশ্যমানতা',
  },
};

// Animated Rolling Counter Component with tabular numerals
const AnimatedCounter: React.FC<{ value: number; prefix?: string; isCurrency?: boolean }> = ({ 
  value, 
  prefix = '', 
  isCurrency = true 
}) => {
  const [displayValue, setDisplayValue] = useState<number>(0);
  const prevValueRef = useRef<number>(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startVal = prevValueRef.current;
    const endVal = value;
    const duration = 450; // ms

    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        prevValueRef.current = endVal;
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [value]);

  if (isCurrency) {
    return <span className="tabular-nums font-financial-num">{prefix}{formatBDT(displayValue)}</span>;
  }
  return <span className="tabular-nums font-financial-num">{prefix}{displayValue.toLocaleString('en-US')}</span>;
};

interface Props {
  onNavigate: (tab: string) => void;
  onOpenSale: () => void;
  onOpenPurchase: () => void;
  onOpenCustomerPayment: () => void;
  onOpenSupplierPayment: () => void;
  onOpenExpense: () => void;
  onViewInvoice: (inv: SaleInvoice) => void;
}

export const DashboardView: React.FC<Props> = ({
  onNavigate,
  onOpenSale,
  onOpenPurchase,
  onOpenCustomerPayment,
  onOpenSupplierPayment,
  onOpenExpense,
  onViewInvoice,
}) => {
  const [selectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const stats = storage.getDashboardStats(selectedDate);
  const liquidBreakdown = storage.getLiquidBalanceBreakdown();
  const investments = storage.getInvestments();
  const totalInvestment = investments.reduce((acc, i) => acc + i.amount, 0);
  const shopSettings = storage.getShopSettings();
  const recentSales = storage.getSaleInvoices().slice(0, 5);
  const lowStockProducts = storage.getProducts().filter(p => p.stock <= p.lowStockThreshold);

  // Background Theme State
  const [bgTheme, setBgTheme] = useState<DashboardBgTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gp_dashboard_bg_theme') as string;
      if (saved === 'aurora') return 'executive';
      if (saved === 'midnight') return 'onyx';
      if (saved === 'sunset') return 'titanium';
      if (saved && (THEME_CONFIGS as any)[saved]) return saved as DashboardBgTheme;
    }
    return 'executive';
  });

  // Font Matching State
  const [fontStyle, setFontStyle] = useState<DashboardFontStyle>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gp_dashboard_font_style') as DashboardFontStyle;
      if (saved && FONT_CONFIGS[saved]) return saved;
    }
    return 'modern';
  });

  const handleSelectTheme = (theme: DashboardBgTheme) => {
    setBgTheme(theme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_dashboard_bg_theme', theme);
      window.dispatchEvent(new CustomEvent('gp_theme_change', { 
        detail: { theme, isDark: THEME_CONFIGS[theme].isDark } 
      }));
    }
  };

  const handleSelectFont = (font: DashboardFontStyle) => {
    setFontStyle(font);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_dashboard_font_style', font);
    }
  };

  const currentTheme = THEME_CONFIGS[bgTheme];
  const currentFont = FONT_CONFIGS[fontStyle];

  return (
    <div className={`relative overflow-hidden transition-all duration-500 rounded-3xl p-3 sm:p-6 space-y-6 ${currentTheme.wrapperClass} ${currentFont.fontClass}`}>
      {/* Dynamic Ambient Background Glows */}
      <div className={`absolute -right-24 -top-24 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${currentTheme.orb1Class}`}></div>
      <div className={`absolute -left-24 top-1/3 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${currentTheme.orb2Class}`}></div>
      <div className={`absolute right-1/4 -bottom-24 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${currentTheme.orb3Class}`}></div>

      <div className="relative z-10 space-y-6">
        {/* Top Banner & Quick Actions with Floating Ambient Light */}
        <div className={`${currentTheme.bannerGradient} rounded-3xl p-6 md:p-7 text-white shadow-xl relative overflow-hidden border ${currentTheme.bannerBorder}`}>
          <div className="absolute -right-10 -top-10 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none animate-float-slow"></div>
          <div className="absolute left-1/3 -bottom-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none animate-float-reverse"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/30 to-indigo-500/30 border border-blue-400/30 text-blue-200 text-xs font-semibold backdrop-blur-md shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400"></span>
                  আজকের হিসাব ও লাইভ ড্যাশবোর্ড ({formatDateDhaka(selectedDate)})
                </div>

                {/* Professional Theme Switcher */}
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-inner">
                  <Palette className="w-3.5 h-3.5 text-indigo-300" />
                  <span className="text-[10px] font-bold text-white/80 hidden sm:inline mr-1">ব্যাকগ্রাউন্ড:</span>
                  {(Object.keys(THEME_CONFIGS) as DashboardBgTheme[]).map((themeKey) => {
                    const t = THEME_CONFIGS[themeKey];
                    const isSelected = bgTheme === themeKey;
                    return (
                      <button
                        key={themeKey}
                        type="button"
                        onClick={() => handleSelectTheme(themeKey)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-blue-500 via-indigo-600 to-indigo-700 text-white shadow-sm scale-105 ring-1 ring-white/60'
                            : 'text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                        title={`থিম: ${t.name}`}
                      >
                        {t.badge}
                      </button>
                    );
                  })}
                </div>

                {/* Font Matching Switcher */}
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-inner">
                  <Type className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-[10px] font-bold text-white/80 hidden sm:inline mr-1">ফন্ট ম্যাচিং:</span>
                  {(Object.keys(FONT_CONFIGS) as DashboardFontStyle[]).map((fontKey) => {
                    const f = FONT_CONFIGS[fontKey];
                    const isSelected = fontStyle === fontKey;
                    return (
                      <button
                        key={fontKey}
                        type="button"
                        onClick={() => handleSelectFont(fontKey)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm scale-105 ring-1 ring-white/60'
                            : 'text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                        title={f.description}
                      >
                        {f.badge}
                      </button>
                    );
                  })}
                </div>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-50 to-indigo-100 bg-clip-text text-transparent">
                {shopSettings.shopName || 'GadgetPoint'} {shopSettings.shopNameBn ? `(${shopSettings.shopNameBn})` : 'ERP'}
              </h1>
              <p className="text-blue-200/90 text-xs md:text-sm mt-1 max-w-xl font-medium leading-relaxed">
                {shopSettings.tagline || 'কাস্টমার বকেয়া, সাপ্লায়ার পাওনা, রিয়েলটাইম স্টক এবং ক্যাশবুক স্বয়ংক্রিয়ভাবে পরিচালিত হচ্ছে।'}
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={onOpenSale}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition transform active:scale-95"
              >
                <ShoppingCart className="w-4 h-4" />
                নতুন বিক্রি (POS)
              </button>
              <button
                onClick={onOpenPurchase}
                className="px-4 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-950/40 border border-blue-400/30 transition transform active:scale-95"
              >
                <Package className="w-4 h-4" />
                মাল ক্রয় / স্টক ইন
              </button>
              <button
                onClick={onOpenCustomerPayment}
                className="px-3.5 py-2.5 bg-gradient-to-r from-purple-600 via-violet-600 to-purple-700 hover:from-purple-500 hover:to-violet-500 text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-lg shadow-purple-950/40 border border-purple-400/30 transition transform active:scale-95"
              >
                <ArrowDownLeft className="w-4 h-4 text-purple-200" />
                বকেয়া আদায়
              </button>
              <button
                onClick={onOpenSupplierPayment}
                className="px-3.5 py-2.5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 shadow-lg shadow-amber-950/40 border border-amber-400/30 transition transform active:scale-95"
              >
                <ArrowUpRight className="w-4 h-4 text-amber-200" />
                সাপ্লায়ার পেমেন্ট
              </button>
            </div>
          </div>
        </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Today's Sales */}
        <div className={`${currentTheme.cardBg} p-5 rounded-2xl border-t-4 border-t-blue-500 border-x border-b ${currentTheme.cardBorder} shadow-2xs hover:shadow-md hover:border-blue-400 card-hover-effect`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-blue-400' : 'text-blue-900'}`}>
              আজকের মোট বিক্রি
            </span>
            <div className={`p-2.5 rounded-xl shadow-2xs ${currentTheme.isDark ? 'bg-blue-950/60 text-blue-400 border border-blue-800/60' : 'bg-blue-100 text-blue-700'}`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black ${currentTheme.textHeading} font-financial-num`}>
            <AnimatedCounter value={stats.salesToday} />
          </div>
          <div className="text-xs mt-2 flex items-center gap-1.5 flex-wrap">
            <span className={`${currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-700'} font-bold`}>
              নগদ: {formatBDT(stats.salesCashReceivedToday)}
            </span>
            <span className={currentTheme.textMuted}>•</span>
            <span className={`${currentTheme.isDark ? 'text-rose-400' : 'text-rose-600'} font-bold`}>
              বাকি: {formatBDT(stats.salesToday - stats.salesCashReceivedToday)}
            </span>
          </div>
        </div>

        {/* Today's Profit & Loss (লাভ-ক্ষতি) */}
        <div 
          onClick={() => {
            if (storage.getCurrentUser().role !== 'staff') {
              onNavigate('reports');
            }
          }}
          className={`p-5 rounded-2xl border-x border-b shadow-2xs card-hover-effect cursor-pointer ${
            storage.getCurrentUser().role === 'staff'
              ? `${currentTheme.cardBg} border-t-4 border-t-slate-400 ${currentTheme.cardBorder} cursor-not-allowed`
              : stats.todayIsProfit
                ? `${currentTheme.cardBg} border-t-4 border-t-emerald-500 ${currentTheme.isDark ? 'border-emerald-800/80 hover:border-emerald-500' : 'border-emerald-200/90 hover:border-emerald-400'}`
                : `${currentTheme.cardBg} border-t-4 border-t-rose-500 ${currentTheme.isDark ? 'border-rose-800/80 hover:border-rose-500' : 'border-rose-200/90 hover:border-rose-400'}`
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${
              stats.todayIsProfit 
                ? (currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-900') 
                : (currentTheme.isDark ? 'text-rose-400' : 'text-rose-900')
            }`}>
              আজকের লাভ / ক্ষতি
            </span>
            <div className={`p-2.5 rounded-xl shadow-2xs ${
              stats.todayIsProfit 
                ? (currentTheme.isDark ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60' : 'bg-emerald-100 text-emerald-700') 
                : (currentTheme.isDark ? 'bg-rose-950/60 text-rose-400 border border-rose-800/60' : 'bg-rose-100 text-rose-700')
            }`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          {storage.getCurrentUser().role === 'staff' ? (
            <div>
              <div className="text-xl font-bold text-slate-400">🔒 সুরক্ষিত</div>
              <p className="text-[11px] text-slate-400 mt-2">লাভ-ক্ষতি শুধুমাত্র মালিক দেখতে পাবেন</p>
            </div>
          ) : (
            <div>
              <div className={`text-2xl font-black font-financial-num ${
                stats.todayIsProfit 
                  ? (currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-700') 
                  : (currentTheme.isDark ? 'text-rose-400' : 'text-rose-600')
              }`}>
                <AnimatedCounter value={stats.todayNetProfit} prefix={stats.todayIsProfit ? '+' : ''} />
              </div>
              <div className={`text-[11px] mt-2 flex items-center justify-between ${currentTheme.textMuted}`}>
                <span>গ্রস: {formatBDT(stats.todayGrossProfit)}</span>
                <span className="text-blue-500 font-bold hover:underline">রিপোর্ট &rarr;</span>
              </div>
            </div>
          )}
        </div>

        {/* Customer Receivable (Due) */}
        <div className={`${currentTheme.cardBg} p-5 rounded-2xl border-t-4 border-t-purple-500 border-x border-b ${currentTheme.cardBorder} shadow-2xs hover:shadow-md hover:border-purple-400 card-hover-effect`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-purple-400' : 'text-purple-900'}`}>
              মোট কাস্টমার বকেয়া
            </span>
            <div className={`p-2.5 rounded-xl shadow-2xs ${currentTheme.isDark ? 'bg-purple-950/60 text-purple-400 border border-purple-800/60' : 'bg-purple-100 text-purple-700'}`}>
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-financial-num ${currentTheme.isDark ? 'text-purple-400' : 'text-purple-700'}`}>
            <AnimatedCounter value={stats.totalCustomerDue} />
          </div>
          <div className={`text-xs mt-2 flex items-center justify-between ${currentTheme.textMuted}`}>
            <span>আজকের আদায়:</span>
            <span className={`${currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-600'} font-bold`}>
              +{formatBDT(stats.customerPaymentsToday)}
            </span>
          </div>
        </div>

        {/* Supplier Payable */}
        <div className={`${currentTheme.cardBg} p-5 rounded-2xl border-t-4 border-t-amber-500 border-x border-b ${currentTheme.cardBorder} shadow-2xs hover:shadow-md hover:border-amber-400 card-hover-effect`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-amber-400' : 'text-amber-900'}`}>
              মোট সাপ্লায়ার পাওনা
            </span>
            <div className={`p-2.5 rounded-xl shadow-2xs ${currentTheme.isDark ? 'bg-amber-950/60 text-amber-400 border border-amber-800/60' : 'bg-amber-100 text-amber-700'}`}>
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-financial-num ${currentTheme.isDark ? 'text-amber-400' : 'text-amber-700'}`}>
            <AnimatedCounter value={stats.totalSupplierPayable} />
          </div>
          <div className={`text-xs mt-2 flex items-center justify-between ${currentTheme.textMuted}`}>
            <span>আজকের পরিশোধ:</span>
            <span className={`font-bold ${currentTheme.isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {formatBDT(stats.totalSupplierPaymentsToday)}
            </span>
          </div>
        </div>

        {/* Inventory Valuation */}
        <div className={`${currentTheme.cardBg} p-5 rounded-2xl border-t-4 border-t-teal-500 border-x border-b ${currentTheme.cardBorder} shadow-2xs hover:shadow-md hover:border-teal-400 card-hover-effect`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-teal-400' : 'text-teal-900'}`}>
              স্টক মূল্য (কেনা দর)
            </span>
            <div className={`p-2.5 rounded-xl shadow-2xs ${currentTheme.isDark ? 'bg-teal-950/60 text-teal-400 border border-teal-800/60' : 'bg-teal-100 text-teal-700'}`}>
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-black font-financial-num ${currentTheme.isDark ? 'text-teal-400' : 'text-teal-700'}`}>
            <AnimatedCounter value={stats.totalInventoryValue} />
          </div>
          <div className={`text-xs mt-2 flex items-center justify-between ${currentTheme.textMuted}`}>
            <span>মোট কোয়ান্টিটি:</span>
            <span className={`font-bold ${currentTheme.isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {stats.totalInventoryQty} টি আইটেম
            </span>
          </div>
        </div>
      </div>

      {/* Liquid Cash Accounts & Business Investment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Liquid Accounts Breakdown */}
        <div className={`${currentTheme.cardBg} p-6 rounded-3xl border ${currentTheme.cardBorder} shadow-sm flex flex-col justify-between card-hover-effect`}>
          <div>
            <div className={`flex items-center justify-between pb-3 border-b ${currentTheme.isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-2xl border ${currentTheme.isDark ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${currentTheme.textHeading}`}>
                    দোকানের বর্তমান ক্যাশ ও একাউন্ট ব্যালেন্স
                  </h3>
                  <p className={`text-[11px] ${currentTheme.textMuted}`}>
                    ক্যাশ ড্রয়ার, ব্যাংক ও মোবাইল ব্যাংকিং হিসাব
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-[10px] uppercase font-bold ${currentTheme.textMuted}`}>মোট লিকুইড ক্যাশ</span>
                <p className={`text-xl font-black font-financial-num ${currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                  <AnimatedCounter value={liquidBreakdown.total} />
                </p>
              </div>
            </div>

            {/* Account Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
              <div className={`p-3 rounded-2xl border transition-transform hover:-translate-y-0.5 ${
                currentTheme.isDark 
                  ? 'bg-amber-950/30 border-amber-800/40 text-amber-200' 
                  : 'bg-gradient-to-br from-amber-50/80 via-orange-50/40 to-white border-amber-200/90'
              }`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span className={`text-[11px] font-bold ${currentTheme.isDark ? 'text-amber-300' : 'text-amber-800'}`}>ক্যাশ (ড্রয়ার)</span>
                </div>
                <p className={`text-sm font-extrabold font-financial-num ${currentTheme.isDark ? 'text-amber-100' : 'text-amber-950'}`}>{formatBDT(liquidBreakdown.cash)}</p>
              </div>

              <div className={`p-3 rounded-2xl border transition-transform hover:-translate-y-0.5 ${
                currentTheme.isDark 
                  ? 'bg-blue-950/30 border-blue-800/40 text-blue-200' 
                  : 'bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white border-blue-200/90'
              }`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Landmark className="w-3.5 h-3.5 text-blue-500" />
                  <span className={`text-[11px] font-bold ${currentTheme.isDark ? 'text-blue-300' : 'text-blue-800'}`}>ব্যাংক</span>
                </div>
                <p className={`text-sm font-extrabold font-financial-num ${currentTheme.isDark ? 'text-blue-100' : 'text-blue-950'}`}>{formatBDT(liquidBreakdown.bank)}</p>
              </div>

              <div className={`p-3 rounded-2xl border transition-transform hover:-translate-y-0.5 ${
                currentTheme.isDark 
                  ? 'bg-pink-950/30 border-pink-800/40 text-pink-200' 
                  : 'bg-gradient-to-br from-pink-50/80 via-rose-50/40 to-white border-pink-200/90'
              }`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Smartphone className="w-3.5 h-3.5 text-pink-500" />
                  <span className={`text-[11px] font-bold ${currentTheme.isDark ? 'text-pink-300' : 'text-pink-800'}`}>বিকাশ / নগদ</span>
                </div>
                <p className={`text-sm font-extrabold font-financial-num ${currentTheme.isDark ? 'text-pink-100' : 'text-pink-950'}`}>{formatBDT(liquidBreakdown.bkash + liquidBreakdown.nagad)}</p>
              </div>

              <div className={`p-3 rounded-2xl border transition-transform hover:-translate-y-0.5 ${
                currentTheme.isDark 
                  ? 'bg-purple-950/30 border-purple-800/40 text-purple-200' 
                  : 'bg-gradient-to-br from-purple-50/80 via-violet-50/40 to-white border-purple-200/90'
              }`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Wallet className="w-3.5 h-3.5 text-purple-500" />
                  <span className={`text-[11px] font-bold ${currentTheme.isDark ? 'text-purple-300' : 'text-purple-800'}`}>অন্যান্য</span>
                </div>
                <p className={`text-sm font-extrabold font-financial-num ${currentTheme.isDark ? 'text-purple-100' : 'text-purple-950'}`}>{formatBDT(liquidBreakdown.other)}</p>
              </div>
            </div>
          </div>

          <div className={`pt-3 border-t flex items-center justify-between ${currentTheme.isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            <span className={`text-xs ${currentTheme.textMuted}`}>
              দোকান বন্ধের সময় ক্যাশ মিলিয়ে ক্লোজিং রেকর্ড করুন
            </span>
            <button
              onClick={() => onNavigate('cashbook')}
              className={`px-3.5 py-1.5 active:scale-95 border rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                currentTheme.isDark 
                  ? 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border-emerald-800' 
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              <span>ক্যাশ ক্লোজিং করুন</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Business Investments & Capital */}
        <div className={`${currentTheme.cardBg} p-6 rounded-3xl border ${currentTheme.cardBorder} shadow-sm flex flex-col justify-between card-hover-effect`}>
          <div>
            <div className={`flex items-center justify-between pb-3 border-b ${currentTheme.isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-2xl border ${currentTheme.isDark ? 'bg-blue-950/60 text-blue-400 border-blue-800/60' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                  <PiggyBank className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${currentTheme.textHeading}`}>
                    বিজনেসের মোট ইনভেস্টমেন্ট ও মূলধন
                  </h3>
                  <p className={`text-[11px] ${currentTheme.textMuted}`}>
                    দোকান এডভান্স, ডেকোরেশন ও পার্টনারদের মূলধন
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-[10px] uppercase font-bold ${currentTheme.textMuted}`}>সর্বমোট ইনভেস্ট</span>
                <p className={`text-xl font-black font-financial-num ${currentTheme.isDark ? 'text-blue-400' : 'text-blue-700'}`}>
                  <AnimatedCounter value={totalInvestment} />
                </p>
              </div>
            </div>

            {/* Quick breakdown preview */}
            <div className="space-y-2.5 my-3 text-xs">
              <div 
                onClick={() => onNavigate('investments')}
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition shadow-2xs group ${
                  currentTheme.isDark
                    ? 'bg-purple-950/40 hover:bg-purple-900/50 border-purple-800/50 text-purple-200'
                    : 'bg-gradient-to-r from-purple-50/90 via-violet-50/60 to-purple-50/90 hover:from-purple-100 hover:to-violet-100 border-purple-200/90'
                }`}
              >
                <div>
                  <p className={`font-bold transition ${currentTheme.isDark ? 'text-purple-200 group-hover:text-purple-100' : 'text-purple-950 group-hover:text-purple-700'}`}>
                    পার্টনার উত্তোলন ও মুনাফা অনুপাত
                  </p>
                  <p className={`text-[10px] ${currentTheme.isDark ? 'text-purple-400' : 'text-purple-700'}`}>
                    চুক্তিবদ্ধ মুনাফা বন্টন শতকরা হার ও উত্তোলন খতিয়ান
                  </p>
                </div>
                <div className="text-right">
                  <span className={`font-financial-num font-black text-sm ${currentTheme.isDark ? 'text-purple-300' : 'text-purple-800'}`}>
                    {formatBDT(stats.netPartnerDrawingsOutstanding)}
                  </span>
                  <span className={`block text-[10px] font-semibold group-hover:underline ${currentTheme.isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                    অনুপাত ও হিসাব &rarr;
                  </span>
                </div>
              </div>
              {investments.slice(0, 2).map((inv) => (
                <div key={inv.id} className={`flex items-center justify-between p-2.5 rounded-xl border ${currentTheme.subCardBg} ${currentTheme.subCardBorder}`}>
                  <div className="min-w-0 pr-2">
                    <p className={`font-bold truncate ${currentTheme.textHeading}`}>{inv.purpose}</p>
                    <p className={`text-[10px] truncate ${currentTheme.textMuted}`}>{inv.investorName}</p>
                  </div>
                  <span className={`font-financial-num font-bold flex-shrink-0 ${currentTheme.isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {formatBDT(inv.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={`pt-3 border-t flex items-center justify-between ${currentTheme.isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            <span className={`text-xs ${currentTheme.textMuted}`}>
              মূলধন ও পার্টনারদের টাকা উত্তোলন
            </span>
            <button
              onClick={() => onNavigate('investments')}
              className={`px-3.5 py-1.5 border rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs ${
                currentTheme.isDark 
                  ? 'bg-blue-950/60 hover:bg-blue-900 text-blue-300 border-blue-800' 
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
              }`}
            >
              <span>মূলধন ও পার্টনার খাতা</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Accounting Integrity Cash Movement Cards */}
      <div className={`${currentTheme.cardBg} p-6 rounded-3xl border ${currentTheme.cardBorder} shadow-sm`}>
        <div className={`flex items-center justify-between mb-4 pb-3 border-b ${currentTheme.isDark ? 'border-slate-800' : 'border-slate-100'}`}>
          <div>
            <h2 className={`text-base font-bold flex items-center gap-2 ${currentTheme.textHeading}`}>
              <div className={`p-1.5 rounded-lg ${currentTheme.isDark ? 'bg-blue-950/60 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                <Wallet className="w-4 h-4" />
              </div>
              আজকের ক্যাশবুক ও নগদ প্রবাহ (Daily Cash Flow)
            </h2>
            <p className={`text-xs ${currentTheme.textMuted}`}>বিক্রয়ের নগদ আয় এবং দেনা পরিশোধের পৃথক নির্ভুল হিসাব (No Double Counting)</p>
          </div>
          <button
            onClick={() => onNavigate('cashbook')}
            className={`text-xs font-bold flex items-center gap-1 px-3 py-1.5 rounded-xl transition ${
              currentTheme.isDark 
                ? 'text-blue-400 hover:text-blue-300 bg-blue-950/60 hover:bg-blue-900/80 border border-blue-800/60' 
                : 'text-blue-600 hover:text-blue-800 bg-blue-50/70 hover:bg-blue-100'
            }`}
          >
            সম্পূর্ণ ক্যাশবুক দেখুন &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-2xl border shadow-2xs ${
            currentTheme.isDark 
              ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-200' 
              : 'bg-gradient-to-br from-emerald-50/90 via-teal-50/40 to-white border-emerald-300/80'
          }`}>
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-emerald-300' : 'text-emerald-900'}`}>
              মোট নগদ গ্রহণ (Inflow)
            </span>
            <p className={`text-2xl font-black font-financial-num mt-1 ${currentTheme.isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              {formatBDT(stats.totalCashInflowToday)}
            </p>
            <div className={`mt-2 text-xs space-y-1 ${currentTheme.isDark ? 'text-emerald-300/90' : 'text-emerald-900'}`}>
              <div className="flex justify-between">
                <span>বিক্রয় নগদ:</span>
                <span className="font-bold font-financial-num">{formatBDT(stats.salesCashReceivedToday)}</span>
              </div>
              <div className="flex justify-between">
                <span>বকেয়া কালেকশন:</span>
                <span className="font-bold font-financial-num">{formatBDT(stats.customerPaymentsToday)}</span>
              </div>
              {stats.partnerRepaymentsToday > 0 && (
                <div className="flex justify-between font-bold">
                  <span>পার্টনার ফেরত:</span>
                  <span className="font-financial-num">+{formatBDT(stats.partnerRepaymentsToday)}</span>
                </div>
              )}
            </div>
          </div>

          <div className={`p-4 rounded-2xl border shadow-2xs ${
            currentTheme.isDark 
              ? 'bg-rose-950/30 border-rose-800/40 text-rose-200' 
              : 'bg-gradient-to-br from-rose-50/90 via-pink-50/40 to-white border-rose-300/80'
          }`}>
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-rose-300' : 'text-rose-900'}`}>
              মোট নগদ প্রদান (Outflow)
            </span>
            <p className={`text-2xl font-black font-financial-num mt-1 ${currentTheme.isDark ? 'text-rose-400' : 'text-rose-700'}`}>
              {formatBDT(stats.totalCashOutflowToday)}
            </p>
            <div className={`mt-2 text-xs space-y-1 ${currentTheme.isDark ? 'text-rose-300/90' : 'text-rose-900'}`}>
              <div className="flex justify-between">
                <span>সাপ্লায়ার পেমেন্ট:</span>
                <span className="font-bold font-financial-num">{formatBDT(stats.totalSupplierPaymentsToday)}</span>
              </div>
              <div className="flex justify-between">
                <span>দোকান খরচ (Expense):</span>
                <span className="font-bold font-financial-num">{formatBDT(stats.expensesToday)}</span>
              </div>
              {stats.partnerDrawingsToday > 0 && (
                <div className="flex justify-between font-bold">
                  <span>পার্টনার উত্তোলন:</span>
                  <span className="font-financial-num">-{formatBDT(stats.partnerDrawingsToday)}</span>
                </div>
              )}
            </div>
          </div>

          <div className={`p-4 rounded-2xl border shadow-2xs ${
            currentTheme.isDark 
              ? 'bg-blue-950/30 border-blue-800/40 text-blue-200' 
              : 'bg-gradient-to-br from-blue-50/90 via-indigo-50/40 to-white border-blue-300/80'
          }`}>
            <span className={`text-xs font-bold uppercase tracking-wider ${currentTheme.isDark ? 'text-blue-300' : 'text-blue-900'}`}>
              আজকের নিট ক্যাশ বৃদ্ধি/হ্রাস
            </span>
            <p className={`text-2xl font-black font-financial-num mt-1 ${
              stats.netDailyCash >= 0 
                ? (currentTheme.isDark ? 'text-blue-400' : 'text-blue-700') 
                : (currentTheme.isDark ? 'text-rose-400' : 'text-rose-600')
            }`}>
              {stats.netDailyCash >= 0 ? '+' : ''}{formatBDT(stats.netDailyCash)}
            </p>
            <p className={`text-xs mt-3 font-medium ${currentTheme.isDark ? 'text-blue-300/70' : 'text-blue-900/80'}`}>
              *মাল কেনার জন্য সাপ্লায়ারকে প্রদত্ত অর্থ অপারেটিং খরচে দ্বিতীয়বার যোগ করা হয় না।
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Low Stock Alert & Recent Sales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Low Stock Warning */}
        <div className={`${currentTheme.cardBg} p-6 rounded-3xl border ${currentTheme.cardBorder} shadow-sm card-hover-effect`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2.5 rounded-2xl shadow-2xs ${currentTheme.isDark ? 'bg-amber-950/60 text-amber-400 border border-amber-800/60' : 'bg-amber-100 text-amber-700'}`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`text-sm font-bold ${currentTheme.textHeading}`}>লো-স্টক সতর্কতা ({lowStockProducts.length})</h3>
                <p className={`text-xs ${currentTheme.textMuted}`}>যেসব গ্যাজেটের স্টক শেষ হতে চলেছে</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('products')}
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition ${
                currentTheme.isDark 
                  ? 'text-blue-400 hover:text-blue-300 hover:bg-slate-800' 
                  : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'
              }`}
            >
              সব প্রোডাক্ট &rarr;
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className={`py-8 text-center text-xs ${currentTheme.textMuted}`}>
              সকল প্রোডাক্টের পর্যাপ্ত স্টক রয়েছে।
            </div>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 4).map((p) => (
                <div key={p.productId} className={`flex items-center justify-between p-3 rounded-2xl text-xs transition-transform hover:-translate-y-0.5 border ${
                  currentTheme.isDark 
                    ? 'bg-amber-950/20 hover:bg-amber-950/40 border-amber-800/40' 
                    : 'bg-amber-50/50 hover:bg-amber-50 border-amber-200'
                }`}>
                  <div>
                    <p className={`font-bold ${currentTheme.textHeading}`}>{p.name}</p>
                    <p className={`font-mono text-[11px] ${currentTheme.textMuted}`}>SKU: {p.sku} | ব্র্যান্ড: {p.brand}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2.5 py-1 font-bold rounded-lg text-xs ${
                      currentTheme.isDark ? 'bg-amber-900/60 text-amber-200' : 'bg-amber-200 text-amber-900'
                    }`}>
                      স্টক: {p.stock} টি
                    </span>
                    <button
                      onClick={onOpenPurchase}
                      className="block text-[11px] text-blue-500 hover:underline mt-1 font-semibold"
                    >
                      + স্টক আনুন
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sales Invoices */}
        <div className={`${currentTheme.cardBg} p-6 rounded-3xl border ${currentTheme.cardBorder} shadow-sm card-hover-effect`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className={`p-2.5 rounded-2xl shadow-2xs ${currentTheme.isDark ? 'bg-blue-950/60 text-blue-400 border border-blue-800/60' : 'bg-blue-100 text-blue-700'}`}>
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`text-sm font-bold ${currentTheme.textHeading}`}>সাম্প্রতিক বিক্রয় চালান</h3>
                <p className={`text-xs ${currentTheme.textMuted}`}>সর্বশেষ ৫টি ক্যাশমেমো ও ভাউচার</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('sales')}
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition ${
                currentTheme.isDark 
                  ? 'text-blue-400 hover:text-blue-300 hover:bg-slate-800' 
                  : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'
              }`}
            >
              সব চালান &rarr;
            </button>
          </div>

          {recentSales.length === 0 ? (
            <div className={`py-8 text-center text-xs ${currentTheme.textMuted}`}>
              এখনো কোনো বিক্রয় এন্ট্রি হয়নি। উপরে "নতুন বিক্রি" বাটনে ক্লিক করুন।
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentSales.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => onViewInvoice(inv)}
                  className={`flex items-center justify-between p-3 rounded-2xl text-xs cursor-pointer transition-all hover:-translate-y-0.5 border ${
                    currentTheme.isDark 
                      ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/70 hover:border-blue-500/50' 
                      : 'bg-slate-50/80 hover:bg-blue-50/70 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${currentTheme.textHeading}`}>{inv.customerName}</span>
                      <span className={`font-mono text-[11px] ${currentTheme.textMuted}`}>{inv.invoiceNumber}</span>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${currentTheme.textMuted}`}>
                      {formatDateDhaka(inv.date)} • {inv.items.length} আইটেম • {inv.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-extrabold font-financial-num ${currentTheme.textHeading}`}>{formatBDT(inv.grandTotal)}</p>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                      inv.paymentStatus === 'paid' 
                        ? (currentTheme.isDark ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-emerald-100 text-emerald-800') 
                        : (currentTheme.isDark ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-rose-100 text-rose-800')
                    }`}>
                      {inv.paymentStatus === 'paid' ? 'পরিশোধিত' : `বকেয়া ৳${inv.dueAmount.toLocaleString()}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
  );
};
