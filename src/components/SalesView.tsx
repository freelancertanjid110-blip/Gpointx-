import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Trash2, 
  Barcode, 
  Printer, 
  AlertCircle, 
  RotateCcw, 
  UserPlus, 
  Check, 
  X, 
  Receipt, 
  Download 
} from 'lucide-react';
import { storage } from '../services/storage';
import { Product, Customer, SaleInvoice } from '../types';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';

interface Props {
  onPrintInvoice: (inv: SaleInvoice) => void;
  onOpenBarcodeScanner: (onScanned: (code: string) => void) => void;
  onOpenNewCustomer: () => void;
}

export const SalesView: React.FC<Props> = ({
  onPrintInvoice,
  onOpenBarcodeScanner,
  onOpenNewCustomer,
}) => {
  const [activeTab, setActiveTab] = useState<'pos' | 'history'>('pos');
  const [historySearch, setHistorySearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // POS State
  const [cart, setCart] = useState<Array<{ product: Product; quantity: number; unitPrice: number }>>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [walkinName, setWalkinName] = useState('ক্যাশ ক্রেতা (Walk-in)');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [discount, setDiscount] = useState<number | ''>('');
  const [paidAmount, setPaidAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Split' | 'Credit'>('Cash');
  const [saleDate, setSaleDate] = useState(getTodayDateStr());
  const [notes, setNotes] = useState('');
  const [posError, setPosError] = useState<string | null>(null);

  // Reversal State
  const [reversalInvoice, setReversalInvoice] = useState<SaleInvoice | null>(null);
  const [reversalReason, setReversalReason] = useState('');
  const [reversalError, setReversalError] = useState<string | null>(null);

  const products = storage.getProducts();
  const customers = storage.getCustomers();
  const sales = storage.getSaleInvoices();
  const currentUser = storage.getCurrentUser();

  // Filter products for quick selection in POS
  const filteredProducts = products.filter(p => {
    if (!productSearch.trim()) return false;
    const q = productSearch.toLowerCase().trim();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.barcode?.includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const handleAddToCart = (product: Product) => {
    setPosError(null);
    if (product.stock <= 0) {
      setPosError(`"${product.name}" এর পর্যাপ্ত স্টক নেই (স্টক: 0)!`);
      return;
    }

    const existingIdx = cart.findIndex(item => item.product.productId === product.productId);
    if (existingIdx >= 0) {
      if (cart[existingIdx].quantity + 1 > product.stock) {
        setPosError(`স্টকে সর্বোচ্চ ${product.stock} টি রয়েছে!`);
        return;
      }
      const newCart = [...cart];
      newCart[existingIdx].quantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { product, quantity: 1, unitPrice: product.sellingPrice }]);
    }
    setProductSearch('');
  };

  const handleBarcodeScanned = (code: string) => {
    const prod = storage.findProductByBarcode(code) || storage.findProductBySku(code);
    if (prod) {
      handleAddToCart(prod);
    } else {
      setPosError(`বারকোড/SKU "${code}" যুক্ত কোনো প্রোডাক্ট পাওয়া যায়নি।`);
    }
  };

  const handleUpdateCartQty = (idx: number, delta: number) => {
    setPosError(null);
    const item = cart[idx];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      handleRemoveFromCart(idx);
      return;
    }
    if (newQty > item.product.stock) {
      setPosError(`স্টকে সর্বোচ্চ ${item.product.stock} টি রয়েছে!`);
      return;
    }
    const newCart = [...cart];
    newCart[idx].quantity = newQty;
    setCart(newCart);
  };

  const handleUpdateCartPrice = (idx: number, newPrice: number) => {
    const newCart = [...cart];
    newCart[idx].unitPrice = Math.max(0, newPrice);
    setCart(newCart);
  };

  const handleRemoveFromCart = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  const discountNum = Number(discount) || 0;
  const grandTotal = Math.max(0, subtotal - discountNum);

  // If paidAmount is blank, default to grandTotal for convenience, unless user typed something
  const actualPaid = paidAmount === '' ? grandTotal : Number(paidAmount);
  const dueAmount = Math.max(0, grandTotal - actualPaid);

  const handleCompleteSale = (e: React.FormEvent) => {
    e.preventDefault();
    setPosError(null);

    if (currentUser.role === 'super_admin') {
      setPosError('অননুমোদিত: সুপার অ্যাডমিন শুধুমাত্র ভিউয়ার মোডে আছেন, নতুন বিক্রয় রেকর্ড করার অনুমতি নেই।');
      return;
    }

    if (cart.length === 0) {
      setPosError('চালানে অন্তত একটি প্রোডাক্ট যোগ করুন!');
      return;
    }

    if (dueAmount > 0 && !selectedCustomerId) {
      setPosError('বকেয়া বিক্রির ক্ষেত্রে অবশ্যই নির্দিষ্ট গ্রাহক (Customer) নির্বাচন করতে হবে!');
      return;
    }

    const selectedCust = selectedCustomerId ? storage.getCustomerById(selectedCustomerId) : null;
    const customerName = selectedCust ? selectedCust.name : walkinName;
    const customerPhone = selectedCust ? selectedCust.phone : walkinPhone;

    try {
      const idempotencyKey = `INV-SALE-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const invoice = storage.recordSaleInvoice(
        {
          customerId: selectedCustomerId || undefined,
          customerName,
          customerPhone,
          items: cart.map(item => ({
            productId: item.product.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
          discount: discountNum,
          paidAmount: actualPaid,
          paymentMethod,
          date: saleDate,
          notes,
          idempotencyKey,
        },
        currentUser.name
      );

      // Reset cart
      setCart([]);
      setSelectedCustomerId('');
      setDiscount('');
      setPaidAmount('');
      setNotes('');

      // Open print invoice
      onPrintInvoice(invoice);
    } catch (err: any) {
      setPosError(err.message);
    }
  };

  const handleReverseInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reversalInvoice) return;
    if (!reversalReason.trim()) {
      setReversalError('বাতিল বা রিভার্স করার কারণ উল্লেখ করুন।');
      return;
    }

    try {
      storage.reverseSaleInvoice(reversalInvoice.id, reversalReason, currentUser);
      setReversalInvoice(null);
      setReversalReason('');
      setReversalError(null);
      alert('চালানটি সফলভাবে বাতিল করা হয়েছে এবং স্টক ও বকেয়া পুনরায় সমন্বয় করা হয়েছে।');
    } catch (err: any) {
      setReversalError(err.message);
    }
  };

  const handleExportSalesCSV = () => {
    const rows = [
      ['Invoice No', 'Date', 'Customer', 'Phone', 'Items Count', 'Subtotal', 'Discount', 'Grand Total', 'Paid Amount', 'Due Amount', 'Payment Method', 'Status', 'Reversed'],
      ...sales.map(s => [
        s.invoiceNumber,
        s.date,
        s.customerName,
        s.customerPhone || '',
        s.items.length,
        s.subtotal,
        s.discount,
        s.grandTotal,
        s.paidAmount,
        s.dueAmount,
        s.paymentMethod,
        s.paymentStatus,
        s.isReversed ? 'YES' : 'NO',
      ])
    ];
    exportToCSV(`GadgetPoint_Sales_${getTodayDateStr()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Top Tabs */}
      <div className="flex items-center justify-between bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition ${
              activeTab === 'pos'
                ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/20'
                : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/60'
            }`}
          >
            <ShoppingCart className={`w-4 h-4 ${activeTab === 'pos' ? 'text-emerald-100' : 'text-emerald-600'}`} />
            নতুন বিক্রি (POS Counter)
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20'
                : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50/60'
            }`}
          >
            <Receipt className={`w-4 h-4 ${activeTab === 'history' ? 'text-blue-100' : 'text-blue-600'}`} />
            বিক্রয় ইতিহাস ও ভাউচার তালিকা ({sales.length})
          </button>
        </div>

        {activeTab === 'history' && (
          <button
            onClick={handleExportSalesCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            CSV এক্সপোর্ট
          </button>
        )}
      </div>

      {/* TAB 1: POS Counter */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Product Search & Cart (8 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Search Box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="বারকোড স্ক্যান করুন বা প্রোডাক্টের নাম/SKU টাইপ করুন..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs md:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => onOpenBarcodeScanner(handleBarcodeScanned)}
                  className="absolute right-1.5 top-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Barcode className="w-3.5 h-3.5" />
                  বারকোড
                </button>
              </div>

              {/* Quick Search Dropdown / Results */}
              {productSearch.trim() && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-56 overflow-y-auto bg-slate-50">
                  {filteredProducts.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400">কোনো প্রোডাক্ট মেলেনি।</div>
                  ) : (
                    filteredProducts.map((p) => (
                      <div
                        key={p.productId}
                        onClick={() => handleAddToCart(p)}
                        className="p-2.5 flex items-center justify-between hover:bg-blue-100/60 cursor-pointer transition text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            SKU: {p.sku} | ব্র্যান্ড: {p.brand} {p.ramRom ? `| ${p.ramRom}` : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">{formatBDT(p.sellingPrice)}</p>
                          <span className={`text-[10px] font-bold ${p.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                            স্টক: {p.stock} {p.unit}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Cart Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase">কার্ট আইটেম ({cart.length})</span>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="text-xs text-rose-600 hover:underline font-semibold"
                  >
                    সব মুছুন
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-xs">
                  কার্টে কোনো প্রোডাক্ট যোগ করা হয়নি। উপরের বারকোড স্ক্যানার বা সার্চবার ব্যবহার করুন।
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-4">প্রোডাক্ট</th>
                        <th className="py-2.5 px-4 text-center">পরিমাণ</th>
                        <th className="py-2.5 px-4 text-right">দর (৳)</th>
                        <th className="py-2.5 px-4 text-right">মোট (৳)</th>
                        <th className="py-2.5 px-2 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cart.map((item, idx) => (
                        <tr key={item.product.productId} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900">{item.product.name}</p>
                            <p className="text-[10px] font-mono text-slate-400">SKU: {item.product.sku}</p>
                          </td>

                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQty(idx, -1)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
                              >
                                -
                              </button>
                              <span className="px-3 py-1 font-bold text-slate-900">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQty(idx, 1)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
                              >
                                +
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => handleUpdateCartPrice(idx, Number(e.target.value))}
                              className="w-20 px-2 py-1 text-right font-bold border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
                            />
                          </td>

                          <td className="py-3 px-4 text-right font-black text-slate-900">
                            {formatBDT(item.quantity * item.unitPrice)}
                          </td>

                          <td className="py-3 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveFromCart(idx)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Checkout & Customer Link (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <form onSubmit={handleCompleteSale} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between pb-3 border-b border-slate-100">
                <span>বিলিং ও পেমেন্ট বিবরণ</span>
                <span className="text-xs font-mono text-slate-500">{saleDate}</span>
              </h3>

              {posError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{posError}</span>
                </div>
              )}

              {/* Customer Selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    গ্রাহক নির্বাচন (Customer)
                  </label>
                  <button
                    type="button"
                    onClick={onOpenNewCustomer}
                    className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1"
                  >
                    <UserPlus className="w-3 h-3" />
                    নতুন গ্রাহক
                  </button>
                </div>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">ক্যাশ ক্রেতা (Walk-in Customer)</option>
                  {customers.map(c => (
                    <option key={c.customerId} value={c.customerId}>
                      {c.name} - {c.phone} (বকেয়া: ৳{c.currentDue.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedCustomerId && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="ক্রেতার নাম"
                    value={walkinName}
                    onChange={(e) => setWalkinName(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-800"
                  />
                  <input
                    type="tel"
                    placeholder="ক্রেতার ফোন"
                    value={walkinPhone}
                    onChange={(e) => setWalkinPhone(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-800 font-mono"
                  />
                </div>
              )}

              {/* Billing Summary Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>পণ্যের মোট মূল্য (Subtotal):</span>
                  <span className="font-bold text-slate-900">{formatBDT(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-600">ছাড় (Discount ৳):</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-24 px-2 py-1 text-right border border-slate-300 rounded-md font-bold text-rose-600 focus:ring-1 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div className="flex justify-between font-black text-sm text-slate-900 pt-2 border-t border-slate-200">
                  <span>সর্বমোট বিল (Grand Total):</span>
                  <span className="text-blue-700">{formatBDT(grandTotal)}</span>
                </div>
              </div>

              {/* Payment Input */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    নগদ/পরিশোধ (Paid ৳) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder={String(grandTotal)}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-base font-black text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মেথড
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Cash">নগদ (Cash)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Bank">ব্যাংক (Bank)</option>
                    <option value="Card">কার্ড (Card)</option>
                    <option value="Credit">সম্পূর্ণ বাকি (Credit)</option>
                  </select>
                </div>
              </div>

              {/* Due Warning Banner */}
              {dueAmount > 0 ? (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-rose-800 font-bold">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>অবশিষ্ট বকেয়া (Due):</span>
                  </div>
                  <span className="text-base font-black text-rose-700">{formatBDT(dueAmount)}</span>
                </div>
              ) : (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold text-center">
                  ✓ সম্পূর্ণ পরিশোধিত (Paid in Full) - কোনো বকেয়া তৈরি হবে না।
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  চালানের নোট / মন্তব্য
                </label>
                <input
                  type="text"
                  placeholder="যেমন: IMEI নম্বর বা ওয়ারেন্টির শর্তাবলী..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {currentUser.role === 'super_admin' ? (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-center text-xs text-amber-900 font-bold">
                  🔒 সুপার অ্যাডমিন শুধুমাত্র ভিউ/পর্যবেক্ষক মোডে আছেন। নতুন বিক্রয় চালান তৈরি বা পরিবর্তন করার অনুমতি নেই।
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-900/20 transition flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  বিক্রয় সম্পন্ন ও ইনভয়েস প্রিন্ট
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Sales History & Auditable Reversals */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="চালান নং (INV-...), ক্রেতার নাম বা ফোন দিয়ে খুঁজুন..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className="w-full py-1 text-xs md:text-sm text-slate-900 focus:outline-hidden"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">চালান নং ও তারিখ</th>
                    <th className="py-3 px-4">ক্রেতার বিবরণ</th>
                    <th className="py-3 px-4 text-center">আইটেম</th>
                    <th className="py-3 px-4 text-right">সর্বমোট (Grand Total)</th>
                    <th className="py-3 px-4 text-right">পরিশোধিত</th>
                    <th className="py-3 px-4 text-right">বকেয়া</th>
                    <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                    <th className="py-3 px-4 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales
                    .filter(s => {
                      if (!historySearch.trim()) return true;
                      const q = historySearch.toLowerCase();
                      return (
                        s.invoiceNumber.toLowerCase().includes(q) ||
                        s.customerName.toLowerCase().includes(q) ||
                        (s.customerPhone && s.customerPhone.includes(q))
                      );
                    })
                    .map((s) => (
                      <tr key={s.id} className={`hover:bg-slate-50 transition ${s.isReversed ? 'bg-rose-50/40 opacity-70' : ''}`}>
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-slate-900">{s.invoiceNumber}</div>
                          <div className="text-[11px] text-slate-400">{formatDateDhaka(s.date)}</div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{s.customerName}</div>
                          {s.customerPhone && <div className="text-[11px] text-slate-500 font-mono">{s.customerPhone}</div>}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="font-semibold">{s.items.length} টি</span>
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatBDT(s.grandTotal)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                          {formatBDT(s.paidAmount)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                          {formatBDT(s.dueAmount)}
                        </td>

                        <td className="py-3 px-4 text-center">
                          {s.isReversed ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                              বাতিলকৃত (Reversed)
                            </span>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              s.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {s.paymentStatus === 'paid' ? 'পরিশোধিত' : 'বকেয়া'}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => onPrintInvoice(s)}
                              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition"
                              title="ইনভয়েস প্রিন্ট"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            {!s.isReversed && currentUser.role !== 'staff' && currentUser.role !== 'super_admin' && (
                              <button
                                onClick={() => {
                                  setReversalInvoice(s);
                                  setReversalReason('');
                                  setReversalError(null);
                                }}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="চালান বাতিল / রিভার্স করুন"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Auditable Reversal Modal */}
      {reversalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-rose-50">
              <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-rose-600" />
                বিক্রয় চালান বাতিল ও রিভার্সাল
              </h3>
              <button onClick={() => setReversalInvoice(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReverseInvoice} className="p-6 space-y-4">
              <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <p>চালান নং: <span className="font-mono font-bold">{reversalInvoice.invoiceNumber}</span></p>
                <p>ক্রেতা: <span className="font-bold">{reversalInvoice.customerName}</span></p>
                <p>সর্বমোট বিল: <span className="font-bold">{formatBDT(reversalInvoice.grandTotal)}</span></p>
                <p className="text-amber-800 font-semibold pt-1">
                  ⚠️ নোট: চালানটি বাতিল করলে সকল আইটেম স্বয়ংক্রিয়ভাবে পুনরায় স্টকে যুক্ত হবে এবং কাস্টমার বকেয়া কেটে বাদ যাবে।
                </p>
              </div>

              {reversalError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                  {reversalError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বাতিলের কারণ (Auditable Reason) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="যেমন: গ্রাহক পণ্য ফেরত দিয়েছেন / এন্ট্রিতে ভুল ছিল..."
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReversalInvoice(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  ফিরে যান
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  চালান বাতিল নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
