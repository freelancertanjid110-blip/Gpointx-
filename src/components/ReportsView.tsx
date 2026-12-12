import React, { useState } from 'react';
import { 
  BarChart3, 
  Calendar, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Truck, 
  Package, 
  DollarSign, 
  Filter, 
  Layers, 
  Tag, 
  PieChart, 
  Award,
  ChevronRight,
  ArrowUpRight,
  AlertCircle,
  Scale,
  Percent
} from 'lucide-react';
import { storage } from '../services/storage';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';

export const ReportsView: React.FC = () => {
  const [reportType, setReportType] = useState<'profit_loss' | 'sales' | 'purchases' | 'due' | 'payable' | 'valuation'>('profit_loss');
  const [startDate, setStartDate] = useState(() => {
    // Default to start of current month
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [endDate, setEndDate] = useState(getTodayDateStr());
  const [breakdownView, setBreakdownView] = useState<'category' | 'brand' | 'products'>('category');

  const sales = storage.getSaleInvoices().filter(s => !s.isReversed && s.date >= startDate && s.date <= endDate);
  const purchases = storage.getPurchaseReceipts().filter(p => !p.isReversed && p.date >= startDate && p.date <= endDate);
  const customers = storage.getCustomers();
  const suppliers = storage.getSuppliers();
  const products = storage.getProducts();

  const profitLoss = storage.getProfitAndLossReport(startDate, endDate);

  // Quick Date Range Helpers
  const setFilterToday = () => {
    const today = getTodayDateStr();
    setStartDate(today);
    setEndDate(today);
  };

  const setFilterThisMonth = () => {
    const d = new Date();
    setStartDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
    setEndDate(getTodayDateStr());
  };

  const setFilterLastMonth = () => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(year, d.getMonth() + 1, 0).getDate();
    setStartDate(`${year}-${month}-01`);
    setEndDate(`${year}-${month}-${lastDay}`);
  };

  const handleExportCurrentReport = () => {
    if (reportType === 'profit_loss') {
      const rows = [
        ['Profit & Loss Statement (লাভ ও ক্ষতি বিবরণী)'],
        ['Period', `${startDate} to ${endDate}`],
        ['Total Sales Revenue (মোট বিক্রয়)', profitLoss.totalSalesRevenue],
        ['Cost of Goods Sold - COGS (পণ্যের ক্রয়মূল্য)', profitLoss.totalCostOfGoodsSold],
        ['Total Customer Discounts (ছাড়)', profitLoss.totalDiscounts],
        ['Gross Profit (গ্রস লাভ)', profitLoss.grossProfit],
        ['Gross Margin %', `${profitLoss.grossProfitMarginPct.toFixed(1)}%`],
        ['Shop Operating Expenses (দোকান পরিচালনা খরচ)', profitLoss.totalOperatingExpenses],
        ['Net Profit or Loss (নিট লাভ বা ক্ষতি)', profitLoss.netProfitOrLoss],
        ['Status', profitLoss.isProfit ? 'PROFIT (লাভ)' : 'LOSS (ক্ষতি)'],
        ['Net Margin %', `${profitLoss.netProfitMarginPct.toFixed(1)}%`],
        [],
        ['CATEGORY WISE PROFIT (খাতভিত্তিক লাভ)'],
        ['Category', 'Quantity Sold', 'Sales Revenue', 'Cost of Goods', 'Gross Profit', 'Margin %'],
        ...profitLoss.categoryBreakdown.map(c => [
          c.categoryNameBn || c.categoryName,
          c.quantitySold,
          c.salesRevenue,
          c.costPrice,
          c.grossProfit,
          `${c.marginPct.toFixed(1)}%`
        ]),
        [],
        ['BRAND WISE PROFIT (ব্র্যান্ডভিত্তিক লাভ)'],
        ['Brand', 'Quantity Sold', 'Sales Revenue', 'Cost of Goods', 'Gross Profit', 'Margin %'],
        ...profitLoss.brandBreakdown.map(b => [
          b.brandName,
          b.quantitySold,
          b.salesRevenue,
          b.costPrice,
          b.grossProfit,
          `${b.marginPct.toFixed(1)}%`
        ]),
        [],
        ['PARTNER PROFIT DISTRIBUTION (পার্টনারদের চুক্তিভিত্তিক মুনাফা বণ্টন)'],
        ['Partner Name', 'Agreed Ratio %', 'Capital Invested (BDT)', 'Capital %', 'Share of Profit (BDT)', 'Current Net Drawings (BDT)', 'Remaining Balance (BDT)'],
        ...(profitLoss.partnerProfitDistribution || []).map(p => [
          p.partnerName,
          `${p.sharePercentage}%`,
          p.totalInvested,
          `${p.capitalRatioPct.toFixed(1)}%`,
          p.shareAmount,
          p.netDrawings,
          p.remainingProfitBalance
        ]),
      ];
      exportToCSV(`GadgetPoint_Profit_Loss_${startDate}_${endDate}.csv`, rows);
    } else if (reportType === 'sales') {
      const rows = [
        ['Date Range', `${startDate} to ${endDate}`],
        ['Invoice No', 'Date', 'Customer Name', 'Phone', 'Subtotal', 'Discount', 'Grand Total', 'Paid Amount', 'Due Amount'],
        ...sales.map(s => [s.invoiceNumber, s.date, s.customerName, s.customerPhone || '', s.subtotal, s.discount, s.grandTotal, s.paidAmount, s.dueAmount]),
      ];
      exportToCSV(`GadgetPoint_SalesReport_${startDate}_${endDate}.csv`, rows);
    } else if (reportType === 'purchases') {
      const rows = [
        ['Date Range', `${startDate} to ${endDate}`],
        ['Receipt No', 'Date', 'Supplier Company', 'Subtotal', 'Shipping', 'Grand Total', 'Paid', 'Payable Due'],
        ...purchases.map(p => [p.receiptNumber, p.date, p.supplierName, p.subtotal, p.shippingOrOtherCost, p.grandTotal, p.paidAmount, p.payableAmount]),
      ];
      exportToCSV(`GadgetPoint_PurchasesReport_${startDate}_${endDate}.csv`, rows);
    } else if (reportType === 'due') {
      const rows = [
        ['Customer Due Report (Receivables)'],
        ['Customer ID', 'Name', 'Phone', 'Opening Balance', 'Credit Sales', 'Total Payments', 'Current Due'],
        ...customers.map(c => [c.customerId, c.name, c.phone, c.openingBalance, c.totalCreditSales, c.totalPayments, c.currentDue]),
      ];
      exportToCSV(`GadgetPoint_CustomerDueReport_${getTodayDateStr()}.csv`, rows);
    } else if (reportType === 'payable') {
      const rows = [
        ['Supplier Payable Report'],
        ['Supplier ID', 'Company', 'Contact Person', 'Phone', 'Opening Payable', 'Total Purchases', 'Total Payments', 'Current Payable'],
        ...suppliers.map(s => [s.supplierId, s.company, s.name, s.phone, s.openingPayable, s.totalPurchases, s.totalPayments, s.currentPayable]),
      ];
      exportToCSV(`GadgetPoint_SupplierPayableReport_${getTodayDateStr()}.csv`, rows);
    } else if (reportType === 'valuation') {
      const rows = [
        ['Inventory Valuation Report (Weighted Average Cost)'],
        ['Product ID', 'Name', 'SKU', 'Brand', 'Category', 'Stock Qty', 'Weighted Unit Cost', 'Total Cost Valuation', 'Selling Price', 'Potential Revenue'],
        ...products.map(p => [
          p.productId,
          p.name,
          p.sku,
          p.brand,
          p.category,
          p.stock,
          p.purchaseCost,
          p.stock * p.purchaseCost,
          p.sellingPrice,
          p.stock * p.sellingPrice,
        ]),
      ];
      exportToCSV(`GadgetPoint_InventoryValuation_${getTodayDateStr()}.csv`, rows);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            লাভ-ক্ষতি ও ব্যবসায়িক রিপোর্ট (Profit & Loss ERP)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            কত টাকা লাভ বা ক্ষতি হলো, কোন খাত থেকে কত লাভ হয়েছে, বিক্রয় ও ইনভেন্টরির পূর্ণাঙ্গ হিসাব
          </p>
        </div>

        <button
          onClick={handleExportCurrentReport}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
        >
          <Download className="w-4 h-4" />
          রিপোর্ট এক্সপোর্ট (CSV)
        </button>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-bold">
        <button
          onClick={() => setReportType('profit_loss')}
          className={`py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
            reportType === 'profit_loss' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          লাভ ও ক্ষতি বিবরণী
        </button>
        <button
          onClick={() => setReportType('sales')}
          className={`py-2 px-3 rounded-xl transition ${reportType === 'sales' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
        >
          বিক্রয় রিপোর্ট
        </button>
        <button
          onClick={() => setReportType('purchases')}
          className={`py-2 px-3 rounded-xl transition ${reportType === 'purchases' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
        >
          ক্রয় রিপোর্ট
        </button>
        <button
          onClick={() => setReportType('due')}
          className={`py-2 px-3 rounded-xl transition ${reportType === 'due' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
        >
          কাস্টমার বকেয়া
        </button>
        <button
          onClick={() => setReportType('payable')}
          className={`py-2 px-3 rounded-xl transition ${reportType === 'payable' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
        >
          সাপ্লায়ার পাওনা
        </button>
        <button
          onClick={() => setReportType('valuation')}
          className={`py-2 px-3 rounded-xl transition ${reportType === 'valuation' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
        >
          স্টক ভ্যালুয়েশন
        </button>
      </div>

      {/* Date Range Filter Ribbon */}
      {(reportType === 'profit_loss' || reportType === 'sales' || reportType === 'purchases') && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-700 flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-blue-600" />
              সময়সীমা:
            </span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">হতে:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-slate-800 bg-slate-50"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">পর্যন্ত:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-slate-800 bg-slate-50"
              />
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex items-center gap-2">
            <button
              onClick={setFilterToday}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition"
            >
              আজকের দিন
            </button>
            <button
              onClick={setFilterThisMonth}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition"
            >
              চলতি মাস
            </button>
            <button
              onClick={setFilterLastMonth}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition"
            >
              বিগত মাস
            </button>
          </div>
        </div>
      )}

      {/* REPORT VIEW 1: PROFIT & LOSS STATEMENT */}
      {reportType === 'profit_loss' && (
        <div className="space-y-6">
          {/* Main Profit / Loss Banner Card */}
          <div className={`p-6 rounded-3xl border shadow-lg text-white relative overflow-hidden ${
            profitLoss.isProfit 
              ? 'bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 border-emerald-500/30'
              : 'bg-gradient-to-br from-rose-900 via-red-900 to-slate-900 border-rose-500/30'
          }`}>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold mb-3">
                  {profitLoss.isProfit ? (
                    <TrendingUp className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-rose-300" />
                  )}
                  <span>
                    হিসাবের সময়: {formatDateDhaka(startDate)} হতে {formatDateDhaka(endDate)}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs uppercase font-bold tracking-wider text-slate-300">
                    নিট ফলাফল ({profitLoss.isProfit ? 'প্রকৃত লাভ' : 'প্রকৃত ক্ষতি / লোকসান'})
                  </span>
                  <div className="text-3xl md:text-5xl font-black tracking-tight">
                    {profitLoss.isProfit ? '+' : ''}{formatBDT(profitLoss.netProfitOrLoss)}
                  </div>
                  <p className="text-xs text-slate-200 mt-2">
                    {profitLoss.isProfit ? (
                      <span>আলহামদুলিল্লাহ, মোট লাভ মার্জিন: <strong>{profitLoss.netProfitMarginPct.toFixed(1)}%</strong></span>
                    ) : (
                      <span>সতর্কতা: খরচ বিক্রয় লাভের চেয়ে বেশি হয়েছে (-{profitLoss.netProfitMarginPct.toFixed(1)}%)</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Formula Steps Breakdown Box */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-xs space-y-2 min-w-[280px]">
                <div className="flex justify-between items-center text-slate-300">
                  <span>মোট বিক্রয় রেভিনিউ:</span>
                  <span className="font-mono font-bold text-white">{formatBDT(profitLoss.totalSalesRevenue)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>পণ্যের ক্রয়মূল্য (COGS):</span>
                  <span className="font-mono text-rose-300">-{formatBDT(profitLoss.totalCostOfGoodsSold)}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-white/10 font-bold text-white">
                  <span>গ্রস লাভ (Gross Profit):</span>
                  <span className="font-mono text-emerald-300">{formatBDT(profitLoss.grossProfit)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>দোকান পরিচালনা খরচ:</span>
                  <span className="font-mono text-amber-300">-{formatBDT(profitLoss.totalOperatingExpenses)}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 border-t border-white/20 font-black text-sm text-white">
                  <span>চূড়ান্ত নিট লাভ / ক্ষতি:</span>
                  <span className="font-mono">{formatBDT(profitLoss.netProfitOrLoss)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Mini Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">মোট বিক্রয়</span>
              <p className="text-xl font-black text-slate-900 mt-1">{formatBDT(profitLoss.totalSalesRevenue)}</p>
              <p className="text-[11px] text-slate-400 mt-1">{profitLoss.totalInvoicesCount} টি চালান</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">পণ্যের ক্রয়মূল্য</span>
              <p className="text-xl font-black text-slate-700 mt-1">{formatBDT(profitLoss.totalCostOfGoodsSold)}</p>
              <p className="text-[11px] text-slate-400 mt-1">{profitLoss.totalItemsSoldCount} টি পণ্য বিক্রিত</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">গ্রস লাভ ও মার্জিন</span>
              <p className="text-xl font-black text-emerald-700 mt-1">{formatBDT(profitLoss.grossProfit)}</p>
              <p className="text-[11px] text-emerald-600 font-bold mt-1">{profitLoss.grossProfitMarginPct.toFixed(1)}% গ্রস মার্জিন</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">দোকান খরচ (Expense)</span>
              <p className="text-xl font-black text-amber-700 mt-1">{formatBDT(profitLoss.totalOperatingExpenses)}</p>
              <p className="text-[11px] text-slate-400 mt-1">চা, ভাড়া, বেতন ইত্যাদি</p>
            </div>
          </div>

          {/* Section: কোন খাত থেকে কত টাকা লাভ হয়েছে (Profit Breakdown by Category, Brand, Product) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Breakdown Subtabs */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-blue-600" />
                  কোন খাত থেকে কত টাকা লাভ হয়েছে (Profit Breakdown)
                </h3>
                <p className="text-xs text-slate-500">
                  ক্যাটাগরি, ব্র্যান্ড ও নির্দিষ্ট প্রোডাক্ট মডেল অনুযায়ী লাভের তুলনামূলক বিবরণী
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setBreakdownView('category')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    breakdownView === 'category' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ক্যাটাগরি খাত
                </button>
                <button
                  onClick={() => setBreakdownView('brand')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    breakdownView === 'brand' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ব্র্যান্ডভিত্তিক লাভ
                </button>
                <button
                  onClick={() => setBreakdownView('products')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    breakdownView === 'products' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  টপ লাভজনক পণ্য
                </button>
              </div>
            </div>

            {/* Sub-view 1: Category Breakdown */}
            {breakdownView === 'category' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">ক্যাটাগরি / খাত</th>
                      <th className="py-3 px-4 text-center">বিক্রি (পরিমাণ)</th>
                      <th className="py-3 px-4 text-right">মোট বিক্রয় রেভিনিউ</th>
                      <th className="py-3 px-4 text-right">পণ্যের ক্রয়মূল্য</th>
                      <th className="py-3 px-4 text-right font-black text-emerald-700">অর্জিত মোট লাভ</th>
                      <th className="py-3 px-4 text-right">প্রফিট মার্জিন (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profitLoss.categoryBreakdown.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          নির্বাচিত সময়ে কোনো বিক্রয় রেকর্ড পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      profitLoss.categoryBreakdown.map((cat, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                                {idx + 1}
                              </span>
                              <div>
                                <p className="font-bold text-slate-900">{cat.categoryNameBn || cat.categoryName}</p>
                                <span className="text-[10px] text-slate-400">{cat.categoryName}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-bold">{cat.quantitySold} টি</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">{formatBDT(cat.salesRevenue)}</td>
                          <td className="py-3 px-4 text-right font-mono text-slate-500">{formatBDT(cat.costPrice)}</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-emerald-700 text-sm">{formatBDT(cat.grossProfit)}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                              {cat.marginPct.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Sub-view 2: Brand Breakdown */}
            {breakdownView === 'brand' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">ব্র্যান্ডের নাম</th>
                      <th className="py-3 px-4 text-center">বিক্রি (টি)</th>
                      <th className="py-3 px-4 text-right">মোট বিক্রয় রেভিনিউ</th>
                      <th className="py-3 px-4 text-right">ক্রয়মূল্য</th>
                      <th className="py-3 px-4 text-right font-black text-emerald-700">মোট লাভ</th>
                      <th className="py-3 px-4 text-right">প্রফিট মার্জিন (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profitLoss.brandBreakdown.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          নির্বাচিত সময়ে কোনো ব্র্যান্ডের বিক্রি রেকর্ড পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      profitLoss.brandBreakdown.map((b, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                            <Tag className="w-4 h-4 text-slate-400" />
                            <span>{b.brandName}</span>
                          </td>
                          <td className="py-3 px-4 text-center font-bold">{b.quantitySold} টি</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">{formatBDT(b.salesRevenue)}</td>
                          <td className="py-3 px-4 text-right font-mono text-slate-500">{formatBDT(b.costPrice)}</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-emerald-700 text-sm">{formatBDT(b.grossProfit)}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                              {b.marginPct.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Sub-view 3: Top Profitable Products */}
            {breakdownView === 'products' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">পণ্য ও SKU</th>
                      <th className="py-3 px-4">ক্যাটাগরি ও ব্র্যান্ড</th>
                      <th className="py-3 px-4 text-center">বিক্রি (টি)</th>
                      <th className="py-3 px-4 text-right">বিক্রয় রেভিনিউ</th>
                      <th className="py-3 px-4 text-right font-black text-emerald-700">অর্জিত মোট লাভ</th>
                      <th className="py-3 px-4 text-right">মার্জিন (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profitLoss.topProfitableProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          নির্বাচিত সময়ে কোনো প্রোডাক্ট বিক্রি রেকর্ড পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      profitLoss.topProfitableProducts.map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-[10px]">
                                {idx + 1}
                              </span>
                              <div>
                                <p className="font-bold text-slate-900">{p.name}</p>
                                <span className="text-[10px] font-mono text-slate-400">{p.sku}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{p.brand} ({p.category})</td>
                          <td className="py-3 px-4 text-center font-bold">{p.quantitySold} টি</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">{formatBDT(p.salesRevenue)}</td>
                          <td className="py-3 px-4 text-right font-mono font-black text-emerald-700 text-sm">{formatBDT(p.grossProfit)}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-700">
                            {p.marginPct.toFixed(1)}%
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section: পার্টনারদের মধ্যে নিট মুনাফা বণ্টন (Partner Agreed Profit Distribution) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-purple-50 via-slate-50 to-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-purple-700" />
                  পার্টনারদের মধ্যে নিট মুনাফা বণ্টন (Partner Agreed Profit Distribution)
                </h3>
                <p className="text-xs text-slate-500">
                  মূলধন যা-ই থাকুক না কেন, পার্টনারদের পূর্বনির্ধারিত চুক্তিবদ্ধ শতকরা হার (যেমন: ২০%, ৩০%, ৪০%, ৫০%) অনুযায়ী নিট লাভ বা ক্ষতি হিসাব করা হয়েছে।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-purple-900 bg-purple-100 px-3 py-1 rounded-full border border-purple-200">
                  মোট নিট {profitLoss.isProfit ? 'লাভ' : 'ক্ষতি'}: {formatBDT(profitLoss.netProfitOrLoss)}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">পার্টনারের নাম</th>
                    <th className="py-3 px-4 text-center">চুক্তিবদ্ধ মুনাফা হার (%)</th>
                    <th className="py-3 px-4 text-right">মোট মূলধন বিনিয়োগ</th>
                    <th className="py-3 px-4 text-center">মূলধনের ভাগ (%)</th>
                    <th className="py-3 px-4 text-right font-black text-emerald-700">মুনাফার অংশ (BDT)</th>
                    <th className="py-3 px-4 text-right text-rose-600">উত্তোলন স্থিতি</th>
                    <th className="py-3 px-4 text-right font-black text-slate-900">সমন্বয় শেষে অবশিষ্ট প্রাপ্য</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(!profitLoss.partnerProfitDistribution || profitLoss.partnerProfitDistribution.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        কোনো পার্টনার তথ্য পাওয়া যায়নি
                      </td>
                    </tr>
                  ) : (
                    profitLoss.partnerProfitDistribution.map((item, idx) => {
                      const isPositive = item.remainingProfitBalance >= 0;
                      return (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                                {idx + 1}
                              </span>
                              <div>
                                <p className="font-bold text-slate-900 text-sm">{item.partnerName}</p>
                                <span className="text-[10px] text-slate-400">ব্যবসায়ের অংশীদার</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-900 border border-purple-200">
                              {item.sharePercentage}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-medium text-slate-600">
                            {formatBDT(item.totalInvested)}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-slate-500">
                            {item.capitalRatioPct.toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-black text-emerald-700 text-sm">
                            {formatBDT(item.shareAmount)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                            -{formatBDT(item.netDrawings)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-black text-sm">
                            <span className={isPositive ? 'text-emerald-700' : 'text-rose-600'}>
                              {isPositive ? '+' : ''}{formatBDT(item.remainingProfitBalance)}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-purple-600" />
                পার্টনারদের শতকরা হার পরিবর্তন করতে চাইলে "পার্টনার হিসাব" মেনুর "মুনাফা বণ্টন অনুপাত" ট্যাব থেকে নির্ধারণ করতে পারেন।
              </span>
              <span className="font-semibold text-slate-700">
                চুক্তিভিত্তিক বণ্টন অনুপাত অনুযায়ী হিসাব সুরক্ষিত
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Other Report Tables Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* REPORT 2: Sales */}
        {reportType === 'sales' && (
          <div>
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">তারিখ: {formatDateDhaka(startDate)} থেকে {formatDateDhaka(endDate)}</span>
              <div className="flex gap-4 font-bold">
                <span>মোট বিক্রয়: {formatBDT(sales.reduce((acc, s) => acc + s.grandTotal, 0))}</span>
                <span className="text-emerald-700">নগদ প্রাপ্তি: {formatBDT(sales.reduce((acc, s) => acc + s.paidAmount, 0))}</span>
                <span className="text-rose-600">বকেয়া: {formatBDT(sales.reduce((acc, s) => acc + s.dueAmount, 0))}</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">চালান নং ও তারিখ</th>
                    <th className="py-2.5 px-4">ক্রেতার নাম</th>
                    <th className="py-2.5 px-4 text-right">মূল্য (Subtotal)</th>
                    <th className="py-2.5 px-4 text-right">ছাড় (Discount)</th>
                    <th className="py-2.5 px-4 text-right">সর্বমোট (Grand Total)</th>
                    <th className="py-2.5 px-4 text-right text-emerald-700">নগদ পরিশোধ</th>
                    <th className="py-2.5 px-4 text-right text-rose-700">বকেয়া</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{s.invoiceNumber} <span className="font-normal text-slate-400">({formatDateDhaka(s.date)})</span></td>
                      <td className="py-2.5 px-4 font-bold text-slate-800">{s.customerName}</td>
                      <td className="py-2.5 px-4 text-right font-mono">{formatBDT(s.subtotal)}</td>
                      <td className="py-2.5 px-4 text-right font-mono text-rose-600">-{formatBDT(s.discount)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{formatBDT(s.grandTotal)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700">{formatBDT(s.paidAmount)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-700">{formatBDT(s.dueAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 3: Purchases */}
        {reportType === 'purchases' && (
          <div>
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">তারিখ: {formatDateDhaka(startDate)} থেকে {formatDateDhaka(endDate)}</span>
              <div className="flex gap-4 font-bold">
                <span>মোট ক্রয়: {formatBDT(purchases.reduce((acc, p) => acc + p.grandTotal, 0))}</span>
                <span className="text-slate-800">পরিশোধ: {formatBDT(purchases.reduce((acc, p) => acc + p.paidAmount, 0))}</span>
                <span className="text-amber-700">বকেয়া পাওনা: {formatBDT(purchases.reduce((acc, p) => acc + p.payableAmount, 0))}</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">ভাউচার নং ও তারিখ</th>
                    <th className="py-2.5 px-4">সাপ্লায়ার কোম্পানি</th>
                    <th className="py-2.5 px-4 text-right">পণ্যের মূল্য</th>
                    <th className="py-2.5 px-4 text-right">পরিবহন</th>
                    <th className="py-2.5 px-4 text-right">সর্বমোট ক্রয়মূল্য</th>
                    <th className="py-2.5 px-4 text-right">পরিশোধ</th>
                    <th className="py-2.5 px-4 text-right text-amber-700">বকেয়া পাওনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchases.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{p.receiptNumber} <span className="font-normal text-slate-400">({formatDateDhaka(p.date)})</span></td>
                      <td className="py-2.5 px-4 font-bold text-slate-800">{p.supplierName}</td>
                      <td className="py-2.5 px-4 text-right font-mono">{formatBDT(p.subtotal)}</td>
                      <td className="py-2.5 px-4 text-right font-mono">{formatBDT(p.shippingOrOtherCost)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{formatBDT(p.grandTotal)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700">{formatBDT(p.paidAmount)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-amber-700">{formatBDT(p.payableAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 4: Customer Due */}
        {reportType === 'due' && (
          <div className="overflow-x-auto">
            <div className="p-4 bg-rose-50 border-b border-rose-200 flex justify-between items-center text-xs font-bold text-rose-900">
              <span>মোট গ্রাহক: {customers.length} জন</span>
              <span>সর্বমোট বকেয়া (Total Receivable): {formatBDT(customers.reduce((acc, c) => acc + c.currentDue, 0))}</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">আইডি ও গ্রাহকের নাম</th>
                  <th className="py-2.5 px-4">মোবাইল</th>
                  <th className="py-2.5 px-4 text-right">ওপেনিং বকেয়া</th>
                  <th className="py-2.5 px-4 text-right">মোট বাকি বিক্রি</th>
                  <th className="py-2.5 px-4 text-right">মোট জমা/পরিশোধ</th>
                  <th className="py-2.5 px-4 text-right font-black text-rose-700">বর্তমান বকেয়া (Due)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map(c => (
                  <tr key={c.customerId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{c.name} <span className="font-normal font-mono text-slate-400">({c.customerId})</span></td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">{c.phone}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(c.openingBalance)}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(c.totalCreditSales)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-emerald-700">{formatBDT(c.totalPayments)}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-black text-rose-700">{formatBDT(c.currentDue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORT 5: Supplier Payable */}
        {reportType === 'payable' && (
          <div className="overflow-x-auto">
            <div className="p-4 bg-amber-50 border-b border-amber-200 flex justify-between items-center text-xs font-bold text-amber-900">
              <span>মোট সাপ্লায়ার: {suppliers.length} টি</span>
              <span>সর্বমোট পাওনা (Total Payable): {formatBDT(suppliers.reduce((acc, s) => acc + s.currentPayable, 0))}</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">সাপ্লায়ার কোম্পানি</th>
                  <th className="py-2.5 px-4">যোগাযোগ ও ফোন</th>
                  <th className="py-2.5 px-4 text-right">ওপেনিং পাওনা</th>
                  <th className="py-2.5 px-4 text-right">মোট মাল ক্রয়</th>
                  <th className="py-2.5 px-4 text-right">মোট পরিশোধ</th>
                  <th className="py-2.5 px-4 text-right font-black text-amber-700">অবশিষ্ট পাওনা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map(s => (
                  <tr key={s.supplierId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{s.company} <span className="font-normal font-mono text-slate-400">({s.supplierId})</span></td>
                    <td className="py-2.5 px-4 text-slate-600">{s.name} ({s.phone})</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(s.openingPayable)}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(s.totalPurchases)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-emerald-700">{formatBDT(s.totalPayments)}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-black text-amber-700">{formatBDT(s.currentPayable)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORT 6: Inventory Valuation at Weighted Average Cost */}
        {reportType === 'valuation' && (
          <div className="overflow-x-auto">
            <div className="p-4 bg-emerald-50 border-b border-emerald-200 flex justify-between items-center text-xs font-bold text-emerald-900">
              <span>মোট মজুদ পণ্য: {products.reduce((acc, p) => acc + p.stock, 0)} টি</span>
              <span>স্টক মোট মূলধন (At Weighted-Average Cost): {formatBDT(products.reduce((acc, p) => acc + (p.stock * p.purchaseCost), 0))}</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">প্রোডাক্টের নাম ও SKU</th>
                  <th className="py-2.5 px-4">ক্যাটাগরি ও ব্র্যান্ড</th>
                  <th className="py-2.5 px-4 text-center">মজুদ (Stock)</th>
                  <th className="py-2.5 px-4 text-right">গড় ক্রয়মূল্য (Cost)</th>
                  <th className="py-2.5 px-4 text-right font-bold text-emerald-700">মোট ক্রয়মূল্য</th>
                  <th className="py-2.5 px-4 text-right">বিক্রয়মূল্য</th>
                  <th className="py-2.5 px-4 text-right font-bold text-blue-700">সম্ভাব্য বিক্রয়মূল্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map(p => (
                  <tr key={p.productId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <span className="font-bold text-slate-900">{p.name}</span>
                      <span className="block text-[11px] font-mono text-slate-400">SKU: {p.sku}</span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{p.brand} ({p.category})</td>
                    <td className="py-2.5 px-4 text-center font-bold">{p.stock} {p.unit}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(p.purchaseCost)}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">{formatBDT(p.stock * p.purchaseCost)}</td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatBDT(p.sellingPrice)}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-blue-700">{formatBDT(p.stock * p.sellingPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
