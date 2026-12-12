import React, { useState } from 'react';
import { 
  ShieldCheck, 
  HelpCircle, 
  Lock, 
  UserCheck, 
  Database, 
  Download, 
  Upload, 
  AlertTriangle, 
  Check, 
  History, 
  BookOpen, 
  Barcode, 
  Printer,
  Building2,
  Store,
  Image as ImageIcon,
  Phone,
  MapPin,
  Mail,
  FileText,
  KeyRound,
  Sliders,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Save,
  Eye,
  EyeOff,
  User,
  Sparkles,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { storage, DEFAULT_ROLE_PERMISSIONS } from '../services/storage';
import { apiSync, DEFAULT_CLOUD_BACKEND_URL } from '../services/apiSync';
import { UserProfile, UserRole, PermissionKey, RolePermissions, ShopSettings } from '../types';
import { formatDateTimeDhaka } from '../utils/formatters';

interface Props {
  currentUser: UserProfile;
  onUserChanged: (user: UserProfile) => void;
  onOpenAcceptanceTests: () => void;
}

export const SecuritySetupView: React.FC<Props> = ({
  currentUser,
  onUserChanged,
  onOpenAcceptanceTests,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'admin_profile' | 'branding' | 'guide' | 'roles' | 'backup' | 'audit'>('admin_profile');
  const [backupJsonInput, setBackupJsonInput] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Shop Branding & Settings Form
  const [shopSettings, setShopSettings] = useState<ShopSettings>(() => storage.getShopSettings());
  const [termsText, setTermsText] = useState(() => (storage.getShopSettings().termsAndConditions || []).join('\n'));
  const [settingsSuccessMsg, setSettingsSuccessMsg] = useState<string | null>(null);

  // Cloud Server URL Configuration & Multi-Device Testing
  const [cloudServerUrlInput, setCloudServerUrlInput] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('gp_cloud_server_url') || '';
    }
    return '';
  });
  const [testPingStatus, setTestPingStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [isTestingPing, setIsTestingPing] = useState(false);

  const handleTestCloudConnection = async () => {
    setIsTestingPing(true);
    setTestPingStatus(null);
    try {
      const targetUrl = apiSync.getApiUrl('/api/health');
      const start = Date.now();
      const res = await fetch(targetUrl, {
        headers: { 'Accept': 'application/json' },
      });
      const duration = Date.now() - start;
      if (res.ok) {
        const data = await res.json();
        setTestPingStatus({
          success: true,
          message: `সংযোগ সফল! লেটেন্সি: ${duration}ms, সার্ভার ডেটাবেস ভার্সন: v${data.version}`,
        });
      } else {
        setTestPingStatus({
          success: false,
          message: `সার্ভার রেসপন্স কোড: ${res.status}. ক্লাউড সার্ভার সচল নেই।`,
        });
      }
    } catch (err: any) {
      setTestPingStatus({
        success: false,
        message: `সংযোগ ব্যর্থ: ${err.message || 'নেটওয়ার্ক ত্রুটি'}. অনুগ্রহ করে সঠিক লিঙ্ক দিন।`,
      });
    } finally {
      setIsTestingPing(false);
    }
  };

  const handleSaveCloudServerUrl = () => {
    apiSync.setCustomServerUrl(cloudServerUrlInput);
    setTestPingStatus({ success: true, message: 'ক্লাউড সার্ভার URL সফলভাবে সংরক্ষিত ও সিঙ্ক সংযুক্ত করা হয়েছে!' });
    setTimeout(() => setTestPingStatus(null), 4000);
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('ছবির সাইজ সর্বোচ্চ ২ মেগাবাইট (2MB) হতে পারবে। অনুগ্রহ করে ছোট সাইজের ছবি নির্বাচন করুন।');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setShopSettings(prev => ({ ...prev, logoUrl: base64 }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Dynamic Granular Role Permissions state
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, RolePermissions>>(() => storage.getRolePermissions());
  const [selectedRoleToEdit, setSelectedRoleToEdit] = useState<UserRole>('super_admin');
  const [permissionSuccessMsg, setPermissionSuccessMsg] = useState<string | null>(null);

  // PIN & Password management state
  const [pinTargetUid, setPinTargetUid] = useState<string>(currentUser.uid);
  const [oldPinInput, setOldPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinStatusMsg, setPinStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // User ID & Password Management
  const [passTargetUid, setPassTargetUid] = useState<string>(currentUser.uid);
  const [oldPassInput, setOldPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passStatusMsg, setPassStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Dedicated Admin Profile, Name & Password Management state
  const users = storage.getAllUsers();
  const initialAdminUser = users.find(u => u.uid === currentUser.uid) || users[0];
  const [adminTargetUid, setAdminTargetUid] = useState<string>(currentUser.uid);
  const [adminEditName, setAdminEditName] = useState<string>(initialAdminUser?.name || currentUser.name);
  const [adminEditUsername, setAdminEditUsername] = useState<string>(initialAdminUser?.username || currentUser.username || 'admin');
  const [adminEditPassword, setAdminEditPassword] = useState<string>(initialAdminUser?.password || 'admin123');
  const [adminEditPhone, setAdminEditPhone] = useState<string>(initialAdminUser?.phone || '');
  const [adminEditPhotoUrl, setAdminEditPhotoUrl] = useState<string>(initialAdminUser?.photoUrl || '');
  const [adminShowPassword, setAdminShowPassword] = useState<boolean>(false);
  const [adminProfileMsg, setAdminProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSelectAdminTarget = (uid: string) => {
    setAdminTargetUid(uid);
    const u = storage.getAllUsers().find(user => user.uid === uid);
    if (u) {
      setAdminEditName(u.name);
      setAdminEditUsername(u.username || '');
      setAdminEditPassword(u.password || '');
      setAdminEditPhone(u.phone || '');
      setAdminEditPhotoUrl(u.photoUrl || '');
      setAdminProfileMsg(null);
    }
  };

  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('ছবির সাইজ সর্বোচ্চ ২ মেগাবাইট (2MB) হতে পারবে। অনুগ্রহ করে ছোট সাইজের ছবি নির্বাচন করুন।');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setAdminEditPhotoUrl(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'staff') {
      setAdminProfileMsg({ type: 'error', text: 'অননুমোদিত: সেলস স্টাফ ইউজার প্রোফাইল পরিবর্তন করতে পারবেন না।' });
      return;
    }
    if (!adminEditName.trim()) {
      setAdminProfileMsg({ type: 'error', text: 'এডমিনের নাম প্রদান করুন।' });
      return;
    }
    if (!adminEditUsername.trim()) {
      setAdminProfileMsg({ type: 'error', text: 'ইউজার আইডি প্রদান করুন।' });
      return;
    }
    if (!adminEditPassword.trim() || adminEditPassword.trim().length < 4) {
      setAdminProfileMsg({ type: 'error', text: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' });
      return;
    }

    try {
      const res = storage.updateUserProfile(
        adminTargetUid,
        {
          name: adminEditName.trim(),
          username: adminEditUsername.trim(),
          password: adminEditPassword.trim(),
          phone: adminEditPhone.trim() || undefined,
          photoUrl: adminEditPhotoUrl,
        },
        currentUser
      );

      if (res.success && res.user) {
        setAdminProfileMsg({ type: 'success', text: res.message });
        if (currentUser.uid === adminTargetUid) {
          onUserChanged(res.user);
        }
        window.dispatchEvent(new Event('storage'));
        setTimeout(() => setAdminProfileMsg(null), 4000);
      } else {
        setAdminProfileMsg({ type: 'error', text: res.message || 'আপডেট সম্পন্ন করা সম্ভব হয়নি।' });
      }
    } catch (err: any) {
      setAdminProfileMsg({ type: 'error', text: err.message });
    }
  };

  const auditLogs = storage.getAuditLogs();

  const handleTogglePermission = (role: UserRole, perm: PermissionKey) => {
    if (currentUser.role !== 'owner') {
      alert('অননুমোদিত: শুধুমাত্র প্রধান এডমিন / মালিক পারমিশন পরিবর্তন করতে পারবেন।');
      return;
    }
    if (role === 'owner') {
      alert('প্রধান এডমিনের কোনো পারমিশন সীমাবদ্ধ করা যাবে না।');
      return;
    }
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [perm]: !prev[role][perm],
      },
    }));
  };

  const handleApplyPreset = (role: UserRole, presetType: 'super_admin_limited' | 'allow_all' | 'block_all') => {
    if (currentUser.role !== 'owner') {
      alert('অননুমোদিত: শুধুমাত্র প্রধান এডমিন পারমিশন পরিবর্তন করতে পারবেন।');
      return;
    }
    if (presetType === 'super_admin_limited') {
      setRolePermissions(prev => ({
        ...prev,
        [role]: { ...DEFAULT_ROLE_PERMISSIONS.super_admin },
      }));
    } else if (presetType === 'allow_all') {
      const allTrue: RolePermissions = {
        pos_sales: true,
        sales_return: true,
        purchases_stock_in: true,
        customers_due: true,
        suppliers_payable: true,
        products_inventory: true,
        categories_brands: true,
        category_create: true,
        category_edit: true,
        category_delete: true,
        subcategory_create: true,
        subcategory_edit: true,
        subcategory_delete: true,
        cashbook_view: true,
        cash_closing: true,
        accounts_delete: true,
        expenses_manage: true,
        investments_manage: true,
        profit_loss_reports: true,
        data_export: true,
        shop_branding: true,
        user_management: false,
      };
      setRolePermissions(prev => ({
        ...prev,
        [role]: allTrue,
      }));
    } else if (presetType === 'block_all') {
      const allFalse: RolePermissions = {
        pos_sales: false,
        sales_return: false,
        purchases_stock_in: false,
        customers_due: false,
        suppliers_payable: false,
        products_inventory: false,
        categories_brands: false,
        category_create: false,
        category_edit: false,
        category_delete: false,
        subcategory_create: false,
        subcategory_edit: false,
        subcategory_delete: false,
        cashbook_view: false,
        cash_closing: false,
        accounts_delete: false,
        expenses_manage: false,
        investments_manage: false,
        profit_loss_reports: false,
        data_export: false,
        shop_branding: false,
        user_management: false,
      };
      setRolePermissions(prev => ({
        ...prev,
        [role]: allFalse,
      }));
    }
  };

  const handleSavePermissions = () => {
    if (currentUser.role !== 'owner') {
      alert('অননুমোদিত: শুধুমাত্র প্রধান এডমিন / মালিক পারমিশন পরিবর্তন করতে পারবেন।');
      return;
    }
    try {
      storage.saveRolePermissions(rolePermissions, currentUser);
      setPermissionSuccessMsg('এডমিন কর্তৃক পারমিশন সফলভাবে সংরক্ষণ করা হয়েছে! সফটওয়্যারজুড়ে সাথে সাথে কার্যকর হয়েছে।');
      setTimeout(() => setPermissionSuccessMsg(null), 4000);
      window.dispatchEvent(new Event('storage'));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSwitchUser = (user: UserProfile) => {
    storage.setCurrentUser(user);
    onUserChanged(user);
  };

  const handleExportBackup = () => {
    const jsonStr = storage.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GadgetPoint_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = () => {
    if (!backupJsonInput.trim()) {
      alert('অনুগ্রহ করে ব্যাকআপ JSON পেস্ট করুন।');
      return;
    }
    if (!confirm('সতর্কতা: ব্যাকআপ রিস্টোর করলে বর্তমান ডাটাবেজ প্রতিস্থাপিত হবে। আপনি কি নিশ্চিত?')) {
      return;
    }

    try {
      storage.importDataJSON(backupJsonInput, currentUser);
      setImportStatus('ডাটাবেজ ব্যাকআপ সফলভাবে রিস্টোর হয়েছে! পেজটি রিফ্রেশ হবে।');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setImportStatus('ত্রুটি: ' + err.message);
    }
  };

  const handleSaveShopSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'staff') {
      alert('অননুমোদিত: দোকানের প্রোফাইল পরিবর্তনের অনুমতি শুধুমাত্র ওনার বা ম্যানেজারের রয়েছে।');
      return;
    }
    if (!shopSettings.shopName.trim()) {
      alert('দোকানের নাম লিখুন।');
      return;
    }

    try {
      const termsArray = termsText
        .split('\n')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const updated: ShopSettings = {
        ...shopSettings,
        shopName: shopSettings.shopName.trim(),
        shopNameBn: (shopSettings.shopNameBn || '').trim(),
        tagline: (shopSettings.tagline || '').trim(),
        logoUrl: (shopSettings.logoUrl || '').trim(),
        phone: shopSettings.phone.trim(),
        email: (shopSettings.email || '').trim(),
        address: shopSettings.address.trim(),
        termsAndConditions: termsArray,
      };

      storage.saveShopSettings(updated, currentUser);
      setShopSettings(updated);
      setSettingsSuccessMsg('দোকানের তথ্য, লোগো, ঠিকানা ও ইনভয়েস শর্তাবলী সফলভাবে আপডেট হয়েছে!');
      
      // Dispatch storage event so header and everywhere updates immediately
      window.dispatchEvent(new Event('storage'));

      setTimeout(() => {
        setSettingsSuccessMsg(null);
      }, 4000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            সেটআপ গাইড, নিরাপত্তা ও ডাটা ব্যাকআপ
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            সহজ বাংলায় ব্যবহারের নিয়মাবলী, দোকানের লোগো/ঠিকানা পরিবর্তন, ইউজার রোল ও সম্পূর্ণ ডাটা ব্যাকআপ
          </p>
        </div>

        <button
          onClick={onOpenAcceptanceTests}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
        >
          <Check className="w-4 h-4" />
          ৮টি সিস্টেম টেস্ট চালান (Acceptance Tests)
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-bold pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('admin_profile')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 whitespace-nowrap shadow-xs font-bold ${
            activeSubTab === 'admin_profile' 
              ? 'bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-purple-300' 
              : 'bg-indigo-50/80 text-indigo-900 hover:bg-indigo-100 border border-indigo-200/80'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-500" />
          <span>এডমিনের নাম ও পাসওয়ার্ড পরিবর্তন</span>
        </button>
        <button
          onClick={() => setActiveSubTab('branding')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'branding' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Store className="w-4 h-4" />
          দোকানের নাম, লোগো ও ঠিকানা
        </button>
        <button
          onClick={() => setActiveSubTab('guide')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'guide' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          সহজ বাংলায় সেটআপ গাইড
        </button>
        <button
          onClick={() => setActiveSubTab('roles')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'roles' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          ইউজার রোল ও নিরাপত্তা
        </button>
        <button
          onClick={() => setActiveSubTab('backup')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'backup' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4" />
          ক্লাউড সিঙ্ক ও ব্যাকআপ
        </button>
        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'audit' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <History className="w-4 h-4" />
          অডিট লগ (Security Trail)
        </button>
      </div>

      {/* SUBTAB: Admin Profile, Name & Password Management */}
      {activeSubTab === 'admin_profile' && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 sm:p-8 text-white shadow-2xl">
          {/* Ambient Lighting Orbs */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-purple-600/25 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-blue-600/25 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 space-y-6">
            {/* Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-400/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>অ্যাডমিন প্রোফাইল ও সিকিউরিটি কনসোল</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
                  <KeyRound className="w-6 h-6 text-indigo-400" />
                  এডমিনের নাম ও পাসওয়ার্ড পরিবর্তন
                </h3>
                <p className="text-xs sm:text-sm text-indigo-200/80 mt-1 max-w-2xl leading-relaxed">
                  আপনার এডমিন অ্যাকাউন্টের নাম, লগইন ইউজার আইডি (Username) এবং পাসওয়ার্ড যেকোনো সময় পরিবর্তন করুন। নতুন পাসওয়ার্ড সংরক্ষণ করার সাথে সাথেই তা সফলভাবে ডাটাবেস ও লগইনে কার্যকর হবে।
                </p>
              </div>

              {/* Status Pill */}
              <div className="shrink-0 flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
                <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></div>
                <div className="text-left text-xs">
                  <p className="font-bold text-white">অ্যাডমিন অ্যাক্টিভ</p>
                  <p className="text-[10px] text-indigo-200 font-mono">লগইন আইডি: {currentUser.username || 'admin'}</p>
                </div>
              </div>
            </div>

            {/* User Target Selector Pills */}
            <div>
              <label className="block text-xs font-bold text-indigo-200 mb-2">
                কোন অ্যাকাউন্টের নাম ও পাসওয়ার্ড পরিবর্তন করবেন নির্বাচন করুন:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {users.map(u => {
                  const isOwner = u.role === 'owner';
                  const isSuperAdmin = u.role === 'super_admin';
                  const isSelected = adminTargetUid === u.uid;
                  return (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => handleSelectAdminTarget(u.uid)}
                      className={`p-3.5 rounded-2xl text-left transition-all border flex items-center justify-between ${
                        isSelected
                          ? 'bg-gradient-to-r from-purple-600/40 to-indigo-600/40 border-purple-400/80 ring-2 ring-purple-400/40 shadow-lg'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {u.photoUrl ? (
                          <img
                            src={u.photoUrl}
                            alt={u.name}
                            className="w-9 h-9 rounded-xl object-cover shadow-md border border-white/20"
                          />
                        ) : (
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-md ${
                            isOwner ? 'bg-gradient-to-tr from-purple-600 to-indigo-600' :
                            isSuperAdmin ? 'bg-gradient-to-tr from-amber-500 to-orange-600' : 'bg-slate-700'
                          }`}>
                            {isOwner ? 'A' : isSuperAdmin ? 'SA' : u.name[0]}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-sm text-white">{u.name}</p>
                          <p className="text-[11px] text-indigo-200/70 font-mono">আইডি: {u.username || u.uid}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                        isOwner ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30' :
                        isSuperAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' :
                        'bg-slate-500/20 text-slate-300'
                      }`}>
                        {isOwner ? 'মালিক' : isSuperAdmin ? 'সুপার এডমিন' : u.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notification message */}
            {adminProfileMsg && (
              <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 border backdrop-blur-md animate-in fade-in ${
                adminProfileMsg.type === 'success'
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
              }`}>
                {adminProfileMsg.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
                <span>{adminProfileMsg.text}</span>
              </div>
            )}

            {/* Main Interactive Grid: Live Preview & Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Left Column: Live Card Preview (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-4">
                  <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    লাইভ প্রোফাইল কার্ড প্রিভিউ
                  </span>

                  <div className="flex items-center gap-4 pt-2">
                    {adminEditPhotoUrl ? (
                      <div className="relative group">
                        <img
                          src={adminEditPhotoUrl}
                          alt={adminEditName}
                          className="w-16 h-16 rounded-2xl object-cover shadow-lg shadow-indigo-500/30 border-2 border-purple-400/80"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 via-indigo-600 to-blue-500 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-white/20">
                        {adminEditName ? adminEditName[0] : 'A'}
                      </div>
                    )}
                    <div>
                      <h4 className="text-lg font-black text-white">{adminEditName || 'অ্যাডমিনের নাম'}</h4>
                      <p className="text-xs text-indigo-200 font-mono mt-0.5">আইডি: {adminEditUsername || 'admin'}</p>
                      <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-indigo-500/30 text-indigo-200 text-[10px] font-bold rounded-md border border-indigo-400/30">
                        {adminTargetUid === 'user_admin' ? 'প্রধান অ্যাডমিন (মালিক)' : 'সুপার অ্যাডমিন'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-indigo-200">
                      <span className="text-indigo-300/70 font-sans">পাসওয়ার্ড:</span>
                      <span className="font-bold text-white bg-black/30 px-2 py-0.5 rounded border border-white/10">
                        {adminShowPassword ? adminEditPassword : '••••••••'}
                      </span>
                    </div>
                    {adminEditPhone && (
                      <div className="flex items-center justify-between text-indigo-200">
                        <span className="text-indigo-300/70 font-sans">মোবাইল:</span>
                        <span className="text-white">{adminEditPhone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Helpful Guidelines Card */}
                <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-500/20 text-xs text-indigo-200/90 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <Lock className="w-4 h-4 text-purple-400" />
                    <span>পাসওয়ার্ড ও নিরাপত্তার নিয়ম:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-indigo-200/80 leading-relaxed">
                    <li>পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে (যেমন: admin123, mypass2026)।</li>
                    <li>নতুন পাসওয়ার্ড সংরক্ষণ করার সাথে সাথে লগইন উইন্ডোতে এটি সক্রিয় হবে।</li>
                    <li>আপনার দোকানের কোনো ডাটা, পণ্য বা বিক্রয় রেকর্ড মুছে যাবে না।</li>
                  </ul>
                </div>
              </div>

              {/* Right Column: Edit Form (7 cols) */}
              <div className="lg:col-span-7">
                <form onSubmit={handleSaveAdminProfile} className="p-6 sm:p-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Save className="w-4 h-4 text-purple-400" />
                      নাম, পাসওয়ার্ড ও ছবি পরিবর্তনের ফরম
                    </h4>
                    <p className="text-xs text-indigo-200/70 mt-0.5">
                      নিচের তথ্যগুলো পরিবর্তন করে "সংরক্ষণ করুন" বাটনে ক্লিক করুন
                    </p>
                  </div>

                  {/* Profile Picture Upload Field */}
                  <div className="p-4 bg-black/30 rounded-2xl border border-white/15 space-y-3">
                    <label className="block text-xs font-bold text-indigo-100 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-purple-400" />
                        <span>প্রোফাইল ছবি (Profile Picture)</span>
                      </span>
                      <span className="text-[10px] text-purple-300 font-semibold bg-purple-500/20 px-2 py-0.5 rounded-full border border-purple-400/30">
                        লগইন ও ড্যাশবোর্ডে যুক্ত হবে
                      </span>
                    </label>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Avatar preview */}
                      <div className="relative group shrink-0">
                        {adminEditPhotoUrl ? (
                          <div className="relative">
                            <img
                              src={adminEditPhotoUrl}
                              alt="Profile Preview"
                              className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-400 shadow-md"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setAdminEditPhotoUrl('')}
                              className="absolute -top-1.5 -right-1.5 p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md text-xs transition"
                              title="ছবি মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-800 flex items-center justify-center text-white font-black text-xl border border-white/20 shadow-md">
                            {adminEditName ? adminEditName[0] : 'U'}
                          </div>
                        )}
                      </div>

                      {/* Upload and URL controls */}
                      <div className="flex-1 w-full space-y-2">
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            onChange={handleProfilePhotoUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                            title="ডিভাইস থেকে ছবি নির্বাচন করুন"
                          />
                          <div className="w-full px-3 py-2 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-purple-300" />
                            <span>কম্পিউটার বা ফোন থেকে ছবি আপলোড</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={adminEditPhotoUrl}
                            onChange={(e) => setAdminEditPhotoUrl(e.target.value)}
                            placeholder="অথবা অনলাইন ছবির লিঙ্ক (URL) দিন..."
                            className="flex-1 px-3 py-1.5 bg-black/40 border border-white/15 rounded-lg text-white text-xs font-mono focus:outline-none focus:border-purple-400 placeholder-indigo-300/30"
                          />
                          {adminEditPhotoUrl && (
                            <button
                              type="button"
                              onClick={() => setAdminEditPhotoUrl('')}
                              className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-xs rounded-lg transition border border-rose-500/30 font-semibold"
                            >
                              মুছুন
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Admin Name Field */}
                  <div>
                    <label className="block text-xs font-bold text-indigo-100 mb-1.5 flex items-center justify-between">
                      <span>এডমিনের পূর্ণ নাম *</span>
                      <span className="text-[10px] text-indigo-300/60 font-normal">যেমন: তরিকুল ইসলাম</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={adminEditName}
                        onChange={(e) => setAdminEditName(e.target.value)}
                        placeholder="এডমিনের নতুন নাম লিখুন..."
                        className="w-full px-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 placeholder-indigo-300/40"
                      />
                    </div>
                  </div>

                  {/* Username Field */}
                  <div>
                    <label className="block text-xs font-bold text-indigo-100 mb-1.5 flex items-center justify-between">
                      <span>লগইন ইউজার আইডি (User ID / Username) *</span>
                      <span className="text-[10px] text-indigo-300/60 font-normal">লগইন করার সময় এই আইডি ব্যবহার করবেন</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={adminEditUsername}
                        onChange={(e) => setAdminEditUsername(e.target.value)}
                        placeholder="যেমন: admin অথবা tariqul"
                        className="w-full px-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 placeholder-indigo-300/40"
                      />
                    </div>
                  </div>

                  {/* Password Field with Eye Toggle */}
                  <div>
                    <label className="block text-xs font-bold text-indigo-100 mb-1.5 flex items-center justify-between">
                      <span>নতুন পাসওয়ার্ড (Password) *</span>
                      <span className="text-[10px] text-indigo-300/60 font-normal">কমপক্ষে ৪ অক্ষর</span>
                    </label>
                    <div className="relative">
                      <input
                        type={adminShowPassword ? 'text' : 'password'}
                        required
                        value={adminEditPassword}
                        onChange={(e) => setAdminEditPassword(e.target.value)}
                        placeholder="পাসওয়ার্ড লিখুন..."
                        className="w-full px-4 py-2.5 pr-11 bg-black/30 border border-white/20 rounded-xl text-white text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 placeholder-indigo-300/40"
                      />
                      <button
                        type="button"
                        onClick={() => setAdminShowPassword(!adminShowPassword)}
                        className="absolute right-3 top-3 text-indigo-300/70 hover:text-white transition p-0.5"
                        title={adminShowPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                      >
                        {adminShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Phone Number Field */}
                  <div>
                    <label className="block text-xs font-bold text-indigo-100 mb-1.5">
                      মোবাইল নম্বর (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={adminEditPhone}
                      onChange={(e) => setAdminEditPhone(e.target.value)}
                      placeholder="যেমন: 01711223344"
                      className="w-full px-4 py-2.5 bg-black/30 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 placeholder-indigo-300/40 font-mono"
                    />
                  </div>

                  {/* Save Button */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:via-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <Check className="w-4 h-4" />
                      <span>এডমিন নাম ও পাসওয়ার্ড সংরক্ষণ করুন</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 0: Shop Branding & Settings */}
      {activeSubTab === 'branding' && (
        <div className="space-y-6">
          {settingsSuccessMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{settingsSuccessMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Column */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Store className="w-5 h-5 text-blue-600" />
                    দোকানের প্রোফাইল, লোগো ও ঠিকানা সেটিংস
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    এখানে যে তথ্য ও লোগো দিবেন তা ক্যাশ মেমো, ইনভয়েস, মানি রিসিট ও হেডার-এ প্রদর্শিত হবে
                  </p>
                </div>
                {currentUser.role === 'staff' && (
                  <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                    শুধুমাত্র মালিক/ম্যানেজার পরিবর্তন করতে পারবেন
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveShopSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      দোকানের নাম (ইংরেজিতে) *
                    </label>
                    <input
                      type="text"
                      required
                      value={shopSettings.shopName}
                      onChange={(e) => setShopSettings({ ...shopSettings, shopName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                      placeholder="যেমন: GadgetPoint"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      দোকানের নাম (বাংলায়)
                    </label>
                    <input
                      type="text"
                      value={shopSettings.shopNameBn}
                      onChange={(e) => setShopSettings({ ...shopSettings, shopNameBn: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                      placeholder="যেমন: গ্যাজেটপয়েন্ট"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ট্যাগলাইন / স্লোগান
                  </label>
                  <input
                    type="text"
                    value={shopSettings.tagline}
                    onChange={(e) => setShopSettings({ ...shopSettings, tagline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                    placeholder="যেমন: গ্যাজেট ও মোবাইল ফোনের বিশ্বস্ত প্রতিষ্ঠান"
                  />
                </div>

                {/* Shop Logo Section */}
                <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-blue-600" />
                      <span>দোকানের লোগো (Shop Logo for Invoices & Header)</span>
                    </label>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      ইনভয়েস ও মেমো প্রিন্টে যুক্ত হবে
                    </span>
                  </div>

                  {/* Upload Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Device Upload */}
                    <div className="border-2 border-dashed border-blue-300 hover:border-blue-500 bg-white p-3.5 rounded-xl transition text-center flex flex-col items-center justify-center relative cursor-pointer group shadow-2xs">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLogoFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                        title="কম্পিউটার বা মোবাইল থেকে লোগো নির্বাচন করুন"
                      />
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-1.5 group-hover:bg-blue-600 group-hover:text-white transition shadow-2xs">
                        <Upload className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition">
                        ডিভাইস থেকে ছবি/লোগো আপলোড
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        PNG, JPG, SVG, WEBP (সর্বোচ্চ ২ MB)
                      </span>
                    </div>

                    {/* URL Input */}
                    <div className="flex flex-col justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 block mb-1">
                          অথবা অনলাইন লোগো লিংক (URL) দিন:
                        </span>
                        <input
                          type="url"
                          value={shopSettings.logoUrl || ''}
                          onChange={(e) => setShopSettings({ ...shopSettings, logoUrl: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:bg-white focus:ring-1 focus:ring-blue-500"
                          placeholder="https://example.com/logo.png"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        সরাসরি ইমেজ লিঙ্ক পেস্ট করতে পারেন
                      </p>
                    </div>
                  </div>

                  {/* Live Invoice Print Preview */}
                  <div className="mt-3 p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                      <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                        <Printer className="w-3.5 h-3.5 text-slate-500" />
                        ইনভয়েস প্রিন্ট হেডারে যেমন দেখাবে (Live Preview):
                      </span>
                      {shopSettings.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setShopSettings({ ...shopSettings, logoUrl: '' })}
                          className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:bg-rose-50 px-2 py-0.5 rounded-md transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          লোগো মুছুন
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between p-2.5 bg-slate-50/70 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-3">
                        {shopSettings.logoUrl ? (
                          <div className="p-1 bg-white rounded-lg border border-slate-200 shadow-2xs">
                            <img
                              src={shopSettings.logoUrl}
                              alt="Shop Logo Preview"
                              className="h-12 w-auto max-w-[130px] object-contain rounded"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-base shadow-xs">
                            {shopSettings.shopName ? shopSettings.shopName.substring(0, 2).toUpperCase() : 'GP'}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-extrabold text-blue-950 uppercase tracking-tight">
                            {shopSettings.shopName || 'দোকানের নাম'}
                          </div>
                          {shopSettings.tagline && (
                            <div className="text-[11px] text-slate-500 font-medium">
                              {shopSettings.tagline}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400">
                            হটলাইন: {shopSettings.phone || '01XXXXXXXXX'}
                          </div>
                        </div>
                      </div>

                      <div className="text-right hidden sm:block">
                        <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-mono font-bold rounded">
                          INVOICE / CASH MEMO
                        </span>
                        <div className="text-[9px] text-emerald-700 font-bold mt-1 flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          প্রিন্টে যুক্ত হবে
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      হটলাইন / মোবাইল নম্বর(সমূহ) *
                    </label>
                    <input
                      type="text"
                      required
                      value={shopSettings.phone}
                      onChange={(e) => setShopSettings({ ...shopSettings, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                      placeholder="01711-223344, 01911-556677"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      অফিসিয়াল ইমেইল
                    </label>
                    <input
                      type="email"
                      value={shopSettings.email}
                      onChange={(e) => setShopSettings({ ...shopSettings, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                      placeholder="gadgetpoint441@gmail.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    দোকানের পূর্ণাঙ্গ ঠিকানা *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={shopSettings.address}
                    onChange={(e) => setShopSettings({ ...shopSettings, address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
                    placeholder="দোকান নং #৪২, লেভেল-২, বসুন্ধরা সিটি / মোতালেব প্লাজা, ঢাকা"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ইনভয়েস / ক্যাশ মেমোর শর্তাবলী (Terms & Conditions)
                  </label>
                  <textarea
                    rows={4}
                    value={termsText}
                    onChange={(e) => setTermsText(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 font-sans"
                    placeholder="প্রতি লাইনে একটি করে শর্ত লিখুন..."
                  />
                  <p className="text-[11px] text-slate-400 mt-1">প্রতি লাইনে একটি শর্ত লিখুন। প্রিন্ট করার সময় এগুলো পয়েন্ট আকারে আসবে।</p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={currentUser.role === 'staff'}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    দোকানের তথ্য ও ব্র্যান্ডিং পরিবর্তন সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>

            {/* Live Preview Column */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  ইনভয়েস ও হেডার লাইভ প্রিভিউ
                </span>
                <p className="text-[11px] text-slate-400">মেমো ও অ্যাপে যেভাবে দেখাবে</p>
              </div>

              {/* Preview Box */}
              <div className="bg-white p-4 rounded-xl border border-slate-300 shadow-xs space-y-3">
                <div className="flex items-start gap-3 border-b border-slate-200 pb-3">
                  {shopSettings.logoUrl ? (
                    <img
                      src={shopSettings.logoUrl}
                      alt="Shop Logo"
                      className="w-12 h-12 object-contain rounded-lg border border-slate-200"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black flex items-center justify-center text-lg shadow-sm">
                      {shopSettings.shopName ? shopSettings.shopName.substring(0, 2).toUpperCase() : 'GP'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-slate-900 text-base leading-tight">
                      {shopSettings.shopName || 'GadgetPoint'}
                    </h4>
                    {shopSettings.shopNameBn && (
                      <p className="text-xs font-bold text-blue-700">{shopSettings.shopNameBn}</p>
                    )}
                    {shopSettings.tagline && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{shopSettings.tagline}</p>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 space-y-1">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>{shopSettings.address || 'দোকানের ঠিকানা'}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{shopSettings.phone || '01711-XXXXXX'}</span>
                  </p>
                  {shopSettings.email && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{shopSettings.email}</span>
                    </p>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    শর্তাবলী (Terms) প্রিভিউ:
                  </p>
                  <ul className="text-[10px] text-slate-500 list-disc list-inside space-y-0.5">
                    {termsText.split('\n').filter(t => t.trim().length > 0).map((t, i) => (
                      <li key={i}>{t.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                💡 <strong>টিপস:</strong> আপনি যখনই নাম বা ঠিকানা পরিবর্তন করে সংরক্ষণ করবেন, সাথে সাথে আপনার সমস্ত নতুন এবং পুরনো ইনভয়েস, গ্রাহক স্টেটমেন্ট ও ক্যাশমেমোতে নতুন তথ্য চলে আসবে।
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 1: Non-Coder Guide in Simple Bangla */}
      {activeSubTab === 'guide' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">১</span>
              কাস্টমার বাকি ও দেনা-পাওনা কীভাবে পরিচালিত হয়?
            </h3>
            <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
              <p>
                <strong>ক্যাশ বিক্রি বনাম বাকি বিক্রি:</strong> আপনি যখন কাউন্টারে ক্যাশ মেমো করবেন, যদি ক্রেতা সম্পূর্ণ টাকা পরিশোধ করে দেন, তবে সিস্টেমে কোনো বকেয়া তৈরি হবে না। শুধুমাত্র ক্রেতা যদি আংশিক টাকা দেন বা পুরোটাই বাকি রাখেন, তবেই অবশিষ্ট টাকার জন্য নির্দিষ্ট গ্রাহকের নামে বকেয়া (Customer Due) যোগ হবে।
              </p>
              <p>
                <strong>ডুপ্লিকেট ফোন সতর্কতা:</strong> নতুন কাস্টমার এন্ট্রি করার সময় একই মোবাইল নম্বর আগে থেকে থাকলে সফটওয়্যার সতর্কবার্তা দেখাবে। তবে পারিবারিক দোকান বা পার্টনারশিপের ক্ষেত্রে আপনি টিক চিহ্ন দিয়ে অনুমোদন করতে পারবেন।
              </p>
              <p>
                <strong>টাকা জমার রশিদ:</strong> কাস্টমার যখন পরে বকেয়া টাকা পরিশোধ করবেন, তখন "টাকা জমা" বাটনে ক্লিক করে টাকা জমা নিলেই তার আগের বকেয়া কমে যাবে এবং আপনি সাথে সাথে প্রিন্ট করা মানি রিসিট দিতে পারবেন।
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">২</span>
              সাপ্লায়ার পাওনা ও মাল ক্রয় (Stock In) কীভাবে কাজ করে?
            </h3>
            <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
              <p>
                <strong>নগদে মাল ক্রয়:</strong> সাপ্লায়ারের কাছ থেকে নগদ টাকায় মাল কিনলে সরাসরি স্টক বাড়বে এবং ক্যাশবুক থেকে ক্যাশ কমবে। সাপ্লায়ারের লেজারে কোনো অপ্রয়োজনীয় বকেয়া সৃষ্টি হবে না।
              </p>
              <p>
                <strong>বাকিতে মাল ক্রয়:</strong> যদি সাপ্লায়ারের চালানের টাকা পুরো বা আংশিক বাকি থাকে, তবে কেবল সেই বাকি অংশটুকুই সাপ্লায়ারের পাওনা লেজারে যোগ হবে।
              </p>
              <p>
                <strong>গড় ক্রয়মূল্য (Weighted Cost):</strong> আপনি যদি আগে ২৫,০০০ টাকায় ৫টি ইয়ারবাড কিনে থাকেন এবং পরে নতুন চালানে ২৪,০০০ টাকায় আরও ৫টি কেনেন, তবে সফটওয়্যার স্বয়ংক্রিয়ভাবে গড় ক্রয়মূল্য ২৪,৫০০ টাকা হিসাব করে আপনার প্রকৃত মুনাফা বের করবে।
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">৩</span>
              বারকোড স্ক্যানার ও প্রিন্টার সংযোগ
            </h3>
            <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
              <p>
                <strong>বারকোড গান:</strong> আপনার দোকানের যেকোনো স্ট্যান্ডার্ড ইউএসবি (USB) বা ব্লুটুথ বারকোড গান কম্পিউটারে বা মোবাইলে সংযোগ করলেই তা সাধারণ কীবোর্ডের মতো কাজ করবে। বিক্রয় বা স্টক ইন স্ক্রিনে কার্সর রেখে প্রোডাক্টের গায়ে স্ক্যান করলেই প্রোডাক্ট শনাক্ত হবে।
              </p>
              <p>
                <strong>ক্যামেরা স্ক্যানার:</strong> আপনার কাছে বারকোড গান না থাকলেও মোবাইল বা ল্যাপটপের বিল্ট-ইন ক্যামেরা দিয়ে "স্ক্যান" বাটনে চাপ দিয়ে সরাসরি বারকোড রিড করতে পারবেন।
              </p>
              <p>
                <strong>প্রিন্টার:</strong> যেকোনো A4 বা 80mm/58mm থার্মাল পিওএস প্রিন্টারে কোনো ড্রাইভার ঝামেলা ছাড়াই ক্রোম ব্রাউজারের প্রিন্ট ডায়ালগ দিয়ে ইনভয়েস প্রিন্ট করা যাবে।
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: Role Management */}
      {activeSubTab === 'roles' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">সক্রিয় ইউজার পরিবর্তন (Active User Switcher)</h3>
              <p className="text-xs text-slate-500">
                পরীক্ষা বা কাজের সুবিধার্থে বিভিন্ন রোলে সুইচ করে অনুমতিসমূহ যাচাই করুন
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {users.map(u => (
                <div
                  key={u.uid}
                  onClick={() => handleSwitchUser(u)}
                  className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    currentUser.uid === u.uid
                      ? 'bg-blue-50 border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-1.5 uppercase ${
                      u.role === 'owner' ? 'bg-purple-100 text-purple-800' :
                      u.role === 'super_admin' ? 'bg-amber-100 text-amber-800' :
                      u.role === 'manager' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {u.role === 'owner' ? 'মালিক (Owner)' : u.role === 'super_admin' ? 'সুপার এডমিন' : u.role === 'manager' ? 'ম্যানেজার' : 'সেলস স্টাফ'}
                    </span>
                  </div>
                  {currentUser.uid === u.uid && (
                    <div className="p-1.5 bg-blue-600 text-white rounded-full">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* User ID & Password Security Manager */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  ইউজার আইডি (User ID) ও পাসওয়ার্ড ব্যবস্থাপনা
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  অ্যাডমিন ও সুপার অ্যাডমিন প্যানেলে লগইন করার ইউজার আইডি ও পাসওয়ার্ড পরিচালনা করুন
                </p>
              </div>
              <span className="text-[11px] font-bold bg-blue-50 text-blue-800 px-2.5 py-1 rounded-lg border border-blue-200 inline-block self-start sm:self-auto">
                আইডি ও পাসওয়ার্ড অথেনটিকেশন
              </span>
            </div>

            {passStatusMsg && (
              <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                passStatusMsg.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                {passStatusMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span>{passStatusMsg.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Existing Users & User ID / Passwords */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700">বর্তমান লগইন ইউজার আইডি ও পাসওয়ার্ড:</span>
                <div className="space-y-2.5">
                  {users.map(u => {
                    const isSuperAdmin = u.role === 'super_admin';
                    const isOwner = u.role === 'owner';
                    const displayUser = u.username || (isOwner ? 'admin' : isSuperAdmin ? 'superadmin' : u.uid);
                    const displayPass = u.password || (isOwner ? 'admin123' : isSuperAdmin ? 'super123' : '1234');
                    return (
                      <div key={u.uid} className={`p-3.5 border rounded-2xl text-xs space-y-2 transition ${
                        isOwner ? 'bg-blue-50/50 border-blue-200' : isSuperAdmin ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 rounded-lg text-white font-bold flex items-center justify-center text-xs ${
                              isOwner ? 'bg-blue-600' : isSuperAdmin ? 'bg-amber-600' : 'bg-slate-600'
                            }`}>
                              {isOwner ? 'A' : isSuperAdmin ? 'SA' : 'U'}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{u.name}</p>
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                isOwner ? 'bg-blue-100 text-blue-800' : isSuperAdmin ? 'bg-amber-100 text-amber-900' : 'bg-slate-200 text-slate-700'
                              }`}>
                                {isOwner ? 'অ্যাডমিন (Admin)' : isSuperAdmin ? 'সুপার অ্যাডমিন (Super Admin)' : u.role}
                              </span>
                            </div>
                          </div>
                          {currentUser.uid === u.uid && (
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              বর্তমান সেশন
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 font-mono text-[11px]">
                          <div className="bg-white p-2 rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block font-sans">ইউজার আইডি (User ID):</span>
                            <span className="font-bold text-slate-900">{displayUser}</span>
                          </div>
                          <div className="bg-white p-2 rounded-xl border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-400 block font-sans">পাসওয়ার্ড (Password):</span>
                              <span className="font-bold text-slate-900">
                                {currentUser.role === 'owner' || currentUser.uid === u.uid 
                                  ? (showPass ? displayPass : '••••••••') 
                                  : '••••••••'}
                              </span>
                            </div>
                            {(currentUser.role === 'owner' || currentUser.uid === u.uid) && (
                              <button
                                type="button"
                                onClick={() => setShowPass(!showPass)}
                                className="text-slate-400 hover:text-slate-600 p-1"
                                title="পাসওয়ার্ড দেখুন / লুকান"
                              >
                                {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Change Password Form */}
              <form onSubmit={(e) => {
                e.preventDefault();
                try {
                  const res = storage.changePassword(passTargetUid, oldPassInput, newPassInput, currentUser);
                  if (res.success) {
                    setPassStatusMsg({ type: 'success', text: res.message || 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!' });
                    setOldPassInput('');
                    setNewPassInput('');
                    setTimeout(() => setPassStatusMsg(null), 4000);
                    window.dispatchEvent(new Event('storage'));
                  } else {
                    setPassStatusMsg({ type: 'error', text: res.message || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।' });
                  }
                } catch (err: any) {
                  setPassStatusMsg({ type: 'error', text: err.message });
                }
              }} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-900 block">পাসওয়ার্ড পরিবর্তন ফরম:</span>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">কাউকে নির্বাচন করুন:</label>
                  <select
                    value={passTargetUid}
                    onChange={(e) => setPassTargetUid(e.target.value)}
                    disabled={currentUser.role === 'super_admin' || currentUser.role === 'staff'}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                  >
                    {users.map(u => (
                      <option key={u.uid} value={u.uid}>
                        {u.name} ({u.role === 'owner' ? 'Admin' : u.role === 'super_admin' ? 'Super Admin' : u.role})
                      </option>
                    ))}
                  </select>
                </div>

                {currentUser.role !== 'owner' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">বর্তমান পাসওয়ার্ড:</label>
                    <input
                      type="password"
                      required
                      value={oldPassInput}
                      onChange={(e) => setOldPassInput(e.target.value)}
                      placeholder="বর্তমান পাসওয়ার্ড লিখুন"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">নতুন পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর):</label>
                  <input
                    type="password"
                    required
                    value={newPassInput}
                    onChange={(e) => setNewPassInput(e.target.value)}
                    placeholder="যেমন: admin123 বা super123"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectAdminTarget(passTargetUid);
                      setActiveSubTab('admin_profile');
                    }}
                    className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>নাম, আইডি ও পাসওয়ার্ড এডিট</span>
                  </button>

                  <button
                    type="submit"
                    disabled={currentUser.role === 'super_admin'}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    পাসওয়ার্ড সংরক্ষণ করুন
                  </button>
                </div>

                {currentUser.role === 'super_admin' && (
                  <p className="text-[11px] text-amber-700 font-semibold bg-amber-50 p-2 rounded-lg border border-amber-200">
                    🔒 সুপার অ্যাডমিন হিসেবে আপনি পাসওয়ার্ড পরিবর্তনের অনুমতি রাখেন না। শুধুমাত্র প্রধান অ্যাডমিন পাসওয়ার্ড পরিবর্তন করতে পারেন।
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Admin Granular Permission Control & RBAC Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-0">
            {/* Header Banner */}
            <div className="p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-500/20 border border-blue-400/30 rounded-xl">
                    <Sliders className="w-5 h-5 text-blue-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight">এডমিন পারমিশন কন্ট্রোল ও রোল সেটিংস (RBAC)</h3>
                    <p className="text-xs text-blue-200 mt-0.5">
                      এডমিন ঠিক করবেন কে কি কি করতে পারবে এবং কি কি করতে পারবে না
                    </p>
                  </div>
                </div>
              </div>

              {currentUser.role === 'owner' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  এডমিন কন্ট্রোল সক্রিয়
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  শুধুমাত্র রিড-অনলি ভিউ
                </span>
              )}
            </div>

            {/* Instruction Notice */}
            <div className="p-4 bg-blue-50/70 border-b border-blue-100 text-xs text-blue-900 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-slate-900 text-xs">
                  🛡️ সুপার অ্যাডমিন পারমিশন কন্ট্রোল ও বিভাগীয় অ্যাক্সেস:
                </p>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  অ্যাডমিন এখান থেকে সুপার অ্যাডমিনের জন্য কোন কোন বিভাগ দেখা যাবে তা নির্ধারণ করতে পারবেন (যেমন: <strong>পণ্য, অর্ডার ও বিক্রয়, স্টক ইন, কাস্টমার, সাপ্লায়ার, আয়-ব্যয় ও রিপোর্ট</strong>)। প্রতিটি বিভাগের অনুমতি আলাদাভাবে চালু বা বন্ধ করা যাবে।
                </p>
                {currentUser.role === 'super_admin' ? (
                  <div className="mt-2 p-2.5 bg-amber-100 border border-amber-300 rounded-xl text-amber-950 font-bold text-xs flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>বিশেষ শর্ত: অ্যাডমিনের অনুমতি পরিবর্তন করার ক্ষমতা শুধু অ্যাডমিনের হাতেই থাকবে। সুপার অ্যাডমিন নিজের অনুমতি নিজে পরিবর্তন করতে পারবে না।</span>
                  </div>
                ) : (
                  <p className="text-emerald-700 font-semibold text-[11px] mt-1">
                    ✓ নিরাপত্তা বিধি: সুপার অ্যাডমিন কোনো তথ্য পরিবর্তন, যোগ, মুছে ফেলা বা ওয়েবসাইটের কোনো কার্যক্রম পরিচালনা করতে পারবে না। তার অনুমতি শুধু নির্ধারিত তথ্য দেখার মধ্যে সীমাবদ্ধ থাকবে।
                  </p>
                )}
              </div>
            </div>

            {/* Success Banner */}
            {permissionSuccessMsg && (
              <div className="m-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{permissionSuccessMsg}</span>
              </div>
            )}

            {/* Role Selector Tabs */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-600 mr-1">কাদের পারমিশন পরিবর্তন করবেন:</span>
                <button
                  type="button"
                  onClick={() => setSelectedRoleToEdit('super_admin')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleToEdit === 'super_admin'
                      ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-500/30'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>🛡️ সুপার এডমিন (Super Admin)</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/20 text-white font-mono">
                    {Object.values(rolePermissions.super_admin).filter(Boolean).length}/{Object.keys(DEFAULT_ROLE_PERMISSIONS.owner).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRoleToEdit('manager')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleToEdit === 'manager'
                      ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/30'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>👔 ম্যানেজার (Manager)</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/20 text-white font-mono">
                    {Object.values(rolePermissions.manager).filter(Boolean).length}/{Object.keys(DEFAULT_ROLE_PERMISSIONS.owner).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRoleToEdit('staff')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleToEdit === 'staff'
                      ? 'bg-slate-800 text-white shadow-sm ring-2 ring-slate-700/30'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>🛒 সেলস স্টাফ (Staff)</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/20 text-white font-mono">
                    {Object.values(rolePermissions.staff).filter(Boolean).length}/{Object.keys(DEFAULT_ROLE_PERMISSIONS.owner).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRoleToEdit('owner')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedRoleToEdit === 'owner'
                      ? 'bg-purple-700 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>👑 প্রধান এডমিন (Owner)</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-900/30 text-purple-100 font-mono">
                    পূর্ণ অধিকার
                  </span>
                </button>
              </div>

              {/* Quick Presets for current role */}
              {selectedRoleToEdit !== 'owner' && currentUser.role === 'owner' && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400">কুইক প্রিসেট:</span>
                  {selectedRoleToEdit === 'super_admin' && (
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('super_admin', 'super_admin_limited')}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold transition"
                      title="অল্প কিছু কাজের পারমিশন (বিক্রয় ও স্টক দেখা)"
                    >
                      ⚡ ডিফল্ট অল্প কাজ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(selectedRoleToEdit, 'allow_all')}
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold transition"
                  >
                    সব অন
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(selectedRoleToEdit, 'block_all')}
                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg text-[11px] font-bold transition"
                  >
                    সব অফ
                  </button>
                </div>
              )}
            </div>

            {/* Permission Checklist Details */}
            {selectedRoleToEdit === 'owner' ? (
              <div className="p-8 text-center space-y-3 bg-purple-50/30">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto font-bold text-xl">
                  👑
                </div>
                <h4 className="text-sm font-bold text-purple-950">মালিক / প্রধান এডমিনের সকল অধিকার স্থায়ী</h4>
                <p className="text-xs text-purple-800 max-w-md mx-auto">
                  প্রধান এডমিন হিসেবে আপনার সকল ফিচার, রিপোর্ট, সেটিংস, অডিট ও ইউজার কন্ট্রোলে শতভাগ পূর্ণ এক্সেস রয়েছে। এটি সীমাবদ্ধ করা যাবে না।
                </p>
              </div>
            ) : (
              <div className="p-5 space-y-6">
                {/* 4 Group Categorization */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Group 1: Sales & POS */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        ১. পণ্য বিক্রয় ও ক্যাশিয়ার কার্যক্রম (Sales & POS)
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { key: 'pos_sales' as PermissionKey, label: 'পণ্য বিক্রি ও POS ক্যাশ মেমো তৈরি', desc: 'বিক্রয় ও কাস্টমারদের ইনভয়েস ইস্যু করার অনুমতি' },
                        { key: 'sales_return' as PermissionKey, label: 'বিক্রয় চালান বাতিল বা রিটার্ন (Reversal)', desc: 'ভুল ইনভয়েস বাতিল, ক্যাশ রিভার্সাল বা সেলস রিটার্ন' },
                        { key: 'customers_due' as PermissionKey, label: 'কাস্টমার বকেয়া খাতা ও কালেকশন', desc: 'কাস্টমার তালিকা দেখা ও বকেয়া টাকা জমা গ্রহণ' },
                      ].map(item => {
                        const isChecked = !!rolePermissions[selectedRoleToEdit][item.key];
                        return (
                          <label
                            key={item.key}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border transition cursor-pointer select-none ${
                              isChecked
                                ? 'bg-emerald-50/70 border-emerald-200 ring-1 ring-emerald-500/20'
                                : 'bg-white border-slate-200 hover:bg-slate-100/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={currentUser.role !== 'owner'}
                              onChange={() => handleTogglePermission(selectedRoleToEdit, item.key)}
                              className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                                  {item.label}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                  isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {isChecked ? '✓ সক্রিয়' : '✗ বন্ধ'}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Group 2: Stock, Inventory & Category Management */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                        ২. স্টক ইন ও ক্যাটাগরি ব্যবস্থাপনা (Stock & Categories)
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { key: 'purchases_stock_in' as PermissionKey, label: 'মাল ক্রয় ও নতুন স্টক ইন (Purchase Entry)', desc: 'সাপ্লায়ার থেকে মালামাল কিনে স্টক ইনভেন্টরিতে যুক্ত করা' },
                        { key: 'suppliers_payable' as PermissionKey, label: 'সাপ্লায়ার খাতা ও পাওনা পরিশোধ', desc: 'সাপ্লায়ার তালিকা ও বকেয়া টাকা পরিশোধের ভাউচার তৈরি' },
                        { key: 'products_inventory' as PermissionKey, label: 'প্রোডাক্টের দাম ও স্টক ব্যবস্থাপনা', desc: 'প্রোডাক্ট তালিকা দেখা, দাম এডিট ও নতুন পণ্য যোগ' },
                        { key: 'categories_brands' as PermissionKey, label: 'ক্যাটাগরি ও ব্র্যান্ড তালিকা দর্শন', desc: 'ক্যাটাগরি ও সাব-ক্যাটাগরি তালিকা দেখার সাধারণ অনুমতি' },
                        { key: 'category_create' as PermissionKey, label: 'নতুন ক্যাটাগরি তৈরি করার অনুমতি', desc: 'দোকানের নতুন প্রোডাক্ট ক্যাটাগরি যুক্ত করার অধিকার' },
                        { key: 'category_edit' as PermissionKey, label: 'ক্যাটাগরি সম্পাদনা / নাম পরিবর্তন', desc: 'বিদ্যমান ক্যাটাগরির ইংরেজি ও বাংলা নাম সম্পাদনা' },
                        { key: 'category_delete' as PermissionKey, label: 'ক্যাটাগরি ডিলিট করার বিশেষ পারমিশন', desc: 'ক্যাটাগরি সম্পূর্ণ মুছে ফেলার বিশেষ অধিকার (সতর্কবার্তা সাপেক্ষ)' },
                        { key: 'subcategory_create' as PermissionKey, label: 'নতুন সাব-ক্যাটাগরি তৈরি করার অনুমতি', desc: 'যেকোনো ক্যাটাগরির অধীনে নতুন সাব-ক্যাটাগরি যুক্ত করা' },
                        { key: 'subcategory_edit' as PermissionKey, label: 'সাব-ক্যাটাগরি সম্পাদনা করার অনুমতি', desc: 'সাব-ক্যাটাগরির নাম ও কনফিগারেশন পরিবর্তন' },
                        { key: 'subcategory_delete' as PermissionKey, label: 'সাব-ক্যাটাগরি ডিলিট করার বিশেষ পারমিশন', desc: 'সাব-ক্যাটাগরি তালিকা থেকে স্থায়ীভাবে মুছে ফেলার অধিকার' },
                      ].map(item => {
                        const isChecked = !!rolePermissions[selectedRoleToEdit][item.key];
                        return (
                          <label
                            key={item.key}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border transition cursor-pointer select-none ${
                              isChecked
                                ? 'bg-emerald-50/70 border-emerald-200 ring-1 ring-emerald-500/20'
                                : 'bg-white border-slate-200 hover:bg-slate-100/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={currentUser.role !== 'owner'}
                              onChange={() => handleTogglePermission(selectedRoleToEdit, item.key)}
                              className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                                  {item.label}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                  isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {isChecked ? '✓ সক্রিয়' : '✗ বন্ধ'}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Group 3: Accounts & Cash */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        ৩. ক্যাশবুক, হিসাব ও ডিলিট নিয়ন্ত্রণ (Accounts & Cash Deletion)
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { key: 'cashbook_view' as PermissionKey, label: 'দৈনিক ক্যাশবুক ও নগদ হিসাব দেখা', desc: 'ব্যাংক, ক্যাশ, বিকাশ ও নগদের দৈনিক জমা-খরচ দেখা' },
                        { key: 'cash_closing' as PermissionKey, label: 'দিন শেষে ক্যাশ ক্লোজিং রেকর্ড করা', desc: 'দোকান বন্ধের সময় ক্যাশ ড্রয়ার ও একাউন্ট ব্যালেন্স ক্লোজ করা' },
                        { key: 'accounts_delete' as PermissionKey, label: 'ক্যাশ ও হিসাবের রেকর্ড ডিলিট বা রিভার্সাল', desc: 'ক্যাশ ক্লোজিং হিস্ট্রি, পেমেন্ট ও খরচের রেকর্ড ডিলিট/বাতিলের বিশেষ অধিকার' },
                        { key: 'expenses_manage' as PermissionKey, label: 'দোকান পরিচালনা খরচ দেখা ও যুক্ত করা', desc: 'চা/নাস্তা, দোকান ভাড়া ও দৈনিক খরচ হিস্ট্রি দেখা ও যোগ' },
                        { key: 'investments_manage' as PermissionKey, label: 'মূলধন ও পার্টনারদের ইনভেস্টমেন্ট হিসাব', desc: 'দোকান ডেকোরেশন, এডভান্স ও পার্টনারদের মূলধন রিপোর্ট' },
                      ].map(item => {
                        const isChecked = !!rolePermissions[selectedRoleToEdit][item.key];
                        return (
                          <label
                            key={item.key}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border transition cursor-pointer select-none ${
                              isChecked
                                ? 'bg-emerald-50/70 border-emerald-200 ring-1 ring-emerald-500/20'
                                : 'bg-white border-slate-200 hover:bg-slate-100/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={currentUser.role !== 'owner'}
                              onChange={() => handleTogglePermission(selectedRoleToEdit, item.key)}
                              className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                                  {item.label}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                  isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {isChecked ? '✓ সক্রিয়' : '✗ বন্ধ'}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Group 4: Reports & Settings */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                        ৪. রিপোর্ট ও সিস্টেম সেটিংস (Reports & Settings)
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { key: 'profit_loss_reports' as PermissionKey, label: 'লাভ-ক্ষতি ও নিট প্রফিট রিপোর্ট দেখা', desc: 'গ্রস লাভ, নিট লাভ, খাতভিত্তিক ও ব্র্যান্ডভিত্তিক প্রফিট রিপোর্ট' },
                        { key: 'data_export' as PermissionKey, label: 'রিপোর্ট ও ডাটাবেজ ব্যাকআপ ডাউনলোড', desc: 'Excel/CSV রিপোর্ট ও JSON ব্যাকআপ ফাইল ডাউনলোড' },
                        { key: 'shop_branding' as PermissionKey, label: 'দোকানের নাম, লোগো ও ঠিকানা পরিবর্তন', desc: 'দোকান প্রোফাইল, লোগো, ফোন ও ইনভয়েস শর্তাবলী এডিট' },
                      ].map(item => {
                        const isChecked = !!rolePermissions[selectedRoleToEdit][item.key];
                        return (
                          <label
                            key={item.key}
                            className={`flex items-start gap-3 p-2.5 rounded-xl border transition cursor-pointer select-none ${
                              isChecked
                                ? 'bg-emerald-50/70 border-emerald-200 ring-1 ring-emerald-500/20'
                                : 'bg-white border-slate-200 hover:bg-slate-100/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={currentUser.role !== 'owner'}
                              onChange={() => handleTogglePermission(selectedRoleToEdit, item.key)}
                              className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                                  {item.label}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                  isChecked ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {isChecked ? '✓ সক্রিয়' : '✗ বন্ধ'}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    {currentUser.role === 'owner' ? (
                      <span>
                        💡 পরিবর্তন শেষে অবশ্যই নিচে <strong>"পারমিশন সংরক্ষণ করুন"</strong> বাটনে চাপ দিন।
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium">
                        🔒 আপনি বর্তমানে {currentUser.name} ({currentUser.role}) হিসেবে লগইন আছেন। শুধুমাত্র প্রধান এডমিন পারমিশন পরিবর্তন করতে পারেন।
                      </span>
                    )}
                  </div>

                  {currentUser.role === 'owner' && (
                    <button
                      type="button"
                      onClick={handleSavePermissions}
                      className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-98"
                    >
                      <Save className="w-4 h-4" />
                      <span>{selectedRoleToEdit === 'super_admin' ? 'সুপার এডমিনের পারমিশন সংরক্ষণ করুন' : 'পারমিশন সংরক্ষণ করুন'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: Backup & Cloud Sync */}
      {activeSubTab === 'backup' && (
        <div className="space-y-6">
          {/* Central Cloud Database Status Card */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 rounded-xl">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold tracking-tight">কেন্দ্রীয় ক্লাউড ডেটাবেস ও লাইভ সিঙ্ক</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                      ● LIVE SYNC
                    </span>
                  </div>
                  <p className="text-xs text-blue-200 mt-0.5">
                    আপনার দোকানের সমস্ত ডেটা কেন্দ্রীয় ক্লাউড সার্ভারে সংরক্ষিত থাকে। লিংক ব্যবহার করা যেকোনো মোবাইল ও কম্পিউটারে তথ্য স্বয়ংক্রিয়ভাবে সিঙ্ক হয়।
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const { apiSync } = await import('../services/apiSync');
                    const ok = await apiSync.pullFromServer();
                    alert(ok ? 'সার্ভার থেকে সফলভাবে সর্বশেষ ডেটা সিঙ্ক করা হয়েছে!' : 'সিঙ্ক করতে সমস্যা হয়েছে।');
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-500/30 active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  এখনই সিঙ্ক টানুন (Pull)
                </button>
                {currentUser.role === 'owner' && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm('আপনি কি বর্তমান সম্পূর্ণ ডেটা সার্ভার ক্লাউড ডেটাবেসে জোরপূর্বক সংরক্ষণ করতে চান?')) return;
                      storage.syncToServerNow();
                      alert('সার্ভার ক্লাউড ডেটাবেসে ডেটা সিঙ্ক পাঠানো হয়েছে!');
                    }}
                    className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 backdrop-blur-xs active:scale-95 border border-white/20"
                  >
                    <Upload className="w-4 h-4" />
                    ক্লাউডে পুশ করুন (Push)
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">মাল্টি-ডিভাইস সিঙ্ক:</span>
                <span className="font-bold text-emerald-400 mt-0.5 block">সক্রিয় (সকল ফোনে রিয়েলটাইম)</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">সার্ভার স্টোরেজ ফাইল:</span>
                <span className="font-mono text-slate-200 mt-0.5 block truncate">/data/erp-database.json</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[11px]">অনুমতি নিরাপত্তা:</span>
                <span className="font-bold text-amber-300 mt-0.5 block">সার্ভার-সাইড RBAC এনফোর্সড</span>
              </div>
            </div>
          </div>

          {/* Cloudflare & Cross-Device Live Connection Panel */}
          <div className="bg-white p-6 rounded-2xl border border-blue-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">⚡</span>
                  মোবাইল ও কম্পিউটারের মধ্যে সরাসরি লাইভ সিঙ্ক (Cloudflare / Cross-Device Sync)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  কম্পিউটার দিয়ে ডাটা এন্ট্রি করলে সাথে সাথে মোবাইলে দেখতে এবং মোবাইল দিয়ে এন্ট্রি করলে কম্পিউটারে দেখার নিশ্চিত ব্যবস্থা
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold self-start sm:self-auto">
                ✓ লাইভ সিঙ্ক সক্রিয়
              </span>
            </div>

            {testPingStatus && (
              <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 border ${
                testPingStatus.success 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                {testPingStatus.success ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />}
                <span>{testPingStatus.message}</span>
              </div>
            )}

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2">
              <p className="font-bold text-slate-900">
                📌 কেন কম্পিউটার ও মোবাইলের ডেটা এক হচ্ছিল না?
              </p>
              <p className="text-slate-600 leading-relaxed text-[11.5px]">
                সাধারণত ব্রাউজার শুধুমাত্র সেই নির্দিষ্ট ডিভাইসের লোকাল মেমরিতে (localStorage) ডেটা জমায়। তাই Cloudflare-এ স্ট্যাটিক সাইট বসালে কম্পিউটার আর মোবাইল একে অপরকে চেনে না। এই সমস্যা দূর করতে আপনার অ্যাপটিকে একটি <strong>সেন্ট্রাল ক্লাউড সার্ভার ব্যাকএন্ড</strong>-এর সাথে যুক্ত করে দেওয়া হয়েছে।
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                সেন্ট্রাল ক্লাউড সার্ভার URL (Connected Cloud Backend):
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={cloudServerUrlInput}
                  onChange={(e) => setCloudServerUrlInput(e.target.value)}
                  placeholder={DEFAULT_CLOUD_BACKEND_URL}
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleTestCloudConnection}
                  disabled={isTestingPing}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingPing ? 'animate-spin' : ''}`} />
                  {isTestingPing ? 'যাচাই হচ্ছে...' : 'কানেকশন টেস্ট'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveCloudServerUrl}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  সংরক্ষণ করুন
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                <span>ডিফল্ট কেন্দ্রীয় ক্লাউড লিঙ্ক: <strong className="font-mono text-blue-700 select-all">{DEFAULT_CLOUD_BACKEND_URL}</strong></span>
                {cloudServerUrlInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setCloudServerUrlInput('');
                      apiSync.setCustomServerUrl('');
                    }}
                    className="text-rose-600 hover:underline font-bold"
                  >
                    ডিফল্ট লিঙ্কে রিসেট করুন
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Download className="w-4 h-4 text-blue-600" />
                  সম্পূর্ণ ডাটাবেজ ব্যাকআপ ডাউনলোড
                </h3>
                <p className="text-xs text-slate-500">
                  আপনার দোকানের সকল কাস্টমার, সাপ্লায়ার, প্রোডাক্ট, ইনভয়েস ও আর্থিক রেকর্ড একটি সুরক্ষিত ফাইলে সংরক্ষণ করুন
                </p>
              </div>
              <button
                onClick={handleExportBackup}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                ব্যাকআপ ডাউনলোড (JSON)
              </button>
            </div>

            <div className="pt-2 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  পূর্বে সংরক্ষিত ব্যাকআপ রিস্টোর করুন
                </h3>
                <p className="text-xs text-slate-500">
                  নিচে পূর্বে ডাউনলোড করা JSON ব্যাকআপ ফাইলের টেক্সট পেস্ট করে রিস্টোর বাটনে চাপুন (শুধুমাত্র মালিকের জন্য প্রযোজ্য)
                </p>
              </div>

              {importStatus && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
                  {importStatus}
                </div>
              )}

              <textarea
                rows={5}
                placeholder="এখানে ব্যাকআপ ফাইলের টেক্সট পেস্ট করুন..."
                value={backupJsonInput}
                onChange={(e) => setBackupJsonInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs focus:bg-white focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end">
                <button
                  onClick={handleImportBackup}
                  disabled={!backupJsonInput.trim() || currentUser.role !== 'owner'}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  ব্যাকআপ রিস্টোর নিশ্চিত করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: Audit Logs */}
      {activeSubTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700">সর্বশেষ নিরাপত্তা ও আর্থিক অডিট ট্রেইল ({auditLogs.length})</span>
            <span className="text-slate-400">অপরিবর্তনীয় লগ (Immutable Security Trail)</span>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-4">সময় ও তারিখ</th>
                  <th className="py-2.5 px-4">ইউজার ও রোল</th>
                  <th className="py-2.5 px-4">অ্যাকশন</th>
                  <th className="py-2.5 px-4">বিস্তারিত তথ্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 text-slate-500 font-mono">{formatDateTimeDhaka(log.timestamp)}</td>
                    <td className="py-2.5 px-4">
                      <span className="font-bold text-slate-900">{log.performedBy}</span>
                      <span className="text-[10px] text-slate-500 ml-1 uppercase">({log.role})</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-blue-700">{log.action}</td>
                    <td className="py-2.5 px-4 text-slate-700">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
