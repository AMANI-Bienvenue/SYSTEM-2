/**
 * XY Shop Stock Manager Types
 * Based on the hired database design for XY_Shop database in Kigali City, Kicukiro District.
 */

export interface Shopkeeper {
  ShopkeeperId: string; // Primary Key
  UserName: string;
  PasswordHash: string; // Plaintext or simple hash for local storage
}

export interface Product {
  ProductCode: string; // Primary Key (e.g., 'SH001', 'CL002')
  ProductName: string; // e.g., 'Nike Sneakers', 'Ankara Shirt'
  Category: 'Shoes' | 'Clothes'; // Extenders for better UI sorting, though database table only strictly requires ProductCode & ProductName
  CreatedAt: string;
}

export interface ProductIn {
  id: string; // Unique row ID for React safety
  ProductCode: string; // Foreign Key to Product
  DateTime: string; // ISO String or Date
  Quantity: number;
  UnitPrice: number; // in FRW
  TotalPrice: number; // Quantity * UnitPrice
}

export interface ProductOut {
  id: string; // Unique row ID for React safety
  ProductCode: string; // Foreign Key to Product
  DateTime: string; // ISO String or Date
  Quantity: number;
  UnitPrice: number; // in FRW
  TotalPrice: number; // Quantity * UnitPrice
}

export interface TransactionSummary {
  date: string;
  stockInValue: number;
  stockOutValue: number;
  stockInQty: number;
  stockOutQty: number;
}
