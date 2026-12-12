import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  PlusCircle, 
  Download, 
  X, 
  Check, 
  Calendar, 
  Coffee, 
  ChevronDown, 
  ChevronUp, 
  FolderPlus, 
  Trash2, 
  Filter, 
  Clock, 
  Receipt, 
  Layers, 
  TrendingDown, 
  CalendarDays,
  Plus,
  Tag
} from 'lucide-react';
import { storage } from '../services/storage';
import { Expense, ExpenseCategory } from '../types';
import { formatBDT, formatDateDhaka, formatDateTimeDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';

export const ExpensesView: React.FC = () => {
  // Navigation & Modal States
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isManageCategoryModalOpen, setIsManageCategoryModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grouped' | 'list'>('grouped');
  const [expandedCategories, setExpandedCategories] = useState<{ [categoryName: string]: boolean }>({
    'Office Tea/Snacks': true, // Keep tea open by default so user sees the 20 + 30 = 50 immediately!
  });

  // Filter States
  const [filterType, setFilterType] = useState<'all' | 'today' | 'this_month' | 'last_month' | 'specific_date' | 'custom_range'>('this_month');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateStr());
  const [startDate, setStartDate] = useState<string>(getTodayDateStr());
  const [endDate, setEndDate] = useState<string>(getTodayDateStr());
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Form State: New Expense
  const [category, setCategory] = useState<string>('Office Tea/Snacks');
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<Expense['paymentMethod']>('Cash');
  const [expenseDate, setExpenseDate] = useState(getTodayDateStr());
  const [notes, setNotes] = useState('');

  // Form State: New Category
  const [newCatNameBn, setNewCatNameBn] = useState('');
  const [newCatNameEn, setNewCatNameEn] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  const expenses = storage.getExpenses();
  const expenseCategories = storage.getExpenseCategories();
  const currentUser = storage.getCurrentUser();
  const isOwnerOrManager = currentUser.role === 'owner' || currentUser.role === 'manager';

  // Helper: Month calculations
  const todayStr = getTodayDateStr();
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const currentYearMonth = `${currentYear}-${currentMonth}`;

  const lastMonthDate = new Date();
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
  const lastYearMonth = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;

  // Filter expenses based on active filter
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      // Category filter
      if (selectedCategoryFilter !== 'all' && e.category !== selectedCategoryFilter) {
        return false;
      }

      // Date / Period filter
      if (filterType === 'all') {
        return true;
      }
      if (filterType === 'today') {
        return e.date === todayStr;
      }
      if (filterType === 'this_month') {
        return e.date.startsWith(currentYearMonth);
      }
      if (filterType === 'last_month') {
        return e.date.startsWith(lastYearMonth);
      }
      if (filterType === 'specific_date') {
        return e.date === selectedDate;
      }
      if (filterType === 'custom_range') {
        return e.date >= startDate && e.date <= endDate;
      }
      return true;
    });
  }, [expenses, filterType, selectedDate, startDate, endDate, selectedCategoryFilter, refreshKey]);

  // Group expenses by category (চা এর মোট টাকা একসাথে দেখানোর জন্য)
  const groupedByCategory = useMemo(() => {
    const groups: { [catName: string]: { categoryObj?: ExpenseCategory; totalAmount: number; items: Expense[] } } = {};

    // First populate from all available categories so even zero-expense categories are available
    for (const cat of expenseCategories) {
      groups[cat.name] = {
        categoryObj: cat,
        totalAmount: 0,
        items: [],
      };
    }

    // Now accumulate filtered expenses
    for (const exp of filteredExpenses) {
      if (!groups[exp.category]) {
        groups[exp.category] = {
          categoryObj: expenseCategories.find(c => c.name === exp.category),
          totalAmount: 0,
          items: [],
        };
      }
      groups[exp.category].totalAmount += exp.amount;
      groups[exp.category].items.push(exp);
    }

    return groups;
  }, [filteredExpenses, expenseCategories]);

  // Overall total for selected filter period
  const totalPeriodExpense = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

  // Toggle category breakdown accordion
  const toggleCategoryExpand = (catName: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catName]: !prev[catName],
    }));
  };

  const handleOpenQuickExpenseForCategory = (catName: string) => {
    setCategory(catName);
    setAmount('');
    setNotes('');
    setExpenseDate(getTodayDateStr());
    setIsAddExpenseModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(amount);
    if (!amountNum || amountNum <= 0) {
      alert('বৈধ খরচের পরিমাণ লিখুন (টাকা ০ এর বেশি হতে হবে)।');
      return;
    }

    try {
      storage.recordExpense(
        {
          category,
          amount: amountNum,
          paymentMethod,
          date: expenseDate,
          notes: notes.trim() || undefined,
          createdBy: currentUser.name,
        },
        currentUser.name
      );

      setIsAddExpenseModalOpen(false);
      setAmount('');
      setNotes('');
      setRefreshKey(k => k + 1);

      // Ensure this category is expanded so user sees their new entry
      setExpandedCategories(prev => ({ ...prev, [category]: true }));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatNameBn.trim()) {
      alert('অনুগ্রহ করে খাতের বাংলা নাম দিন।');
      return;
    }

    const catNameEn = newCatNameEn.trim() || newCatNameBn.trim();
    const newCategory: ExpenseCategory = {
      id: 'exp_cat_' + Date.now(),
      name: catNameEn,
      nameBn: newCatNameBn.trim(),
      isDefault: false,
    };

    storage.saveExpenseCategory(newCategory);
    setNewCatNameBn('');
    setNewCatNameEn('');
    setRefreshKey(k => k + 1);
  };

  const handleDeleteCategory = (catId: string) => {
    if (!confirm('আপনি কি নিশ্চিত যে এই খরচের খাতটি মুছে ফেলতে চান?')) return;
    try {
      storage.deleteExpenseCategory(catId, currentUser);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteExpense = (expId: string) => {
    if (!confirm('আপনি কি নিশ্চিত যে এই খরচের রেকর্ডটি মুছে ফেলতে চান?')) return;
    try {
      storage.deleteExpense(expId, currentUser);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Shop Operating Expense Report (দোকান পরিচালনা খরচ রিপোর্ট)'],
      ['Filter Period', filterType],
      ['Total Amount (BDT)', totalPeriodExpense],
      [],
      ['Expense No', 'Date', 'Category (খাত)', 'Amount (BDT)', 'Payment Method', 'Notes (বিবরণ)', 'Recorded By'],
      ...filteredExpenses.map(e => [
        e.expenseNumber,
        e.date,
        getCategoryNameBn(e.category),
        e.amount,
        e.paymentMethod,
        e.notes || '',
        e.createdBy,
      ])
    ];
    exportToCSV(`GadgetPoint_Expenses_${filterType}_${getTodayDateStr()}.csv`, rows);
  };

  const getCategoryNameBn = (catName: string) => {
    const found = expenseCategories.find(c => c.name === catName);
    return found ? found.nameBn : catName;
  };

  // Human readable title of selected filter period
  const getFilterPeriodLabel = () => {
    if (filterType === 'all') return 'সমস্ত রেকর্ড (All Time)';
    if (filterType === 'today') return `আজকের খরচ (${formatDateDhaka(todayStr)})`;
    if (filterType === 'this_month') {
      const monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
      return `চলতি মাস: ${monthNames[new Date().getMonth()]} ${currentYear}`;
    }
    if (filterType === 'last_month') {
      return `বিগত মাস (${lastYearMonth})`;
    }
    if (filterType === 'specific_date') {
      return `নির্দিষ্ট তারিখ: ${formatDateDhaka(selectedDate)}`;
    }
    if (filterType === 'custom_range') {
      return `${formatDateDhaka(startDate)} হতে ${formatDateDhaka(endDate)}`;
    }
    return '';
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-rose-600" />
            দোকান পরিচালনা খরচ ও চা/নাস্তা লেজার (Expenses)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            প্রতিটি খাতের খরচ একসাথে যোগ হয়ে দেখাবে (যেমন: চা ২০ + ৩০ = ৫০ ৳) এবং মাস ও তারিখ অনুযায়ী ফিল্টার করার পূর্ণাঙ্গ ব্যবস্থা
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwnerOrManager && (
            <button
              onClick={() => setIsManageCategoryModalOpen(true)}
              className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <FolderPlus className="w-4 h-4 text-blue-600" />
              খরচের খাত ম্যানেজ
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            CSV ডাউনলোড
          </button>

          {currentUser.role !== 'super_admin' && (
            <button
              onClick={() => {
                setCategory('Office Tea/Snacks');
                setAmount('');
                setNotes('');
                setExpenseDate(getTodayDateStr());
                setIsAddExpenseModalOpen(true);
              }}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              নতুন খরচ এন্ট্রি
            </button>
          )}
        </div>
      </div>

      {/* Filter Ribbon: Month, Date, Date Range & Categories */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Filter className="w-4 h-4 text-blue-600" />
            <span>ফিল্টার নির্বাচন করুন:</span>
          </div>

          {/* Quick preset buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <button
              onClick={() => setFilterType('today')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'today'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              আজকের দিন
            </button>
            <button
              onClick={() => setFilterType('this_month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'this_month'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              চলতি মাস
            </button>
            <button
              onClick={() => setFilterType('last_month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'last_month'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              গত মাস
            </button>
            <button
              onClick={() => setFilterType('specific_date')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'specific_date'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              নির্দিষ্ট তারিখ
            </button>
            <button
              onClick={() => setFilterType('custom_range')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'custom_range'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              তারিখের পরিসীমা (হতে-পর্যন্ত)
            </button>
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'all'
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              সব রেকর্ড
            </button>
          </div>
        </div>

        {/* Date Inputs depending on Filter Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {filterType === 'specific_date' && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="font-semibold text-slate-600">তারিখ:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent font-bold text-slate-900 focus:outline-hidden"
                />
              </div>
            )}

            {filterType === 'custom_range' && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <span className="text-slate-500">হতে:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-transparent font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <span className="text-slate-500">পর্যন্ত:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-transparent font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            {/* Category Filter Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold">খাত:</span>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden"
              >
                <option value="all">সকল খাতের খরচ</option>
                {expenseCategories.map(c => (
                  <option key={c.id} value={c.name}>{c.nameBn} ({c.name})</option>
                ))}
              </select>
            </div>
          </div>

          {/* View mode toggle (Grouped vs Full Table) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grouped')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'grouped' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              খাত অনুযায়ী একত্রিত ভিউ (Grouped)
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'list' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              তালিকা ভিউ (All Entries)
            </button>
          </div>
        </div>
      </div>

      {/* Total Banner for Selected Period */}
      <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-pink-900 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/30 text-rose-200 text-xs font-semibold mb-1 backdrop-blur-xs">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>{getFilterPeriodLabel()}</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black tracking-tight">
            মোট খরচ: {formatBDT(totalPeriodExpense)}
          </h3>
          <p className="text-xs text-rose-200 mt-0.5">
            মোট {filteredExpenses.length} টি ভাউচার এন্ট্রি রেকর্ড করা হয়েছে।
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenQuickExpenseForCategory('Office Tea/Snacks')}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition transform active:scale-95"
          >
            <Coffee className="w-4 h-4" />
            + চায়ের খরচ যোগ করুন
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: Grouped Category View (খাত অনুযায়ী একসাথে যোগফল এবং বিস্তারিত) */}
      {viewMode === 'grouped' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.keys(groupedByCategory).map((catName) => {
              const group = groupedByCategory[catName];
              const isTea = catName === 'Office Tea/Snacks';
              const isExpanded = !!expandedCategories[catName];
              const percentage = totalPeriodExpense > 0 
                ? Math.round((group.totalAmount / totalPeriodExpense) * 100) 
                : 0;

              return (
                <div
                  key={catName}
                  className={`bg-white rounded-2xl border transition shadow-xs flex flex-col justify-between overflow-hidden ${
                    isTea 
                      ? 'border-amber-300 ring-2 ring-amber-400/20' 
                      : group.totalAmount > 0 
                      ? 'border-slate-200 hover:border-slate-300' 
                      : 'border-slate-200 opacity-80'
                  }`}
                >
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl shrink-0 ${
                          isTea ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {isTea ? <Coffee className="w-5 h-5" /> : <Tag className="w-5 h-5 text-rose-600" />}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">
                            {group.categoryObj?.nameBn || catName}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400 block">{catName}</span>
                        </div>
                      </div>

                      {/* Percentage Badge */}
                      {group.totalAmount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          {percentage}%
                        </span>
                      )}
                    </div>

                    {/* Total Aggregated Amount Box (চায়ের টাকার মধ্যে একসাথে দেখাবে!) */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 uppercase block">একসাথে মোট খরচ</span>
                        <span className="text-xl font-black text-rose-700">{formatBDT(group.totalAmount)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-medium text-slate-500 block">মোট এন্ট্রি</span>
                        <span className="text-xs font-bold text-slate-800">{group.items.length} বার</span>
                      </div>
                    </div>

                    {/* Quick Add Button */}
                    <div className="flex items-center justify-between pt-1">
                      {currentUser.role !== 'super_admin' ? (
                        <button
                          onClick={() => handleOpenQuickExpenseForCategory(catName)}
                          className="text-xs text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          + নতুন এন্ট্রি দিন
                        </button>
                      ) : <span className="text-[10px] text-slate-400 font-medium">ভিউ মোড</span>}

                      {group.items.length > 0 && (
                        <button
                          onClick={() => toggleCategoryExpand(catName)}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition"
                        >
                          <span>{isExpanded ? 'লুকান' : `বিস্তারিত (${group.items.length})`}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable Breakdown List (২০ টাকা + ৩০ টাকার বিস্তারিত হিস্ট্রি) */}
                  {isExpanded && group.items.length > 0 && (
                    <div className="border-t border-slate-100 bg-slate-50/70 p-3 space-y-2 max-h-56 overflow-y-auto">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                        <span>খরচের বিস্তারিত হিস্ট্রি:</span>
                        <span>পরিমাণ</span>
                      </div>
                      <div className="divide-y divide-slate-200/60">
                        {group.items.map((item) => (
                          <div key={item.id} className="py-2 flex items-start justify-between gap-2 text-xs">
                            <div>
                              <p className="font-bold text-slate-800">
                                {item.notes || 'কোনো নোট দেওয়া হয়নি'}
                              </p>
                              <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{formatDateDhaka(item.date)}</span>
                                <span>•</span>
                                <span>{item.paymentMethod}</span>
                                <span>•</span>
                                <span>{item.createdBy.split(' ')[0]}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono font-black text-rose-700">{formatBDT(item.amount)}</span>
                              {isOwnerOrManager && (
                                <button
                                  onClick={() => handleDeleteExpense(item.id)}
                                  className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition"
                                  title="মুছুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: Full Chronological List (সমস্ত খরচের বিস্তারিত তালিকা) */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700">
              {getFilterPeriodLabel()} — মোট রেকর্ড: {filteredExpenses.length} টি
            </span>
            <span className="font-black text-rose-700 text-sm">
              সর্বমোট: {formatBDT(totalPeriodExpense)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">ভাউচার নং ও তারিখ</th>
                  <th className="py-3 px-4">খরচের খাত (Category)</th>
                  <th className="py-3 px-4">বিবরণ / নোট</th>
                  <th className="py-3 px-4">পেমেন্ট মেথড</th>
                  <th className="py-3 px-4">রেকর্ড করেছেন</th>
                  <th className="py-3 px-4 text-right font-black text-rose-700">পরিমাণ (BDT)</th>
                  {isOwnerOrManager && <th className="py-3 px-4 text-center">অ্যাকশন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      নির্বাচিত সময়সীমায় কোনো খরচ পাওয়া যায়নি। ফিল্টার পরিবর্তন করুন অথবা নতুন খরচ এন্ট্রি দিন।
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900">{e.expenseNumber}</span>
                        <span className="block text-[11px] text-slate-400">{formatDateDhaka(e.date)}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {getCategoryNameBn(e.category)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {e.notes || '-'}
                      </td>

                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {e.paymentMethod}
                      </td>

                      <td className="py-3 px-4 text-slate-600">
                        {e.createdBy}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-black text-rose-700 text-sm">
                        {formatBDT(e.amount)}
                      </td>

                      {isOwnerOrManager && (
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleDeleteExpense(e.id)}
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
      )}

      {/* Modal 1: New Expense Entry */}
      {isAddExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-rose-50">
              <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-rose-600" />
                নতুন পরিচালন খরচ এন্ট্রি
              </h3>
              <button onClick={() => setIsAddExpenseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  খরচের খাত নির্বাচন করুন *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                >
                  {expenseCategories.map(c => (
                    <option key={c.id} value={c.name}>{c.nameBn} ({c.name})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    খরচের পরিমাণ (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    autoFocus
                    placeholder="যেমন: 20 বা 500"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-base font-black text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মেথড
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="Cash">ক্যাশ (Cash)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Bank">ব্যাংক (Bank)</option>
                    <option value="Card">কার্ড (Card)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  খরচের তারিখ
                </label>
                <input
                  type="date"
                  required
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বিবরণ / নোট
                </label>
                <input
                  type="text"
                  placeholder="যেমন: সকালের চা ২০ টাকা / মেহমানের জন্য মিষ্টি..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddExpenseModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  খরচ সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Manage Expense Categories (নতুন খরচের খাত তৈরি) */}
      {isManageCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-blue-600" />
                খরচের নির্দিষ্ট খাতসমূহ (Expense Categories)
              </h3>
              <button onClick={() => setIsManageCategoryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Add New Category Form */}
              <form onSubmit={handleAddCategory} className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 space-y-3">
                <span className="text-xs font-bold text-blue-900 block">নতুন খরচের খাত যোগ করুন:</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="খাতের বাংলা নাম (যেমন: বাইক পেট্রোল)"
                    value={newCatNameBn}
                    onChange={(e) => setNewCatNameBn(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="ইংরেজি নাম (যেমন: Bike Fuel)"
                    value={newCatNameEn}
                    onChange={(e) => setNewCatNameEn(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    খাত যুক্ত করুন
                  </button>
                </div>
              </form>

              {/* Current Categories List */}
              <div className="space-y-1.5 max-h-60 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                {expenseCategories.map(c => (
                  <div key={c.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div>
                      <p className="font-bold text-slate-900">{c.nameBn}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{c.name}</p>
                    </div>
                    <div>
                      {c.isDefault ? (
                        <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                          ডিফল্ট খাত
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDeleteCategory(c.id)}
                          className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setIsManageCategoryModalOpen(false)}
                className="px-4 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-900"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
