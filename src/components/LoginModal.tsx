import React, { useState } from 'react';
import { Lock, ShieldCheck, User, KeyRound, ArrowRight, AlertCircle, Eye, EyeOff, Shield, Sparkles } from 'lucide-react';
import { storage } from '../services/storage';
import { UserProfile } from '../types';

interface Props {
  isOpen: boolean;
  onUnlocked: (user: UserProfile) => void;
  shopName?: string;
  logoUrl?: string;
}

export const LoginModal: React.FC<Props> = ({ isOpen, onUnlocked, shopName = 'GadgetPoint', logoUrl }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErrorMsg('ইউজার আইডি (User ID) লিখুন');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('পাসওয়ার্ড (Password) লিখুন');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    setTimeout(() => {
      const res = storage.loginWithCredentials(username, password);
      setIsLoading(false);
      if (res.success && res.user) {
        setUsername('');
        setPassword('');
        setErrorMsg(null);
        onUnlocked(res.user);
      } else {
        setErrorMsg(res.message || 'ইউজার আইডি অথবা পাসওয়ার্ড সঠিক নয়!');
      }
    }, 200);
  };

  const handleSelectAccount = (u: string) => {
    setUsername(u);
    setPassword('');
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-950/80 backdrop-blur-lg animate-in fade-in duration-300">
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md my-auto bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-slate-200/80 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-6 sm:p-7 text-white text-center relative overflow-hidden">
          <div className="absolute right-0 top-0 -mt-8 -mr-8 w-44 h-44 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mb-3 shadow-lg shadow-black/20">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded-lg" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-black text-base shadow-sm">
                GP
              </div>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">{shopName} ERP</h2>
          <p className="text-xs text-blue-200/90 mt-1 font-medium">স্মার্ট বিজনেস ম্যানেজমেন্ট ও সিকিউর লগইন</p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {/* Account selector (Sets User ID only, never reveals or pre-fills password) */}
          {(() => {
            const users = storage.getAllUsers();
            const ownerUser = users.find(u => u.role === 'owner') || {
              name: 'অ্যাডমিন',
              username: 'admin',
              photoUrl: undefined,
            };
            const superAdminUser = users.find(u => u.role === 'super_admin') || {
              name: 'সুপার অ্যাডমিন',
              username: 'superadmin',
              photoUrl: undefined,
            };
            const ownerUsername = ownerUser.username || 'admin';
            const superUsername = superAdminUser.username || 'superadmin';

            return (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    অ্যাকাউন্ট সিলেক্ট করুন:
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectAccount(ownerUsername)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                      username.toLowerCase() === ownerUsername.toLowerCase()
                        ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20 shadow-xs'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 hover:border-slate-300'
                    }`}
                  >
                    {ownerUser.photoUrl ? (
                      <img
                        src={ownerUser.photoUrl}
                        alt="Admin"
                        className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-xs border border-blue-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                        A
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-900 truncate">{ownerUser.name.split(' ')[0] || 'অ্যাডমিন'}</span>
                      </div>
                      <p className="text-[10px] text-blue-600 font-medium mt-0.5 truncate font-mono">আইডি: {ownerUsername}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold bg-blue-100/80 text-blue-800 px-1.5 py-0.2 rounded font-sans">
                        পূর্ণ নিয়ন্ত্রণ
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectAccount(superUsername)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                      username.toLowerCase() === superUsername.toLowerCase()
                        ? 'border-amber-500 bg-amber-50/80 ring-2 ring-amber-500/20 shadow-xs'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 hover:border-slate-300'
                    }`}
                  >
                    {superAdminUser.photoUrl ? (
                      <img
                        src={superAdminUser.photoUrl}
                        alt="Super Admin"
                        className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-xs border border-amber-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                        SA
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-900 truncate">সুপার অ্যাডমিন</span>
                      </div>
                      <p className="text-[10px] text-amber-700 font-medium mt-0.5 truncate font-mono">আইডি: {superUsername}</p>
                      <span className="inline-block mt-1 text-[9px] font-bold bg-amber-100/80 text-amber-800 px-1.5 py-0.2 rounded font-sans">
                        পর্যবেক্ষক মোড
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* User ID Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-blue-600" />
                <span>ইউজার আইডি (User ID):</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="ইউজার আইডি লিখুন (যেমন: admin বা superadmin)"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full pl-3.5 pr-4 py-2.5 bg-slate-50/80 border border-slate-300 rounded-xl text-xs md:text-sm text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-hidden transition shadow-2xs"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-blue-600" />
                <span>পাসওয়ার্ড (Password):</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="পাসওয়ার্ড লিখুন"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full pl-3.5 pr-11 py-2.5 bg-slate-50/80 border border-slate-300 rounded-xl text-xs md:text-sm text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-hidden transition shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 transition"
                  title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 hover:from-blue-700 hover:via-indigo-700 hover:to-slate-950 text-white rounded-xl text-xs md:text-sm font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 transform active:scale-98 disabled:opacity-50"
            >
              <span>{isLoading ? 'লগইন যাচাই হচ্ছে...' : 'লগইন করুন'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Role Explanations */}
          <div className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-[11px] text-slate-600 space-y-1">
            <p>
              <strong className="text-slate-800">অ্যাডমিন (Admin):</strong> পণ্য যোগ/পরিবর্তন, স্টক, বিক্রয় ও সুপার অ্যাডমিনের পারমিশন নিয়ন্ত্রণ করতে পারেন।
            </p>
            <p>
              <strong className="text-slate-800">সুপার অ্যাডমিন (Super Admin):</strong> শুধুমাত্র অ্যাডমিন কর্তৃক অনুমোদিত বিভাগগুলো পর্যবেক্ষণ করতে পারেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
