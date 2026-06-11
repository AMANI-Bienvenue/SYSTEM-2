import React, { useState } from 'react';
import { Product, ProductIn, ProductOut } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  Check, 
  X, 
  Layers, 
  Barcode, 
  FileText 
} from 'lucide-react';

interface ProductManagementProps {
  products: Product[];
  productIn: ProductIn[];
  productOut: ProductOut[];
  onProductsUpdate: (updatedList: Product[]) => void;
}

export default function ProductManagement({
  products,
  productIn,
  productOut,
  onProductsUpdate
}: ProductManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editTargetCode, setEditTargetCode] = useState<string | null>(null);
  
  const [productCode, setProductCode] = useState('');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState<'Shoes' | 'Clothes'>('Shoes');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Delete Safeguard modal state
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState<Product | null>(null);
  const [cannotDeleteDetail, setCannotDeleteDetail] = useState<{ ins: number; outs: number } | null>(null);

  // Filter Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.ProductName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.ProductCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.Category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const clearForm = () => {
    setProductCode('');
    setProductName('');
    setCategory('Shoes');
    setEditTargetCode(null);
    setIsEditing(false);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleCreateOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const codeTrim = productCode.trim().toUpperCase();
    const nameTrim = productName.trim();

    if (!codeTrim || !nameTrim) {
      setErrorMsg('Product Code and Product Name are required.');
      return;
    }

    if (codeTrim.length < 3) {
      setErrorMsg('Product Code must be at least 3 characters.');
      return;
    }

    if (isEditing && editTargetCode) {
      // Modifying product
      const updated = products.map((p) => {
        if (p.ProductCode === editTargetCode) {
          return { ...p, ProductName: nameTrim, Category: category };
        }
        return p;
      });
      onProductsUpdate(updated);
      setSuccessMsg(`Product "${codeTrim}" was successfully modified.`);
      clearForm();
    } else {
      // Registrating new product
      const codeExists = products.some(p => p.ProductCode === codeTrim);
      if (codeExists) {
        setErrorMsg(`Integrity Error: Product Code "${codeTrim}" already exists in table Product.`);
        return;
      }

      const newProduct: Product = {
        ProductCode: codeTrim,
        ProductName: nameTrim,
        Category: category,
        CreatedAt: new Date().toISOString()
      };

      onProductsUpdate([...products, newProduct]);
      setSuccessMsg(`Successfully saved product "${codeTrim}" - "${nameTrim}" in database.`);
      clearForm();
    }
  };

  const startEdit = (p: Product) => {
    setIsEditing(true);
    setEditTargetCode(p.ProductCode);
    setProductCode(p.ProductCode);
    setProductName(p.ProductName);
    setCategory(p.Category);
    setErrorMsg('');
    setSuccessMsg('');
  };

  // Attempt Deletion with Integrity constraints
  const initiateDelete = (p: Product) => {
    // Check if product is referenced in ProductIn or ProductOut (Foreign key integrity!)
    const ins = productIn.filter(item => item.ProductCode === p.ProductCode).length;
    const outs = productOut.filter(item => item.ProductCode === p.ProductCode).length;

    setPendingDeleteProduct(p);

    if (ins > 0 || outs > 0) {
      // Prevent deletion to preserve relational database integrity rule
      setCannotDeleteDetail({ ins, outs });
    } else {
      setCannotDeleteDetail(null);
    }
  };

  const confirmDelete = () => {
    if (!pendingDeleteProduct) return;

    const updated = products.filter(p => p.ProductCode !== pendingDeleteProduct.ProductCode);
    onProductsUpdate(updated);
    
    setSuccessMsg(`Product "${pendingDeleteProduct.ProductCode}" successfully removed.`);
    setPendingDeleteProduct(null);
    setCannotDeleteDetail(null);
  };

  // Pre-fill prefixes for ease of input (eg. SH- or CL- series)
  const assignCodePrefix = (cat: 'Shoes' | 'Clothes') => {
    setCategory(cat);
    if (!productCode) {
      const num = products.filter(p => p.Category === cat).length + 1;
      const prefix = cat === 'Shoes' ? 'SH' : 'CL';
      setProductCode(`${prefix}00${num}`);
    }
  };

  return (
    <div className="space-y-6" id="product-management-panel">
      
      {/* Visual Title Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Product Catalogue Tables
          </h2>
          <p className="text-xs text-slate-500">Record, update, and manage your core product list.</p>
        </div>
        <span className="text-xs bg-indigo-50 text-indigo-700 py-1 px-3 rounded-full font-mono font-bold">
          {filteredProducts.length} Items Listed
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Registration Form Column (Left 4 cells) */}
        <div className="lg:col-span-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm sticky top-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
                <Barcode className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">
                {isEditing ? 'Modify Product Record' : 'Register New Product'}
              </h3>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium flex items-center gap-2" id="form-error">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium flex items-center gap-2" id="form-success">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
              {/* Product Code */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Product Code (Primary Key)
                </label>
                <input
                  type="text"
                  required
                  disabled={isEditing}
                  placeholder="e.g. SH005, CL009"
                  value={productCode}
                  onChange={(e) => setProductCode(e.target.value.toUpperCase())}
                  className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition text-sm font-semibold disabled:bg-slate-100 disabled:text-slate-500 uppercase font-mono"
                  id="product-code-input"
                />
                {!isEditing && (
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    Must be unique. Prefix defaults: **SH** (Shoes), **CL** (Clothes).
                  </p>
                )}
              </div>

              {/* Category selector helper */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Inventory Class
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => assignCodePrefix('Shoes')}
                    className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                      category === 'Shoes'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                    id="select-category-shoes"
                  >
                    Shoes Division
                  </button>
                  <button
                    type="button"
                    onClick={() => assignCodePrefix('Clothes')}
                    className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                      category === 'Clothes'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                    id="select-category-clothes"
                  >
                    Clothes Division
                  </button>
                </div>
              </div>

              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Leather Chelsea Boots"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition text-sm font-medium bg-slate-50/20"
                  id="product-name-input"
                />
              </div>

              {/* Control panel */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition text-xs shadow-sm shadow-indigo-600/10 cursor-pointer"
                  id="submit-product-btn"
                >
                  {isEditing ? 'Save Changes' : 'Add to Catalogue'}
                </button>
                <button
                  type="button"
                  onClick={clearForm}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition text-xs cursor-pointer"
                  id="cancel-product-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Data list view (Right 8 cells) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Filtering and Search Controls */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search by Code or Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 focus:outline-none placeholder-slate-400 bg-slate-50/50"
                id="search-catalogue-input"
              />
            </div>

            {/* Segment filter buttons */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              {['All', 'Shoes', 'Clothes'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 text-xs font-semibold rounded ${
                    categoryFilter === cat
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  id={`filter-cat-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Table representation */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden" id="products-table">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Product Code (PK)
                    </th>
                    <th scope="col" className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      ProductName
                    </th>
                    <th scope="col" className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Inventory Class
                    </th>
                    <th scope="col" className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">
                      Operations
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium text-xs text-slate-700 bg-white">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                        <FileText className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-500" />
                        <span>No products match the criteria.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr 
                        key={p.ProductCode} 
                        className={`hover:bg-slate-50/50 transition ${editTargetCode === p.ProductCode ? 'bg-indigo-50/40' : ''}`}
                      >
                        <td className="px-6 py-3.5 font-mono font-bold text-slate-900">
                          {p.ProductCode}
                        </td>
                        <td className="px-6 py-3.5 text-slate-800">
                          {p.ProductName}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.Category === 'Shoes' 
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' 
                              : 'bg-teal-50 text-teal-700 border border-teal-100'
                          }`}>
                            {p.Category}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => startEdit(p)}
                              className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-md border border-slate-100 hover:border-amber-100 transition"
                              title="Edit product"
                              id={`edit-btn-${p.ProductCode}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => initiateDelete(p)}
                              className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-md border border-slate-100 hover:border-rose-100 transition"
                              title="Delete product"
                              id={`delete-btn-${p.ProductCode}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* Relational Integrity Safeguard Modal overlay */}
      {pendingDeleteProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="safeguard-modal">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="p-2 bg-amber-50 rounded-lg">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wide">
                Database Safeguard constraint
              </h3>
            </div>

            {cannotDeleteDetail ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  The Product <strong className="font-mono text-slate-950">{pendingDeleteProduct.ProductCode} ({pendingDeleteProduct.ProductName})</strong> cannot be deleted.
                </p>
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100 space-y-1.5 text-xs text-amber-900 font-mono">
                  <div className="flex justify-between">
                    <span>ProductIn References:</span>
                    <span className="font-bold">{cannotDeleteDetail.ins} logs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ProductOut References:</span>
                    <span className="font-bold">{cannotDeleteDetail.outs} logs</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                  To preserve Referential Integrity within the XY_Shop database system, please delete all corresponding stock-in or stock-out logs before deleting this master record.
                </p>
                <button
                  type="button"
                  onClick={() => setPendingDeleteProduct(null)}
                  className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition shadow cursor-pointer"
                  id="safeguard-dismiss-btn"
                >
                  Close & Dismiss
                </button>
              </div>
            ) : (
              <div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you absolutely sure you want to delete Product <strong className="font-mono text-slate-900">{pendingDeleteProduct.ProductCode}</strong>? This action will remove the record instantly from the database.
                </p>
                <div className="flex gap-2.5 mt-5">
                  <button
                    type="button"
                    onClick={confirmDelete}
                    className="flex-1 py-2 bg-rose-600 text-white font-semibold rounded-lg text-xs hover:bg-rose-700 transition cursor-pointer"
                    id="safeguard-confirm-btn"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteProduct(null)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition cursor-pointer"
                    id="safeguard-abort-btn"
                  >
                    Abort / Go Back
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
