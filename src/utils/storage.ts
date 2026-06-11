import { Shopkeeper, Product, ProductIn, ProductOut } from '../types';

// Pre-seeded Default Data for XY Shop (Kigali, Kicukiro District)
const DEFAULT_SHOPKEEPERS: Shopkeeper[] = [
  {
    ShopkeeperId: 'SK001',
    UserName: 'admin',
    PasswordHash: 'password123', // Clean, user-friendly default password as requested
  },
  {
    ShopkeeperId: 'SK002',
    UserName: 'keza_shop',
    PasswordHash: 'keza2026',
  }
];

const DEFAULT_PRODUCTS: Product[] = [
  { ProductCode: 'SH001', ProductName: 'Nike Air Max Kigali Edition', Category: 'Shoes', CreatedAt: '2026-06-01T08:00:00Z' },
  { ProductCode: 'SH002', ProductName: 'Italian Leather Men Loafers', Category: 'Shoes', CreatedAt: '2026-06-02T09:30:00Z' },
  { ProductCode: 'SH003', ProductName: 'High-Top Canvas Sneakers', Category: 'Shoes', CreatedAt: '2026-06-02T10:15:00Z' },
  { ProductCode: 'CL001', ProductName: 'Ankara Floral Print Dress', Category: 'Clothes', CreatedAt: '2026-06-03T11:00:00Z' },
  { ProductCode: 'CL002', ProductName: 'Rwanda Heritage Cotton Hoodie', Category: 'Clothes', CreatedAt: '2026-06-03T14:20:00Z' },
  { ProductCode: 'CL003', ProductName: 'Slim-Fit Modern Khakis', Category: 'Clothes', CreatedAt: '2026-06-04T12:05:00Z' },
];

const DEFAULT_PRODUCT_IN: ProductIn[] = [
  { id: 'IN001', ProductCode: 'SH001', DateTime: '2026-06-03T09:00:00Z', Quantity: 50, UnitPrice: 35000, TotalPrice: 1750000 },
  { id: 'IN002', ProductCode: 'SH002', DateTime: '2026-06-03T10:30:00Z', Quantity: 30, UnitPrice: 45000, TotalPrice: 1350000 },
  { id: 'IN003', ProductCode: 'CL001', DateTime: '2026-06-04T08:15:00Z', Quantity: 80, UnitPrice: 18000, TotalPrice: 1440000 },
  { id: 'IN004', ProductCode: 'CL002', DateTime: '2026-06-05T14:00:00Z', Quantity: 40, UnitPrice: 25000, TotalPrice: 1000000 },
  { id: 'IN005', ProductCode: 'SH003', DateTime: '2026-06-06T11:30:00Z', Quantity: 60, UnitPrice: 15000, TotalPrice: 900000 },
  { id: 'IN006', ProductCode: 'CL003', DateTime: '2026-06-07T09:45:00Z', Quantity: 100, UnitPrice: 12000, TotalPrice: 1200000 },
];

const DEFAULT_PRODUCT_OUT: ProductOut[] = [
  { id: 'OUT001', ProductCode: 'SH001', DateTime: '2026-06-04T16:00:00Z', Quantity: 5, UnitPrice: 42000, TotalPrice: 210000 },
  { id: 'OUT002', ProductCode: 'SH002', DateTime: '2026-06-04T17:30:00Z', Quantity: 3, UnitPrice: 55000, TotalPrice: 165000 },
  { id: 'OUT003', ProductCode: 'CL001', DateTime: '2026-06-05T11:00:00Z', Quantity: 12, UnitPrice: 24000, TotalPrice: 288000 },
  { id: 'OUT004', ProductCode: 'CL002', DateTime: '2026-06-06T15:20:00Z', Quantity: 8, UnitPrice: 32000, TotalPrice: 256000 },
  { id: 'OUT005', ProductCode: 'SH001', DateTime: '2026-06-07T10:00:00Z', Quantity: 10, UnitPrice: 42000, TotalPrice: 420000 },
  { id: 'OUT006', ProductCode: 'SH003', DateTime: '2026-06-08T14:10:00Z', Quantity: 15, UnitPrice: 22000, TotalPrice: 330000 },
  { id: 'OUT007', ProductCode: 'CL003', DateTime: '2026-06-09T16:45:00Z', Quantity: 22, UnitPrice: 18000, TotalPrice: 396000 },
];

const STORAGE_KEYS = {
  SHOPKEEPERS: 'xy_shop_keepers',
  PRODUCTS: 'xy_shop_products',
  PRODUCT_IN: 'xy_shop_product_in',
  PRODUCT_OUT: 'xy_shop_product_out',
};

export class XYShopDB {
  static init() {
    if (!localStorage.getItem(STORAGE_KEYS.SHOPKEEPERS)) {
      localStorage.setItem(STORAGE_KEYS.SHOPKEEPERS, JSON.stringify(DEFAULT_SHOPKEEPERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCT_IN)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCT_IN, JSON.stringify(DEFAULT_PRODUCT_IN));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCT_OUT)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCT_OUT, JSON.stringify(DEFAULT_PRODUCT_OUT));
    }
  }

  // SHOPKEEPERS API
  static getShopkeepers(): Shopkeeper[] {
    this.init();
    const data = localStorage.getItem(STORAGE_KEYS.SHOPKEEPERS);
    return data ? JSON.parse(data) : [];
  }

  static addShopkeeper(shopkeeper: Shopkeeper) {
    const s = this.getShopkeepers();
    s.push(shopkeeper);
    localStorage.setItem(STORAGE_KEYS.SHOPKEEPERS, JSON.stringify(s));
  }

  // PRODUCTS API
  static getProducts(): Product[] {
    this.init();
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  }

  static saveProducts(products: Product[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  // PRODUCT IN API
  static getProductIn(): ProductIn[] {
    this.init();
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCT_IN);
    return data ? JSON.parse(data) : [];
  }

  static saveProductIn(transactions: ProductIn[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCT_IN, JSON.stringify(transactions));
  }

  // PRODUCT OUT API
  static getProductOut(): ProductOut[] {
    this.init();
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCT_OUT);
    return data ? JSON.parse(data) : [];
  }

  static saveProductOut(transactions: ProductOut[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCT_OUT, JSON.stringify(transactions));
  }

  // FULL DATABASE RESET (Optional system tool helper)
  static resetToDefault() {
    localStorage.setItem(STORAGE_KEYS.SHOPKEEPERS, JSON.stringify(DEFAULT_SHOPKEEPERS));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.PRODUCT_IN, JSON.stringify(DEFAULT_PRODUCT_IN));
    localStorage.setItem(STORAGE_KEYS.PRODUCT_OUT, JSON.stringify(DEFAULT_PRODUCT_OUT));
  }
}
