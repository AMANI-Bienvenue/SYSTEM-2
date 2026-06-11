import React, { useState, useEffect } from 'react';
import { Product, ProductIn, ProductOut } from '../types';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Trash2, 
  Search, 
  Layers, 
  RotateCcw, 
  Calculator, 
  Calendar,
  DollarSign
} from 'lucide-react';

interface TransactionRecorderProps {
  products: Product[];
  productIn: ProductIn[];
  productOut: ProductOut[];
  onProductInUpdate: (updatedList: ProductIn[]) => void;
  onProductOutUpdate: (updatedList: ProductOut[]) => void;
}

export default function TransactionRecorder({
  products,
  productIn,
  productOut,
  onProductInUpdate,
  onProductOutUpdate
}: TransactionRecorderProps) {
  // Tab selector: "IN" or "OUT"
  const [activeTab, setActiveTab] = useState<'IN' | 'OUT'>('IN');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [selectedProductCode, setSelectedProductCode] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [unitPrice, setUnitPrice] = useState<number | ''>('');
  const [dateTime, setDateTime] = useState('');

  // Live Auto-calculated Total Price
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Synchronise current time when form opens
  useEffect(() => {
    if (!dateTime) {
      const now = new Date();
      // format to fits dateTime-local: YYYY-MM-DDThh:mm
      const localString = now.toISOString().slice(0, 16);
      setDateTime(localString);
    }
  }, []);

  // Live mathematical synchronization
  useEffect(() => {
    const qty = Number(quantity || 0);
    const price = Number(unitPrice || 0);
    setTotalPrice(qty * price);
  }, [quantity, unitPrice]);

  // Handle Form Submission
  const handleRecordTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedProductCode) {
      setErrorMsg('Please select a valid Product from the dropdown list.');
      return;
    }

    const qty = Number(quantity);
    if (!qty || qty <= 0 || !Number.isInteger(qty)) {
      setErrorMsg('Quantity must be a positive whole integer.');
      return;
    }

    const price = Number(unitPrice);
    if (!price || price <= 0) {
      setErrorMsg('Unit Price must be a positive numerical figure.');
      return;
    }

    const matchedProduct = products.find(p => p.ProductCode === selectedProductCode);
    if (!matchedProduct) {
      setErrorMsg('Selected product code does not exist.');
      return;
    }

    const formattedDate = dateTime ? new Date(dateTime).toISOString() : new Date().toISOString();

    if (activeTab === 'IN') {
      const newInItem: ProductIn = {
        id: `IN-${Date.now()}`,
        ProductCode: selectedProductCode,
        DateTime: formattedDate,
        Quantity: qty,
        UnitPrice: price,
        TotalPrice: qty * price
      };
      
      onProductInUpdate([newInItem, ...productIn]);
      setSuccessMsg(`Successfully logged Stock-In operation for product "${selectedProductCode}".`);
    } else {
      // Stock Out operation
      // Let's compute actual available inventory to prevent logging more Out than registered In
      const totalInflow = productIn
        .filter(item => item.ProductCode === selectedProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);
      const totalOutflow = productOut
        .filter(item => item.ProductCode === selectedProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);

      const availableStock = totalInflow - totalOutflow;

      if (qty > availableStock) {
        setErrorMsg(`Physical Integrity Alert: Cannot log ${qty} items out. Only ${availableStock} units of product "${selectedProductCode}" are currently left in physical inventory.`);
        return;
      }

      const newOutItem: ProductOut = {
        id: `OUT-${Date.now()}`,
        ProductCode: selectedProductCode,
        DateTime: formattedDate,
        Quantity: qty,
        UnitPrice: price,
        TotalPrice: qty * price
      };

      onProductOutUpdate([newOutItem, ...productOut]);
      setSuccessMsg(`Successfully logged Stock-Out sale for product "${selectedProductCode}".`);
    }

    // Reset Form entries keeping prefilled timestamp
    setSelectedProductCode('');
    setQuantity('');
    setUnitPrice('');
    setDateTime(new Date().toISOString().slice(0, 16));
  };

  // Remove individual trace logs
  const handleDeleteLog = (id: string, type: 'IN' | 'OUT') => {
    if (type === 'IN') {
      // Safeguard check - if we delete an IN register, ensure we don't end up with negative stock
      const targetItem = productIn.find(item => item.id === id);
      if (targetItem) {
        const prod = targetItem.ProductCode;
        const totalIn = productIn.filter(item => item.ProductCode === prod).reduce((sum, item) => sum + item.Quantity, 0) - targetItem.Quantity;
        const totalOut = productOut.filter(item => item.ProductCode === prod).reduce((sum, item) => sum + item.Quantity, 0);
        
        if (totalOut > totalIn) {
          alert(`Integrity Constraint: Removing this Stock-In ledger will lead to a retrospective negative inventory calculation of -${totalOut - totalIn} units for product "${prod}". Please adjust or delete corresponding Stock-Out items first.`);
          return;
        }
      }
      onProductInUpdate(productIn.filter(item => item.id !== id));
    } else {
      onProductOutUpdate(productOut.filter(item => item.id !== id));
    }
  };

  // Compile combined view data for dynamic searching & filtering
  const displayLogs = activeTab === 'IN' 
    ? productIn.map(i => ({ ...i, category: 'IN' as const }))
    : productOut.map(o => ({ ...o, category: 'OUT' as const }));

  const filteredLogs = displayLogs.filter(log => {
    const productDetail = products.find(p => p.ProductCode === log.ProductCode);
    const keyword = searchQuery.toLowerCase();
    return log.ProductCode.toLowerCase().includes(keyword) || 
           (productDetail && productDetail.ProductName.toLowerCase().includes(keyword));
  });

  // FRW formatter
  const formatFRW = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'RWF',
      minimumFractionDigits: 0
    }).format(value).replace('RWF', 'FRW');
  };

  return (
    <div className="space-y-6" id="transaction-recorder-tab">
      
      {/* Selector Controls */}
      <div className="bg-white p-2 rounded-xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="grid grid-cols-2 gap-1.5 w-full sm:w-auto shrink-0 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => {
              setActiveTab('IN');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-1.5 px-4 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === 'IN'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
            id="tab-stock-in"
          >
            <ArrowDownLeft className="w-4 h-4 text-amber-500" />
            Stock-In Purchases (Debit)
          </button>
          <button
            onClick={() => {
              setActiveTab('OUT');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-1.5 px-4 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === 'OUT'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
            id="tab-stock-out"
          >
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
            Stock-Out Sales (Credit)
          </button>
        </div>

        <span className="text-slate-500 text-xs font-mono italic">
          Currently auditing: <strong className="text-slate-900 font-semibold uppercase">{activeTab === 'IN' ? 'ProductIn Table' : 'ProductOut Table'}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input Form Column (Left 4 cells) */}
        <div className="lg:col-span-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
            <h3 className="font-bold text-slate-900 text-sm mb-4 uppercase tracking-wide flex items-center gap-2">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Record {activeTab === 'IN' ? 'Stock Addition' : 'Sales Activity'}
            </h3>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium flex items-center gap-2" id="tx-form-error">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium flex items-center gap-2" id="tx-form-success">
                <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleRecordTransaction} className="space-y-4">
              
              {/* Product selector dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Product Item (FK)
                </label>
                {products.length === 0 ? (
                  <div className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded border border-rose-100 font-medium">
                    No products found in catalogue. Please register items under the Products section first.
                  </div>
                ) : (
                  <select
                    required
                    value={selectedProductCode}
                    onChange={(e) => setSelectedProductCode(e.target.value)}
                    className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-slate-950 bg-white font-semibold text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-600 transition"
                    id="tx-product-dropdown"
                  >
                    <option value="">-- Choose item code --</option>
                    {products.map((p) => {
                      // Optional: Calculate current inventory to display inside options dropdown
                      const inf = productIn.filter(item => item.ProductCode === p.ProductCode).reduce((s,i)=>s+i.Quantity, 0);
                      const outf = productOut.filter(item => item.ProductCode === p.ProductCode).reduce((s,o)=>s+o.Quantity, 0);
                      const bal = inf - outf;

                      return (
                        <option key={p.ProductCode} value={p.ProductCode} className="text-xs font-semibold">
                          {p.ProductCode} - {p.ProductName} ({p.Category}) [On-Hand: {bal} pcs]
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              {/* Timestamp Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date & Time of Record
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                  className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-xs font-semibold font-mono"
                  id="tx-date-input"
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Quantity (Pcs)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  placeholder="e.g. 10"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value !== '' ? parseInt(e.target.value) : '')}
                  className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition text-xs font-semibold"
                  id="tx-qty-input"
                />
              </div>

              {/* Unit Price */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Unit Price (FRW)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 25000"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value !== '' ? parseFloat(e.target.value) : '')}
                    className="block w-full pr-3 pl-12 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition text-xs font-mono font-semibold"
                    id="tx-price-input"
                  />
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs font-bold font-sans text-slate-400 bg-slate-100 border-r border-slate-200 rounded-l-lg px-2 text-[10px]">
                    FRW
                  </span>
                </div>
              </div>

              {/* Auto Calculated Total Price Field */}
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1 select-none">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Autocalculated Gross Total (FRW)
                </span>
                <span className={`text-lg font-bold block ${activeTab === 'IN' ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {formatFRW(totalPrice)}
                </span>
                <span className="text-[10.5px] text-slate-400 font-medium block">
                  Calculated automatically: Quantity &times; UnitPrice
                </span>
              </div>

              <button
                type="submit"
                disabled={products.length === 0}
                className={`w-full py-3 px-4 font-bold text-xs text-white rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'IN'
                    ? 'bg-amber-600 hover:bg-amber-700 shadow-sm shadow-amber-500/15'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-500/15'
                }`}
                id="record-tx-btn"
              >
                Log Entry into {activeTab === 'IN' ? 'ProductIn' : 'ProductOut'}
              </button>
            </form>
          </div>
        </div>

        {/* Audit Tables Column (Right 8 cells) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Filtering */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search ledger by code/product descriptor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:outline-none placeholder-slate-400 bg-slate-50/50"
                id="search-transactions-input"
              />
            </div>
            
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 px-3 bg-slate-50 hover:bg-slate-100 text-slate-600 font-semibold rounded-lg border border-slate-200 text-xs flex items-center gap-1 cursor-pointer transition"
              id="clear-search-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filt
            </button>
          </div>

          {/* Audit ledger list */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden" id="transactions-ledger-table">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      ProductCode (FK)
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      Product Description
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      Qty
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      UnitPrice
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      TotalPrice
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">
                      Recorded Date
                    </th>
                    <th scope="col" className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-widest text-right">
                      Ops
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-medium text-slate-600 bg-white">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        <Layers className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-500" />
                        <span>No records logged in {activeTab === 'IN' ? 'ProductIn' : 'ProductOut'} matching filters.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const details = products.find(p => p.ProductCode === log.ProductCode);

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition">
                          <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                            {log.ProductCode}
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">
                            {details ? details.ProductName : <span className="text-rose-500 font-bold italic">Unknown product</span>}
                            {details && (
                              <span className="block text-[9.5px] text-slate-400 font-normal">
                                Division: {details.Category}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-slate-900 font-bold">
                            {log.Quantity}
                          </td>
                          <td className="px-5 py-3.5 font-mono font-semibold">
                            {formatFRW(log.UnitPrice)}
                          </td>
                          <td className={`px-5 py-3.5 font-mono font-bold ${
                            activeTab === 'IN' ? 'text-amber-600' : 'text-emerald-600'
                          }`}>
                            {formatFRW(log.TotalPrice)}
                          </td>
                          <td className="px-5 py-3.5 text-[10px] text-slate-400 font-mono">
                            {new Date(log.DateTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                            <span className="block text-[9px] text-slate-300 font-normal">
                              {new Date(log.DateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() => handleDeleteLog(log.id, activeTab)}
                              className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-md transition"
                              title="Delete ledger transaction"
                              id={`delete-tx-${log.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
