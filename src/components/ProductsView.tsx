import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  PlusCircle, 
  Barcode, 
  Filter, 
  AlertTriangle, 
  Download, 
  Edit, 
  Check, 
  X, 
  Layers, 
  Tag, 
  Smartphone, 
  Info,
  Trash2 
} from 'lucide-react';
import { storage } from '../services/storage';
import { Product } from '../types';
import { formatBDT, exportToCSV, getTodayDateStr } from '../utils/formatters';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface Props {
  onOpenBarcodeScanner: (onScanned: (code: string) => void) => void;
  onNavigateToCategories: () => void;
  onOpenStockIn: () => void;
}

export const ProductsView: React.FC<Props> = ({
  onOpenBarcodeScanner,
  onNavigateToCategories,
  onOpenStockIn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('Gadget');
  const [subcategory, setSubcategory] = useState('Earbuds/TWS');
  const [brand, setBrand] = useState('Apple / iPhone');
  const [model, setModel] = useState('');
  const [ramRom, setRamRom] = useState('');
  const [color, setColor] = useState('');
  const [condition, setCondition] = useState<Product['condition']>('Official');
  const [unit, setUnit] = useState('Pcs');
  const [purchaseCost, setPurchaseCost] = useState<number | ''>('');
  const [sellingPrice, setSellingPrice] = useState<number | ''>('');
  const [stock, setStock] = useState<number | ''>(1);
  const [lowStockThreshold, setLowStockThreshold] = useState<number | ''>(3);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Delete State
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const currentUser = storage.getCurrentUser();
  const isReadOnly = currentUser.role === 'super_admin';
  const products = storage.getProducts();
  const categories = storage.getCategories();
  const brands = storage.getBrands();

  const handleConfirmDeleteProduct = () => {
    if (!productToDelete) return;
    setIsDeletingProduct(true);
    try {
      storage.deleteProduct(productToDelete.productId, currentUser);
      setProductToDelete(null);
      setRefreshKey(k => k + 1);
    } catch (err: any) {
      alert(err.message || 'পণ্য রিমুভ করতে ব্যর্থ হয়েছে!');
    } finally {
      setIsDeletingProduct(false);
    }
  };

  // Selected Category subcategories
  const currentCategoryObj = categories.find(c => c.name === category);
  const availableSubcategories = currentCategoryObj?.subcategories || [];

  // Filtered products
  const filteredProducts = products.filter(p => {
    // Search
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchBarcode = p.barcode?.toLowerCase().includes(q);
      const matchBrand = p.brand.toLowerCase().includes(q);
      const matchModel = p.model.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      const matchSub = p.subcategory.toLowerCase().includes(q);
      const matchVariant = (p.ramRom && p.ramRom.toLowerCase().includes(q)) || (p.color && p.color.toLowerCase().includes(q));
      if (!matchName && !matchSku && !matchBarcode && !matchBrand && !matchModel && !matchCat && !matchSub && !matchVariant) {
        return false;
      }
    }

    if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
    if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
    if (lowStockOnly && p.stock > p.lowStockThreshold) return false;

    return true;
  });

  const handleOpenAddModal = (prodToEdit?: Product) => {
    setFormError(null);
    if (prodToEdit) {
      setEditingProduct(prodToEdit);
      setName(prodToEdit.name);
      setSku(prodToEdit.sku);
      setBarcode(prodToEdit.barcode || '');
      setCategory(prodToEdit.category);
      setSubcategory(prodToEdit.subcategory);
      setBrand(prodToEdit.brand);
      setModel(prodToEdit.model);
      setRamRom(prodToEdit.ramRom || '');
      setColor(prodToEdit.color || '');
      setCondition(prodToEdit.condition);
      setUnit(prodToEdit.unit);
      setPurchaseCost(prodToEdit.purchaseCost);
      setSellingPrice(prodToEdit.sellingPrice);
      setStock(prodToEdit.stock);
      setLowStockThreshold(prodToEdit.lowStockThreshold);
      setNotes(prodToEdit.notes || '');
    } else {
      setEditingProduct(null);
      setName('');
      setSku('');
      setBarcode('');
      setCategory(categories[0]?.name || 'Gadget');
      setSubcategory(categories[0]?.subcategories[0] || 'Earbuds/TWS');
      setBrand(brands[0]?.name || 'Apple / iPhone');
      setModel('');
      setRamRom('');
      setColor('');
      setCondition('Official');
      setUnit('Pcs');
      setPurchaseCost('');
      setSellingPrice('');
      setStock(1);
      setLowStockThreshold(3);
      setNotes('');
    }
    setIsAddModalOpen(true);
  };

  const handleGenerateSku = () => {
    const brandPrefix = brand.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, '');
    const modelClean = model ? model.substring(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, '') : 'PRD';
    const rand = Math.floor(100 + Math.random() * 900);
    const colorCode = color ? '-' + color.substring(0, 3).toUpperCase() : '';
    setSku(`${brandPrefix}-${modelClean}-${rand}${colorCode}`);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) {
      setFormError('প্রোডাক্টের নাম ও SKU কোড পূরণ করা আবশ্যক!');
      return;
    }

    try {
      const prodData: Product = {
        productId: editingProduct ? editingProduct.productId : 'PRD-' + (1001 + products.length),
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        barcode: barcode.trim() || undefined,
        category,
        subcategory,
        brand,
        model: model.trim() || name.trim(),
        ramRom: ramRom.trim() || undefined,
        color: color.trim() || undefined,
        condition,
        unit,
        purchaseCost: Number(purchaseCost) || 0,
        sellingPrice: Number(sellingPrice) || 0,
        stock: Number(stock) || 0,
        lowStockThreshold: Number(lowStockThreshold) || 3,
        notes: notes.trim() || undefined,
        createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveProduct(prodData);
      setIsAddModalOpen(false);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Product ID', 'Name', 'SKU', 'Barcode', 'Category', 'Subcategory', 'Brand', 'Model', 'RAM/ROM', 'Color', 'Condition', 'Purchase Cost (BDT)', 'Selling Price (BDT)', 'Stock', 'Total Value (BDT)'],
      ...products.map(p => [
        p.productId,
        p.name,
        p.sku,
        p.barcode || '',
        p.category,
        p.subcategory,
        p.brand,
        p.model,
        p.ramRom || '',
        p.color || '',
        p.condition,
        p.purchaseCost,
        p.sellingPrice,
        p.stock,
        p.stock * p.purchaseCost,
      ])
    ];
    exportToCSV(`GadgetPoint_Products_Stock_${getTodayDateStr()}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            পণ্য তালিকা, ভ্যারিয়েন্ট ও স্টক সার্চ (Products & Stock)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            গ্যাজেট, মোবাইল ও এক্সেসরিজের পূর্ণাঙ্গ ডাটাবেজ, বারকোড এবং ওয়েটেড-এভারেজ মূল্যায়ন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onNavigateToCategories}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Layers className="w-4 h-4 text-slate-500" />
            ক্যাটাগরি ও ব্র্যান্ড
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            CSV এক্সপোর্ট
          </button>
          {!isReadOnly && (
            <button
              onClick={() => handleOpenAddModal()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              নতুন প্রোডাক্ট যোগ করুন
            </button>
          )}
        </div>
      </div>

      {/* Global Fast Search Bar with Barcode Scanner Button */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="পণ্যের নাম, মডেল, SKU, বারকোড (1959...), ব্র্যান্ড বা ভ্যারিয়েন্ট (8GB/128GB)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs md:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden transition"
            />
            <button
              onClick={() => onOpenBarcodeScanner((code) => setSearchQuery(code))}
              className="absolute right-1.5 top-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Barcode className="w-3.5 h-3.5" />
              স্ক্যান
            </button>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-hidden"
            >
              <option value="all">সব ক্যাটাগরি</option>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name} ({c.nameBn})</option>
              ))}
            </select>

            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-hidden"
            >
              <option value="all">সব ব্র্যান্ড</option>
              {brands.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>

            <button
              onClick={() => setLowStockOnly(!lowStockOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                lowStockOnly 
                  ? 'bg-amber-600 text-white' 
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              লো-স্টক ({products.filter(p => p.stock <= p.lowStockThreshold).length})
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            প্রদর্শিত হচ্ছে: <span className="font-bold text-slate-900">{filteredProducts.length}</span> টি প্রোডাক্ট
          </div>
          <div className="flex items-center gap-4">
            <div>
              মোট মজুদ পরিমাণ: <span className="font-bold text-slate-900">{filteredProducts.reduce((acc, p) => acc + p.stock, 0)} টি</span>
            </div>
            <div>
              মজুদ পণ্যের ক্রয়মূল্য: <span className="font-bold text-emerald-700">{formatBDT(filteredProducts.reduce((acc, p) => acc + (p.stock * p.purchaseCost), 0))}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
              <tr>
                <th className="py-3 px-4">আইডি ও SKU</th>
                <th className="py-3 px-4">পণ্যের নাম ও ভ্যারিয়েন্ট</th>
                <th className="py-3 px-4">ক্যাটাগরি ও ব্র্যান্ড</th>
                <th className="py-3 px-4 text-center">কন্ডিশন</th>
                <th className="py-3 px-4 text-right">ক্রয়মূল্য (গড়)</th>
                <th className="py-3 px-4 text-right">বিক্রয়মূল্য</th>
                <th className="py-3 px-4 text-center">বর্তমান স্টক</th>
                <th className="py-3 px-4 text-right">মোট স্টক মূল্য</th>
                <th className="py-3 px-4 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    কোনো প্রোডাক্ট পাওয়া যায়নি। সার্চ টার্ম পরিবর্তন করুন বা নতুন প্রোডাক্ট যোগ করুন।
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stock <= p.lowStockThreshold;
                  return (
                    <tr key={p.productId} className={`hover:bg-blue-50/30 transition ${isLow ? 'bg-amber-50/20' : ''}`}>
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900">{p.sku}</div>
                        <div className="text-[10px] font-mono text-slate-400">{p.productId}</div>
                        {p.barcode && (
                          <div className="text-[10px] font-mono text-blue-600 flex items-center gap-1">
                            <Barcode className="w-3 h-3" />
                            {p.barcode}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>মডেল: {p.model}</span>
                          {p.ramRom && <span className="bg-slate-100 px-1.5 py-0.2 rounded font-mono font-semibold">{p.ramRom}</span>}
                          {p.color && <span className="text-slate-600 font-medium">রং: {p.color}</span>}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800">{p.brand}</span>
                        <div className="text-[11px] text-slate-500">
                          {p.category} &rsaquo; {p.subcategory}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {p.condition}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {formatBDT(p.purchaseCost)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {formatBDT(p.sellingPrice)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black ${
                          p.stock <= 0
                            ? 'bg-rose-100 text-rose-800'
                            : isLow
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {p.stock} {p.unit}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                        {formatBDT(p.stock * p.purchaseCost)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {isReadOnly ? (
                          <span className="inline-block text-[11px] text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded">
                            শুধু দর্শন
                          </span>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenAddModal(p)}
                              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition"
                              title="এডিট করুন"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setProductToDelete(p)}
                              className="p-1.5 border border-slate-300 hover:border-rose-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition"
                              title="পণ্য রিমুভ / ডিলিট করুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                {editingProduct ? 'প্রোডাক্ট তথ্য সংশোধন (Edit)' : 'নতুন প্রোডাক্ট / ভ্যারিয়েন্ট যোগ'}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category, Subcategory, Brand */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ক্যাটাগরি *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setCategory(newCat);
                      const catObj = categories.find(c => c.name === newCat);
                      if (catObj && catObj.subcategories.length > 0) {
                        setSubcategory(catObj.subcategories[0]);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name} ({c.nameBn})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    সাবক্যাটাগরি *
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    {availableSubcategories.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ব্র্যান্ড *
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    {brands.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Product Name & Model */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    প্রোডাক্টের পূর্ণ নাম *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: Apple AirPods Pro 2 (Type-C)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    মডেল (Model)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: AirPods Pro 2nd Gen"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Variants: RAM/ROM, Color, Condition */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    র‌্যাম / রম (RAM/ROM) - মোবাইলের জন্য
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: 8GB/256GB"
                    value={ramRom}
                    onChange={(e) => setRamRom(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    রং (Color Variant)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: Space Black / White"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    কন্ডিশন / ওয়ারেন্টি ধরন
                  </label>
                  <select
                    value={condition}
                    onChange={(e: any) => setCondition(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Official">Official (অফিশিয়াল)</option>
                    <option value="Unofficial">Unofficial (আনঅফিশিয়াল)</option>
                    <option value="Brand New">Brand New (নতুন গ্যাজেট)</option>
                    <option value="Pre-owned/Refurbished">Pre-owned / সেকেন্ড হ্যান্ড</option>
                  </select>
                </div>
              </div>

              {/* SKU & Barcode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      SKU কোড * (ইউনিক কোড)
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateSku}
                      className="text-[11px] text-blue-600 hover:underline font-semibold"
                    >
                      অটো জেনারেট করুন
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: APP-AIRP2-WHT"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono uppercase font-bold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      বারকোড (Barcode)
                    </label>
                    <button
                      type="button"
                      onClick={() => onOpenBarcodeScanner((code) => setBarcode(code))}
                      className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1"
                    >
                      <Barcode className="w-3 h-3" />
                      ক্যামেরা স্ক্যান
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="বক্সের বারকোড টাইপ বা গান দিয়ে স্ক্যান করুন"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Costs, Prices & Stock */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ক্রয়মূল্য (Cost ৳) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="0"
                    value={purchaseCost}
                    onChange={(e) => setPurchaseCost(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বিক্রয়মূল্য (Price ৳) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="0"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বর্তমান মজুদ (Stock)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="1"
                    value={stock}
                    onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    লো-স্টক সতর্কতা সীমা
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="3"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট / বিবরণ
                </label>
                <input
                  type="text"
                  placeholder="যেমন: ৩ মাসের ওয়ারেন্টি বা বক্স সামগ্রী..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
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
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  {editingProduct ? 'সংশোধন সংরক্ষণ করুন' : 'প্রোডাক্ট সেভ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      <ConfirmDeleteModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDeleteProduct}
        title="পণ্য ডিলিট নিশ্চিতকরণ"
        entityTypeLabel="পণ্য"
        itemName={productToDelete?.name || ''}
        itemSubtitle={productToDelete ? `ব্র্যান্ড: ${productToDelete.brand} · মডেল: ${productToDelete.model} ${productToDelete.ramRom ? '· ' + productToDelete.ramRom : ''}` : undefined}
        itemId={productToDelete?.sku}
        warningText={productToDelete && productToDelete.stock > 0 ? `সতর্কতা: এই পণ্যের বর্তমানে ${productToDelete.stock} ${productToDelete.unit || 'টি'} স্টক মজুদ রয়েছে! মুছে ফেললে স্টক ও ইনভেন্টরি ভ্যালু হিসাব থেকে এটি বাদ পড়বে।` : undefined}
        isDeleting={isDeletingProduct}
      />
    </div>
  );
};
