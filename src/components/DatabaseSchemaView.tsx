import React from 'react';
import { Database, Key, TableProperties, ArrowRight } from 'lucide-react';

interface TableField {
  name: string;
  type: string;
  key?: 'PK' | 'FK';
  ref?: string;
  notes?: string;
}

export default function DatabaseSchemaView() {
  const schema = [
    {
      name: 'Shopkeeper',
      description: 'Credentials for system authentication',
      fields: [
        { name: 'ShopkeeperId', type: 'VARCHAR(50)', key: 'PK', notes: 'Unique ID' },
        { name: 'UserName', type: 'VARCHAR(100)', notes: 'Unique nickname' },
        { name: 'Password', type: 'VARCHAR(255)', notes: 'Plain or hashed password' },
      ] as TableField[],
    },
    {
      name: 'Product',
      description: 'Master list of shoes and clothes',
      fields: [
        { name: 'ProductCode', type: 'VARCHAR(50)', key: 'PK', notes: 'Shoes (SH) or Clothes (CL)' },
        { name: 'ProductName', type: 'VARCHAR(255)', notes: 'Item label' },
      ] as TableField[],
    },
    {
      name: 'ProductIn',
      description: 'Supplier stock-in logs (Inventory purchases)',
      fields: [
        { name: 'ProductCode', type: 'VARCHAR(50)', key: 'FK', ref: 'Product.ProductCode', notes: 'Item ref' },
        { name: 'DateTime', type: 'TIMESTAMP', notes: 'Purchase date & time' },
        { name: 'Quantity', type: 'INTEGER', notes: 'Count received' },
        { name: 'UnitPrice', type: 'DECIMAL(12,2)', notes: 'Price per item in FRW' },
        { name: 'TotalPrice', type: 'DECIMAL(12,2)', notes: 'Qty * UnitPrice' },
      ] as TableField[],
    },
    {
      name: 'ProductOut',
      description: 'Customer stock-out logs (Point of Sales)',
      fields: [
        { name: 'ProductCode', type: 'VARCHAR(50)', key: 'FK', ref: 'Product.ProductCode', notes: 'Item ref' },
        { name: 'DateTime', type: 'TIMESTAMP', notes: 'Sale date & time' },
        { name: 'Quantity', type: 'INTEGER', notes: 'Count sold' },
        { name: 'UnitPrice', type: 'DECIMAL(12,2)', notes: 'Selling price in FRW' },
        { name: 'TotalPrice', type: 'DECIMAL(12,2)', notes: 'Qty * UnitPrice' },
      ] as TableField[],
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-300 shadow-xl overflow-hidden" id="schema-viewer">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6">
        <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg">
          <Database className="w-6 h-6" id="db-icon" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white font-sans tracking-tight">Database Schema: XY_Shop</h3>
          <p className="text-xs text-slate-400 font-mono">Designed by Consultant Database Designer</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="schema-grid">
        {schema.map((table) => (
          <div 
            key={table.name} 
            className="bg-slate-950 border border-slate-800/80 rounded-lg p-4 hover:border-indigo-500/50 transition-all duration-300"
            id={`schema-table-${table.name}`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="font-mono text-indigo-400 font-bold flex items-center gap-1.5 text-sm">
                <TableProperties className="w-4 h-4 text-indigo-500" />
                {table.name}
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-400 py-0.5 px-2 rounded-full font-mono">
                Table
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-3 ml-5 italic">{table.description}</p>

            <div className="space-y-1 bg-slate-900/40 p-2 rounded border border-slate-800/60 font-mono text-xs">
              {table.fields.map((field) => (
                <div 
                  key={field.name} 
                  className="flex items-center justify-between py-1 px-1.5 hover:bg-slate-800/50 rounded transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    {field.key === 'PK' && (
                      <Key className="w-3 h-3 text-amber-400 shrink-0" title="Primary Key" />
                    )}
                    {field.key === 'FK' && (
                      <Key className="w-3 h-3 text-teal-400 shrink-0 rotate-90" title="Foreign Key" />
                    )}
                    {!field.key && <span className="w-3 inline-block shrink-0" />}
                    <span className="text-slate-200 font-medium group-hover:text-white transition-colors">
                      {field.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <span className="text-[11px] text-slate-500">{field.type}</span>
                    {field.key && (
                      <span className={`text-[9px] font-bold px-1 rounded ${
                        field.key === 'PK' ? 'bg-amber-400/10 text-amber-400' : 'bg-teal-400/10 text-teal-400'
                      }`}>
                        {field.key}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Relations helper */}
            {table.fields.some(f => f.key === 'FK') && (
              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-teal-400 font-mono bg-teal-950/20 py-1 px-2.5 rounded border border-teal-900/30">
                <ArrowRight className="w-3 h-3 text-teal-400 shrink-0" />
                <span>Relationship: ProductCode ➔ Product.ProductCode</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 p-3.5 bg-slate-950/50 border border-slate-800 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="text-xs text-slate-400">
          <span className="font-bold text-indigo-400">Security & Integrity Alert:</span> This applet enforces all database triggers locally. You cannot delete a product if it has stock-in/out records. TotalPrices are always autocalculated to preserve math fidelity.
        </div>
        <div className="flex gap-2">
          <span className="flex items-center gap-1 text-[10px] text-amber-400 font-mono bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" />
            PK: Primary Key
          </span>
          <span className="flex items-center gap-1 text-[10px] text-teal-400 font-mono bg-teal-400/5 px-2 py-0.5 rounded border border-teal-400/20">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse inline-block" />
            FK: Foreign Key
          </span>
        </div>
      </div>
    </div>
  );
}
