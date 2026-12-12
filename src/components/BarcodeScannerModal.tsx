import React, { useState, useEffect, useRef } from 'react';
import { Camera, X, Check, Barcode } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
  title?: string;
}

export const BarcodeScannerModal: React.FC<Props> = ({ isOpen, onClose, onScan, title = 'বারকোড স্ক্যানার' }) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      setManualCode('');
      setCameraError(null);
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('আপনার ব্রাউজারে ক্যামেরা সুবিধা সক্রিয় নেই বা অনুমতি দেওয়া হয়নি। ম্যানুয়াল বারকোড লিখুন।');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch {
      setCameraError('ক্যামেরা চালু করা যায়নি। অনুগ্রহ করে ক্যামেরা পারমিশন চেক করুন অথবা নিচে ম্যানুয়ালি বারকোড টাইপ করুন।');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (manualCode.trim()) {
      onScan(manualCode.trim());
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">{title}</h3>
              <p className="text-xs text-slate-500">ক্যামেরা অথবা বারকোড গান দিয়ে স্ক্যান করুন</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Camera Viewfinder */}
          <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center border-2 border-dashed border-blue-400/50">
            {isCameraActive ? (
              <>
                <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-28 border-2 border-emerald-400 rounded-lg relative overflow-hidden shadow-lg shadow-emerald-500/20">
                    <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-emerald-500"></div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-emerald-500"></div>
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-emerald-500"></div>
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-emerald-500"></div>
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-sm shadow-emerald-400 animate-laser-scan"></div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center p-4">
                <Camera className="w-10 h-10 text-slate-500 mx-auto mb-2 opacity-50" />
                <p className="text-xs text-slate-400">
                  {cameraError || 'ক্যামেরা লোড হচ্ছে...'}
                </p>
              </div>
            )}
          </div>

          {/* Manual Barcode Input */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ম্যানুয়াল বারকোড বা SKU কোড
              </label>
              <div className="relative">
                <input
                  type="text"
                  autoFocus
                  placeholder="বারকোড গান দিয়ে স্ক্যান বা টাইপ করুন (যেমন: 195949052552)"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden transition font-mono"
                />
                <button
                  type="submit"
                  disabled={!manualCode.trim()}
                  className="absolute right-1.5 top-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-md text-xs font-medium flex items-center gap-1 transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  খুঁজুন
                </button>
              </div>
            </div>
          </form>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-xs text-amber-800 space-y-1">
            <p className="font-semibold flex items-center gap-1">💡 টিপস (বারকোড রিডার):</p>
            <p>আপনার দোকানে যদি USB বা Bluetooth বারকোড গান থাকে, তবে সেটি কম্পিউটারে লাগিয়ে সরাসরি প্রোডাক্টের গায়ে স্ক্যান করলেই ইনপুট হয়ে যাবে।</p>
          </div>
        </div>
      </div>
    </div>
  );
};
