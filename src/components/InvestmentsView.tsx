import React, { useState, useMemo, useEffect } from 'react';
import { 
  Building2, 
  PlusCircle, 
  Download, 
  Users, 
  PiggyBank, 
  PieChart, 
  Wallet, 
  Calendar, 
  Trash2, 
  Check, 
  X, 
  AlertCircle,
  FileSpreadsheet,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  UserCheck,
  Printer,
  Receipt,
  RotateCcw,
  Clock,
  Coins,
  Landmark,
  Smartphone,
  ChevronRight,
  CreditCard,
  Percent,
  Scale,
  SlidersHorizontal,
  Save,
  CheckCircle2,
  Calculator,
  UserPlus
} from 'lucide-react';
import { storage } from '../services/storage';
import { InvestmentEntry, PartnerDrawing, PartnerSummary, PartnerTxType, PartnerProfitShare } from '../types';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

export const InvestmentsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'drawings' | 'summary' | 'capital' | 'profit_ratio'>('drawings');
  
  // Modals
  const [isAddDrawingModalOpen, setIsAddDrawingModalOpen] = useState(false);
  const [isAddCapitalModalOpen, setIsAddCapitalModalOpen] = useState(false);
  const [isAddPartnerModalOpen, setIsAddPartnerModalOpen] = useState(false);
  const [printVoucherData, setPrintVoucherData] = useState<PartnerDrawing | null>(null);

  // Filter state for drawings ledger
  const [selectedPartnerFilter, setSelectedPartnerFilter] = useState<string>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');

  // Form State: Partner Drawing / Withdrawal
  const [partnerName, setPartnerName] = useState('');
  const [txType, setTxType] = useState<PartnerTxType>('drawing');
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PartnerDrawing['paymentMethod']>('Cash');
  const [txDate, setTxDate] = useState(getTodayDateStr());
  const [reason, setReason] = useState('ব্যক্তিগত জরুরি প্রয়োজন');
  const [customReason, setCustomReason] = useState('');
  const [notes, setNotes] = useState('');

  // Form State: Capital Investment
  const [capitalInvestor, setCapitalInvestor] = useState('');
  const [capitalPurpose, setCapitalPurpose] = useState('দোকানের এডভান্স / জামানত');
  const [customCapitalPurpose, setCustomCapitalPurpose] = useState('');
  const [capitalAmount, setCapitalAmount] = useState<number | ''>('');
  const [capitalMethod, setCapitalMethod] = useState<InvestmentEntry['paymentMethod']>('Bank');
  const [capitalDate, setCapitalDate] = useState(getTodayDateStr());
  const [capitalNotes, setCapitalNotes] = useState('');

  // Form State: New Partner
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerShare, setNewPartnerShare] = useState<number | ''>('');
  const [newPartnerNotes, setNewPartnerNotes] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    type: 'drawing' | 'investment' | 'partner';
    title: string;
    itemName: string;
    itemSubtitle?: string;
    itemId?: string;
    entityTypeLabel: string;
  } | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const currentUser = storage.getCurrentUser();
  const isOwner = currentUser.role === 'owner';
  const isReadOnly = currentUser.role === 'super_admin';
  const shopSettings = storage.getShopSettings();

  const investments = storage.getInvestments();
  const drawings = storage.getPartnerDrawings();
  const partnersSummary = storage.getPartnersSummary();

  // Known partners list for easy selection
  const knownPartners = useMemo(() => {
    const deletedPartners = storage.getDeletedPartners();
    const isDeleted = (name: string) => deletedPartners.includes(name.trim().toLowerCase());
    const set = new Set<string>();
    investments.forEach(i => {
      if (!isDeleted(i.investorName)) set.add(i.investorName.trim());
    });
    drawings.forEach(d => {
      if (!isDeleted(d.partnerName)) set.add(d.partnerName.trim());
    });
    if (set.size === 0 && !isDeleted('তারেকুল ইসলাম (মালিক / পার্টনার ১)') && !isDeleted('রফিকুল ইসলাম (পার্টনার ২)')) {
      set.add('তারেকুল ইসলাম (মালিক / পার্টনার ১)');
      set.add('রফিকুল ইসলাম (পার্টনার ২)');
    }
    return Array.from(set);
  }, [investments, drawings, refreshKey]);

  // Aggregate stats
  const totalCapitalInvested = useMemo(() => {
    return investments.reduce((acc, inv) => acc + inv.amount, 0);
  }, [investments, refreshKey]);

  const totalDrawingsAllTime = useMemo(() => {
    return drawings.filter(d => d.type === 'drawing').reduce((acc, d) => acc + d.amount, 0);
  }, [drawings, refreshKey]);

  const totalRepaymentsAllTime = useMemo(() => {
    return drawings.filter(d => d.type === 'repayment').reduce((acc, d) => acc + d.amount, 0);
  }, [drawings, refreshKey]);

  const netOutstandingDrawings = totalDrawingsAllTime - totalRepaymentsAllTime;
  const netBusinessEquity = totalCapitalInvested - netOutstandingDrawings;

  // --- Profit Sharing Ratio Configuration & Simulation State ---
  const [profitSharesList, setProfitSharesList] = useState<PartnerProfitShare[]>(() => {
    return storage.getPartnerProfitShares();
  });
  const [profitSaveSuccess, setProfitSaveSuccess] = useState(false);

  // Sync profit shares when known partners change or refreshed
  useEffect(() => {
    const stored = storage.getPartnerProfitShares();
    const existingNames = new Set(stored.map(s => s.partnerName.trim().toLowerCase()));
    const updated = [...stored];
    knownPartners.forEach(pName => {
      if (!existingNames.has(pName.trim().toLowerCase())) {
        updated.push({
          partnerName: pName,
          sharePercentage: 0,
          notes: 'পারস্পরিক চুক্তি অনুযায়ী মুনাফা অনুপাত',
        });
      }
    });
    setProfitSharesList(updated);
  }, [knownPartners, refreshKey]);

  // Current month net profit for simulation
  const currentMonthProfitReport = useMemo(() => {
    const d = new Date();
    const startOfMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    const today = getTodayDateStr();
    return storage.getProfitAndLossReport(startOfMonth, today);
  }, [refreshKey]);

  const [simulatedProfit, setSimulatedProfit] = useState<number | ''>(() => {
    const net = currentMonthProfitReport.netProfitOrLoss;
    return net > 0 ? net : 100000;
  });

  const totalSharePercentage = useMemo(() => {
    return profitSharesList.reduce((acc, s) => acc + (Number(s.sharePercentage) || 0), 0);
  }, [profitSharesList]);

  const handleShareChange = (idx: number, val: number) => {
    setProfitSharesList(prev => {
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        sharePercentage: Math.max(0, Math.min(100, isNaN(val) ? 0 : val)),
      };
      return next;
    });
  };

  const handleNotesChange = (idx: number, val: string) => {
    setProfitSharesList(prev => {
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        notes: val,
      };
      return next;
    });
  };

  const applyPreset = (ratios: number[]) => {
    setProfitSharesList(prev => {
      return prev.map((s, idx) => ({
        ...s,
        sharePercentage: ratios[idx] !== undefined ? ratios[idx] : 0,
      }));
    });
  };

  const handleSaveProfitShares = () => {
    if (isReadOnly) {
      alert('সুপার অ্যাডমিন শুধুমাত্র দেখতে পারেন, পরিবর্তন করার অনুমতি নেই।');
      return;
    }
    try {
      storage.savePartnerProfitShares(profitSharesList, currentUser.name);
      setProfitSaveSuccess(true);
      setTimeout(() => setProfitSaveSuccess(false), 4000);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'সংরক্ষণে সমস্যা হয়েছে');
    }
  };

  // Filtered drawings
  const filteredDrawings = useMemo(() => {
    return drawings.filter(d => {
      if (selectedPartnerFilter !== 'all' && d.partnerName.toLowerCase() !== selectedPartnerFilter.toLowerCase()) {
        return false;
      }
      if (selectedTypeFilter !== 'all' && d.type !== selectedTypeFilter) {
        return false;
      }
      return true;
    });
  }, [drawings, selectedPartnerFilter, selectedTypeFilter, refreshKey]);

  // Quick Open Modal with partner preselected
  const handleOpenDrawingForPartner = (name: string, type: PartnerTxType = 'drawing') => {
    setPartnerName(name);
    setTxType(type);
    setAmount('');
    setPaymentMethod('Cash');
    setTxDate(getTodayDateStr());
    setReason(type === 'repayment' ? 'উত্তোলিত টাকার ফেরত জমা' : 'ব্যক্তিগত জরুরি প্রয়োজন');
    setCustomReason('');
    setNotes('');
    setIsAddDrawingModalOpen(true);
  };

  const handleSavePartnerDrawing = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      alert('সুপার অ্যাডমিন শুধুমাত্র ভিউ করতে পারেন, কোনো তথ্য এন্ট্রি করতে পারবেন না।');
      return;
    }
    const amountNum = Number(amount);
    if (!amountNum || amountNum <= 0) {
      alert('বৈধ টাকার পরিমাণ লিখুন।');
      return;
    }
    if (!partnerName.trim()) {
      alert('পার্টনারের নাম নির্বাচন বা প্রদান করুন।');
      return;
    }

    const finalReason = reason === 'অন্যান্য (কাস্টম বিবরণ)' ? (customReason.trim() || 'ব্যক্তিগত উত্তোলন') : reason;

    try {
      const recorded = storage.recordPartnerDrawing(
        {
          partnerName: partnerName.trim(),
          type: txType,
          amount: amountNum,
          paymentMethod,
          date: txDate,
          reason: finalReason,
          notes: notes.trim() || undefined,
          createdBy: currentUser.name,
        },
        currentUser.name
      );

      setIsAddDrawingModalOpen(false);
      setRefreshKey(k => k + 1);

      // Offer to print voucher slip
      if (confirm(`৳${amountNum.toLocaleString()} টাকার পার্টনার উত্তোলন/জমা সফলভাবে সংরক্ষিত হয়েছে। আপনি কি ভাউচার প্রিন্ট করতে চান?`)) {
        setPrintVoucherData(recorded);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSaveCapital = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      alert('সুপার অ্যাডমিন মূলধন এন্ট্রি করতে পারবেন না।');
      return;
    }
    const amountNum = Number(capitalAmount);
    if (!amountNum || amountNum <= 0) {
      alert('বৈধ মূলধনের পরিমাণ লিখুন।');
      return;
    }
    if (!capitalInvestor.trim()) {
      alert('বিনিয়োগকারীর নাম লিখুন।');
      return;
    }

    const finalPurpose = capitalPurpose === 'অন্যান্য (কাস্টম খাত)' ? (customCapitalPurpose.trim() || 'অন্যান্য') : capitalPurpose;

    try {
      storage.recordInvestment(
        {
          investorName: capitalInvestor.trim(),
          purpose: finalPurpose,
          amount: amountNum,
          paymentMethod: capitalMethod,
          date: capitalDate,
          notes: capitalNotes.trim() || undefined,
          createdBy: currentUser.name,
        },
        currentUser.name
      );
      setIsAddCapitalModalOpen(false);
      setCapitalInvestor('');
      setCapitalAmount('');
      setCapitalNotes('');
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'drawing') {
        storage.deletePartnerDrawing(deleteTarget.id, currentUser);
      } else if (deleteTarget.type === 'investment') {
        storage.deleteInvestment(deleteTarget.id, currentUser);
      } else if (deleteTarget.type === 'partner') {
        storage.deletePartner(deleteTarget.id, currentUser);
        setProfitSharesList(prev => prev.filter(s => s.partnerName.trim().toLowerCase() !== deleteTarget.id.trim().toLowerCase()));
      }
      setDeleteTarget(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddNewPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      alert('সুপার অ্যাডমিন পার্টনার যোগ করতে পারবেন না।');
      return;
    }
    const cleanName = newPartnerName.trim();
    if (!cleanName) {
      alert('পার্টনারের নাম লিখুন।');
      return;
    }
    const pct = Math.max(0, Math.min(100, Number(newPartnerShare) || 0));
    
    // Check if already in profitSharesList
    const existing = profitSharesList.find(p => p.partnerName.trim().toLowerCase() === cleanName.toLowerCase());
    let updated: PartnerProfitShare[];
    if (existing) {
      updated = profitSharesList.map(p => p.partnerName.trim().toLowerCase() === cleanName.toLowerCase() ? {
        ...p,
        sharePercentage: pct,
        notes: newPartnerNotes.trim() || p.notes,
      } : p);
    } else {
      updated = [
        ...profitSharesList,
        {
          partnerName: cleanName,
          sharePercentage: pct,
          notes: newPartnerNotes.trim() || 'চুক্তি অনুযায়ী মুনাফা অনুপাত',
        }
      ];
    }

    try {
      storage.savePartnerProfitShares(updated, currentUser.name);
      setProfitSharesList(updated);
      setIsAddPartnerModalOpen(false);
      setNewPartnerName('');
      setNewPartnerShare('');
      setNewPartnerNotes('');
      setProfitSaveSuccess(true);
      setTimeout(() => setProfitSaveSuccess(false), 3500);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'সংরক্ষণে সমস্যা হয়েছে');
    }
  };

  const handleExportCSV = () => {
    if (activeTab === 'drawings') {
      const rows = [
        ['GadgetPoint ERP - পার্টনার উত্তোলন ও টাকা নেওয়ার হিসাব (Partner Drawings Report)'],
        ['রিপোর্ট জেনারেশন তারিখ', getTodayDateStr()],
        ['মোট উত্তোলন (BDT)', totalDrawingsAllTime],
        ['মোট ফেরত জমা (BDT)', totalRepaymentsAllTime],
        ['বর্তমান নিট উত্তোলন (BDT)', netOutstandingDrawings],
        [],
        ['ভাউচার নং', 'তারিখ', 'পার্টনারের নাম', 'ধরন', 'টাকার পরিমাণ (BDT)', 'পেমেন্ট মাধ্যম', 'কারণ / খাত', 'নোট', 'এন্ট্রি করেছেন'],
        ...drawings.map(d => [
          d.voucherNumber,
          d.date,
          d.partnerName,
          d.type === 'drawing' ? 'উত্তোলন (টাকা নেওয়া)' : d.type === 'repayment' ? 'ফেরত জমা' : 'মুনাফা বন্টন',
          d.amount,
          d.paymentMethod,
          d.reason,
          d.notes || '',
          d.createdBy,
        ])
      ];
      exportToCSV(`GadgetPoint_Partner_Drawings_${getTodayDateStr()}.csv`, rows);
    } else if (activeTab === 'summary') {
      const rows = [
        ['GadgetPoint ERP - পার্টনারভিত্তিক ইকুইটি ও উত্তোলনের সার্বিক বিবরণী'],
        ['তারিখ', getTodayDateStr()],
        [],
        ['পার্টনারের নাম', 'মোট মূলধন জমা (BDT)', 'মোট উত্তোলন (BDT)', 'মোট ফেরত জমা (BDT)', 'নিট উত্তোলন (BDT)', 'ব্যবসায়ে নিট ইকুইটি (BDT)', 'মোট লেনদেন সংখ্যা'],
        ...partnersSummary.map(p => [
          p.partnerName,
          p.totalInvested,
          p.totalDrawings,
          p.totalRepayments,
          p.netDrawings,
          p.netEquity,
          p.transactionsCount,
        ])
      ];
      exportToCSV(`GadgetPoint_Partners_Equity_Summary_${getTodayDateStr()}.csv`, rows);
    } else {
      const rows = [
        ['GadgetPoint ERP - দোকান মূলধন ও বিনিয়োগ বিবরণী'],
        ['মোট মূলধন বিনিয়োগ (BDT)', totalCapitalInvested],
        [],
        ['আইডি', 'তারিখ', 'বিনিয়োগকারীর নাম', 'খাত / উদ্দেশ্য', 'পরিমাণ (BDT)', 'পেমেন্ট মাধ্যম', 'নোট', 'এন্ট্রি করেছেন'],
        ...investments.map(i => [
          i.investmentNumber,
          i.date,
          i.investorName,
          i.purpose,
          i.amount,
          i.paymentMethod,
          i.notes || '',
          i.createdBy,
        ])
      ];
      exportToCSV(`GadgetPoint_Capital_Investments_${getTodayDateStr()}.csv`, rows);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            পার্টনারদের উত্তোলন ও মূলধন হিসাব (Partner Drawings & Capital)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            কোন পার্টনার কখন কত টাকা ব্যক্তিগত প্রয়োজনে নিচ্ছেন, ফেরত জমা দিচ্ছেন এবং মোট মূলধনের স্বচ্ছ রিয়েলটাইম ট্র্যাকিং
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            CSV ডাউনলোড
          </button>

          {!isReadOnly && (
            <>
              <button
                onClick={() => {
                  setPartnerName(knownPartners[0] || '');
                  setTxType('drawing');
                  setAmount('');
                  setPaymentMethod('Cash');
                  setTxDate(getTodayDateStr());
                  setReason('ব্যক্তিগত জরুরি প্রয়োজন');
                  setCustomReason('');
                  setNotes('');
                  setIsAddDrawingModalOpen(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition transform active:scale-95"
              >
                <ArrowUpRight className="w-4 h-4" />
                + পার্টনার উত্তোলন (টাকা নেওয়া)
              </button>

              <button
                onClick={() => {
                  setCapitalInvestor(knownPartners[0] || '');
                  setCapitalPurpose('দোকানের এডভান্স / জামানত');
                  setCustomCapitalPurpose('');
                  setCapitalAmount('');
                  setCapitalMethod('Bank');
                  setCapitalDate(getTodayDateStr());
                  setCapitalNotes('');
                  setIsAddCapitalModalOpen(true);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition transform active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                + মূলধন জমা
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top Financial Dashboard Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Capital Invested */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-blue-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-bold text-slate-700">দোকানের মোট মূলধন</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-blue-700 font-mono">{formatBDT(totalCapitalInvested)}</p>
          <span className="text-[11px] text-slate-400 block mt-1">{investments.length} টি মূলধন এন্ট্রি</span>
        </div>

        {/* Total Drawings (টাকা নেওয়া) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-rose-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-bold text-rose-700">মোট পার্টনার উত্তোলন</span>
            <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-600 font-mono">-{formatBDT(totalDrawingsAllTime)}</p>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>ফেরত জমা:</span>
            <span className="text-emerald-700 font-bold font-mono">+{formatBDT(totalRepaymentsAllTime)}</span>
          </div>
        </div>

        {/* Net Outstanding Drawings (বকেয়া উত্তোলন) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-amber-300 transition">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-bold text-amber-800">উত্তোলনের নিট স্থিতি</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-700 font-mono">{formatBDT(netOutstandingDrawings)}</p>
          <span className="text-[11px] text-slate-400 block mt-1">পার্টনারদের কাছে নেওয়া বাকি</span>
        </div>

        {/* Net Business Equity */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 sm:p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-300 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider">ব্যবসায়ে নিট ইকুইটি</span>
            <div className="p-2 bg-white/10 rounded-xl">
              <PiggyBank className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">{formatBDT(netBusinessEquity)}</p>
          <span className="text-[11px] text-slate-300 block mt-1">(মোট মূলধন - নিট উত্তোলন)</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-1.5 text-xs font-bold">
        <button
          onClick={() => setActiveTab('drawings')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'drawings'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 text-rose-400" />
          <span>পার্টনারদের উত্তোলন খাতা ({drawings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('summary')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'summary'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-blue-400" />
          <span>পার্টনারভিত্তিক ইকুইটি ও সামারি</span>
        </button>

        <button
          onClick={() => setActiveTab('capital')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'capital'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>দোকান মূলধন ও বিনিয়োগ ({investments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profit_ratio')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'profit_ratio'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Percent className="w-3.5 h-3.5 text-purple-400" />
          <span>মুনাফা বণ্টন অনুপাত ({profitSharesList.map(s => `${s.sharePercentage}%`).join(' : ')})</span>
        </button>
      </div>

      {/* TAB 1: Partner Drawings Ledger (পার্টনারদের উত্তোলন খাতা) */}
      {activeTab === 'drawings' && (
        <div className="space-y-4">
          {/* Filter Ribbon */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">পার্টনার ফিল্টার:</span>
                <select
                  value={selectedPartnerFilter}
                  onChange={(e) => setSelectedPartnerFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800 focus:bg-white"
                >
                  <option value="all">সকল পার্টনার</option>
                  {knownPartners.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">লেনদেনের ধরন:</span>
                <select
                  value={selectedTypeFilter}
                  onChange={(e) => setSelectedTypeFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800 focus:bg-white"
                >
                  <option value="all">সকল ধরন</option>
                  <option value="drawing">উত্তোলন (টাকা নেওয়া)</option>
                  <option value="repayment">টাকা ফেরত জমা</option>
                  <option value="profit_share">মুনাফা বন্টন</option>
                </select>
              </div>
            </div>

            <div className="text-slate-500 font-medium">
              মোট রেকর্ড: <strong className="text-slate-900">{filteredDrawings.length}</strong> টি
            </div>
          </div>

          {/* Drawings Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">ভাউচার ও তারিখ</th>
                    <th className="py-3 px-4">পার্টনারের নাম</th>
                    <th className="py-3 px-4">লেনদেনের ধরন</th>
                    <th className="py-3 px-4">খাত / বিবরণ</th>
                    <th className="py-3 px-4">পেমেন্ট মাধ্যম</th>
                    <th className="py-3 px-4 text-right">টাকার পরিমাণ (BDT)</th>
                    <th className="py-3 px-4 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDrawings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        কোনো পার্টনার উত্তোলন বা জমা রেকর্ড পাওয়া যায়নি
                      </td>
                    </tr>
                  ) : (
                    filteredDrawings.map((d) => {
                      const isDrawing = d.type === 'drawing';
                      const isRepayment = d.type === 'repayment';
                      return (
                        <tr key={d.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-slate-900">{d.voucherNumber}</span>
                            <span className="block text-[11px] text-slate-400 font-mono">{formatDateDhaka(d.date)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 text-sm">{d.partnerName}</span>
                            <span className="block text-[10px] text-slate-400">দ্বারা: {d.createdBy.split(' ')[0]}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isDrawing
                                ? 'bg-rose-100 text-rose-800'
                                : isRepayment
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {isDrawing ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                              <span>{isDrawing ? 'ব্যক্তিগত উত্তোলন' : isRepayment ? 'ফেরত জমা' : 'মুনাফা বন্টন'}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-800">{d.reason}</p>
                            {d.notes && <p className="text-[11px] text-slate-500 italic mt-0.5">{d.notes}</p>}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              {d.paymentMethod === 'Cash' ? '💵 ক্যাশ ড্রয়ার' : d.paymentMethod === 'Bank' ? '🏦 ব্যাংক' : `📱 ${d.paymentMethod}`}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className={`font-mono font-black text-sm ${
                              isDrawing ? 'text-rose-600' : isRepayment ? 'text-emerald-700' : 'text-blue-700'
                            }`}>
                              {isDrawing ? '-' : '+'}{formatBDT(d.amount)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPrintVoucherData(d)}
                                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="ভাউচার স্লিপ প্রিন্ট করুন"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                              {isOwner && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget({
                                    id: d.id,
                                    type: 'drawing',
                                    title: 'পার্টনার উত্তোলন রেকর্ড বাতিল',
                                    itemName: `${d.partnerName} (${d.voucherNumber})`,
                                    itemSubtitle: `${d.reason} | ৳${d.amount.toLocaleString()} (${d.paymentMethod})`,
                                    itemId: d.voucherNumber,
                                    entityTypeLabel: 'পার্টনার লেনদেন রেকর্ড'
                                  })}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Partner Equity & Net Summary (পার্টনারভিত্তিক ইকুইটি ও সামারি) */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {partnersSummary.map((partner) => {
              const withdrawalRatio = partner.totalInvested > 0 
                ? Math.min(100, Math.round((partner.netDrawings / partner.totalInvested) * 100))
                : 0;
              return (
                <div key={partner.partnerName} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black flex items-center justify-center text-sm shadow-xs">
                          {partner.partnerName.substring(0, 2)}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-base text-slate-900">{partner.partnerName}</h3>
                          <span className="text-[11px] text-slate-500 font-medium">ব্যবসায়ের অংশীদার / পার্টনার</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">ব্যবসায়ে অবশিষ্ট ইকুইটি</span>
                        <span className="text-base font-black text-emerald-700 font-mono">{formatBDT(partner.netEquity)}</span>
                      </div>
                    </div>

                    {/* Agreed Profit Share vs Capital Ratio Indicator */}
                    <div className="flex items-center justify-between gap-2 p-2.5 bg-purple-50/80 border border-purple-200/70 rounded-xl my-2">
                      <div className="flex items-center gap-2">
                        <Scale className="w-4 h-4 text-purple-700 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-purple-950">
                              চুক্তিবদ্ধ মুনাফা অংশ:
                            </span>
                            <span className="px-2 py-0.5 bg-purple-200 text-purple-900 font-black text-xs rounded-md">
                              {partner.profitSharePercentage}%
                            </span>
                          </div>
                          <span className="text-[10px] text-purple-700">
                            (মূলধন অনুযায়ী ভাগ: {(partner.capitalRatioPct || 0).toFixed(1)}% — ইনভেস্ট যাই থাকুক চুক্তি অনুযায়ী {partner.profitSharePercentage}% প্রযোজ্য)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('profit_ratio')}
                        className="px-2.5 py-1 bg-white hover:bg-purple-100 text-purple-700 font-bold text-[10px] rounded-lg border border-purple-300 transition shrink-0"
                      >
                        অনুপাত পরিবর্তন
                      </button>
                    </div>

                    {/* Breakdown Numbers */}
                    <div className="grid grid-cols-3 gap-2.5 my-3.5 text-xs text-center">
                      <div className="p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                        <span className="text-slate-500 block text-[11px] font-semibold">মোট মূলধন জমা:</span>
                        <span className="font-mono font-bold text-blue-900 mt-0.5 block">{formatBDT(partner.totalInvested)}</span>
                      </div>
                      <div className="p-2.5 bg-rose-50/70 border border-rose-200/80 rounded-xl">
                        <span className="text-slate-500 block text-[11px] font-semibold">মোট টাকা নিয়েছেন:</span>
                        <span className="font-mono font-bold text-rose-700 mt-0.5 block">{formatBDT(partner.totalDrawings)}</span>
                      </div>
                      <div className="p-2.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl">
                        <span className="text-slate-500 block text-[11px] font-semibold">ফেরত জমা দিয়েছেন:</span>
                        <span className="font-mono font-bold text-emerald-700 mt-0.5 block">{formatBDT(partner.totalRepayments)}</span>
                      </div>
                    </div>

                    {/* Net Drawings Status */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">বর্তমান উত্তোলনের নিট স্থিতি:</span>
                        <span className="font-black font-mono text-amber-800 text-sm">{formatBDT(partner.netDrawings)}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-rose-500 rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(0, withdrawalRatio)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10.5px] text-slate-400">
                        <span>মূলধনের সাপেক্ষে উত্তোলন: {withdrawalRatio}%</span>
                        <span>{partner.transactionsCount} টি লেনদেন</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for this partner */}
                  {!isReadOnly && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleOpenDrawingForPartner(partner.partnerName, 'drawing')}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-bold flex items-center gap-1 border border-rose-200 transition"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        + টাকা উত্তোলন
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDrawingForPartner(partner.partnerName, 'repayment')}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl font-bold flex items-center gap-1 border border-emerald-200 transition"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        + টাকা ফেরত জমা
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Capital Investments Ledger */}
      {activeTab === 'capital' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                দোকানের মূলধন বিনিয়োগ তালিকা ({investments.length})
              </span>
              <span className="text-slate-500 font-mono">মোট মূলধন: {formatBDT(totalCapitalInvested)}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">আইডি ও তারিখ</th>
                    <th className="py-3 px-4">বিনিয়োগকারীর নাম</th>
                    <th className="py-3 px-4">খাত / উদ্দেশ্য</th>
                    <th className="py-3 px-4">বিবরণ / নোট</th>
                    <th className="py-3 px-4">পদ্ধতি</th>
                    <th className="py-3 px-4 text-right font-black text-blue-900">পরিমাণ (BDT)</th>
                    {isOwner && <th className="py-3 px-4 text-center">অ্যাকশন</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {investments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        কোনো মূলধন বিনিয়োগ রেকর্ড পাওয়া যায়নি
                      </td>
                    </tr>
                  ) : (
                    investments.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900">{inv.investmentNumber}</span>
                          <span className="block text-[11px] text-slate-400">{formatDateDhaka(inv.date)}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 text-sm">{inv.investorName}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-800 rounded-lg font-semibold text-xs border border-blue-200/60">
                            {inv.purpose}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {inv.notes || '-'}
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-mono">
                          {inv.paymentMethod}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-blue-700 text-sm">
                          {formatBDT(inv.amount)}
                        </td>
                        {isOwner && (
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => setDeleteTarget({
                                id: inv.id,
                                type: 'investment',
                                title: 'মূলধন রেকর্ড মুছে ফেলা',
                                itemName: `${inv.investorName} (${inv.investmentNumber})`,
                                itemSubtitle: `${inv.purpose} | ৳${inv.amount.toLocaleString()}`,
                                itemId: inv.investmentNumber,
                                entityTypeLabel: 'মূলধন বিনিয়োগ রেকর্ড'
                              })}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Profit Share Ratios & Simulation (মুনাফা বণ্টন অনুপাত) */}
      {activeTab === 'profit_ratio' && (
        <div className="space-y-6">
          {/* Info Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-purple-300 text-xs font-semibold mb-2">
                <Scale className="w-3.5 h-3.5" />
                <span>পারস্পরিক লাভ বণ্টন চুক্তি (Agreed Profit Ratio)</span>
              </div>
              <h3 className="text-lg md:text-xl font-black">
                পার্টনারদের মুনাফা বণ্টন অনুপাত নির্ধারণ
              </h3>
              <p className="text-xs text-purple-200 mt-1 max-w-2xl leading-relaxed">
                কার কত মূলধন বিনিয়োগ আছে তা বিবেচ্য নয় — পারস্পরিক চুক্তি অনুযায়ী কে কত শতাংশ (যেমন: ২০%, ৩০%, ৫০%, ৭০%) মুনাফা পাবেন তা এখানে নির্ধারণ করুন। এই অনুপাত অনুযায়ী সমস্ত লাভ-ক্ষতি রিপোর্ট ও পার্টনার অ্যাকাউন্টে মুনাফা বণ্টন প্রযোজ্য হবে।
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <div className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                totalSharePercentage === 100 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' 
                  : 'bg-amber-500/20 text-amber-300 border-amber-400/30'
              }`}>
                {totalSharePercentage === 100 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                )}
                <span>মোট অনুপাত: {totalSharePercentage}% {totalSharePercentage === 100 ? '(১০০% সঠিক)' : '(১০০% হতে হবে)'}</span>
              </div>
            </div>
          </div>

          {/* Quick Presets & Configurations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-purple-600" />
                  পার্টনারভিত্তিক শতকরা হার সেট করুন
                </h4>
                <p className="text-xs text-slate-500">
                  নিচের ইনপুট বক্সে আপনার প্রয়োজন অনুযায়ী যেকোনো শতাংশ লিখুন (যেমন: ২০%, ৩০%, ৫০% ইত্যাদি)
                </p>
              </div>

              {/* Preset buttons & Add Partner button */}
              {!isReadOnly && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddPartnerModalOpen(true)}
                    className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-xs"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    + নতুন পার্টনার যোগ করুন
                  </button>

                  <span className="text-[11px] font-bold text-slate-400 ml-1">কুইক প্রিসেট:</span>
                  <button
                    type="button"
                    onClick={() => applyPreset([50, 50])}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
                  >
                    ৫০% - ৫০%
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset([60, 40])}
                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg transition border border-purple-200"
                  >
                    ৬০% - ৪০%
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset([70, 30])}
                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg transition border border-purple-200"
                  >
                    ৭০% - ৩০%
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset([80, 20])}
                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg transition border border-purple-200"
                  >
                    ৮০% - ২০%
                  </button>
                </div>
              )}
            </div>

            {/* Partner inputs grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profitSharesList.map((share, idx) => {
                const partnerInfo = partnersSummary.find(p => p.partnerName.trim().toLowerCase() === share.partnerName.trim().toLowerCase());
                const capitalInvested = partnerInfo?.totalInvested || 0;
                const capitalRatio = partnerInfo?.capitalRatioPct || 0;

                return (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-purple-300 transition space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 font-black text-xs flex items-center justify-center">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{share.partnerName}</p>
                          <span className="text-[11px] text-slate-500">
                            মোট বিনিয়োগ: {formatBDT(capitalInvested)} ({capitalRatio.toFixed(1)}%)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded-md">
                          {share.sharePercentage}%
                        </span>
                        {!isReadOnly && (
                          <button
                            type="button"
                            title="এই পার্টনারকে মুছে ফেলুন (Delete Partner)"
                            onClick={() => {
                              setDeleteTarget({
                                id: share.partnerName,
                                type: 'partner',
                                title: 'পার্টনার মুছে ফেলার নিশ্চিতকরণ',
                                itemName: share.partnerName,
                                itemSubtitle: `বর্তমান চুক্তিবদ্ধ মুনাফা ভাগ: ${share.sharePercentage}%`,
                                entityTypeLabel: 'পার্টনার রেকর্ড ও মুনাফা ভাগ',
                              });
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition border border-transparent hover:border-rose-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          চুক্তিবদ্ধ মুনাফা ভাগ (%):
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            disabled={isReadOnly}
                            value={share.sharePercentage}
                            onChange={(e) => handleShareChange(idx, Number(e.target.value))}
                            className="w-full px-3 py-2 pr-8 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none bg-white"
                            placeholder="0"
                          />
                          <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">%</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          চুক্তির নোট বা শর্ত:
                        </label>
                        <input
                          type="text"
                          disabled={isReadOnly}
                          value={share.notes || ''}
                          onChange={(e) => handleNotesChange(idx, e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none bg-white"
                          placeholder="যেমন: চুক্তিপত্রের শর্ত অনুযায়ী"
                        />
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200/60">
                      <span>মূলধন অনুপাত: <strong>{capitalRatio.toFixed(1)}%</strong></span>
                      <span className="text-purple-700 font-bold">মুনাফা পাবেন: <strong>{share.sharePercentage}%</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Save / Feedback Ribbon */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="text-xs">
                {profitSaveSuccess && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                    <Check className="w-4 h-4 text-emerald-600" />
                    মুনাফা বণ্টন অনুপাত সফলভাবে সংরক্ষিত হয়েছে!
                  </span>
                )}
                {totalSharePercentage !== 100 && (
                  <span className="inline-flex items-center gap-1.5 text-amber-700 font-bold bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    শতকরা হারের যোগফল বর্তমানে {totalSharePercentage}%, সঠিক হিসাবের জন্য মোট ১০০% নির্ধারণ করুন।
                  </span>
                )}
              </div>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => handleSaveProfitShares()}
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition"
                >
                  <Save className="w-4 h-4" />
                  অনুপাত সংরক্ষণ করুন (Save Ratios)
                </button>
              )}
            </div>
          </div>

          {/* Interactive Live Profit Calculator / Simulator */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-emerald-600" />
                  রিয়েলটাইম মুনাফা বন্টন হিসাবক (Live Profit Calculator)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  নিট লাভের পরিমাণ পরিবর্তন করে দেখুন কোন পার্টনার তার নির্ধারিত শতাংশ অনুযায়ী কত টাকা পাবেন
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-700 shrink-0">
                  পরীক্ষামূলক নিট লাভ (BDT):
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={simulatedProfit}
                  onChange={(e) => setSimulatedProfit(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-36 px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold text-emerald-700 text-sm focus:ring-2 focus:ring-emerald-500 bg-white"
                  placeholder="100000"
                />
                <button
                  type="button"
                  onClick={() => {
                    const net = currentMonthProfitReport.netProfitOrLoss;
                    setSimulatedProfit(net > 0 ? net : 100000);
                  }}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-700 transition"
                >
                  চলতি মাসের লাভ বসান
                </button>
              </div>
            </div>

            {/* Calculated distribution cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profitSharesList.map((share, idx) => {
                const partnerInfo = partnersSummary.find(p => p.partnerName.trim().toLowerCase() === share.partnerName.trim().toLowerCase());
                const profitAmount = Number(simulatedProfit) || 0;
                const partnerProfitAmount = (profitAmount * (Number(share.sharePercentage) || 0)) / 100;
                const netDrawings = partnerInfo?.netDrawings || 0;
                const remainingAfterDrawings = partnerProfitAmount - netDrawings;

                return (
                  <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 shadow-xs space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                          চুক্তিবদ্ধ অংশ: {share.sharePercentage}%
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900 mt-1">{share.partnerName}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400 block font-semibold">প্রাপ্তব্য মুনাফা</span>
                        <span className="text-xl font-black text-emerald-700 font-mono">
                          {formatBDT(partnerProfitAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200/80 text-xs space-y-2">
                      <div className="flex justify-between items-center text-slate-600">
                        <span>নিট লাভ হতে প্রাপ্য ({share.sharePercentage}%):</span>
                        <span className="font-mono font-bold text-emerald-700">{formatBDT(partnerProfitAmount)}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600">
                        <span>পূর্বে গৃহীত উত্তোলন (টাকা নেওয়া):</span>
                        <span className="font-mono text-rose-600 font-bold">-{formatBDT(netDrawings)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 font-bold">
                        <span className="text-slate-900">মুনাফা সমন্বয় শেষে অবশিষ্ট প্রাপ্য:</span>
                        <span className={`font-mono font-black text-sm ${
                          remainingAfterDrawings >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          {remainingAfterDrawings >= 0 ? '+' : ''}{formatBDT(remainingAfterDrawings)}
                        </span>
                      </div>
                    </div>

                    {!isReadOnly && (
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setPartnerName(share.partnerName);
                            setTxType('profit_share');
                            setAmount(Math.round(partnerProfitAmount));
                            setPaymentMethod('Bank');
                            setTxDate(getTodayDateStr());
                            setReason(`মুনাফা বণ্টন (${share.sharePercentage}%)`);
                            setCustomReason('');
                            setNotes(`চুক্তি অনুযায়ী ${share.sharePercentage}% হারে মুনাফা বন্টন ক্রেডিট`);
                            setIsAddDrawingModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl font-bold text-xs flex items-center gap-1.5 border border-blue-200 transition"
                        >
                          <Coins className="w-3.5 h-3.5 text-blue-600" />
                          + এই মুনাফা লেজারে জমা এন্ট্রি করুন
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Partner Drawing / Withdrawal Entry */}
      {isAddDrawingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-rose-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-rose-600 text-white rounded-xl">
                  {txType === 'drawing' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-rose-950">
                    {txType === 'drawing' ? 'পার্টনারের টাকা উত্তোলন (টাকা নেওয়া)' : txType === 'repayment' ? 'উত্তোলিত টাকা ফেরত জমা' : 'মুনাফা বন্টন'}
                  </h3>
                  <p className="text-xs text-rose-700">পার্টনারদের ব্যক্তিগত খরচে টাকা নেওয়ার সঠিক হিসাব</p>
                </div>
              </div>
              <button onClick={() => setIsAddDrawingModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePartnerDrawing} className="p-6 space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setTxType('drawing');
                    setReason('ব্যক্তিগত জরুরি প্রয়োজন');
                  }}
                  className={`py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    txType === 'drawing' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  টাকা নেওয়া (উত্তোলন)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('repayment');
                    setReason('উত্তোলিত টাকার ফেরত জমা');
                  }}
                  className={`py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 ${
                    txType === 'repayment' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  টাকা ফেরত জমা
                </button>
              </div>

              {/* Partner Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পার্টনার নির্বাচন করুন *
                </label>
                <div className="space-y-1.5">
                  <select
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">-- পার্টনার নির্বাচন করুন --</option>
                    {knownPartners.map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="অথবা নতুন পার্টনারের নাম লিখুন"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              {/* Amount and Method */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    টাকার পরিমাণ (BDT) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    autoFocus
                    placeholder="যেমন: ১৫০০০"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-base font-black text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    যেখান থেকে টাকা নিয়েছেন *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="Cash">💵 ক্যাশ ড্রয়ার (দোকানের ক্যাশ)</option>
                    <option value="Bank">🏦 ব্যাংক অ্যাকাউন্ট</option>
                    <option value="bKash">📱 বিকাশ (bKash)</option>
                    <option value="Nagad">📱 নগদ (Nagad)</option>
                  </select>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তারিখ *
                </label>
                <input
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  টাকা নেওয়ার কারণ / খাত *
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value="ব্যক্তিগত জরুরি প্রয়োজন">ব্যক্তিগত জরুরি প্রয়োজন</option>
                  <option value="পারিবারিক খরচ">পারিবারিক খরচ</option>
                  <option value="মাসিক নিয়মিত হাতখরচ">মাসিক নিয়মিত হাতখরচ</option>
                  <option value="চিকিৎসা খরচ">চিকিৎসা খরচ</option>
                  <option value="উৎসবের অগ্রিম টাকা">উৎসবের অগ্রিম টাকা</option>
                  <option value="উত্তোলিত টাকার ফেরত জমা">উত্তোলিত টাকার ফেরত জমা</option>
                  <option value="অন্যান্য (কাস্টম বিবরণ)">অন্যান্য (কাস্টম বিবরণ)</option>
                </select>
                {reason === 'অন্যান্য (কাস্টম বিবরণ)' && (
                  <input
                    type="text"
                    required
                    placeholder="কারণটি স্পষ্টভাবে লিখুন..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="w-full mt-2 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  />
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  অতিরিক্ত নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: আগামী মাসের ১০ তারিখে ফেরত দিবেন..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDrawingModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5 ${
                    txType === 'drawing' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {txType === 'drawing' ? 'উত্তোলন নিশ্চিত করুন' : 'ফেরত জমা নিশ্চিত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Capital Investment Entry */}
      {isAddCapitalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-blue-50">
              <h3 className="text-base font-bold text-blue-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-600" />
                নতুন মূলধন বিনিয়োগ এন্ট্রি
              </h3>
              <button onClick={() => setIsAddCapitalModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCapital} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বিনিয়োগকারীর নাম *
                </label>
                <select
                  value={capitalInvestor}
                  onChange={(e) => setCapitalInvestor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 mb-1.5"
                >
                  <option value="">-- পার্টনার নির্বাচন করুন --</option>
                  {knownPartners.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="অথবা নতুন পার্টনারের নাম লিখুন"
                  value={capitalInvestor}
                  onChange={(e) => setCapitalInvestor(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  খাত / উদ্দেশ্য *
                </label>
                <select
                  value={capitalPurpose}
                  onChange={(e) => setCapitalPurpose(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="দোকানের এডভান্স / জামানত">দোকানের এডভান্স / জামানত</option>
                  <option value="দোকান ডেকোরেশন ও ফার্নিচার">দোকান ডেকোরেশন ও ফার্নিচার</option>
                  <option value="প্রাথমিক মালামাল ক্রয় (Initial Stock)">প্রাথমিক মালামাল ক্রয় (Initial Stock)</option>
                  <option value="কম্পিউটার, সিসিটিভি ও পিওএস সেটআপ">কম্পিউটার, সিসিটিভি ও পিওএস সেটআপ</option>
                  <option value="চলতি মূলধন (Working Capital)">চলতি মূলধন (Working Capital)</option>
                  <option value="অন্যান্য (কাস্টম খাত)">অন্যান্য (কাস্টম খাত)</option>
                </select>
                {capitalPurpose === 'অন্যান্য (কাস্টম খাত)' && (
                  <input
                    type="text"
                    required
                    placeholder="খাতের নাম লিখুন"
                    value={customCapitalPurpose}
                    onChange={(e) => setCustomCapitalPurpose(e.target.value)}
                    className="w-full mt-2 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পরিমাণ (BDT) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="যেমন: ৫০০০০০"
                    value={capitalAmount}
                    onChange={(e) => setCapitalAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-base font-black text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মাধ্যম *
                  </label>
                  <select
                    value={capitalMethod}
                    onChange={(e: any) => setCapitalMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Bank">ব্যাংক (Bank)</option>
                    <option value="Cash">ক্যাশ (Cash)</option>
                    <option value="Cheque">চেক (Cheque)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তারিখ *
                </label>
                <input
                  type="date"
                  required
                  value={capitalDate}
                  onChange={(e) => setCapitalDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বিবরণ / নোট
                </label>
                <input
                  type="text"
                  placeholder="অতিরিক্ত কোনো তথ্য থাকলে লিখুন..."
                  value={capitalNotes}
                  onChange={(e) => setCapitalNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCapitalModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  মূলধন সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Add New Partner */}
      {isAddPartnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-purple-50">
              <h3 className="text-base font-bold text-purple-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-600" />
                নতুন পার্টনার যুক্ত করুন
              </h3>
              <button 
                onClick={() => setIsAddPartnerModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNewPartner} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পার্টনারের পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মোঃ কামরুল হাসান"
                  value={newPartnerName}
                  onChange={(e) => setNewPartnerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  চুক্তিবদ্ধ প্রাথমিক মুনাফা অংশ (%) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    required
                    placeholder="যেমন: ২৫"
                    value={newPartnerShare}
                    onChange={(e) => setNewPartnerShare(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 pr-8 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 font-mono focus:bg-white focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">%</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  পরবর্তীতে প্রয়োজন অনুযায়ী যেকোনো সময় এই শতাংশ অনুপাত পরিবর্তন করা যাবে।
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  চুক্তির নোট বা বিবরণ (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: দোকান পরিচালনায় সক্রিয় পার্টনার"
                  value={newPartnerNotes}
                  onChange={(e) => setNewPartnerNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddPartnerModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  পার্টনার যুক্ত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Partner Voucher Modal */}
      {printVoucherData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full my-8 overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 print:hidden">
              <span className="text-sm font-bold text-slate-800">পার্টনার ভাউচার স্লিপ</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition"
                >
                  <Printer className="w-4 h-4" />
                  প্রিন্ট / PDF
                </button>
                <button onClick={() => setPrintVoucherData(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Voucher Sheet */}
            <div className="p-8 text-slate-800 bg-white">
              <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 uppercase">{shopSettings.shopName || 'GadgetPoint'}</h1>
                  <p className="text-xs text-slate-500 mt-0.5">{shopSettings.address}</p>
                  <p className="text-xs text-slate-500">ফোন: {shopSettings.phone}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-slate-900 text-white text-xs uppercase font-mono tracking-wider rounded-sm font-bold">
                    {printVoucherData.type === 'drawing' ? 'PARTNER DRAWING VOUCHER' : 'PARTNER REPAYMENT SLIP'}
                  </span>
                  <p className="text-xs text-slate-500 mt-2 font-mono">ভাউচার: {printVoucherData.voucherNumber}</p>
                  <p className="text-xs text-slate-500 font-mono">তারিখ: {formatDateDhaka(printVoucherData.date)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">পার্টনারের নাম:</span>
                    <span className="font-bold text-slate-900 text-sm">{printVoucherData.partnerName}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">লেনদেনের ধরন:</span>
                    <span className="font-bold text-slate-900">
                      {printVoucherData.type === 'drawing' ? 'ব্যক্তিগত উত্তোলন (টাকা নেওয়া)' : 'উত্তোলিত টাকা ফেরত জমা'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">পেমেন্ট মাধ্যম:</span>
                    <span className="font-bold text-slate-900">
                      {printVoucherData.paymentMethod === 'Cash' ? 'ক্যাশ ড্রয়ার' : printVoucherData.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">কারণ / খাত:</span>
                    <span className="font-bold text-slate-900">{printVoucherData.reason}</span>
                  </div>
                  {printVoucherData.notes && (
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">নোট:</span>
                      <span className="text-slate-700 italic">{printVoucherData.notes}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1">
                    <span className="font-bold text-sm text-slate-900">টাকার পরিমাণ:</span>
                    <span className="font-black text-lg font-mono text-slate-900">{formatBDT(printVoucherData.amount)}</span>
                  </div>
                </div>

                <div className="pt-16 grid grid-cols-2 text-center text-xs">
                  <div>
                    <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                    <p className="text-slate-600 font-semibold">পার্টনারের স্বাক্ষর</p>
                    <p className="text-[10px] text-slate-400">({printVoucherData.partnerName})</p>
                  </div>
                  <div>
                    <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                    <p className="text-slate-600 font-semibold">অনুমোদনকারী স্বাক্ষর</p>
                    <p className="text-[10px] text-slate-400">({shopSettings.shopName})</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteTarget && (
        <ConfirmDeleteModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title={deleteTarget.title}
          itemName={deleteTarget.itemName}
          itemSubtitle={deleteTarget.itemSubtitle}
          itemId={deleteTarget.itemId}
          entityTypeLabel={deleteTarget.entityTypeLabel}
        />
      )}
    </div>
  );
};
