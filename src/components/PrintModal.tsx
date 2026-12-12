import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { storage } from '../services/storage';
import { SaleInvoice, Customer, CustomerTransaction, Supplier, SupplierTransaction } from '../types';
import { formatBDT, formatDateDhaka, formatDateTimeDhaka } from '../utils/formatters';

interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'sale_invoice' | 'customer_statement' | 'supplier_statement' | 'customer_receipt' | 'supplier_voucher';
  data: {
    invoice?: SaleInvoice;
    customer?: Customer;
    customerTransactions?: CustomerTransaction[];
    supplier?: Supplier;
    supplierTransactions?: SupplierTransaction[];
    transaction?: CustomerTransaction | SupplierTransaction;
  };
}

export const PrintModal: React.FC<PrintModalProps> = ({ isOpen, onClose, type, data }) => {
  if (!isOpen) return null;

  const shopSettings = storage.getShopSettings();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden border border-slate-200">
        {/* Action Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800">
              {type === 'sale_invoice' && 'বিক্রয় চালান ও ক্যাশ মেমো'}
              {type === 'customer_statement' && 'গ্রাহকের বকেয়া খতিয়ান বিবরণী'}
              {type === 'supplier_statement' && 'সাপ্লায়ার লেজার স্টেটমেন্ট'}
              {type === 'customer_receipt' && 'টাকা জমার রশিদ (Money Receipt)'}
              {type === 'supplier_voucher' && 'পেমেন্ট ভাউচার (Payment Voucher)'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition"
            >
              <Printer className="w-4 h-4" />
              প্রিন্ট করুন (Print / PDF)
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div id="printable-area" className="p-8 text-slate-800 bg-white min-h-[500px]">
          {/* Shop Header */}
          <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                {shopSettings.logoUrl ? (
                  <img
                    src={shopSettings.logoUrl}
                    alt={shopSettings.shopName}
                    className="h-14 md:h-16 w-auto max-w-[150px] object-contain rounded-lg border border-slate-200 shadow-2xs print:border-none print:shadow-none print:max-h-20"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-lg print:border print:border-blue-700">
                    {shopSettings.shopName ? shopSettings.shopName.substring(0, 2).toUpperCase() : 'GP'}
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-blue-950 uppercase">
                    {shopSettings.shopName || 'GadgetPoint'}
                  </h1>
                  {shopSettings.shopNameBn && (
                    <span className="text-xs font-bold text-blue-800 -mt-0.5 block">
                      {shopSettings.shopNameBn}
                    </span>
                  )}
                </div>
              </div>

              {shopSettings.tagline && (
                <p className="text-xs text-slate-600 font-medium mt-1.5">{shopSettings.tagline}</p>
              )}
              <p className="text-xs text-slate-500 mt-0.5">{shopSettings.address}</p>
              <p className="text-xs text-slate-500">
                হটলাইন: {shopSettings.phone} {shopSettings.email && `| ইমেইল: ${shopSettings.email}`}
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-slate-900 text-white text-xs uppercase font-mono tracking-wider rounded-sm font-bold">
                {type === 'sale_invoice' && 'INVOICE / CASH MEMO'}
                {type === 'customer_statement' && 'DUE STATEMENT'}
                {type === 'supplier_statement' && 'PAYABLE STATEMENT'}
                {type === 'customer_receipt' && 'MONEY RECEIPT'}
                {type === 'supplier_voucher' && 'PAYMENT VOUCHER'}
              </span>
              <p className="text-xs text-slate-500 mt-2">প্রিন্টের তারিখ: {formatDateTimeDhaka(new Date().toISOString())}</p>
            </div>
          </div>

          {/* Type 1: Sale Invoice */}
          {type === 'sale_invoice' && data.invoice && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-400 uppercase font-semibold">ক্রেতার তথ্য (Bill To):</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{data.invoice.customerName}</p>
                  {data.invoice.customerPhone && <p className="text-slate-600">ফোন: {data.invoice.customerPhone}</p>}
                  {data.invoice.customerAddress && <p className="text-slate-600">ঠিকানা: {data.invoice.customerAddress}</p>}
                </div>
                <div className="text-right">
                  <p className="text-slate-400 uppercase font-semibold">চালানের বিবরণ:</p>
                  <p className="font-mono font-bold text-slate-900 mt-0.5">{data.invoice.invoiceNumber}</p>
                  <p className="text-slate-600">তারিখ: {formatDateDhaka(data.invoice.date)}</p>
                  <p className="text-slate-600">পেমেন্ট মেথড: {data.invoice.paymentMethod}</p>
                  <p className="mt-1">
                    স্ট্যাটাস: {' '}
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      data.invoice.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {data.invoice.paymentStatus === 'paid' ? 'পরিশোধিত (PAID)' : `বকেয়া (DUE ৳${data.invoice.dueAmount.toLocaleString()})`}
                    </span>
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-center w-12">নং</th>
                    <th className="py-2 px-3">পণ্যের নাম ও বিবরণ</th>
                    <th className="py-2 px-3">SKU</th>
                    <th className="py-2 px-3 text-center">পরিমাণ</th>
                    <th className="py-2 px-3 text-right">দর (৳)</th>
                    <th className="py-2 px-3 text-right">মোট (৳)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.invoice.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 text-center text-slate-500 font-mono">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span className="font-semibold text-slate-900">{item.productName}</span>
                        {item.variantInfo && <span className="block text-[11px] text-slate-500">{item.variantInfo}</span>}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-500">{item.sku}</td>
                      <td className="py-2 px-3 text-center font-bold">{item.quantity}</td>
                      <td className="py-2 px-3 text-right">{formatBDT(item.unitPrice)}</td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900">{formatBDT(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summary Totals */}
              <div className="flex justify-between items-start pt-2">
                <div className="text-xs text-slate-500 max-w-xs space-y-1">
                  <p className="font-semibold text-slate-700">শর্তাবলী:</p>
                  <p>• বিক্রিত পণ্য অপরিবর্তনযোগ্য।</p>
                  <p>• ওয়ারেন্টির ক্ষেত্রে মূল ক্যাশমেমো অবশ্যই প্রদর্শন করতে হবে।</p>
                  {data.invoice.notes && <p className="text-slate-800 font-medium">নোট: {data.invoice.notes}</p>}
                </div>
                <div className="w-64 space-y-1.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>মোট মূল্য (Subtotal):</span>
                    <span>{formatBDT(data.invoice.subtotal)}</span>
                  </div>
                  {data.invoice.discount > 0 && (
                    <div className="flex justify-between text-rose-600">
                      <span>ছাড় (Discount):</span>
                      <span>- {formatBDT(data.invoice.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-300">
                    <span>সর্বমোট (Grand Total):</span>
                    <span>{formatBDT(data.invoice.grandTotal)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>পরিশোধিত (Paid):</span>
                    <span>{formatBDT(data.invoice.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-rose-700 pt-1 border-t border-dashed border-slate-300">
                    <span>বর্তমান বকেয়া (Due):</span>
                    <span>{formatBDT(data.invoice.dueAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Terms & Conditions */}
              {shopSettings.termsAndConditions && shopSettings.termsAndConditions.length > 0 && (
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    শর্তাবলী (Terms & Conditions):
                  </p>
                  <ol className="text-[10px] text-slate-600 list-decimal list-inside space-y-0.5">
                    {shopSettings.termsAndConditions.map((term, idx) => (
                      <li key={idx}>{term}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Signatures */}
              <div className="pt-14 grid grid-cols-2 text-center text-xs">
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">ক্রেতার স্বাক্ষর</p>
                </div>
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">কর্তৃপক্ষের স্বাক্ষর ({shopSettings.shopName || 'GadgetPoint'})</p>
                </div>
              </div>
            </div>
          )}

          {/* Type 2: Customer Due Statement (খতিয়ান) */}
          {type === 'customer_statement' && data.customer && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-400 uppercase font-semibold">গ্রাহকের বিবরণ:</p>
                  <p className="text-base font-bold text-slate-900">{data.customer.name}</p>
                  {data.customer.businessName && <p className="text-slate-700 font-medium">প্রতিষ্ঠান: {data.customer.businessName}</p>}
                  <p className="text-slate-600">মোবাইল: {data.customer.phone}</p>
                  {data.customer.address && <p className="text-slate-600">ঠিকানা: {data.customer.address}</p>}
                </div>
                <div className="text-right space-y-1">
                  <p className="text-slate-400 uppercase font-semibold">সারসংক্ষেপ:</p>
                  <p className="text-slate-600">ওপেনিং ব্যালেন্স: {formatBDT(data.customer.openingBalance)}</p>
                  <p className="text-slate-600">মোট বাকি বিক্রয়: {formatBDT(data.customer.totalCreditSales)}</p>
                  <p className="text-slate-600">মোট জমা: {formatBDT(data.customer.totalPayments)}</p>
                  <div className="pt-1 border-t border-slate-300">
                    <span className="text-sm font-bold text-rose-700">
                      বর্তমান অবশিষ্ট বকেয়া: {formatBDT(data.customer.currentDue)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transaction Ledger Table */}
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">তারিখ</th>
                    <th className="py-2 px-3">ট্রানজ্যাকশন আইডি</th>
                    <th className="py-2 px-3">বিবরণ / রেফারেন্স</th>
                    <th className="py-2 px-3">মেথড</th>
                    <th className="py-2 px-3 text-right">বাকি যোগ (+)</th>
                    <th className="py-2 px-3 text-right">জমা/পরিশোধ (-)</th>
                    <th className="py-2 px-3 text-right">ব্যালেন্স (Due)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(!data.customerTransactions || data.customerTransactions.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">কোনো ট্রানজ্যাকশন পাওয়া যায়নি।</td>
                    </tr>
                  ) : (
                    data.customerTransactions.map((tx) => {
                      const isCredit = tx.type === 'credit_sale' || tx.type === 'opening_balance';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-slate-600 font-mono">{formatDateDhaka(tx.date)}</td>
                          <td className="py-2 px-3 font-mono text-slate-500">{tx.transactionId}</td>
                          <td className="py-2 px-3 font-medium text-slate-800">
                            {tx.notes || tx.referenceId}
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
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              <div className="pt-16 grid grid-cols-2 text-center text-xs">
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">গ্রাহকের স্বাক্ষর</p>
                </div>
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">কর্তৃপক্ষের স্বাক্ষর</p>
                </div>
              </div>
            </div>
          )}

          {/* Type 3: Supplier Payable Statement */}
          {type === 'supplier_statement' && data.supplier && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-400 uppercase font-semibold">সাপ্লায়ারের তথ্য:</p>
                  <p className="text-base font-bold text-slate-900">{data.supplier.company}</p>
                  <p className="text-slate-700 font-medium">যোগাযোগকারী: {data.supplier.name}</p>
                  <p className="text-slate-600">মোবাইল: {data.supplier.phone}</p>
                  {data.supplier.address && <p className="text-slate-600">ঠিকানা: {data.supplier.address}</p>}
                </div>
                <div className="text-right space-y-1">
                  <p className="text-slate-400 uppercase font-semibold">পাওনা সারসংক্ষেপ:</p>
                  <p className="text-slate-600">ওপেনিং পাওনা: {formatBDT(data.supplier.openingPayable)}</p>
                  <p className="text-slate-600">মোট ক্রয়: {formatBDT(data.supplier.totalPurchases)}</p>
                  <p className="text-slate-600">মোট পরিশোধ: {formatBDT(data.supplier.totalPayments)}</p>
                  <div className="pt-1 border-t border-slate-300">
                    <span className="text-sm font-bold text-amber-700">
                      সাপ্লায়ারের মোট পাওনা: {formatBDT(data.supplier.currentPayable)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transactions Table */}
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">তারিখ</th>
                    <th className="py-2 px-3">ভাউচার নং</th>
                    <th className="py-2 px-3">বিবরণ</th>
                    <th className="py-2 px-3">মেথড</th>
                    <th className="py-2 px-3 text-right">ক্রয় বাবদ পাওনা (+)</th>
                    <th className="py-2 px-3 text-right">পরিশোধ (-)</th>
                    <th className="py-2 px-3 text-right">অবশিষ্ট পাওনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(!data.supplierTransactions || data.supplierTransactions.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">কোনো রেকর্ড পাওয়া যায়নি।</td>
                    </tr>
                  ) : (
                    data.supplierTransactions.map((tx) => {
                      const isPurchase = tx.type === 'credit_purchase' || tx.type === 'opening_payable';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 text-slate-600 font-mono">{formatDateDhaka(tx.date)}</td>
                          <td className="py-2 px-3 font-mono text-slate-500">{tx.transactionId}</td>
                          <td className="py-2 px-3 font-medium text-slate-800">
                            {tx.notes || tx.referenceId}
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
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              <div className="pt-16 grid grid-cols-2 text-center text-xs">
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">সাপ্লায়ার স্বাক্ষর</p>
                </div>
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">দোকান পরিচালকের স্বাক্ষর</p>
                </div>
              </div>
            </div>
          )}

          {/* Type 4: Customer Receipt (টাকা জমার রশিদ) */}
          {type === 'customer_receipt' && data.transaction && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-600 text-white rounded-full">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-emerald-900">টাকা জমার নিশ্চিতকরণ রশিদ</h3>
                    <p className="text-xs text-emerald-700">রশিদ নং: {data.transaction.transactionId}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-emerald-800">{formatBDT(data.transaction.amount)}</p>
                  <p className="text-xs text-emerald-600 font-semibold">{data.transaction.paymentMethod}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-400 uppercase font-semibold">গ্রাহকের নাম:</p>
                  <p className="text-sm font-bold text-slate-900">
                    {data.customer?.name || ('customerName' in data.transaction ? data.transaction.customerName : '')}
                  </p>
                  {data.customer?.phone && <p className="text-slate-600">ফোন: {data.customer.phone}</p>}
                </div>
                <div className="text-right">
                  <p className="text-slate-400 uppercase font-semibold">পেমেন্ট বিবরণ:</p>
                  <p className="text-slate-600">তারিখ: {formatDateDhaka(data.transaction.date)}</p>
                  <p className="text-slate-600">রেফারেন্স: {data.transaction.referenceId}</p>
                  <p className="text-rose-700 font-bold mt-1">
                    বর্তমান অবশিষ্ট বকেয়া: {formatBDT(data.transaction.balanceAfter)}
                  </p>
                </div>
              </div>

              {data.transaction.notes && (
                <p className="text-xs text-slate-600 italic bg-slate-100 p-2.5 rounded-lg">
                  নোট: {data.transaction.notes}
                </p>
              )}

              <div className="pt-16 grid grid-cols-2 text-center text-xs">
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">গ্রাহকের স্বাক্ষর</p>
                </div>
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto mb-1"></div>
                  <p className="text-slate-600">আদায়কারীর স্বাক্ষর (GadgetPoint)</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
