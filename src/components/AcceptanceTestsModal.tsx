import React, { useState } from 'react';
import { CheckCircle2, XCircle, RefreshCw, X, ShieldCheck, Play } from 'lucide-react';
import { runAcceptanceTests, TestResult } from '../services/acceptanceTests';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AcceptanceTestsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setIsRunning(true);
      const timer = setTimeout(() => {
        const res = runAcceptanceTests();
        setResults(res);
        setIsRunning(false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRunAgain = () => {
    setIsRunning(true);
    setTimeout(() => {
      const res = runAcceptanceTests();
      setResults(res);
      setIsRunning(false);
    }, 200);
  };

  const totalPassed = results.filter(r => r.passed).length;
  const allPassed = totalPassed === results.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${allPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                স্বয়ংক্রিয় গ্রহণযোগ্যতা পরীক্ষা (Acceptance Tests Verification)
              </h3>
              <p className="text-xs text-slate-500">
                পার্টনার মুনাফা বণ্টন অনুপাত, উত্তোলন খতিয়ান ও অ্যাকাউন্টিং সূত্রের লাইভ ভেরিফিকেশন
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Status banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            allPassed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold">
                  {totalPassed} / {results.length} টি টেস্ট সফলভাবে উত্তীর্ণ হয়েছে!
                </p>
                <p className="text-xs text-emerald-700">
                  সকল অ্যাকাউন্টিং সূত্র, আইডিএমপোটেন্সি ও রোল প্রোটেকশন সক্রিয় ও কার্যকর।
                </p>
              </div>
            </div>

            <button
              onClick={handleRunAgain}
              disabled={isRunning}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
              পুনরায় টেস্ট চালান
            </button>
          </div>

          {/* Test items list */}
          <div className="space-y-3">
            {results.map((r) => (
              <div
                key={r.id}
                className={`p-4 rounded-xl border transition ${
                  r.passed
                    ? 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                    : 'bg-rose-50 border-rose-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {r.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600" />
                      )}
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold text-slate-500 uppercase">
                        টেস্ট #{r.id}: {r.title}
                      </span>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">{r.titleBn}</p>
                      <p className="text-[11px] text-slate-600 mt-1 font-mono">{r.details}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {r.passed ? 'উত্তীর্ণ (PASSED)' : 'ব্যর্থ (FAILED)'}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">
                      প্রত্যাশিত: {r.expected}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
