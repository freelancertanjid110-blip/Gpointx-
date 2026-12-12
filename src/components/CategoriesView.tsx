import React, { useState } from 'react';
import { Layers, Plus, Trash2, Edit2, Check, X, Tag, Smartphone, ShieldAlert, AlertTriangle } from 'lucide-react';
import { storage } from '../services/storage';
import { Category, Brand } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

export const CategoriesView: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>(storage.getCategories());
  const [brands, setBrands] = useState<Brand[]>(storage.getBrands());
  const currentUser = storage.getCurrentUser();

  // Permission Checks
  const isSuperAdmin = currentUser.role === 'super_admin';
  const isOwner = currentUser.role === 'owner';

  const canCreateCat = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'category_create'));
  const canEditCat = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'category_edit'));
  const canDeleteCat = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'category_delete'));

  const canCreateSubcat = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'subcategory_create'));
  const canDeleteSubcat = !isSuperAdmin && (isOwner || storage.hasUserPermission(currentUser, 'subcategory_delete'));

  // New Category State
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameBn, setNewCatNameBn] = useState('');
  const [newSubcatText, setNewSubcatText] = useState<{ [catId: string]: string }>({});

  // New Brand State
  const [newBrandName, setNewBrandName] = useState('');

  // Edit category inline
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editNameBn, setEditNameBn] = useState('');

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<{
    isOpen: boolean;
    type: 'category' | 'subcategory';
    catId: string;
    catName: string;
    subName?: string;
    warningText?: string;
  } | null>(null);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreateCat) {
      alert('অননুমোদিত: আপনার নতুন ক্যাটাগরি তৈরি করার পারমিশন নেই।');
      return;
    }
    if (!newCatName.trim()) return;

    const newCat: Category = {
      id: 'cat_' + Date.now(),
      name: newCatName.trim(),
      nameBn: newCatNameBn.trim() || newCatName.trim(),
      slug: newCatName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      subcategories: [],
      createdAt: new Date().toISOString(),
    };
    storage.saveCategory(newCat);
    setCategories(storage.getCategories());
    setNewCatName('');
    setNewCatNameBn('');
  };

  const handleAddSubcategory = (catId: string) => {
    if (!canCreateSubcat) {
      alert('অননুমোদিত: আপনার সাব-ক্যাটাগরি তৈরি করার পারমিশন নেই।');
      return;
    }
    const text = newSubcatText[catId]?.trim();
    if (!text) return;
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;

    if (!cat.subcategories.includes(text)) {
      cat.subcategories.push(text);
      storage.saveCategory(cat);
      setCategories(storage.getCategories());
    }
    setNewSubcatText({ ...newSubcatText, [catId]: '' });
  };

  const handleOpenDeleteCategory = (cat: Category) => {
    if (!canDeleteCat) {
      alert('অননুমোদিত: ক্যাটাগরি ডিলিট করার অনুমতি শুধুমাত্র অনুমোদিত অ্যাডমিন প্রদান করতে পারবেন।');
      return;
    }
    const allProducts = storage.getProducts();
    const linkedCount = allProducts.filter(p => 
      (p.category && p.category.toLowerCase() === cat.name.toLowerCase()) ||
      (p.category && cat.nameBn && p.category.toLowerCase() === cat.nameBn.toLowerCase()) ||
      (p.category && cat.slug && p.category.toLowerCase() === cat.slug.toLowerCase())
    ).length;

    setDeleteTarget({
      isOpen: true,
      type: 'category',
      catId: cat.id,
      catName: cat.name,
      warningText: linkedCount > 0 
        ? `সতর্কতা: এই ক্যাটাগরির অধীনে ${linkedCount} টি সক্রিয় প্রোডাক্ট রয়েছে! ক্যাটাগরি মুছে ফেলা হলেও বিদ্যমান পণ্য ও পুরনো বিক্রয় মেমোর তথ্য অক্ষত থাকবে।`
        : undefined,
    });
  };

  const handleOpenDeleteSubcategory = (cat: Category, sub: string) => {
    if (!canDeleteSubcat) {
      alert('অননুমোদিত: সাব-ক্যাটাগরি ডিলিট করার অনুমতি শুধুমাত্র অনুমোদিত অ্যাডমিন প্রদান করতে পারবেন।');
      return;
    }
    const allProducts = storage.getProducts();
    const linkedCount = allProducts.filter(p => p.subcategory && p.subcategory.toLowerCase() === sub.toLowerCase()).length;

    setDeleteTarget({
      isOpen: true,
      type: 'subcategory',
      catId: cat.id,
      catName: cat.name,
      subName: sub,
      warningText: linkedCount > 0 
        ? `সতর্কতা: এই সাব-ক্যাটাগরির অধীনে বর্তমানে ${linkedCount} টি প্রোডাক্ট যুক্ত রয়েছে!`
        : undefined,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'category') {
        storage.deleteCategory(deleteTarget.catId, currentUser, true);
      } else if (deleteTarget.type === 'subcategory' && deleteTarget.subName) {
        storage.deleteSubcategory(deleteTarget.catId, deleteTarget.subName, currentUser, true);
      }
      setCategories(storage.getCategories());
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreateCat) {
      alert('অননুমোদিত: আপনার নতুন ব্র্যান্ড যুক্ত করার পারমিশন নেই।');
      return;
    }
    if (!newBrandName.trim()) return;

    const newB: Brand = {
      id: 'brand_' + Date.now(),
      name: newBrandName.trim(),
      categoryIds: categories.map(c => c.id),
    };
    storage.saveBrand(newB);
    setBrands(storage.getBrands());
    setNewBrandName('');
  };

  const handleSaveEditCategory = (cat: Category) => {
    if (!canEditCat) {
      alert('অননুমোদিত: আপনার ক্যাটাগরি সম্পাদনা করার পারমিশন নেই।');
      return;
    }
    if (!editName.trim()) return;
    cat.name = editName.trim();
    cat.nameBn = editNameBn.trim() || editName.trim();
    storage.saveCategory(cat);
    setCategories(storage.getCategories());
    setEditingCatId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-blue-600" />
            ক্যাটাগরি, সাব-ক্যাটাগরি ও ব্র্যান্ড কনফিগারেশন
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            দোকানের গ্যাজেট, মোবাইল ও এক্সেসরিজ বিভাগ এবং ব্র্যান্ডসমূহ মালিক বা ম্যানেজারের ইচ্ছানুযায়ী সাজান
          </p>
        </div>

        {/* Permission status pill */}
        <div className="flex items-center gap-2 text-xs">
          {canDeleteCat ? (
            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-xl font-bold border border-emerald-200">
              ✓ ক্যাটাগরি ডিলিট পারমিশন সক্রিয়
            </span>
          ) : (
            <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-xl font-medium border border-slate-200">
              🔒 ডিলিট পারমিশন সীমাবদ্ধ
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Categories Hierarchy (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <span>ক্যাটাগরি স্তরবিন্যাস ({categories.length})</span>
            </h3>
          </div>

          {/* New Category Box */}
          {canCreateCat && (
            <form onSubmit={handleAddCategory} className="bg-blue-50/60 border border-blue-200 p-4 rounded-2xl flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="নতুন ক্যাটাগরি ইংরেজি (যেমন: Smart Home)"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 min-w-[180px] px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <input
                type="text"
                placeholder="বাংলা নাম (যেমন: স্মার্ট হোম)"
                value={newCatNameBn}
                onChange={(e) => setNewCatNameBn(e.target.value)}
                className="flex-1 min-w-[180px] px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <button
                type="submit"
                disabled={!newCatName.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-4 h-4" />
                যোগ করুন
              </button>
            </form>
          )}

          {/* Category Cards */}
          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  {editingCatId === cat.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="px-2 py-1 text-xs border rounded-lg font-bold"
                      />
                      <input
                        type="text"
                        value={editNameBn}
                        onChange={(e) => setEditNameBn(e.target.value)}
                        className="px-2 py-1 text-xs border rounded-lg font-bold"
                      />
                      <button
                        onClick={() => handleSaveEditCategory(cat)}
                        className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                        title="সংরক্ষণ করুন"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"
                        title="বাতিল করুন"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <span className="text-base font-bold text-slate-900">{cat.name}</span>
                      <span className="text-xs text-slate-500 ml-2 font-medium">({cat.nameBn})</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    {canEditCat && editingCatId !== cat.id && (
                      <button
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditName(cat.name);
                          setEditNameBn(cat.nameBn);
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="ক্যাটাগরি সম্পাদনা করুন"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}

                    {canDeleteCat && (
                      <button
                        onClick={() => handleOpenDeleteCategory(cat)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="ক্যাটাগরি ডিলিট করুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Subcategories list */}
                <div>
                  <span className="text-xs font-semibold text-slate-600 block mb-2">সাব-ক্যাটাগরিসমূহ:</span>
                  <div className="flex flex-wrap gap-2">
                    {cat.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs rounded-xl font-medium transition"
                      >
                        {sub}
                        {canDeleteSubcat && (
                          <button
                            onClick={() => handleOpenDeleteSubcategory(cat, sub)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 rounded-full hover:bg-rose-100 transition"
                            title={`"${sub}" সাব-ক্যাটাগরি ডিলিট করুন`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                    {cat.subcategories.length === 0 && (
                      <span className="text-xs text-slate-400 italic">কোনো সাব-ক্যাটাগরি নেই</span>
                    )}
                  </div>
                </div>

                {/* Add Subcategory input */}
                {canCreateSubcat && (
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      placeholder={`+ ${cat.name} এর নতুন সাবক্যাটাগরি লিখুন (যেমন: Wireless Mic)`}
                      value={newSubcatText[cat.id] || ''}
                      onChange={(e) => setNewSubcatText({ ...newSubcatText, [cat.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubcategory(cat.id);
                        }
                      }}
                      className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubcategory(cat.id)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold"
                    >
                      যোগ করুন
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Brands List (Right 1 col) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-emerald-600" />
              <span>ব্র্যান্ড তালিকা ({brands.length})</span>
            </h3>
          </div>

          {canCreateCat && (
            <form onSubmit={handleAddBrand} className="bg-emerald-50/60 border border-emerald-200 p-3 rounded-2xl flex items-center gap-2">
              <input
                type="text"
                placeholder="নতুন ব্র্যান্ড (যেমন: OnePlus)"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
              />
              <button
                type="submit"
                disabled={!newBrandName.trim()}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs"
              >
                যোগ করুন
              </button>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs max-h-[500px] overflow-y-auto divide-y divide-slate-100">
            {brands.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">{b.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {storage.getProducts().filter(p => p.brand === b.name).length} প্রোডাক্ট
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {deleteTarget && (
        <ConfirmDeleteModal
          isOpen={deleteTarget.isOpen}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title={deleteTarget.type === 'category' ? 'ক্যাটাগরি ডিলিট নিশ্চিতকরণ' : 'সাব-ক্যাটাগরি ডিলিট নিশ্চিতকরণ'}
          itemName={deleteTarget.type === 'category' ? deleteTarget.catName : (deleteTarget.subName || '')}
          itemSubtitle={deleteTarget.type === 'subcategory' ? `ক্যাটাগরি: ${deleteTarget.catName}` : undefined}
          entityTypeLabel={deleteTarget.type === 'category' ? 'ক্যাটাগরি' : 'সাব-ক্যাটাগরি'}
          warningText={deleteTarget.warningText}
        />
      )}
    </div>
  );
};
