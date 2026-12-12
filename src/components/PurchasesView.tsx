import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  Trash2, 
  Truck, 
  Printer, 
  Download, 
  Check, 
  X, 
  AlertCircle, 
  Barcode 
} from 'lucide-react';
import { storage } from '../services/storage';
import { Product, Supplier, PurchaseReceipt } from '../types';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';

interface Props {
  onPrintPurchase: (receipt: PurchaseReceipt) => void;
  onOpenBarcodeScanner: (onScanned: (code: string) => void) => void;
}

export const PurchasesView: React.FC<Props> = ({
  onPrintPurchase,
  onOpenBarcodeScanner,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [historySearch, setHistorySearch] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(getTodayDateStr());
  const [shippingCost, setShippingCost] = useState<number | ''>('');
  const [paidAmount, setPaidAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card' | 'Credit'>('Cash');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Items in current purchase
  const [items, setItems] = useState<Array<{
    productId?: string;
    name: string;
    sku: string;
    category: string;
    subcategory: string;
    brand: string;
    model: string;
    ramRom?: string;
    color?: string;
    condition: Product['condition'];
    quantity: number;
    unitCost: number;
    sellingPrice: number;
  }>>([]);

  // Quick product search to add existing item
  const [prodSearch, setProdSearch] = useState('');

  const suppliers = storage.getSuppliers();
  const products = storage.getProducts();
  const categories = storage.getCategories();
  const brands = storage.getBrands();
  const purchases = storage.getPurchaseReceipts();
  const currentUser = storage.getCurrentUser();

  const handleAddExistingProduct = (p: Product) => {
    // Check if already in items list
    const existing = items.find(it => it.productId === p.productId || it.sku.toLowerCase() === p.sku.toLowerCase());
    if (existing) {
      existing.quantity += 1;
      setItems([...items]);
    } else {
      setItems([
        ...items,
        {
          productId: p.productId,
          name: p.name,
          sku: p.sku,
          category: p.category,
          subcategory: p.subcategory,
          brand: p.brand,
          model: p.model,
          ramRom: p.ramRom,
          color: p.color,
          condition: p.condition,
          quantity: 1,
          unitCost: p.purchaseCost,
          sellingPrice: p.sellingPrice,
        },
      ]);
    }
    setProdSearch('');
  };

  const handleAddNewItemBlank = () => {
    const defaultCat = categories[0]?.name || 'Gadget';
    const defaultSub = categories[0]?.subcategories[0] || 'Earbuds/TWS';
    const defaultBrand = brands[0]?.name || 'Apple / iPhone';

    setItems([
      ...items,
      {
        name: '',
        sku: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
        category: defaultCat,
        subcategory: defaultSub,
        brand: defaultBrand,
        model: '',
        condition: 'Official',
        quantity: 1,
        unitCost: 0,
        sellingPrice: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, val: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = val;
    setItems(newItems);
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (it.quantity * it.unitCost), 0);
  const shippingNum = Number(shippingCost) || 0;
  const grandTotal = subtotal + shippingNum;

  // Defaults to full payment (Cash purchase) if left blank
  const actualPaid = paidAmount === '' ? grandTotal : Number(paidAmount);
  const payableAmount = Math.max(0, grandTotal - actualPaid);

  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (currentUser.role === 'super_admin') {
      setErrorMsg('অননুমোদিত: সুপার অ্যাডমিন শুধুমাত্র ভিউয়ার মোডে আছেন, নতুন ক্রয় যোগ করার অনুমতি নেই।');
      return;
    }

    if (!supplierId) {
      setErrorMsg('সাপ্লায়ার নির্বাচন করুন!');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('অন্তত একটি প্রোডাক্ট যোগ করুন!');
      return;
    }

    for (const it of items) {
      if (!it.name.trim()) {
        setErrorMsg('সকল প্রোডাক্টের নাম পূরণ করা আবশ্যক!');
        return;
      }
      if (it.quantity <= 0) {
        setErrorMsg('পরিমাণ ০ এর বেশি হতে হবে!');
        return;
      }
      if (it.unitCost < 0) {
        setErrorMsg('ক্রয়মূল্য ঋণাত্মক হতে পারে না!');
        return;
      }
    }

    try {
      const idempotencyKey = `PUR-KEY-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const receipt = storage.recordPurchaseReceipt(
        {
          supplierId,
          items,
          shippingOrOtherCost: shippingNum,
          paidAmount: actualPaid,
          paymentMethod,
          date: purchaseDate,
          notes,
          idempotencyKey,
        },
        currentUser.name
      );

      // Reset
      setItems([]);
      setShippingCost('');
      setPaidAmount('');
      setNotes('');

      alert(`ক্রয় চালান "${receipt.receiptNumber}" সফলভাবে রেকর্ড হয়েছে এবং স্টক আপডেট করা হয়েছে!`);
      onPrintPurchase(receipt);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Receipt No', 'Date', 'Supplier', 'Items Count', 'Subtotal', 'Shipping', 'Grand Total', 'Paid', 'Payable Due', 'Payment Method'],
      ...purchases.map(p => [
        p.receiptNumber,
        p.date,
        p.supplierName,
        p.items.length,
        p.subtotal,
        p.shippingOrOtherCost,
        p.grandTotal,
        p.paidAmount,
        p.payableAmount,
        p.paymentMethod,
      ])
    ];
    exportToCSV(`GadgetPoint_Purchases_${getTodayDateStr()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition ${
              activeTab === 'create'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="w-4 h-4" />
            মাল ক্রয় ও স্টক ইন (Purchase Entry)
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Truck className="w-4 h-4" />
            ক্রয় ভাউচার তালিকা ({purchases.length})
          </button>
        </div>

        {activeTab === 'history' && (
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            CSV এক্সপোর্ট
          </button>
        )}
      </div>

      {/* Tab 1: Create Purchase */}
      {activeTab === 'create' && (
        <form onSubmit={handleSubmitPurchase} className="space-y-6">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Supplier & Receipt Info */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                সাপ্লায়ার নির্বাচন *
              </label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- সাপ্লায়ার নির্বাচন করুন --</option>
                {suppliers.map(s => (
                  <option key={s.supplierId} value={s.supplierId}>
                    {s.company} ({s.name}) - বকেয়া পাওনা: ৳{s.currentPayable.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ক্রয়ের তারিখ
              </label>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                পেমেন্ট মেথড
              </label>
              <select
                value={paymentMethod}
                onChange={(e: any) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="Cash">নগদ (Cash)</option>
                <option value="Bank">ব্যাংক ট্রান্সফার (Bank)</option>
                <option value="bKash">বিকাশ (bKash)</option>
                <option value="Nagad">নগদ (Nagad)</option>
                <option value="Credit">বাকি (Credit Purchase)</option>
              </select>
            </div>
          </div>

          {/* Add Items Box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">ক্রয়কৃত মালামালের তালিকা (Products to Stock In)</h3>
                <p className="text-xs text-slate-500">
                  বিদ্যমান প্রোডাক্টের স্টক স্বয়ংক্রিয়ভাবে বাড়বে এবং গড় ক্রয়মূল্য (Weighted Cost) আপডেট হবে।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddNewItemBlank}
                  className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  নতুন ভ্যারিয়েন্ট যোগ
                </button>
              </div>
            </div>

            {/* Quick Select from existing products */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="পূর্বের কোনো প্রোডাক্ট স্টকে তুলতে নাম বা SKU দিয়ে খুঁজুন..."
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
              {prodSearch.trim() && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-48 overflow-y-auto bg-white mt-1 shadow-lg">
                  {products
                    .filter(p => p.name.toLowerCase().includes(prodSearch.toLowerCase()) || p.sku.toLowerCase().includes(prodSearch.toLowerCase()))
                    .slice(0, 5)
                    .map(p => (
                      <div
                        key={p.productId}
                        onClick={() => handleAddExistingProduct(p)}
                        className="p-2.5 flex items-center justify-between hover:bg-blue-50 cursor-pointer text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">{p.name}</span>
                          <span className="text-[11px] text-slate-500 ml-2 font-mono">({p.sku})</span>
                        </div>
                        <span className="text-emerald-700 font-bold">বর্তমান স্টক: {p.stock} টি</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Items List */}
            {items.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                কোনো প্রোডাক্ট যোগ করা হয়নি। উপরের সার্চ থেকে প্রোডাক্ট বাছুন বা "নতুন ভ্যারিয়েন্ট যোগ" বাটনে চাপুন।
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((it, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      <div className="md:col-span-2">
                        <label className="text-[11px] text-slate-500 block mb-0.5">প্রোডাক্টের নাম *</label>
                        <input
                          type="text"
                          required
                          placeholder="পণ্যের নাম"
                          value={it.name}
                          onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">SKU কোড</label>
                        <input
                          type="text"
                          placeholder="SKU"
                          value={it.sku}
                          onChange={(e) => handleItemChange(idx, 'sku', e.target.value.toUpperCase())}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono font-bold uppercase text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">ব্র্যান্ড</label>
                        <input
                          type="text"
                          value={it.brand}
                          onChange={(e) => handleItemChange(idx, 'brand', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-1 border-t border-slate-200/60">
                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">ক্রয়কৃত সংখ্যা (Qty) *</label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={it.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">একক কেনা দর (Cost ৳) *</label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={it.unitCost}
                          onChange={(e) => handleItemChange(idx, 'unitCost', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">বিক্রয় দর (Selling Price ৳)</label>
                        <input
                          type="number"
                          min="0"
                          value={it.sellingPrice}
                          onChange={(e) => handleItemChange(idx, 'sellingPrice', Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 block mb-0.5">মোট মূল্য (Total)</label>
                        <p className="px-2.5 py-1.5 bg-slate-100 rounded-lg font-black text-slate-900 font-mono">
                          {formatBDT(it.quantity * it.unitCost)}
                        </p>
                      </div>

                      <div className="flex items-end justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          মুছুন
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Totals & Payment Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পরিবহন বা অন্যান্য খরচ (Shipping / Other ৳)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={shippingCost}
                  onChange={(e) => setShippingCost(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নগদ প্রদান (Paid to Supplier ৳) *
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder={String(grandTotal)}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-base font-black text-slate-900"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">মোট ক্রয়মূল্য:</span>
                  <span className="font-bold">{formatBDT(grandTotal)}</span>
                </div>
                <div className="flex justify-between font-bold text-amber-700 pt-1 border-t border-slate-200">
                  <span>সাপ্লায়ার বকেয়া (Payable Due):</span>
                  <span>{formatBDT(payableAmount)}</span>
                </div>
                <p className="text-[11px] text-slate-500 pt-1">
                  {payableAmount === 0 
                    ? '✓ সম্পূর্ণ পরিশোধিত (Cash Purchase) - কোনো বকেয়া তৈরি হবে না।' 
                    : `⚠️ সাপ্লায়ারের হিসাবে শুধুমাত্র বকেয়া অংশ ৳${payableAmount.toLocaleString()} যোগ হবে।`}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                মন্তব্য / চালান রেফারেন্স
              </label>
              <input
                type="text"
                placeholder="যেমন: মতিঝিল গোডাউন থেকে ডেলিভারি..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
              />
            </div>

            {currentUser.role === 'super_admin' ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center text-xs text-amber-900 font-bold">
                🔒 সুপার অ্যাডমিন শুধুমাত্র ভিউ/পর্যবেক্ষক মোডে আছেন। নতুন ক্রয় বা স্টক ইন করার অনুমতি নেই।
              </div>
            ) : (
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs md:text-sm font-bold shadow-lg shadow-blue-900/20 transition flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  ক্রয় সম্পন্ন ও স্টক আপডেট করুন
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Tab 2: Purchase History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="ভাউচার নং (PUR-...) বা সাপ্লায়ারের নামে খুঁজুন..."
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
                    <th className="py-3 px-4">ভাউচার নং ও তারিখ</th>
                    <th className="py-3 px-4">সাপ্লায়ার কোম্পানি</th>
                    <th className="py-3 px-4 text-center">আইটেম সংখ্যা</th>
                    <th className="py-3 px-4 text-right">সর্বমোট ক্রয়মূল্য</th>
                    <th className="py-3 px-4 text-right">পরিশোধ</th>
                    <th className="py-3 px-4 text-right font-black text-amber-700">বকেয়া পাওনা</th>
                    <th className="py-3 px-4 text-center">মেথড</th>
                    <th className="py-3 px-4 text-center">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchases
                    .filter(p => {
                      if (!historySearch.trim()) return true;
                      const q = historySearch.toLowerCase();
                      return p.receiptNumber.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q);
                    })
                    .map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900">{p.receiptNumber}</span>
                          <span className="block text-[11px] text-slate-400">{formatDateDhaka(p.date)}</span>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900">{p.supplierName}</span>
                          {p.supplierPhone && <span className="block text-[11px] text-slate-500 font-mono">{p.supplierPhone}</span>}
                        </td>

                        <td className="py-3 px-4 text-center font-bold">
                          {p.items.length} টি
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatBDT(p.grandTotal)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                          {formatBDT(p.paidAmount)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono font-bold text-amber-700">
                          {formatBDT(p.payableAmount)}
                        </td>

                        <td className="py-3 px-4 text-center text-slate-600">
                          {p.paymentMethod}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => onPrintPurchase(p)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition"
                            title="ভাউচার প্রিন্ট"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
