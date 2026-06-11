import React, { useState, useEffect } from 'react';
import { Shopkeeper, Product, ProductIn, ProductOut } from './types';
import { XYShopDB } from './utils/storage';
import LoginScreen from './components/LoginScreen';
import OverviewDashboard from './components/OverviewDashboard';
import ProductManagement from './components/ProductManagement';
import TransactionRecorder from './components/TransactionRecorder';
import ReportGenerator from './components/ReportGenerator';
import DatabaseSchemaView from './components/DatabaseSchemaView';
import { 
  Store, 
  LogOut, 
  LayoutDashboard, 
  Barcode, 
  ScrollText, 
  LineChart, 
  Database, 
  MapPin, 
  UserCheck,
  RefreshCw
} from 'lucide-react';

type Section = 'overview' | 'products' | 'transactions' | 'reports' | 'schema';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeShopkeeper, setActiveShopkeeper] = useState<Shopkeeper | null>(null);

  // Core Relational Tables State
  const [products, setProducts] = useState<Product[]>([]);
  const [productIn, setProductIn] = useState<ProductIn[]>([]);
  const [productOut, setProductOut] = useState<ProductOut[]>([]);

  // Navigation state
  const [activeSection, setActiveSection] = useState<Section>('overview');

  // Trigger once on initialization to set up local seed data
  useEffect(() => {
    XYShopDB.init();
    refreshLocalData();
  }, []);

  const refreshLocalData = () => {
    setProducts(XYShopDB.getProducts());
    setProductIn(XYShopDB.getProductIn());
    setProductOut(XYShopDB.getProductOut());
  };

  const handleLoginSuccess = (shopkeeper: Shopkeeper) => {
    setActiveShopkeeper(shopkeeper);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setActiveShopkeeper(null);
    setIsLoggedIn(false);
    setActiveSection('overview');
  };

  // State mutators synchronized to local storage
  const handleProductsUpdate = (newList: Product[]) => {
    XYShopDB.saveProducts(newList);
    setProducts(newList);
  };

  const handleProductInUpdate = (newList: ProductIn[]) => {
    XYShopDB.saveProductIn(newList);
    setProductIn(newList);
  };

  const handleProductOutUpdate = (newList: ProductOut[]) => {
    XYShopDB.saveProductOut(newList);
    setProductOut(newList);
  };

  const resetAllDataToDefault = () => {
    if (window.confirm('Are you sure you want to reset all products, transaction ledgers, and accounts back to factory Kigali seeds? All your custom records will be deleted.')) {
      XYShopDB.resetToDefault();
      refreshLocalData();
      alert('Local database seeded successfully with raw values!');
    }
  };

  if (!isLoggedIn) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row" id="app-layout">
      
      {/* Dynamic Desktop Sidebar Panel */}
      <aside className="w-full md:w-64 bg-slate-950 text-white flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-slate-800" id="app-sidebar">
        {/* Branding header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
              <Store className="w-5 h-5" id="sidebar-logo" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">XY Shop Kigali</h2>
              <span className="text-[10px] text-slate-400 font-mono">Stock Manager v1.2</span>
            </div>
          </div>
        </div>

        {/* User profile widget */}
        <div className="p-4 bg-slate-900/60 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-slate-800 text-indigo-400 rounded-full">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-widest">Active Operator</span>
            <span className="text-xs font-bold text-slate-200 block truncate" title={activeShopkeeper?.UserName}>
              @{activeShopkeeper?.UserName}
            </span>
            <span className="text-[9px] text-teal-400 font-mono flex items-center gap-1 mt-0.5 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Kicukiro Staff
            </span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="p-4 flex-1 space-y-1" id="sidebar-nav">
          <button
            onClick={() => setActiveSection('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSection === 'overview'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="nav-overview"
          >
            <LayoutDashboard className="w-4 h-4" />
            Control Dashboard
          </button>

          <button
            onClick={() => setActiveSection('products')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSection === 'products'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="nav-products"
          >
            <Barcode className="w-4 h-4" />
            Product Catalogue
          </button>

          <button
            onClick={() => setActiveSection('transactions')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSection === 'transactions'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="nav-transactions"
          >
            <ScrollText className="w-4 h-4" />
            Inbound/Outbound Logs
          </button>

          <button
            onClick={() => setActiveSection('reports')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSection === 'reports'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="nav-reports"
          >
            <LineChart className="w-4 h-4" />
            Financial Audit Reports
          </button>

          <button
            onClick={() => setActiveSection('schema')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeSection === 'schema'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
            id="nav-schema"
          >
            <Database className="w-4 h-4" />
            XY_Shop DB Schema
          </button>
        </nav>

        {/* Global actions and signoff */}
        <div className="p-4 border-t border-slate-900 space-y-2">
          {/* Diagnostic reset tool */}
          <button
            onClick={resetAllDataToDefault}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[10px] font-bold text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition cursor-pointer font-mono"
            id="reset-db-btn"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset DB to Seeds
          </button>

          {/* Secure Session Sign out */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold text-slate-300 hover:text-white bg-rose-950/40 hover:bg-rose-900 border border-rose-900/30 rounded-lg transition cursor-pointer"
            id="logout-btn"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            Close Session (Sign Out)
          </button>
        </div>
      </aside>

      {/* Main Screen canvas wrapper */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-hidden" id="main-content-canvas">
        
        {/* Dynamic section injection */}
        {activeSection === 'overview' && (
          <OverviewDashboard
            products={products}
            productIn={productIn}
            productOut={productOut}
            shopkeeperName={activeShopkeeper?.UserName || 'Shopkeeper'}
          />
        )}

        {activeSection === 'products' && (
          <ProductManagement
            products={products}
            productIn={productIn}
            productOut={productOut}
            onProductsUpdate={handleProductsUpdate}
          />
        )}

        {activeSection === 'transactions' && (
          <TransactionRecorder
            products={products}
            productIn={productIn}
            productOut={productOut}
            onProductInUpdate={handleProductInUpdate}
            onProductOutUpdate={handleProductOutUpdate}
          />
        )}

        {activeSection === 'reports' && (
          <ReportGenerator
            products={products}
            productIn={productIn}
            productOut={productOut}
          />
        )}

        {activeSection === 'schema' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <h1 className="text-lg font-bold text-slate-900">Database Schema Architectural Proof</h1>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                This client-side implementation of the <strong>XY_Shop</strong> database model strictly mirrors the tables and relationships designed by the Database Designer hired by XY Shop. Relations are protected at the application layer via custom physical integrity blocks (e.g. blocking cascade parent deletes, auto-compiling TotalPrice, and enforcing stock outflow balances).
              </p>
            </div>
            <DatabaseSchemaView />
          </div>
        )}
        
      </main>

    </div>
  );
}
