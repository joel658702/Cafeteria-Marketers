/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FormulaItem {
  ingredientId: string;
  ingredientName: string;
  amount: number; // Amount needed per 10 units (or per batch / single unit). Let's make it per unit or batch. A single unit of bread might need e.g., 0.1 Kg (100g) of flour. Per unit is very solid and clear.
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  minStock: number;
  maxStock: number;
  category: 'Panes' | 'Dulces' | 'Bebidas' | 'Especiales' | 'Materias Primas' | 'Insumos';
  image: string;
  rotation: 'Alta' | 'Media' | 'Baja';
  formula?: FormulaItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Ingredient {
  id: string;
  name: string;
  currentKgs: number;
  minKgs: number;
  maxKgs: number;
  unit: string;
  status: 'Crítico' | 'Advertencia' | 'Óptimo';
}

export interface InvimaCheck {
  id: string;
  category: 'Higiene' | 'Almacenamiento' | 'Temperatura' | 'Documentación';
  metric: string;
  status: 'Cumple' | 'No Cumple' | 'N/A';
  obs: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  itemsName: string;
  type: 'Venta' | 'Compra';
  amount: number;
  paymentMethod?: 'Efectivo' | 'Tarjeta' | 'Transferencia';
}

export interface OvenTelemetry {
  id: string;
  name: string;
  temperature: number;
  targetTemp: number;
  humidity: number;
  status: 'Precalentando' | 'Horneando' | 'Inactivo' | 'Enfriando';
  timerSeconds?: number;
}

export interface Supplier {
  id: string;
  name: string;
  nit: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface PendingOrder {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  qty: number;
  timestamp: string;
}

