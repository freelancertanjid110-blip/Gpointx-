import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  itemName: string;
  itemSubtitle?: string;
  itemId?: string;
  warningText?: string;
  entityTypeLabel: string;
  isDeleting?: boolean;
}

export const ConfirmDeleteModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemName,
  itemSubtitle,
  itemId,
  warningText,
  entityTypeLabel,
  isDeleting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-rose-950">{title}</h3>
              <p className="text-xs text-rose-700">{entityTypeLabel} রিমুভ করার জন্য অনুমতি নেওয়া হচ্ছে</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            আপনি কি নিশ্চিতভাবে এই <strong>{entityTypeLabel}</strong> সিস্টেম থেকে রিমুভ করতে চান?
          </p>

          {/* Item details card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{entityTypeLabel} এর নাম:</span>
              {itemId && <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">{itemId}</span>}
            </div>
            <p className="text-base font-bold text-slate-900">{itemName}</p>
            {itemSubtitle && (
              <p className="text-xs text-slate-600 font-medium">{itemSubtitle}</p>
            )}
          </div>

          {/* Conditional Alert if active balance/stock exists */}
          {warningText && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{warningText}</span>
            </div>
          )}

          <p className="text-[11px] text-slate-500 leading-relaxed">
            * নিশ্চিত করলে এই {entityTypeLabel}-এর সম্পূর্ণ রেকর্ড তালিকা থেকে স্থায়ীভাবে মুছে ফেলা হবে।
          </p>
        </div>

        {/* Action Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 border border-slate-300 hover:bg-white text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            না, বাতিল করুন
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? 'মুছে ফেলা হচ্ছে...' : 'হ্যাঁ, নিশ্চিত রিমুভ করুন'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
