import React, { useState } from 'react';
import { 
  Wallet, 
  Calendar, 
  Download, 
  ArrowDownLeft, 
  ArrowUpRight, 
  TrendingUp, 
  Layers, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  History, 
  PlusCircle, 
  Building2, 
  Smartphone, 
  Coins, 
  X, 
  Check,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { storage } from '../services/storage';
import { formatBDT, formatDateDhaka, formatDateTimeDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

export const CashbookView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateStr());
  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Closing Form
  const [drawerCash, setDrawerCash] = useState<number | ''>('');
  const [bankBalance, setBankBalance] = useState<number | ''>('');
  const [bkashBalance, setBkashBalance] = useState<number | ''>('');
  const [nagadBalance, setNagadBalance] = useState<number | ''>('');
  const [otherBalance, setOtherBalance] = useState<number | ''>('');
  const [closingNotes, setClosingNotes] = useState('');

  // Delete / Reversal Modal State
  const [deleteModalTarget, setDeleteModalTarget] = useState<{
    isOpen: boolean;
    type: 'cash_closing' | 'customer_payment' | 'supplier_payment' | 'expense' | 'sale' | 'purchase' | 'partner_drawing';
    id: string;
    title: string;
    itemName: string;
    itemSubtitle?: string;
    itemId?: string;
    warningText?: string;
    entityTypeLabel: string;
  } | null>(null);

  const currentUser = storage.getCurrentUser();
  const isSuperAdmin = currentUser.role === 'super_admin';
  const isOwner = currentUser.role === 'owner';
  const canDeleteAccounts = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'accounts_delete'));

  const liquidBreakdown = storage.getLiquidBalanceBreakdown();
  const pastClosings = storage.getCashClosings();

  // Transactions for selected date
  const sales = storage.getSaleInvoices().filter(s => s.date === selectedDate && !s.isReversed);
  const custTxs = storage.getCustomerTransactions().filter(t => t.date === selectedDate && t.type === 'customer_payment');
  const purchases = storage.getPurchaseReceipts().filter(p => p.date === selectedDate && !p.isReversed);
  const supTxs = storage.getSupplierTransactions().filter(t => t.date === selectedDate && t.type === 'supplier_payment');
  const expenses = storage.getExpenses().filter(e => e.date === selectedDate);
  const partnerDrawingsList = storage.getPartnerDrawings().filter(d => d.date === selectedDate);
  const partnerWithdrawals = partnerDrawingsList.filter(d => d.type === 'drawing');
  const partnerRepayments = partnerDrawingsList.filter(d => d.type === 'repayment');

  // Today's Inflows
  const salesCash = sales.reduce((acc, s) => acc + s.paidAmount, 0);
  const customerCollections = custTxs.reduce((acc, t) => acc + t.amount, 0);
  const totalPartnerRepayments = partnerRepayments.reduce((acc, d) => acc + d.amount, 0);
  const totalInflow = salesCash + customerCollections + totalPartnerRepayments;

  // Today's Outflows
  const directPurchasePaid = purchases.reduce((acc, p) => acc + p.paidAmount, 0);
  const supplierPaidLedger = supTxs.reduce((acc, t) => acc + t.amount, 0);
  const totalSupplierPaid = directPurchasePaid + supplierPaidLedger;
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalPartnerDrawings = partnerWithdrawals.reduce((acc, d) => acc + d.amount, 0);
  const totalOutflow = totalSupplierPaid + totalExpenses + totalPartnerDrawings;

  const netDailyMovement = totalInflow - totalOutflow;

  // Calculation for closing verification
  const countDrawer = Number(drawerCash) || 0;
  const countBank = Number(bankBalance) || 0;
  const countBkash = Number(bkashBalance) || 0;
  const countNagad = Number(nagadBalance) || 0;
  const countOther = Number(otherBalance) || 0;
  const countedTotal = countDrawer + countBank + countBkash + countNagad + countOther;

  const handleOpenClosingModal = () => {
    setDrawerCash(liquidBreakdown.cash > 0 ? liquidBreakdown.cash : '');
    setBankBalance(liquidBreakdown.bank > 0 ? liquidBreakdown.bank : '');
    setBkashBalance(liquidBreakdown.bkash > 0 ? liquidBreakdown.bkash : '');
    setNagadBalance(liquidBreakdown.nagad > 0 ? liquidBreakdown.nagad : '');
    setOtherBalance(liquidBreakdown.other > 0 ? liquidBreakdown.other : '');
    setClosingNotes('');
    setIsClosingModalOpen(true);
  };

  const handleSaveClosing = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      storage.recordCashClosing(
        {
          date: selectedDate,
          cashDrawer: countDrawer,
          bankBalance: countBank,
          bkashBalance: countBkash,
          nagadBalance: countNagad,
          otherBalance: countOther,
          totalClosingBalance: countedTotal,
          systemExpectedCash: liquidBreakdown.total,
          cashDiscrepancy: countedTotal - liquidBreakdown.total,
          notes: closingNotes.trim() || undefined,
          closedBy: currentUser.name,
        },
        currentUser.name
      );

      setIsClosingModalOpen(false);
      setRefreshKey(k => k + 1);
      alert('দোকান শেষে আজকের ক্যাশ সফলভাবে ক্লোজিং রেকর্ড করা হয়েছে!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleConfirmDeleteRecord = () => {
    if (!deleteModalTarget) return;
    try {
      if (deleteModalTarget.type === 'cash_closing') {
        storage.deleteCashClosing(deleteModalTarget.id, currentUser, 'ব্যবহারকারী কর্তৃক ডিলিট');
      } else if (deleteModalTarget.type === 'customer_payment') {
        storage.cancelCustomerPayment(deleteModalTarget.id, currentUser, 'ব্যবহারকারী কর্তৃক কালেকশন বাতিল');
      } else if (deleteModalTarget.type === 'supplier_payment') {
        storage.cancelSupplierPayment(deleteModalTarget.id, currentUser, 'ব্যবহারকারী কর্তৃক পেমেন্ট বাতিল');
      } else if (deleteModalTarget.type === 'expense') {
        storage.deleteExpense(deleteModalTarget.id, currentUser, 'ব্যবহারকারী কর্তৃক খরচ ডিলিট');
      } else if (deleteModalTarget.type === 'sale') {
        storage.reverseSaleInvoice(deleteModalTarget.id, 'ব্যবহারকারী কর্তৃক চালান বাতিল', currentUser);
      } else if (deleteModalTarget.type === 'purchase') {
        storage.reversePurchaseReceipt(deleteModalTarget.id, 'ব্যবহারকারী কর্তৃক চালান বাতিল', currentUser);
      } else if (deleteModalTarget.type === 'partner_drawing') {
        storage.deletePartnerDrawing(deleteModalTarget.id, currentUser, 'ক্যাশবুক থেকে বাতিল');
      }
      setDeleteModalTarget(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Cashbook Date', selectedDate],
      ['Current Liquid Balances by Account (দোকানের মোট ক্যাশ হিসাব)'],
      ['Cash in Drawer (ক্যাশ)', liquidBreakdown.cash],
      ['Bank Accounts (ব্যাংক)', liquidBreakdown.bank],
      ['bKash (বিকাশ)', liquidBreakdown.bkash],
      ['Nagad (নগদ)', liquidBreakdown.nagad],
      ['Other (অন্যান্য)', liquidBreakdown.other],
      ['TOTAL LIQUID BALANCE', liquidBreakdown.total],
      [],
      ['Daily Transactions for', selectedDate],
      ['Category', 'Description / Source', 'Method', 'Inflow (BDT)', 'Outflow (BDT)'],
      ...sales.map(s => ['Sales Cash', `Invoice ${s.invoiceNumber} (${s.customerName})`, s.paymentMethod, s.paidAmount, 0]),
      ...custTxs.map(c => ['Customer Due Collection', `${c.customerName} (${c.referenceId})`, c.paymentMethod, c.amount, 0]),
      ...purchases.filter(p => p.paidAmount > 0).map(p => ['Purchase Cash Outflow', `Receipt ${p.receiptNumber} (${p.supplierName})`, p.paymentMethod, 0, p.paidAmount]),
      ...supTxs.map(s => ['Supplier Payable Payment', `Paid to ${s.supplierName} (${s.referenceId})`, s.paymentMethod, 0, s.amount]),
      ...expenses.map(e => ['Operating Expense', `${e.category}: ${e.notes || ''}`, e.paymentMethod, 0, e.amount]),
      ['TOTAL INFLOW', '', '', totalInflow, ''],
      ['TOTAL OUTFLOW', '', '', '', totalOutflow],
      ['NET DAILY MOVEMENT', '', '', netDailyMovement >= 0 ? `+${netDailyMovement}` : `${netDailyMovement}`, ''],
    ];
    exportToCSV(`GadgetPoint_Cashbook_${selectedDate}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Wallet className="w-6 h-6 text-blue-600" />
            দোকানের ক্যাশ ও তারল্য হিসাব (Cash & Account Balances)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            দোকান শেষে ক্যাশে কত টাকা আছে (ক্যাশ ড্রয়ার, ব্যাংক, বিকাশ, নগদ) ও দৈনিক নগদ প্রবাহের নিখুঁত হিসাব
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <Calendar className="w-4 h-4 text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent focus:outline-hidden"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            ক্যাশবুক CSV
          </button>

          {!isSuperAdmin && (
            <button
              onClick={handleOpenClosingModal}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 border border-emerald-400/30 transition transform active:scale-95"
            >
              <Lock className="w-4 h-4 text-emerald-200" />
              দোকান শেষে ক্যাশ ক্লোজিং
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: দোকানের বর্তমান ক্যাশ ও একাউন্ট ব্যালেন্স (Live Balances) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-600" />
            দোকানের মোট ক্যাশ ও ব্যালেন্স (Current Balances by Account)
          </h3>
          <span className="text-xs font-bold text-slate-600">
            টোটাল ক্যাশ: <strong className="text-emerald-700 font-mono text-sm">{formatBDT(liquidBreakdown.total)}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {/* 1. Cash in Counter Drawer */}
          <div className="bg-gradient-to-br from-amber-50/80 via-orange-50/40 to-white p-4 rounded-2xl border border-amber-200/90 shadow-2xs hover:shadow-sm hover:border-amber-400 transition-all">
            <div className="flex items-center justify-between text-amber-900 mb-1.5">
              <span className="text-xs font-bold text-amber-950">নগদ ক্যাশ (Drawer)</span>
              <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                <Coins className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black text-amber-900 font-mono">{formatBDT(liquidBreakdown.cash)}</p>
            <span className="text-[10px] text-amber-700 block mt-1">কাউন্টারে নগদ টাকা</span>
          </div>

          {/* 2. Bank Accounts */}
          <div className="bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-white p-4 rounded-2xl border border-blue-200/90 shadow-2xs hover:shadow-sm hover:border-blue-400 transition-all">
            <div className="flex items-center justify-between text-blue-900 mb-1.5">
              <span className="text-xs font-bold text-blue-950">ব্যাংক একাউন্ট</span>
              <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black text-blue-900 font-mono">{formatBDT(liquidBreakdown.bank)}</p>
            <span className="text-[10px] text-blue-700 block mt-1">কার্ড, চেক ও ব্যাংক জমা</span>
          </div>

          {/* 3. bKash Account */}
          <div className="bg-gradient-to-br from-pink-50/80 via-rose-50/40 to-white p-4 rounded-2xl border border-pink-200/90 shadow-2xs hover:shadow-sm hover:border-pink-400 transition-all">
            <div className="flex items-center justify-between text-pink-900 mb-1.5">
              <span className="text-xs font-bold text-pink-950">বিকাশ (bKash)</span>
              <div className="p-1.5 bg-pink-100 text-pink-700 rounded-lg font-bold text-xs font-mono">
                ৳
              </div>
            </div>
            <p className="text-xl font-black text-pink-900 font-mono">{formatBDT(liquidBreakdown.bkash)}</p>
            <span className="text-[10px] text-pink-700 block mt-1">মার্চেন্ট ও পার্সোনাল বিকাশ</span>
          </div>

          {/* 4. Nagad Account */}
          <div className="bg-gradient-to-br from-orange-50/80 via-amber-50/40 to-white p-4 rounded-2xl border border-orange-200/90 shadow-2xs hover:shadow-sm hover:border-orange-400 transition-all">
            <div className="flex items-center justify-between text-orange-900 mb-1.5">
              <span className="text-xs font-bold text-orange-950">নগদ (Nagad)</span>
              <div className="p-1.5 bg-orange-100 text-orange-700 rounded-lg font-bold text-xs font-mono">
                ৳
              </div>
            </div>
            <p className="text-xl font-black text-orange-900 font-mono">{formatBDT(liquidBreakdown.nagad)}</p>
            <span className="text-[10px] text-orange-700 block mt-1">নগদ ওয়ালেট ব্যালেন্স</span>
          </div>

          {/* 5. Other / Digital */}
          <div className="bg-gradient-to-br from-purple-50/80 via-violet-50/40 to-white p-4 rounded-2xl border border-purple-200/90 shadow-2xs hover:shadow-sm hover:border-purple-400 transition-all col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-purple-900 mb-1.5">
              <span className="text-xs font-bold text-purple-950">অন্যান্য / রকেট</span>
              <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black text-purple-900 font-mono">{formatBDT(liquidBreakdown.other)}</p>
            <span className="text-[10px] text-purple-700 block mt-1">রকেট ও অন্যান্য ডিজিটাল</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Daily Cash Movement (Inflows vs Outflows for Selected Date) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Inflow */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600">মোট নগদ গ্রহণ (Total Inflow)</span>
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 font-mono">+{formatBDT(totalInflow)}</p>
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-1">
            <span>ক্যাশ বিক্রি: {formatBDT(salesCash)}</span>
            <span>কালেকশন: {formatBDT(customerCollections)}</span>
            {totalPartnerRepayments > 0 && (
              <span className="text-indigo-700 font-bold">পার্টনার ফেরত: {formatBDT(totalPartnerRepayments)}</span>
            )}
          </div>
        </div>

        {/* Total Outflow */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600">মোট নগদ প্রদান (Total Outflow)</span>
            <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600 font-mono">-{formatBDT(totalOutflow)}</p>
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-1">
            <span>মাল ক্রয়: {formatBDT(totalSupplierPaid)}</span>
            <span>খরচ: {formatBDT(totalExpenses)}</span>
            {totalPartnerDrawings > 0 && (
              <span className="text-purple-700 font-bold">পার্টনার উত্তোলন: {formatBDT(totalPartnerDrawings)}</span>
            )}
          </div>
        </div>

        {/* Net Daily Movement */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600">দিনের নিট নগদ পরিবর্তন</span>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <p className={`text-2xl font-black ${netDailyMovement >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
            {netDailyMovement >= 0 ? '+' : ''}{formatBDT(netDailyMovement)}
          </p>
          <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
            তারিখ: {formatDateDhaka(selectedDate)} এর সারসংক্ষেপ
          </p>
        </div>
      </div>

      {/* Two Columns: Inflow Details & Outflow Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inflow List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-emerald-50/50 flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-900 uppercase">নগদ গ্রহণ বিবরণী (Cash Inflows)</span>
            <span className="text-xs font-bold text-emerald-800 font-mono">{formatBDT(totalInflow)}</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {sales.length === 0 && custTxs.length === 0 && partnerRepayments.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">এই তারিখে কোনো নগদ গ্রহণ নেই।</div>
            ) : (
              <>
                {sales.filter(s => s.paidAmount > 0).map(s => (
                  <div key={s.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition">
                    <div>
                      <p className="font-bold text-slate-900">{s.customerName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">বিক্রয় চালান: {s.invoiceNumber} ({s.paymentMethod})</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-emerald-700 font-mono">+{formatBDT(s.paidAmount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'sale',
                            id: s.id,
                            title: 'বিক্রয় চালান বাতিল ও ক্যাশ রিভার্সাল',
                            itemName: `${s.customerName} (${s.invoiceNumber})`,
                            itemSubtitle: `নগদ গ্রহণ: ৳${formatBDT(s.paidAmount)} | মেমো: ${s.invoiceNumber}`,
                            itemId: s.invoiceNumber,
                            warningText: `সতর্কতা: এই চালানটি বাতিল করলে বিক্রি হওয়া পণ্য পুনরায় স্টকে ফিরে আসবে এবং ক্যাশবুক থেকে ৳${formatBDT(s.paidAmount)} বাদ যাবে।`,
                            entityTypeLabel: 'বিক্রয় চালান',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="চালান বাতিল ও ক্যাশ রিভার্স করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {custTxs.map(t => (
                  <div key={t.id} className="p-3.5 flex items-center justify-between text-xs bg-emerald-50/20 hover:bg-emerald-50/40 transition">
                    <div>
                      <p className="font-bold text-emerald-900">{t.customerName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">বকেয়া কালেকশন ({t.paymentMethod}) {t.referenceId ? `| ${t.referenceId}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-emerald-700 font-mono">+{formatBDT(t.amount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'customer_payment',
                            id: t.id,
                            title: 'কাস্টমার পেমেন্ট কালেকশন ডিলিট / বাতিল',
                            itemName: t.customerName,
                            itemSubtitle: `রশিদ: ${t.transactionId} | টাকা: ৳${formatBDT(t.amount)} (${t.paymentMethod})`,
                            itemId: t.transactionId,
                            warningText: `সতর্কতা: এই পেমেন্ট রেকর্ডটি মুছে ফেললে গ্রাহকের বকেয়া লেজারে ৳${formatBDT(t.amount)} পুনরায় যোগ হবে এবং ক্যাশবুক থেকে টাকা সমন্বয় হবে।`,
                            entityTypeLabel: 'কাস্টমার পেমেন্ট',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="পেমেন্ট রেকর্ড বাতিল করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {partnerRepayments.map(r => (
                  <div key={r.id} className="p-3.5 flex items-center justify-between text-xs bg-indigo-50/20 hover:bg-indigo-50/40 transition">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">পার্টনার ফেরত</span>
                        <p className="font-bold text-indigo-950">{r.partnerName}</p>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{r.notes || r.reason || 'টাকা বা মূলধন ফেরত জমা'} ({r.paymentMethod}) | ভাউচার: {r.voucherNumber}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-emerald-700 font-mono">+{formatBDT(r.amount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'partner_drawing',
                            id: r.id,
                            title: 'পার্টনার ফেরত রেকর্ড ডিলিট',
                            itemName: `${r.partnerName} (ফেরত)`,
                            itemSubtitle: `ভাউচার: ${r.voucherNumber} | পরিমাণ: ৳${formatBDT(r.amount)} (${r.paymentMethod})`,
                            itemId: r.voucherNumber,
                            warningText: `সতর্কতা: এই লেনদেনটি ডিলিট করলে ক্যাশবুক থেকে ৳${formatBDT(r.amount)} বাদ যাবে এবং পার্টনারের হিসাব পুনঃসমন্বয় হবে।`,
                            entityTypeLabel: 'পার্টনার টাকা ফেরত',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="রেকর্ড ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Outflow List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-rose-50/50 flex items-center justify-between">
            <span className="text-xs font-bold text-rose-900 uppercase">নগদ প্রদান বিবরণী (Cash Outflows)</span>
            <span className="text-xs font-bold text-rose-800 font-mono">{formatBDT(totalOutflow)}</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {purchases.length === 0 && supTxs.length === 0 && expenses.length === 0 && partnerWithdrawals.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">এই তারিখে কোনো নগদ প্রদান নেই।</div>
            ) : (
              <>
                {purchases.filter(p => p.paidAmount > 0).map(p => (
                  <div key={p.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition">
                    <div>
                      <p className="font-bold text-slate-900">{p.supplierName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">মাল ক্রয় নগদ: {p.receiptNumber} ({p.paymentMethod})</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-rose-700 font-mono">-{formatBDT(p.paidAmount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'purchase',
                            id: p.id,
                            title: 'মাল ক্রয় চালান বাতিল ও রিভার্সাল',
                            itemName: `${p.supplierName} (${p.receiptNumber})`,
                            itemSubtitle: `নগদ প্রদান: ৳${formatBDT(p.paidAmount)} | ভাউচার: ${p.receiptNumber}`,
                            itemId: p.receiptNumber,
                            warningText: `সতর্কতা: এই ক্রয় চালানটি বাতিল করলে স্টক থেকে সংশ্লিষ্ট মালামাল বাদ যাবে এবং ক্যাশব্যালেন্স সমন্বয় হবে।`,
                            entityTypeLabel: 'ক্রয় চালান',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="ক্রয় চালান বাতিল করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {supTxs.map(t => (
                  <div key={t.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition">
                    <div>
                      <p className="font-bold text-slate-900">{t.supplierName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">সাপ্লায়ার পাওনা পরিশোধ ({t.paymentMethod})</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-rose-700 font-mono">-{formatBDT(t.amount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'supplier_payment',
                            id: t.id,
                            title: 'সাপ্লায়ার পেমেন্ট রেকর্ড বাতিল',
                            itemName: t.supplierName,
                            itemSubtitle: `ভাউচার: ${t.transactionId} | পরিশোধ: ৳${formatBDT(t.amount)} (${t.paymentMethod})`,
                            itemId: t.transactionId,
                            warningText: `সতর্কতা: এই পেমেন্ট রেকর্ডটি মুছে ফেললে সাপ্লায়ারের পাওনা লেজারে ৳${formatBDT(t.amount)} পুনরায় যুক্ত হবে এবং ক্যাশ থেকে বাদ দেওয়া পেমেন্ট প্রত্যাহার হবে।`,
                            entityTypeLabel: 'সাপ্লায়ার পেমেন্ট',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="পেমেন্ট রেকর্ড বাতিল করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {expenses.map(e => (
                  <div key={e.id} className="p-3.5 flex items-center justify-between text-xs bg-amber-50/20 hover:bg-amber-50/40 transition">
                    <div>
                      <p className="font-bold text-amber-900">{e.category}</p>
                      <p className="text-[11px] text-slate-500">{e.notes || 'দোকান পরিচালনা খরচ'} ({e.paymentMethod})</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-rose-700 font-mono">-{formatBDT(e.amount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'expense',
                            id: e.id,
                            title: 'খরচের রেকর্ড ডিলিট',
                            itemName: e.category,
                            itemSubtitle: `${e.notes || 'দোকান পরিচালনা খরচ'} | পরিমাণ: ৳${formatBDT(e.amount)} (${e.paymentMethod})`,
                            itemId: e.expenseNumber,
                            warningText: `সতর্কতা: এই খরচের রেকর্ডটি ডিলিট করলে ক্যাশবুক থেকে ৳${formatBDT(e.amount)} যোগ হয়ে ব্যালেন্স সমন্বয় হবে।`,
                            entityTypeLabel: 'দোকান পরিচালনা খরচ',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="খরচ ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {partnerWithdrawals.map(w => (
                  <div key={w.id} className="p-3.5 flex items-center justify-between text-xs bg-purple-50/20 hover:bg-purple-50/40 transition">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">পার্টনার উত্তোলন</span>
                        <p className="font-bold text-purple-950">{w.partnerName}</p>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{w.notes || w.reason || 'ব্যক্তিগত প্রয়োজনে ক্যাশ উত্তোলন'} ({w.paymentMethod}) | ভাউচার: {w.voucherNumber}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-rose-700 font-mono">-{formatBDT(w.amount)}</span>
                      {canDeleteAccounts && (
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'partner_drawing',
                            id: w.id,
                            title: 'পার্টনার উত্তোলন রেকর্ড ডিলিট',
                            itemName: `${w.partnerName} (উত্তোলন)`,
                            itemSubtitle: `ভাউচার: ${w.voucherNumber} | পরিমাণ: ৳${formatBDT(w.amount)} (${w.paymentMethod})`,
                            itemId: w.voucherNumber,
                            warningText: `সতর্কতা: এই উত্তোলন রেকর্ডটি ডিলিট করলে ক্যাশবুকে ৳${formatBDT(w.amount)} পুনরায় যোগ হবে এবং পার্টনারের উত্তোলন কমে যাবে।`,
                            entityTypeLabel: 'পার্টনার উত্তোলন',
                          })}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="উত্তোলন রেকর্ড ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Past Daily Closings Table */}
      {pastClosings.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <History className="w-4 h-4 text-blue-600" />
              পূর্বে সংরক্ষিত দোকান ক্লোজিং হিস্ট্রি ({pastClosings.length})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">ক্লোজিং নং ও তারিখ</th>
                  <th className="py-2.5 px-4 text-right">ড্রয়ার ক্যাশ</th>
                  <th className="py-2.5 px-4 text-right">ব্যাংক</th>
                  <th className="py-2.5 px-4 text-right">বিকাশ</th>
                  <th className="py-2.5 px-4 text-right">নগদ</th>
                  <th className="py-2.5 px-4 text-right font-black text-slate-900">মোট ক্লোজিং ক্যাশ</th>
                  <th className="py-2.5 px-4">ক্লোজ করেছেন</th>
                  <th className="py-2.5 px-4">নোট</th>
                  {canDeleteAccounts && <th className="py-2.5 px-4 text-center">অ্যাকশন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pastClosings.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                      {c.closingNumber} <span className="font-normal text-slate-400">({formatDateDhaka(c.date)})</span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700">{formatBDT(c.cashDrawer)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-blue-700">{formatBDT(c.bankBalance)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-pink-700">{formatBDT(c.bkashBalance)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-orange-700">{formatBDT(c.nagadBalance)}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-black text-slate-900">{formatBDT(c.totalClosingBalance)}</td>
                    <td className="py-2.5 px-4 text-slate-700">{c.closedBy}</td>
                    <td className="py-2.5 px-4 text-slate-500">{c.notes || '-'}</td>
                    {canDeleteAccounts && (
                      <td className="py-2.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setDeleteModalTarget({
                            isOpen: true,
                            type: 'cash_closing',
                            id: c.id,
                            title: 'ক্যাশ ক্লোজিং হিস্ট্রি ডিলিট',
                            itemName: `ক্লোজিং নং: ${c.closingNumber}`,
                            itemSubtitle: `তারিখ: ${formatDateDhaka(c.date)} | মোট ক্যাশ: ${formatBDT(c.totalClosingBalance)}`,
                            itemId: c.closingNumber,
                            warningText: 'আপনি কি নিশ্চিতভাবে এই ক্লোজিং রেকর্ডটি ডিলিট করতে চান? ডিলিট করলে এই দিনের হিসাব ক্লোজিং রেকর্ড চিরতরে মুছে যাবে।',
                            entityTypeLabel: 'ক্যাশ ক্লোজিং',
                          })}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition inline-flex items-center"
                          title="এই ক্লোজিং রেকর্ডটি ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: দোকান শেষে ক্যাশ ক্লোজিং (Day-End Cash Closing Modal) */}
      {isClosingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-base font-bold text-white">দোকান শেষে ক্যাশ ক্লোজিং</h3>
                  <p className="text-xs text-slate-400 font-mono">তারিখ: {formatDateDhaka(selectedDate)}</p>
                </div>
              </div>
              <button onClick={() => setIsClosingModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClosing} className="p-6 space-y-4">
              <p className="text-xs text-slate-600">
                দোকান বন্ধ করার সময় ড্রয়ার ও বিভিন্ন একাউন্টে থাকা প্রকৃত ব্যালেন্স গণনা করে নিচে লিখুন:
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ১. কাউন্টার ক্যাশ ড্রয়ার (Cash ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={drawerCash}
                    onChange={(e) => setDrawerCash(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-emerald-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ২. ব্যাংক একাউন্ট (Bank ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={bankBalance}
                    onChange={(e) => setBankBalance(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-blue-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ৩. বিকাশ ব্যালেন্স (bKash ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={bkashBalance}
                    onChange={(e) => setBkashBalance(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-pink-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ৪. নগদ ব্যালেন্স (Nagad ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={nagadBalance}
                    onChange={(e) => setNagadBalance(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-orange-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ৫. অন্যান্য / কার্ড / রকেট (Other ৳)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={otherBalance}
                  onChange={(e) => setOtherBalance(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 text-sm"
                />
              </div>

              {/* Total Counted Box */}
              <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-600 block">গণনাকৃত মোট ক্যাশ ব্যালেন্স:</span>
                  <span className="text-xl font-black text-slate-900">{formatBDT(countedTotal)}</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-slate-500 block">সিস্টেম হিসাব:</span>
                  <span className="font-bold text-emerald-700 font-mono">{formatBDT(liquidBreakdown.total)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ক্লোজিং মন্তব্য / নোট (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: আজকের হিসাব মিলিয়ে ড্রয়ার লক করা হলো..."
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsClosingModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  ক্লোজিং নিশ্চিত ও সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Cash & Account Records */}
      {deleteModalTarget && (
        <ConfirmDeleteModal
          isOpen={deleteModalTarget.isOpen}
          onClose={() => setDeleteModalTarget(null)}
          onConfirm={handleConfirmDeleteRecord}
          title={deleteModalTarget.title}
          itemName={deleteModalTarget.itemName}
          itemSubtitle={deleteModalTarget.itemSubtitle}
          itemId={deleteModalTarget.itemId}
          warningText={deleteModalTarget.warningText}
          entityTypeLabel={deleteModalTarget.entityTypeLabel}
        />
      )}
    </div>
  );
};
