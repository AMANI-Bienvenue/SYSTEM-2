import React, { useState, useMemo } from 'react';
import { Product, ProductIn, ProductOut } from '../types';
import { 
  FileText, 
  Printer, 
  Calendar, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  ClipboardCheck, 
  Store,
  MapPin,
  RefreshCw
} from 'lucide-react';

interface ReportGeneratorProps {
  products: Product[];
  productIn: ProductIn[];
  productOut: ProductOut[];
}

type ReportRange = 'Today' | 'Weekly' | 'Monthly' | 'AllTime' | 'Custom';

export default function ReportGenerator({
  products,
  productIn,
  productOut
}: ReportGeneratorProps) {
  const [range, setRange] = useState<ReportRange>('AllTime');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isPrintMode, setIsPrintMode] = useState(false);

  // Currency utility
  const formatFRW = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'RWF',
      minimumFractionDigits: 0
    }).format(value).replace('RWF', 'FRW');
  };

  // 1. Date Bounds calculation
  const rangeBounds = useMemo(() => {
    const end = new Date();
    const start = new Date();

    switch (range) {
      case 'Today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'Weekly':
        start.setDate(end.getDate() - 7);
        break;
      case 'Monthly':
        start.setDate(end.getDate() - 30);
        break;
      case 'Custom':
        return {
          start: customStartDate ? new Date(customStartDate) : new Date(0),
          end: customEndDate ? new Date(customEndDate) : new Date()
        };
      case 'AllTime':
      default:
        return { start: new Date(0), end: new Date() };
    }

    return { start, end };
  }, [range, customStartDate, customEndDate]);

  // 2. Filter transactions based on date bounds
  const filteredIn = useMemo(() => {
    return productIn.filter(item => {
      const dt = new Date(item.DateTime);
      return dt >= rangeBounds.start && dt <= rangeBounds.end;
    });
  }, [productIn, rangeBounds]);

  const filteredOut = useMemo(() => {
    return productOut.filter(item => {
      const dt = new Date(item.DateTime);
      return dt >= rangeBounds.start && dt <= rangeBounds.end;
    });
  }, [productOut, rangeBounds]);

  // 3. Compute Aggregated metrics for each product
  const productAggregations = useMemo(() => {
    return products.map(p => {
      // Stock added count in this window
      const qtyAdded = filteredIn
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);

      const valueAdded = filteredIn
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.TotalPrice, 0);

      // Stock sold count in this window
      const qtySold = filteredOut
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);

      const valueSold = filteredOut
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.TotalPrice, 0);

      // Historical/Overall metrics to calculate absolute physical inventory
      const totalHistoricallyAdded = productIn
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);

      const totalHistoricallySold = productOut
        .filter(item => item.ProductCode === p.ProductCode)
        .reduce((sum, item) => sum + item.Quantity, 0);

      const currentAvailableBalance = totalHistoricallyAdded - totalHistoricallySold;

      // Approximate standard valuation (average cost of purchase, fallback to 1000 if no entries)
      const purchaseLogs = productIn.filter(item => item.ProductCode === p.ProductCode);
      const avgCost = purchaseLogs.length > 0 
        ? purchaseLogs.reduce((sum, item) => sum + item.UnitPrice, 0) / purchaseLogs.length
        : 0;

      const currentStockValuation = currentAvailableBalance * avgCost;

      return {
        product: p,
        qtyAdded,
        valueAdded,
        qtySold,
        valueSold,
        currentAvailableBalance,
        avgCost,
        currentStockValuation
      };
    });
  }, [products, filteredIn, filteredOut, productIn, productOut]);

  // 4. Cumulative calculations
  const summaryMetrics = useMemo(() => {
    const totalCost = filteredIn.reduce((sum, i) => sum + i.TotalPrice, 0);
    const totalSales = filteredOut.reduce((sum, o) => sum + o.TotalPrice, 0);
    const totalItemsIn = filteredIn.reduce((sum, i) => sum + i.Quantity, 0);
    const totalItemsOut = filteredOut.reduce((sum, o) => sum + o.Quantity, 0);
    
    // Total physical store valuation right now
    const storeValuationTotal = productAggregations.reduce((sum, i) => sum + i.currentStockValuation, 0);
    const netCashFlowDifference = totalSales - totalCost;

    return {
      totalCost,
      totalSales,
      totalItemsIn,
      totalItemsOut,
      storeValuationTotal,
      netCashFlowDifference
    };
  }, [filteredIn, filteredOut, productAggregations]);

  // Simple print toggle browser window trick or simulated fullscreen layout
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`space-y-6 ${isPrintMode ? 'bg-white p-8 absolute inset-0 z-50 text-slate-900 border-0' : ''}`} id="reporting-panel">
      
      {/* Hide controls on mock printing screen */}
      {!isPrintMode ? (
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-950 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600 animate-pulse" />
                Ledger Stock & Financial Query Report
              </h2>
              <p className="text-xs text-slate-500">Aggregate product balances, stock-in costs, and total sales revenues.</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPrintMode(true)}
                className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 text-xs flex items-center gap-1.5 cursor-pointer transition shadow-xs"
                id="print-preview-trigger-btn"
              >
                <ClipboardCheck className="w-4 h-4" />
                Print-Ready View
              </button>
            </div>
          </div>

          {/* Date range filter options */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-2">
              Report Scale:
            </span>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {(['Today', 'Weekly', 'Monthly', 'AllTime', 'Custom'] as ReportRange[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-bold rounded ${
                    range === r
                      ? 'bg-white text-slate-900 shadow-sm shadow-slate-900/10'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  id={`range-selector-${r}`}
                >
                  {r === 'AllTime' ? 'All Ledger' : r === 'Weekly' ? 'Weekly (7d)' : r === 'Monthly' ? 'Monthly (30d)' : r}
                </button>
              ))}
            </div>

            {/* Custom picker options */}
            {range === 'Custom' && (
              <div className="flex items-center gap-2 ml-4 animate-fade-in bg-slate-50 p-2.5 rounded-lg border border-slate-200" id="custom-dates-picker">
                <Calendar className="w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="rounded border border-slate-300 py-1 px-1.5 text-xs font-semibold focus:outline-indigo-500 focus:ring-0 font-mono"
                  id="report-start-date"
                />
                <span className="text-slate-400 text-xs">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="rounded border border-slate-300 py-1 px-1.5 text-xs font-semibold focus:outline-indigo-500 focus:ring-0 font-mono"
                  id="report-end-date"
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Print mode header */
        <div className="flex justify-between items-center bg-slate-100 p-4 rounded-xl border border-slate-300 mb-6" id="print-mode-panel">
          <div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded inline-block mb-1 font-mono">
              PREVIEW PRINT-READY REPORT
            </span>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Press "Print Now" to launch system print service, or click "Return" to return to standard management screens.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg text-xs hover:bg-indigo-700 flex items-center gap-1.5 transition shadow cursor-pointer"
              id="system-print-btn"
            >
              <Printer className="w-4 h-4" />
              Print Now
            </button>
            <button
              onClick={() => setIsPrintMode(false)}
              className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg text-xs hover:bg-slate-800 transition cursor-pointer"
              id="exit-print-btn"
            >
              Return to Ledger
            </button>
          </div>
        </div>
      )}

      {/* Main Report Document canvas */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6" id="report-printable-area">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-6 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-slate-900 text-white rounded-xl">
              <Store className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-950 font-sans tracking-tight uppercase">XY Shop Kigali</h2>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                Kicukiro District, Kigali City Sales Ledger
              </p>
              <p className="text-[10px] text-indigo-600 font-mono mt-0.5 font-bold">
                ESTABLISHED SCHEMATIC DATABASE DB: XY_Shop
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right font-mono text-xs text-slate-500 space-y-1">
            <div className="font-bold text-slate-900">LEDGER AUDIT REPORT</div>
            <div>Report Filter: <strong className="text-indigo-600">{range === 'AllTime' ? 'Full Historical Ledger' : range}</strong></div>
            <div>Generated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
            {range === 'Custom' && (
              <div className="text-[10.5px] font-semibold text-indigo-500">
                Bounds: {rangeBounds.start.toLocaleDateString()} - {rangeBounds.end.toLocaleDateString()}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Financial Flow Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="report-kpis">
          
          {/* Stock In cost within filter window */}
          <div className="p-4 rounded-xl border border-slate-200/80 bg-stone-50">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block">
              Cumulative Procurement Cost (ProductIn)
            </span>
            <span className="text-lg font-bold text-stone-900 mt-1 block">
              {formatFRW(summaryMetrics.totalCost)}
            </span>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-amber-600 font-semibold">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{summaryMetrics.totalItemsIn} Units Purchased</span>
            </div>
          </div>

          {/* Stock Out sale sales within filter window */}
          <div className="p-4 rounded-xl border border-slate-200/80 bg-stone-50">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block">
              Cumulative Sales Revenues (ProductOut)
            </span>
            <span className="text-lg font-bold text-stone-900 mt-1 block">
              {formatFRW(summaryMetrics.totalSales)}
            </span>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{summaryMetrics.totalItemsOut} Units Dispatched</span>
            </div>
          </div>

          {/* Estimated absolute net profit differences within window */}
          <div className="p-4 rounded-xl border border-slate-200/80 bg-indigo-50/40 border-indigo-100">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">
              Net Capital Flow Difference
            </span>
            <span className={`text-lg font-bold block mt-1 ${summaryMetrics.netCashFlowDifference >= 0 ? 'text-indigo-800' : 'text-rose-700'}`}>
              {summaryMetrics.netCashFlowDifference >= 0 ? '+' : ''}{formatFRW(summaryMetrics.netCashFlowDifference)}
            </span>
            <div className="mt-2.5 text-xs font-semibold text-indigo-600 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Sales Minus Procurement Costs</span>
            </div>
          </div>

        </div>

        {/* 1st Report Section: Detailed Stock Balance metrics */}
        <div id="report-section-inventory-balances" className="space-y-3">
          <div className="flex items-center gap-2 border-b border-stone-200 pb-1.5">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              1. Physical Stock Balance & Valuation Ledger
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs font-medium text-slate-700">
              <thead className="bg-slate-100 font-bold">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-slate-800">ProductCode (PK)</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800">Product Name</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800">Class</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800 text-center">Procured (In)</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800 text-center">Dispatched (Out)</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800 text-center">Available Stock</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800">Standard Cost Unit</th>
                  <th scope="col" className="px-4 py-2.5 text-slate-800 text-right">Value Asset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {productAggregations.map(({ product, qtyAdded, qtySold, currentAvailableBalance, avgCost, currentStockValuation }) => (
                  <tr key={product.ProductCode} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{product.ProductCode}</td>
                    <td className="px-4 py-3 text-slate-800">{product.ProductName}</td>
                    <td className="px-4 py-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        product.Category === 'Shoes' ? 'bg-indigo-50 text-indigo-700' : 'bg-teal-50 text-teal-700'
                      }`}>
                        {product.Category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-center font-bold text-amber-600">+{qtyAdded}</td>
                    <td className="px-4 py-3 font-mono text-center font-bold text-emerald-600">-{qtySold}</td>
                    <td className={`px-4 py-3 font-mono text-center font-bold ${
                      currentAvailableBalance < 5 ? 'text-amber-600 bg-amber-500/5' : 'text-slate-900'
                    }`}>
                      {currentAvailableBalance} pcs
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">{formatFRW(avgCost)}</td>
                    <td className="px-4 py-3 font-mono text-right font-bold text-slate-900">{formatFRW(currentStockValuation)}</td>
                  </tr>
                ))}

                {/* Total Store assets values footer */}
                <tr className="bg-slate-50/60 font-bold border-t border-slate-200">
                  <td colSpan={5} className="px-4 py-3 text-slate-900 text-right">
                    CONSOLIDATED INVENTORY VALUATION:
                  </td>
                  <td className="px-4 py-3 font-mono text-indigo-700 text-center">
                    {productAggregations.reduce((sum, item) => sum + item.currentAvailableBalance, 0)} pcs
                  </td>
                  <td className="px-4 py-3 text-slate-400">Total Asset Worth</td>
                  <td className="px-4 py-3 font-mono text-indigo-700 text-right text-sm">
                    {formatFRW(summaryMetrics.storeValuationTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2nd Report Section: Financial Volume of Purchases/Sales */}
        <div id="report-section-financial-volumes" className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 border-b border-stone-200 pb-1.5">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              2. Transaction Flow Activity Audit Log
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Purchases log column */}
            <div className="space-y-2 border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] text-amber-700 bg-amber-50 font-bold py-0.5 px-2 rounded-full font-mono uppercase tracking-widest inline-block">
                ProductIn Ledger Logs ({filteredIn.length} entries)
              </span>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 font-mono text-[10.5px]">
                {filteredIn.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">No stock imports recorded in this window.</div>
                ) : (
                  filteredIn.map((item, idx) => (
                    <div key={item.id} className="flex justify-between py-1 border-b border-dashed border-slate-100">
                      <span>{item.ProductCode} ({item.Quantity} units)</span>
                      <span className="font-bold text-amber-700">{formatFRW(item.TotalPrice)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sales log column */}
            <div className="space-y-2 border border-slate-200 rounded-lg p-3">
              <span className="text-[10px] text-emerald-700 bg-emerald-50 font-bold py-0.5 px-2 rounded-full font-mono uppercase tracking-widest inline-block">
                ProductOut Ledger Logs ({filteredOut.length} entries)
              </span>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 font-mono text-[10.5px]">
                {filteredOut.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">No retail sales recorded in this window.</div>
                ) : (
                  filteredOut.map((item, idx) => (
                    <div key={item.id} className="flex justify-between py-1 border-b border-dashed border-slate-100">
                      <span>{item.ProductCode} ({item.Quantity} sold)</span>
                      <span className="font-bold text-emerald-700">{formatFRW(item.TotalPrice)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Security and Approval footer signature */}
        <div className="grid grid-cols-2 gap-4 pt-12 border-t border-slate-200/80 text-center font-serif text-[11px] text-slate-600 max-w-sm sm:max-w-md mx-auto sm:mx-0">
          <div>
            <div className="h-10 border-b border-dashed border-slate-400 mx-6 mb-2" />
            <div className="font-mono text-[9px] uppercase tracking-widest">Shopkeeper Signature</div>
            <div className="text-[10px] font-sans font-semibold text-slate-700 mt-0.5">XY Shop Administrator</div>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-slate-400 mx-6 mb-2" />
            <div className="font-mono text-[9px] uppercase tracking-widest">Internal Control Audit</div>
            <div className="text-[10px] font-sans font-semibold text-slate-700 mt-0.5">K Kigali Auditor Sign off</div>
          </div>
        </div>

      </div>

    </div>
  );
}
