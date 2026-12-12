import React, { useState } from 'react';
import { 
  Truck, 
  Search, 
  PlusCircle, 
  CreditCard, 
  History, 
  Printer, 
  Download, 
  Phone, 
  Building2, 
  X, 
  Check, 
  AlertCircle,
  Trash2,
  Pencil
} from 'lucide-react';
import { storage } from '../services/storage';
import { Supplier, SupplierTransaction } from '../types';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface Props {
  onPrintStatement: (supplier: Supplier, txs: SupplierTransaction[]) => void;
  onPrintVoucher: (tx: SupplierTransaction, supplier: Supplier) => void;
  activeSupplierPaymentId?: string | null;
  onClearActivePaymentId?: () => void;
}

export const SuppliersView: React.FC<Props> = ({
  onPrintStatement,
  onPrintVoucher,
  activeSupplierPaymentId,
  onClearActivePaymentId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(!!activeSupplierPaymentId);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    activeSupplierPaymentId ? storage.getSupplierById(activeSupplierPaymentId) || null : null
  );
  const [statementSupplier, setStatementSupplier] = useState<Supplier | null>(null);

  // Form states for Add / Edit Supplier
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [openingPayable, setOpeningPayable] = useState<number | ''>('');
  const [notes, setNotes] = useState('');

  // Payment Form (New)
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card'>('Cash');
  const [paymentDate, setPaymentDate] = useState(getTodayDateStr());
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Form states for Editing Payment Voucher (Mistake correction)
  const [editingPaymentTx, setEditingPaymentTx] = useState<SupplierTransaction | null>(null);
  const [editPaymentAmount, setEditPaymentAmount] = useState<number | ''>('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card'>('Cash');
  const [editPaymentDate, setEditPaymentDate] = useState(getTodayDateStr());
  const [editPaymentNotes, setEditPaymentNotes] = useState('');
  const [editPaymentError, setEditPaymentError] = useState<string | null>(null);

  // Delete State
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [isDeletingSupplier, setIsDeletingSupplier] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const suppliers = storage.getSuppliers();
  const currentUser = storage.getCurrentUser();
  const isReadOnly = currentUser.role === 'super_admin';
  const today = getTodayDateStr();

  const handleConfirmDeleteSupplier = () => {
    if (!supplierToDelete) return;
    setIsDeletingSupplier(true);
    try {
      storage.deleteSupplier(supplierToDelete.supplierId, currentUser);
      setSupplierToDelete(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'সাপ্লায়ার রিমুভ করতে ব্যর্থ হয়েছে!');
    } finally {
      setIsDeletingSupplier(false);
    }
  };

  // Search Filter
  const filteredSuppliers = suppliers.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      s.company.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.phone.includes(q) ||
      s.supplierId.toLowerCase().includes(q)
    );
  });

  const handleOpenAddModal = () => {
    setEditingSupplier(null);
    setName('');
    setCompany('');
    setPhone('');
    setAddress('');
    setOpeningPayable('');
    setNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEditSupplier = (sup: Supplier) => {
    setEditingSupplier(sup);
    setName(sup.name);
    setCompany(sup.company);
    setPhone(sup.phone);
    setAddress(sup.address || '');
    setOpeningPayable(sup.openingPayable);
    setNotes(sup.notes || '');
    setIsAddModalOpen(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !phone.trim()) {
      alert('কোম্পানির নাম ও ফোন নম্বর দিন।');
      return;
    }

    try {
      if (editingSupplier) {
        storage.updateSupplier(
          editingSupplier.supplierId,
          {
            name: name.trim() || company.trim(),
            company: company.trim(),
            phone: phone.trim(),
            address,
            notes,
            openingPayable: Number(openingPayable) || 0,
          },
          currentUser.name
        );
      } else {
        storage.createSupplier(
          {
            name: name.trim() || company.trim(),
            company: company.trim(),
            phone: phone.trim(),
            address,
            notes,
            openingPayable: Number(openingPayable) || 0,
          },
          currentUser.name
        );
      }
      setIsAddModalOpen(false);
      setEditingSupplier(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleOpenEditPayment = (tx: SupplierTransaction) => {
    setEditingPaymentTx(tx);
    setEditPaymentAmount(tx.amount);
    setEditPaymentMethod(tx.paymentMethod as any);
    setEditPaymentDate(tx.date);
    setEditPaymentNotes(tx.notes || '');
    setEditPaymentError(null);
  };

  const handleSaveEditPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPaymentTx) return;
    const amountNum = Number(editPaymentAmount);
    if (!amountNum || amountNum <= 0) {
      setEditPaymentError('বৈধ পেমেন্টের পরিমাণ লিখুন।');
      return;
    }

    try {
      storage.updateSupplierPayment(
        editingPaymentTx.id,
        {
          amount: amountNum,
          date: editPaymentDate,
          paymentMethod: editPaymentMethod,
          notes: editPaymentNotes,
        },
        currentUser.name
      );

      if (statementSupplier) {
        const updatedSup = storage.getSupplierById(statementSupplier.supplierId);
        if (updatedSup) setStatementSupplier(updatedSup);
      }

      setEditingPaymentTx(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      setEditPaymentError(err.message || 'ভাউচার এডিট ব্যর্থ হয়েছে!');
    }
  };

  const handleDeletePayment = (tx: SupplierTransaction) => {
    if (!confirm(`আপনি কি নিশ্চিত যে ৳${tx.amount.toLocaleString()} টাকার পরিশোধ ভাউচারটি (${tx.transactionId}) বাতিল/মুছে ফেলতে চান? এতে সাপ্লায়ারের পাওনা পুনরায় বৃদ্ধি পাবে।`)) {
      return;
    }

    try {
      storage.deleteSupplierPayment(tx.id, currentUser.name);
      if (statementSupplier) {
        const updatedSup = storage.getSupplierById(statementSupplier.supplierId);
        if (updatedSup) setStatementSupplier(updatedSup);
      }
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'ভাউচার মুছতে ব্যর্থ হয়েছে!');
    }
  };

  const handleOpenPayment = (sup: Supplier) => {
    setSelectedSupplier(sup);
    setPaymentAmount('');
    setPaymentMethod('Cash');
    setPaymentDate(getTodayDateStr());
    setPaymentNotes('');
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier) return;
    const amountNum = Number(paymentAmount);
    if (!amountNum || amountNum <= 0) {
      setPaymentError('বৈধ পেমেন্টের পরিমাণ লিখুন।');
      return;
    }

    try {
      const { transaction, supplier } = storage.recordSupplierPayment(
        {
          supplierId: selectedSupplier.supplierId,
          amount: amountNum,
          paymentMethod,
          date: paymentDate,
          notes: paymentNotes,
          idempotencyKey: `SUP-PAY-MANUAL-${selectedSupplier.supplierId}-${Date.now()}`,
        },
        currentUser.name
      );

      setIsPaymentModalOpen(false);
      if (onClearActivePaymentId) onClearActivePaymentId();

      if (confirm(`৳${amountNum} সফলভাবে পরিশোধ হয়েছে! পেমেন্ট ভাউচার প্রিন্ট করতে চান?`)) {
        onPrintVoucher(transaction, supplier);
      }
    } catch (err: any) {
      setPaymentError(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Supplier ID', 'Company', 'Contact Person', 'Phone', 'Opening Payable (BDT)', 'Total Purchases (BDT)', 'Total Payments (BDT)', 'Current Payable (BDT)', 'Last Payment Date', 'Address'],
      ...suppliers.map(s => [
        s.supplierId,
        s.company,
        s.name,
        s.phone,
        s.openingPayable,
        s.totalPurchases,
        s.totalPayments,
        s.currentPayable,
        s.lastPaymentDate || '',
        s.address || '',
      ])
    ];
    exportToCSV(`GadgetPoint_Suppliers_Payable_${getTodayDateStr()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-amber-600" />
            সাপ্লায়ার ও পাওনা লেজার (Supplier Payable Ledger)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            মাল সরবরাহকারী তালিকা, ক্রয় চালান, বকেয়া পাওনা হিসাব ও পেমেন্ট ভাউচার ব্যবস্থাপনা
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            এক্সেল / CSV এক্সপোর্ট
          </button>
          {!isReadOnly && (
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              নতুন সাপ্লায়ার যোগ করুন
            </button>
          )}
        </div>
      </div>

      {/* Search & Metrics Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="কোম্পানি, যোগাযোগকারী, মোবাইল অথবা সাপ্লায়ার আইডি দিয়ে খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs md:text-sm text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden transition shadow-xs"
          />
        </div>

        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">মোট সাপ্লায়ার:</span>
          <span className="text-sm font-bold text-slate-900">{suppliers.length} টি কোম্পানি</span>
        </div>

        <div className="bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-200 shadow-xs flex items-center justify-between">
          <span className="text-xs font-bold text-amber-800">মোট পাওনা (Payable):</span>
          <span className="text-sm font-black text-amber-700">
            {formatBDT(suppliers.reduce((acc, s) => acc + s.currentPayable, 0))}
          </span>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="py-3 px-4">কোম্পানি ও সাপ্লায়ার আইডি</th>
                <th className="py-3 px-4">যোগাযোগকারী ও ফোন</th>
                <th className="py-3 px-4 text-right">পূর্বের পাওনা (Opening)</th>
                <th className="py-3 px-4 text-right">আজকের ক্রয়</th>
                <th className="py-3 px-4 text-right">আজকের পরিশোধ</th>
                <th className="py-3 px-4 text-right">মোট ক্রয়</th>
                <th className="py-3 px-4 text-right">মোট পরিশোধ</th>
                <th className="py-3 px-4 text-right font-black text-amber-700">অবশিষ্ট পাওনা (Payable)</th>
                <th className="py-3 px-4 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    কোনো সাপ্লায়ার পাওয়া যায়নি। উপরে নতুন সাপ্লায়ার যোগ করুন।
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((sup) => {
                  const txs = storage.getSupplierTransactions(sup.supplierId);
                  const purchasesToday = storage.getPurchaseReceipts()
                    .filter(p => p.supplierId === sup.supplierId && p.date === today && !p.isReversed)
                    .reduce((acc, p) => acc + p.grandTotal, 0);

                  const paymentsToday = txs
                    .filter(t => t.type === 'supplier_payment' && t.date === today)
                    .reduce((acc, t) => acc + t.amount, 0);

                  return (
                    <tr key={sup.supplierId} className="hover:bg-amber-50/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-amber-600" />
                          {sup.company}
                        </div>
                        <span className="inline-block text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded mt-0.5">
                          {sup.supplierId}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-semibold">{sup.name}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {sup.phone}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatBDT(sup.openingPayable)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-800">
                        {purchasesToday > 0 ? formatBDT(purchasesToday) : '-'}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700">
                        {paymentsToday > 0 ? formatBDT(paymentsToday) : '-'}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        {formatBDT(sup.totalPurchases)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                        {formatBDT(sup.totalPayments)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black ${
                          sup.currentPayable > 0 ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {formatBDT(sup.currentPayable)}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {!isReadOnly && (
                            <button
                              onClick={() => handleOpenPayment(sup)}
                              title="পাওনা টাকা পরিশোধ করুন"
                              className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-xs"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              টাকা প্রদান
                            </button>
                          )}
                          <button
                            onClick={() => setStatementSupplier(sup)}
                            title="খতিয়ান বিবরণী দেখুন"
                            className="p-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg transition"
                          >
                            <History className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => onPrintStatement(sup, txs)}
                            title="স্টেটমেন্ট প্রিন্ট"
                            className="p-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg transition"
                          >
                            <Printer className="w-4 h-4 text-slate-600" />
                          </button>
                          {!isReadOnly && (
                            <button
                              onClick={() => handleOpenEditSupplier(sup)}
                              title="সাপ্লায়ার তথ্য ও পূর্ববর্তী পাওনা এডিট করুন"
                              className="p-1.5 border border-slate-300 hover:border-amber-400 hover:bg-amber-50 text-slate-600 hover:text-amber-600 rounded-lg transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {!isReadOnly && (
                            <button
                              onClick={() => setSupplierToDelete(sup)}
                              title="সাপ্লায়ার রিমুভ / ডিলিট করুন"
                              className="p-1.5 border border-slate-300 hover:border-rose-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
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

      {/* Supplier Statement Modal */}
      {statementSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {statementSupplier.company} - সাপ্লায়ার হিসাব লেজার
                </h3>
                <p className="text-xs text-slate-500">
                  যোগাযোগ: {statementSupplier.name} ({statementSupplier.phone}) | বর্তমান পাওনা: {formatBDT(statementSupplier.currentPayable)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const txs = storage.getSupplierTransactions(statementSupplier.supplierId);
                    onPrintStatement(statementSupplier, txs);
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  প্রিন্ট করুন
                </button>
                <button
                  onClick={() => setStatementSupplier(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl text-xs text-center border border-slate-200">
                <div>
                  <span className="text-slate-500">ওপেনিং পাওনা:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{formatBDT(statementSupplier.openingPayable)}</p>
                </div>
                <div>
                  <span className="text-slate-500">মোট মাল ক্রয়:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{formatBDT(statementSupplier.totalPurchases)}</p>
                </div>
                <div>
                  <span className="text-amber-800 font-bold">বর্তমান পাওনা:</span>
                  <p className="font-black text-amber-700 text-sm mt-0.5">{formatBDT(statementSupplier.currentPayable)}</p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">তারিখ</th>
                      <th className="py-2.5 px-3">ভাউচার ও বিবরণ</th>
                      <th className="py-2.5 px-3">মেথড</th>
                      <th className="py-2.5 px-3 text-right">ক্রয় বাবদ যোগ (+)</th>
                      <th className="py-2.5 px-3 text-right">পরিশোধ (-)</th>
                      <th className="py-2.5 px-3 text-right font-bold">অবশিষ্ট পাওনা</th>
                      <th className="py-2.5 px-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {storage.getSupplierTransactions(statementSupplier.supplierId).map((tx) => {
                      const isPurchase = tx.type === 'credit_purchase' || tx.type === 'opening_payable';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-slate-600 font-mono">{formatDateDhaka(tx.date)}</td>
                          <td className="py-2 px-3">
                            <span className="font-semibold text-slate-900">{tx.notes || tx.referenceId}</span>
                            <span className="block text-[10px] text-slate-400 font-mono">{tx.transactionId}</span>
                          </td>
                          <td className="py-2 px-3 text-slate-500">{tx.paymentMethod}</td>
                          <td className="py-2 px-3 text-right font-bold text-amber-600">
                            {isPurchase ? formatBDT(tx.amount) : '-'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-600">
                            {!isPurchase ? formatBDT(tx.amount) : '-'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            {formatBDT(tx.balanceAfter)}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {tx.type === 'supplier_payment' ? (
                              <div className="flex items-center justify-center gap-1">
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleOpenEditPayment(tx)}
                                    title="পরিশোধ ভাউচার সংশোধন / এডিট করুন"
                                    className="p-1 text-amber-600 hover:bg-amber-100 rounded transition"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  onClick={() => onPrintVoucher(tx, statementSupplier)}
                                  title="ভাউচার প্রিন্ট"
                                  className="p-1 text-slate-600 hover:bg-slate-200 rounded transition"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleDeletePayment(tx)}
                                    title="ভাউচার বাতিল / মুছুন"
                                    className="p-1 text-rose-500 hover:bg-rose-100 rounded transition"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400 font-mono text-[10px]">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {editingSupplier ? (
                  <>
                    <Pencil className="w-5 h-5 text-amber-600" />
                    সাপ্লায়ার তথ্য ও পূর্ববর্তী পাওনা সংশোধন (Edit Supplier)
                  </>
                ) : (
                  <>
                    <Truck className="w-5 h-5 text-amber-600" />
                    নতুন সাপ্লায়ার নিবন্ধন
                  </>
                )}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  কোম্পানির নাম / প্রতিষ্ঠানের নাম *
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: ABC Telecom Ltd"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  যোগাযোগকারী ব্যক্তির নাম
                </label>
                <input
                  type="text"
                  placeholder="যেমন: মোঃ কামরুল"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="যেমন: 01811223344"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পূর্বের পাওনা (Opening Payable ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={openingPayable}
                    onChange={(e) => setOpeningPayable(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  placeholder="যেমন: মোতালেব প্লাজা, হাতিরপুল, ঢাকা"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট / বিবরণ
                </label>
                <input
                  type="text"
                  placeholder="প্রয়োজনীয় তথ্য..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  {editingSupplier ? 'তথ্য আপডেট করুন' : 'সাপ্লায়ার সেভ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Supplier Payment Modal (ভাউচার ভুল হলে সংশোধন করুন) */}
      {editingPaymentTx && statementSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-amber-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-600 text-white rounded-lg">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">পরিশোধ ভাউচার সংশোধন (Edit Payment)</h3>
                  <p className="text-xs text-amber-800">
                    ভাউচার: {editingPaymentTx.transactionId} | সাপ্লায়ার: {statementSupplier.company}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingPaymentTx(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditPayment} className="p-6 space-y-4">
              {editPaymentError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{editPaymentError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পরিশোধের সঠিক পরিমাণ (BDT ৳) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={editPaymentAmount}
                  onChange={(e) => setEditPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 font-mono"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  ভুল টাকার অংক লিখে থাকলে তা সংশোধন করুন। সাপ্লায়ারের মোট পাওনা স্বয়ংক্রিয়ভাবে সমন্বয় হবে।
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মেথড *
                  </label>
                  <select
                    value={editPaymentMethod}
                    onChange={(e) => setEditPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="Cash">ক্যাশ (নগদ)</option>
                    <option value="bKash">বিকাশ</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Bank">ব্যাংক ডিপোজিট</option>
                    <option value="Card">কার্ড পেমেন্ট</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পরিশোধের তারিখ *
                  </label>
                  <input
                    type="date"
                    required
                    value={editPaymentDate}
                    onChange={(e) => setEditPaymentDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট বা বিবরণ
                </label>
                <input
                  type="text"
                  value={editPaymentNotes}
                  onChange={(e) => setEditPaymentNotes(e.target.value)}
                  placeholder="যেমন: সংশোধিত পাওনা পরিশোধ ভাউচার"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPaymentTx(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  সংশোধন সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Payment Modal */}
      {isPaymentModalOpen && selectedSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-amber-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-600 text-white rounded-lg">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">সাপ্লায়ার পাওনা পরিশোধ</h3>
                  <p className="text-xs text-amber-800 font-medium">
                    {selectedSupplier.company} | বর্তমান পাওনা: {formatBDT(selectedSupplier.currentPayable)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsPaymentModalOpen(false);
                  if (onClearActivePaymentId) onClearActivePaymentId();
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-6 space-y-4">
              {paymentError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পরিশোধের পরিমাণ (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    autoFocus
                    placeholder="যেমন: 15000"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-base font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মেথড
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="Cash">নগদ (Cash)</option>
                    <option value="Bank">ব্যাংক ট্রান্সফার (Bank)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Card">কার্ড (Card)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পরিশোধের তারিখ
                </label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মন্তব্য / ভাউচার রেফারেন্স
                </label>
                <input
                  type="text"
                  placeholder="যেমন: ব্যাংক চেক নং / অনলাইন ট্রানজ্যাকশন আইডি"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaymentModalOpen(false);
                    if (onClearActivePaymentId) onClearActivePaymentId();
                  }}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  পেমেন্ট সম্পন্ন করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Supplier Modal */}
      <ConfirmDeleteModal
        isOpen={!!supplierToDelete}
        onClose={() => setSupplierToDelete(null)}
        onConfirm={handleConfirmDeleteSupplier}
        title="সাপ্লায়ার ডিলিট নিশ্চিতকরণ"
        entityTypeLabel="সাপ্লায়ার"
        itemName={supplierToDelete?.company || supplierToDelete?.name || ''}
        itemSubtitle={supplierToDelete ? `যোগাযোগ: ${supplierToDelete.name} · মোবাইল: ${supplierToDelete.phone}` : undefined}
        itemId={supplierToDelete?.supplierId}
        warningText={supplierToDelete && supplierToDelete.currentPayable > 0 ? `সতর্কতা: এই সাপ্লায়ারের নিকট বর্তমানে ${formatBDT(supplierToDelete.currentPayable)} পাওনা রয়েছে। মুছে ফেললে এই পাওনার রেকর্ড তালিকা থেকে বাদ পড়বে।` : undefined}
        isDeleting={isDeletingSupplier}
      />
    </div>
  );
};
