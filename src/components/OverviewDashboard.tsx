import React from 'react';
import { Product, ProductIn, ProductOut } from '../types';
import { 
  PlusCircle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Package, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp,
  MapPin,
  Clock
} from 'lucide-react';

interface OverviewDashboardProps {
  products: Product[];
  productIn: ProductIn[];
  productOut: ProductOut[];
  shopkeeperName: string;
}

export default function OverviewDashboard({ 
  products, 
  productIn, 
  productOut, 
  shopkeeperName 
}: OverviewDashboardProps) {

  // Currency Formatter
  const formatFRW = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'RWF',
      minimumFractionDigits: 0
    }).format(value).replace('RWF', 'FRW');
  };

  // 1. Total Products Count
  const totalProducts = products.length;

  // 2. Total Inbound (Quantity and Value)
  const totalInQty = productIn.reduce((sum, item) => sum + item.Quantity, 0);
  const totalInValue = productIn.reduce((sum, item) => sum + item.TotalPrice, 0);

  // 3. Total Outbound (Quantity and Value)
  const totalOutQty = productOut.reduce((sum, item) => sum + item.Quantity, 0);
  const totalOutValue = productOut.reduce((sum, item) => sum + item.TotalPrice, 0);

  // 4. Current Stock Estimate
  const currentStockEstimated = totalInQty - totalOutQty;

  // 5. Category counts
  const shoesCount = products.filter(p => p.Category === 'Shoes').length;
  const clothesCount = products.filter(p => p.Category === 'Clothes').length;

  // Recent transactions combined & sorted by date (newest first)
  const recentTransactions = [
    ...productIn.map(i => ({ ...i, type: 'IN', details: products.find(p => p.ProductCode === i.ProductCode) })),
    ...productOut.map(o => ({ ...o, type: 'OUT', details: products.find(p => p.ProductCode === o.ProductCode) }))
  ].sort((a,b) => new Date(b.DateTime).getTime() - new Date(a.DateTime).getTime())
   .slice(0, 5);

  // Simple dynamic SVG bar chart calculations
  // We plot Stock-In vs Stock-Out values for the past 6 simulated days
  const last6Days = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last6Days.map(dateStr => {
    const ins = productIn
      .filter(item => item.DateTime.startsWith(dateStr))
      .reduce((sum, item) => sum + item.TotalPrice, 0);
    const outs = productOut
      .filter(item => item.DateTime.startsWith(dateStr))
      .reduce((sum, item) => sum + item.TotalPrice, 0);
    
    // Label as Month-Day (e.g., Jun 9)
    const dateObj = new Date(dateStr);
    const lbl = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return { label: lbl, ins, outs };
  });

  const maxVal = Math.max(...chartData.flatMap(d => [d.ins, d.outs]), 100000); // base threshold to prevent division by zero

  return (
    <div className="space-y-6" id="dashboard-tab">
      
      {/* Greetings Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 w-60 h-60 bg-emerald-500/5 rounded-full blur-2xl -z-10" />
        
        <div>
          <div className="flex items-center gap-2 text-indigo-400 mb-1.5 font-semibold text-xs uppercase tracking-wider">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <MapPin className="w-3.5 h-3.5 inline" />
            K Kigali Central Ledger &bull; Kicukiro Branch
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Muraho, {shopkeeperName}!
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            Welcome to the stock management panel of <span className="text-white font-semibold">XY Shop</span>. Track shoes and clothing inventory flow, input logs, and audit financial reports.
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 font-mono text-xs flex flex-col gap-1 shrink-0">
          <div className="text-slate-400 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Authorized: {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="text-slate-400">
            <span>Terminal Port:</span> <span className="text-indigo-300">Live Web App</span>
          </div>
          <div className="text-emerald-400 font-bold flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            Secure Session Active
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="kpi-grid">
        
        {/* Total Registered Products */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:shadow transition-all duration-200 flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Products Leveled</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">{totalProducts}</span>
            <span className="text-[11px] text-slate-400 mt-1 block font-medium">
              {shoesCount} Shoes &bull; {clothesCount} Clothes
            </span>
          </div>
        </div>

        {/* Total Estimated Stock Units */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:shadow transition-all duration-200 flex items-start gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl border border-teal-100">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">On-Hand Estimate</span>
            <span className={`text-2xl font-bold mt-1 block ${currentStockEstimated < 10 ? 'text-amber-600' : 'text-slate-900'}`}>
              {currentStockEstimated} units
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block font-medium">
              In Flow: {totalInQty} | Out: {totalOutQty}
            </span>
          </div>
        </div>

        {/* Total Stock Inbound Value */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:shadow transition-all duration-200 flex items-start gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Stock-In Cost</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block truncate max-w-[180px]" title={formatFRW(totalInValue)}>
              {formatFRW(totalInValue)}
            </span>
            <span className="text-[11px] text-rose-500 mt-1 block font-semibold flex items-center gap-0.5">
              Cumulative Expense
            </span>
          </div>
        </div>

        {/* Total Revenue Generated */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm hover:shadow transition-all duration-200 flex items-start gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Stock-Out Ledger</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block truncate max-w-[180px]" title={formatFRW(totalOutValue)}>
              {formatFRW(totalOutValue)}
            </span>
            <span className="text-[11px] text-emerald-600 mt-1 block font-semibold flex items-center gap-0.5">
              Accumulated Sales
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Analytical Visualizers & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SVG Flow Activity Chart (Left 7-columns) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">6-Day Transaction Flow</h3>
              <p className="text-xs text-slate-500">Inventory expenditures versus retail sales volumes</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded" /> Inbound Cost
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded" /> Outbound Sale
              </span>
            </div>
          </div>

          {/* SVG Chart Layout */}
          <div className="h-64 relative flex items-end justify-between px-2 pt-4 border-b border-slate-200 pb-1 w-full" id="svg-analytics-chart">
            
            {/* Displaying horizontal scale markers */}
            <div className="absolute top-4 left-0 right-0 border-t border-dashed border-slate-100" />
            <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-slate-100" />
            <div className="absolute top-[80%] left-0 right-0 border-t border-dashed border-slate-200/40" />

            {chartData.map((d, index) => {
              // Calculate percent heights safely
              const inHeight = maxVal > 0 ? (d.ins / maxVal) * 100 : 0;
              const outHeight = maxVal > 0 ? (d.outs / maxVal) * 100 : 0;

              return (
                <div key={index} className="flex flex-col items-center flex-1 group relative z-10 mx-1">
                  
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-12 bg-slate-900 text-white rounded p-2 text-[10px] pointer-events-none transition-opacity duration-200 flex flex-col gap-0.5 whitespace-nowrap shadow-md font-mono z-30">
                    <span className="text-amber-400 font-bold">In: {formatFRW(d.ins)}</span>
                    <span className="text-emerald-400 font-bold">Out: {formatFRW(d.outs)}</span>
                  </div>

                  {/* Dual Bar stack container */}
                  <div className="flex items-end justify-center gap-1 w-12 h-44">
                    {/* Inbound Bar */}
                    <div 
                      style={{ height: `${Math.max(inHeight, 3)}%` }} 
                      className={`w-4 bg-gradient-to-t from-amber-500 to-amber-400 rounded-t-sm transition-all duration-500 group-hover:brightness-105 ${d.ins > 0 ? 'opacity-100' : 'opacity-20'}`}
                    />
                    {/* Outbound Bar */}
                    <div 
                      style={{ height: `${Math.max(outHeight, 3)}%` }} 
                      className={`w-4 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-sm transition-all duration-500 group-hover:brightness-105 ${d.outs > 0 ? 'opacity-100' : 'opacity-20'}`}
                    />
                  </div>

                  {/* Labelling */}
                  <span className="text-[10px] text-slate-500 font-bold mt-2 font-mono select-none">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Quick Stats Helper footer */}
          <div className="mt-4 flex justify-between text-xs text-slate-400 font-medium font-mono pt-1">
            <span>Peak Activity: {formatFRW(maxVal)}</span>
            <span>Total Value Trace: {formatFRW(totalInValue + totalOutValue)}</span>
          </div>

        </div>

        {/* Recent Activity Mini Log (Right 5-columns) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">Recent Stock Operations</h3>
            <p className="text-xs text-slate-500">Review the last 5 registered ledger records</p>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-64 pr-1" id="recent-actions">
            {recentTransactions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 text-slate-400">
                <Clock className="w-10 h-10 mb-2 opacity-30 text-slate-500" />
                <span className="text-xs font-medium">No transactions recorded yet.</span>
              </div>
            ) : (
              recentTransactions.map((tx, idx) => (
                <div 
                  key={tx.id || idx} 
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    {tx.type === 'IN' ? (
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
                        <ArrowDownLeft className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    )}
                    <div>
                      <span className="text-slate-900 font-bold text-xs font-mono block">
                        {tx.ProductCode}
                      </span>
                      <span className="text-slate-500 text-[11px] block truncate max-w-[160px] font-medium">
                        {tx.details?.ProductName || 'Deleted item'}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                        {new Date(tx.DateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(tx.DateTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-slate-900 font-bold text-xs block">
                      {tx.type === 'IN' ? '+' : '-'}{tx.Quantity} pcs
                    </span>
                    <span className="text-slate-400 text-[10px] block font-mono">
                      @ {formatFRW(tx.UnitPrice)}
                    </span>
                    <span className={`text-[10px] font-bold block mt-0.5 ${tx.type === 'IN' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {formatFRW(tx.TotalPrice)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Category distribution panels */}
      <div className="bg-slate-100/50 border border-slate-200/60 rounded-xl p-5" id="stock-category-ratios">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Product Category Ratio</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-800">
              <span>Shoes Category Range ({shoesCount} active catalog items)</span>
              <span>{totalProducts > 0 ? Math.round((shoesCount / totalProducts) * 100) : 0}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-550" 
                style={{ width: `${totalProducts > 0 ? (shoesCount / totalProducts) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-800">
              <span>Clothes Category Range ({clothesCount} active catalog items)</span>
              <span>{totalProducts > 0 ? Math.round((clothesCount / totalProducts) * 100) : 0}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-teal-500 h-full rounded-full transition-all duration-550" 
                style={{ width: `${totalProducts > 0 ? (clothesCount / totalProducts) * 100 : 0}%` }}
              />
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
