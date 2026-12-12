import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  UserPlus, 
  FileText, 
  CreditCard, 
  AlertCircle, 
  Download, 
  Phone, 
  Building2, 
  Check, 
  X, 
  Printer, 
  ShieldAlert, 
  History,
  Trash2,
  Pencil,
  Edit3
} from 'lucide-react';
import { storage } from '../services/storage';
import { Customer, CustomerTransaction, SaleInvoice } from '../types';
import { formatBDT, formatDateDhaka, getTodayDateStr, exportToCSV } from '../utils/formatters';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface Props {
  onPrintStatement: (customer: Customer, txs: CustomerTransaction[]) => void;
  onPrintReceipt: (tx: CustomerTransaction, customer: Customer) => void;
  activeCustomerPaymentId?: string | null;
  onClearActivePaymentId?: () => void;
}

export const CustomersView: React.FC<Props> = ({
  onPrintStatement,
  onPrintReceipt,
  activeCustomerPaymentId,
  onClearActivePaymentId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(!!activeCustomerPaymentId);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    activeCustomerPaymentId ? storage.getCustomerById(activeCustomerPaymentId) || null : null
  );
  const [statementCustomer, setStatementCustomer] = useState<Customer | null>(null);

  // Form states for New / Edit Customer
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [address, setAddress] = useState('');
  const [openingBalance, setOpeningBalance] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [allowDuplicateOverride, setAllowDuplicateOverride] = useState(false);

  // Form states for Payment Receipt (New)
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card'>('Cash');
  const [paymentDate, setPaymentDate] = useState(getTodayDateStr());
  const [paymentNotes, setPaymentNotes] = useState('');
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Form states for Editing Payment Receipt (Mistake correction)
  const [editingPaymentTx, setEditingPaymentTx] = useState<CustomerTransaction | null>(null);
  const [editPaymentAmount, setEditPaymentAmount] = useState<number | ''>('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Card'>('Cash');
  const [editPaymentDate, setEditPaymentDate] = useState(getTodayDateStr());
  const [editPaymentNotes, setEditPaymentNotes] = useState('');
  const [editPaymentError, setEditPaymentError] = useState<string | null>(null);

  // Delete State
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [isDeletingCustomer, setIsDeletingCustomer] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const customers = storage.getCustomers();
  const currentUser = storage.getCurrentUser();
  const isReadOnly = currentUser.role === 'super_admin';

  const handleConfirmDeleteCustomer = () => {
    if (!customerToDelete) return;
    setIsDeletingCustomer(true);
    try {
      storage.deleteCustomer(customerToDelete.customerId, currentUser);
      setCustomerToDelete(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'কাস্টমার রিমুভ করতে ব্যর্থ হয়েছে!');
    } finally {
      setIsDeletingCustomer(false);
    }
  };

  // Search filter
  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.customerId.toLowerCase().includes(q) ||
      (c.businessName && c.businessName.toLowerCase().includes(q))
    );
  });

  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setBusinessName('');
    setAddress('');
    setOpeningBalance('');
    setNotes('');
    setDuplicateWarning(null);
    setAllowDuplicateOverride(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEditCustomer = (cust: Customer) => {
    setEditingCustomer(cust);
    setName(cust.name);
    setPhone(cust.phone);
    setBusinessName(cust.businessName || '');
    setAddress(cust.address || '');
    setOpeningBalance(cust.openingBalance);
    setNotes(cust.notes || '');
    setDuplicateWarning(null);
    setAllowDuplicateOverride(true);
    setIsAddModalOpen(true);
  };

  const handlePhoneBlur = () => {
    if (phone.trim()) {
      const match = storage.findCustomerByPhone(phone);
      if (match && (!editingCustomer || match.customerId !== editingCustomer.customerId)) {
        setDuplicateWarning(`সতর্কতা: এই ফোন নম্বরটি "${match.name}" (${match.phone}) গ্রাহকের জন্য ইতিমধ্যে বিদ্যমান।`);
      } else {
        setDuplicateWarning(null);
      }
    }
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('দয়া করে গ্রাহকের নাম ও ফোন নম্বর দিন।');
      return;
    }

    try {
      if (editingCustomer) {
        storage.updateCustomer(
          editingCustomer.customerId,
          {
            name,
            phone,
            businessName,
            address,
            notes,
            openingBalance: Number(openingBalance) || 0,
            allowDuplicatePhone: allowDuplicateOverride,
          },
          currentUser.name
        );
      } else {
        storage.createCustomer(
          {
            name,
            phone,
            businessName,
            address,
            notes,
            openingBalance: Number(openingBalance) || 0,
            allowDuplicatePhone: allowDuplicateOverride,
          },
          currentUser.name
        );
      }
      setIsAddModalOpen(false);
      setEditingCustomer(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      if (err.message.includes('DUPLICATE_PHONE')) {
        setDuplicateWarning(err.message.replace('DUPLICATE_PHONE:', ''));
      } else {
        alert(err.message);
      }
    }
  };

  const handleOpenEditPayment = (tx: CustomerTransaction) => {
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
      storage.updateCustomerPayment(
        editingPaymentTx.id,
        {
          amount: amountNum,
          date: editPaymentDate,
          paymentMethod: editPaymentMethod,
          notes: editPaymentNotes,
        },
        currentUser.name
      );

      if (statementCustomer) {
        const updatedCust = storage.getCustomerById(statementCustomer.customerId);
        if (updatedCust) setStatementCustomer(updatedCust);
      }

      setEditingPaymentTx(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      setEditPaymentError(err.message || 'ভাউচার এডিট ব্যর্থ হয়েছে!');
    }
  };

  const handleDeletePayment = (tx: CustomerTransaction) => {
    if (!confirm(`আপনি কি নিশ্চিত যে ৳${tx.amount.toLocaleString()} টাকার জমা ভাউচারটি (${tx.transactionId}) বাতিল/মুছে ফেলতে চান? এতে কাস্টমারের বকেয়া পুনরায় বৃদ্ধি পাবে।`)) {
      return;
    }

    try {
      storage.deleteCustomerPayment(tx.id, currentUser.name);
      if (statementCustomer) {
        const updatedCust = storage.getCustomerById(statementCustomer.customerId);
        if (updatedCust) setStatementCustomer(updatedCust);
      }
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'ভাউচার মুছতে ব্যর্থ হয়েছে!');
    }
  };

  const handleOpenPayment = (cust: Customer) => {
    setSelectedCustomer(cust);
    setPaymentAmount('');
    setPaymentMethod('Cash');
    setPaymentDate(getTodayDateStr());
    setPaymentNotes('');
    setSelectedInvoiceIds([]);
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    const amountNum = Number(paymentAmount);
    if (!amountNum || amountNum <= 0) {
      setPaymentError('বৈধ পেমেন্টের পরিমাণ লিখুন।');
      return;
    }

    try {
      const { transaction, customer } = storage.recordCustomerPayment(
        {
          customerId: selectedCustomer.customerId,
          amount: amountNum,
          paymentMethod,
          date: paymentDate,
          notes: paymentNotes,
          allocatedInvoiceIds: selectedInvoiceIds,
          idempotencyKey: `PAY-MANUAL-${selectedCustomer.customerId}-${Date.now()}`,
        },
        currentUser.name
      );

      setIsPaymentModalOpen(false);
      if (onClearActivePaymentId) onClearActivePaymentId();

      // Show receipt option
      if (confirm(`৳${amountNum} সফলভাবে জমা হয়েছে! রিসিট প্রিন্ট করতে চান?`)) {
        onPrintReceipt(transaction, customer);
      }
    } catch (err: any) {
      setPaymentError(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Customer ID', 'Name', 'Phone', 'Business Name', 'Opening Due (BDT)', 'Total Credit Sales (BDT)', 'Total Payments (BDT)', 'Current Due (BDT)', 'Last Payment Date', 'Address'],
      ...customers.map(c => [
        c.customerId,
        c.name,
        c.phone,
        c.businessName || '',
        c.openingBalance,
        c.totalCreditSales,
        c.totalPayments,
        c.currentDue,
        c.lastPaymentDate || '',
        c.address || '',
      ])
    ];
    exportToCSV(`GadgetPoint_Customers_Due_${getTodayDateStr()}.csv`, rows);
  };

  // Get unpaid invoices for selected customer
  const unpaidInvoices = selectedCustomer 
    ? storage.getSaleInvoices().filter(s => s.customerId === selectedCustomer.customerId && s.dueAmount > 0 && !s.isReversed)
    : [];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            কাস্টমার ও বকেয়া লেজার (Customer Due Ledger)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            গ্রাহক তালিকা, বকেয়া হিসাব, খতিয়ান স্টেটমেন্ট এবং টাকা জমার রশিদ ব্যবস্থাপনা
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
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
            >
              <UserPlus className="w-4 h-4" />
              নতুন গ্রাহক যোগ করুন
            </button>
          )}
        </div>
      </div>

      {/* Search & Statistics Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="নাম, মোবাইল নম্বর, কাস্টমার আইডি অথবা প্রতিষ্ঠানের নামে খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs md:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-hidden transition shadow-xs"
          />
        </div>

        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">মোট কাস্টমার:</span>
          <span className="text-sm font-bold text-slate-900">{customers.length} জন</span>
        </div>

        <div className="bg-rose-50 px-4 py-2.5 rounded-xl border border-rose-200 shadow-xs flex items-center justify-between">
          <span className="text-xs font-bold text-rose-800">মোট বকেয়া (Receivable):</span>
          <span className="text-sm font-black text-rose-700">
            {formatBDT(customers.reduce((acc, c) => acc + c.currentDue, 0))}
          </span>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="py-3 px-4">আইডি ও গ্রাহকের নাম</th>
                <th className="py-3 px-4">মোবাইল ও ঠিকানা</th>
                <th className="py-3 px-4 text-right">পূর্বের বকেয়া (Opening)</th>
                <th className="py-3 px-4 text-right">মোট বাকি বিক্রয়</th>
                <th className="py-3 px-4 text-right">মোট পরিশোধ</th>
                <th className="py-3 px-4 text-right font-black text-rose-700">বর্তমান বকেয়া (Due)</th>
                <th className="py-3 px-4 text-center">সর্বশেষ পেমেন্ট</th>
                <th className="py-3 px-4 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    কোনো গ্রাহক পাওয়া যায়নি। নতুন গ্রাহক যুক্ত করুন।
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => {
                  const txs = storage.getCustomerTransactions(cust.customerId);
                  return (
                    <tr key={cust.customerId} className="hover:bg-blue-50/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm">{cust.name}</div>
                        {cust.businessName && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {cust.businessName}
                          </div>
                        )}
                        <span className="inline-block text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded mt-0.5">
                          {cust.customerId}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-medium flex items-center gap-1">
                          <Phone className="w-3 h-3 text-blue-500" />
                          {cust.phone}
                        </div>
                        {cust.address && <div className="text-[11px] text-slate-500 truncate max-w-xs">{cust.address}</div>}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatBDT(cust.openingBalance)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        {formatBDT(cust.totalCreditSales)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                        {formatBDT(cust.totalPayments)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black ${
                          cust.currentDue > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {formatBDT(cust.currentDue)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center text-slate-500 font-mono text-[11px]">
                        {cust.lastPaymentDate ? formatDateDhaka(cust.lastPaymentDate) : '-'}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {!isReadOnly && (
                            <button
                              onClick={() => handleOpenPayment(cust)}
                              title="বকেয়া টাকা জমা নিন"
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition shadow-xs"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              টাকা জমা
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setStatementCustomer(cust);
                            }}
                            title="খতিয়ান বিবরণী দেখুন"
                            className="p-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg transition"
                          >
                            <History className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => onPrintStatement(cust, txs)}
                            title="স্টেটমেন্ট প্রিন্ট"
                            className="p-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg transition"
                          >
                            <Printer className="w-4 h-4 text-slate-600" />
                          </button>
                          {!isReadOnly && (
                            <button
                              onClick={() => handleOpenEditCustomer(cust)}
                              title="কাস্টমার তথ্য ও ওপেনিং বকেয়া এডিট করুন"
                              className="p-1.5 border border-slate-300 hover:border-blue-400 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-lg transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {!isReadOnly && (
                            <button
                              onClick={() => setCustomerToDelete(cust)}
                              title="কাস্টমার রিমুভ / ডিলিট করুন"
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

      {/* Customer Statement View Modal */}
      {statementCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {statementCustomer.name} - খতিয়ান স্টেটমেন্ট
                </h3>
                <p className="text-xs text-slate-500">
                  মোবাইল: {statementCustomer.phone} | বর্তমান বকেয়া: {formatBDT(statementCustomer.currentDue)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const txs = storage.getCustomerTransactions(statementCustomer.customerId);
                    onPrintStatement(statementCustomer, txs);
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  প্রিন্ট করুন
                </button>
                <button
                  onClick={() => setStatementCustomer(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl text-xs text-center border border-slate-200">
                <div>
                  <span className="text-slate-500">ওপেনিং বকেয়া:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{formatBDT(statementCustomer.openingBalance)}</p>
                </div>
                <div>
                  <span className="text-slate-500">মোট বাকি বিক্রয়:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{formatBDT(statementCustomer.totalCreditSales)}</p>
                </div>
                <div>
                  <span className="text-rose-700 font-bold">বর্তমান বকেয়া:</span>
                  <p className="font-black text-rose-700 text-sm mt-0.5">{formatBDT(statementCustomer.currentDue)}</p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">তারিখ</th>
                      <th className="py-2.5 px-3">টাইপ ও বিবরণ</th>
                      <th className="py-2.5 px-3">মেথড</th>
                      <th className="py-2.5 px-3 text-right">বাকি যোগ (+)</th>
                      <th className="py-2.5 px-3 text-right">জমা/পরিশোধ (-)</th>
                      <th className="py-2.5 px-3 text-right font-bold">অবশিষ্ট বকেয়া</th>
                      <th className="py-2.5 px-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {storage.getCustomerTransactions(statementCustomer.customerId).map((tx) => {
                      const isCredit = tx.type === 'credit_sale' || tx.type === 'opening_balance';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-slate-600 font-mono">{formatDateDhaka(tx.date)}</td>
                          <td className="py-2 px-3">
                            <span className="font-semibold text-slate-900">{tx.notes || tx.referenceId}</span>
                            <span className="block text-[10px] text-slate-400 font-mono">{tx.transactionId}</span>
                          </td>
                          <td className="py-2 px-3 text-slate-500">{tx.paymentMethod}</td>
                          <td className="py-2 px-3 text-right font-bold text-rose-600">
                            {isCredit ? formatBDT(tx.amount) : '-'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-600">
                            {!isCredit ? formatBDT(tx.amount) : '-'}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            {formatBDT(tx.balanceAfter)}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {tx.type === 'customer_payment' ? (
                              <div className="flex items-center justify-center gap-1">
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleOpenEditPayment(tx)}
                                    title="জমা ভাউচার সংশোধন / এডিট করুন"
                                    className="p-1 text-blue-600 hover:bg-blue-100 rounded transition"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  onClick={() => onPrintReceipt(tx, statementCustomer)}
                                  title="রশিদ প্রিন্ট"
                                  className="p-1 text-slate-600 hover:bg-slate-200 rounded transition"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                {!isReadOnly && (
                                  <button
                                    onClick={() => handleDeletePayment(tx)}
                                    title="জমা ভাউচার বাতিল / মুছুন"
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

      {/* New Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {editingCustomer ? (
                  <>
                    <Pencil className="w-5 h-5 text-blue-600" />
                    কাস্টমার তথ্য ও ওপেনিং বাকি সংশোধন (Edit Customer)
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 text-blue-600" />
                    নতুন কাস্টমার নিবন্ধন
                  </>
                )}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  গ্রাহকের পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মোঃ রহমান"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মোবাইল নম্বর * (ডুপ্লিকেট চেক করা হবে)
                </label>
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 01711223344"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setDuplicateWarning(null);
                  }}
                  onBlur={handlePhoneBlur}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                />
              </div>

              {duplicateWarning && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-2">
                  <div className="flex items-start gap-2 text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p>{duplicateWarning}</p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer pt-1 border-t border-amber-200">
                    <input
                      type="checkbox"
                      checked={allowDuplicateOverride}
                      onChange={(e) => setAllowDuplicateOverride(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    এটি পারিবারিক বা পার্টনারশিপের বৈধ শেয়ার্ড নম্বর (অনুমতি দিন)
                  </label>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    প্রতিষ্ঠানের নাম (যদি থাকে)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: রহমান টেলিকম"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পূর্বের বকেয়া (Opening Due ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  placeholder="দোকান বা বাসার ঠিকানা"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট / মন্তব্য
                </label>
                <input
                  type="text"
                  placeholder="প্রয়োজনীয় তথ্য..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  {editingCustomer ? 'তথ্য আপডেট করুন' : 'কাস্টমার সেভ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Customer Payment Modal (জমা রসিদ / ভাউচার ভুল হলে এডিট করুন) */}
      {editingPaymentTx && statementCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-blue-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-600 text-white rounded-lg">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">জমা ভাউচার সংশোধন (Edit Payment)</h3>
                  <p className="text-xs text-blue-800">
                    ভাউচার: {editingPaymentTx.transactionId} | গ্রাহক: {statementCustomer.name}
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
                  জমা টাকার সঠিক পরিমাণ (BDT ৳) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={editPaymentAmount}
                  onChange={(e) => setEditPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  ভুল টাকার অংক লিখে থাকলে তা সংশোধন করুন। কাস্টমারের বকেয়া স্বয়ংক্রিয়ভাবে ব্যালেন্স হবে।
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
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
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
                    জমার তারিখ *
                  </label>
                  <input
                    type="date"
                    required
                    value={editPaymentDate}
                    onChange={(e) => setEditPaymentDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono"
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
                  placeholder="যেমন: সংশোধিত জমা ভাউচার"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  সংশোধন সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Payment (বকেয়া টাকা জমা) Modal */}
      {isPaymentModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-emerald-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-600 text-white rounded-lg">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">কাস্টমার বকেয়া টাকা জমা গ্রহণ</h3>
                  <p className="text-xs text-emerald-800 font-medium">
                    {selectedCustomer.name} | বর্তমান বকেয়া: {formatBDT(selectedCustomer.currentDue)}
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
                    জমার পরিমাণ (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    autoFocus
                    placeholder="যেমন: 5000"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-base font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পেমেন্ট মেথড
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e: any) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Cash">নগদ (Cash)</option>
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Bank">ব্যাংক (Bank)</option>
                    <option value="Card">কার্ড (Card)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  জমার তারিখ
                </label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              {/* Outstanding Invoices Allocation */}
              {unpaidInvoices.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    নির্দিষ্ট চালানের সাথে সমন্বয় (Invoice Allocation) - ঐচ্ছিক:
                  </label>
                  <p className="text-[11px] text-slate-500">
                    চিহ্নিত না করলে স্বয়ংক্রিয়ভাবে প্রাচীনতম চালান থেকে বকেয়া সমন্বয় হবে।
                  </p>
                  <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1 bg-slate-50">
                    {unpaidInvoices.map((inv) => (
                      <label
                        key={inv.id}
                        className="flex items-center justify-between p-1.5 hover:bg-white rounded-lg text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedInvoiceIds.includes(inv.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedInvoiceIds([...selectedInvoiceIds, inv.id]);
                              } else {
                                setSelectedInvoiceIds(selectedInvoiceIds.filter(id => id !== inv.id));
                              }
                            }}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className="font-mono font-bold text-slate-800">{inv.invoiceNumber}</span>
                          <span className="text-slate-400">({formatDateDhaka(inv.date)})</span>
                        </div>
                        <span className="font-bold text-rose-600">বাকি: {formatBDT(inv.dueAmount)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মন্তব্য / রেফারেন্স
                </label>
                <input
                  type="text"
                  placeholder="যেমন: মানিমুনির মাধ্যমে ক্যাশ প্রদান"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  পেমেন্ট নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Customer Modal */}
      <ConfirmDeleteModal
        isOpen={!!customerToDelete}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={handleConfirmDeleteCustomer}
        title="কাস্টমার ডিলিট নিশ্চিতকরণ"
        entityTypeLabel="কাস্টমার"
        itemName={customerToDelete?.name || ''}
        itemSubtitle={customerToDelete ? `${customerToDelete.businessName ? customerToDelete.businessName + ' · ' : ''}মোবাইল: ${customerToDelete.phone}` : undefined}
        itemId={customerToDelete?.customerId}
        warningText={customerToDelete && customerToDelete.currentDue > 0 ? `সতর্কতা: এই কাস্টমারের নিকট বর্তমানে ${formatBDT(customerToDelete.currentDue)} বকেয়া হিসাব রয়েছে। মুছে ফেললে এই বকেয়ার রেকর্ড তালিকা থেকে বাদ পড়বে।` : undefined}
        isDeleting={isDeletingCustomer}
      />
    </div>
  );
};
