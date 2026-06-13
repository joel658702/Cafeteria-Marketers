import { supabase } from '../lib/supabase';
import { Product, Ingredient, InvimaCheck, OvenTelemetry, Transaction, Supplier, PendingOrder } from '../types';
import { mockSuppliers, mockIngredients, mockProducts, mockFormulas, mockImages, mockTransactions } from '../data/mockData';
import { INITIAL_CHECKLIST } from '../data/products';

// Products
export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase.from('productos_terminados').select('*');
  
  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching products, using local fallback:', error);
    // Use the 20 exact mock products with exact schema mapped
    return mockProducts.map(p => ({
      ...p,
      image: mockImages[p.id] || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
      formula: mockFormulas[p.id] || []
    })) as Product[];
  }

  // Database to Frontend Mapping
  return data.map((p: any) => {
    const pId = p.id || p.ID;
    return {
      id: pId,
      name: p.nombre || p.Nombre,
      price: p.precio_venta || p.Precio_Venta,
      stock: p.stock || 0,
      minStock: p.min_stock || 10,
      maxStock: p.max_stock || 100, 
      category: p.categoria || p.Categoria,
      image: mockImages[pId] || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
      rotation: p.rotation || 'Media',
      formula: mockFormulas[pId] || []
    };
  });
}

// Ingredients
export async function getIngredients(): Promise<Ingredient[]> {
  const { data, error } = await supabase.from('materias_primas').select('*');
  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching ingredients:', error);
    return mockIngredients.map(i => ({ ...i, status: 'Óptimo' })) as Ingredient[];
  }
  return data.map((i: any) => ({
    id: i.id || i.ID,
    name: i.nombre || i.Nombre,
    currentKgs: i.stock_actual || i.Stock_Actual,
    minKgs: i.min_kgs || 10,
    maxKgs: i.max_kgs || 1000,
    unit: i.unidad_medida || i.Unidad_Medida,
    status: 'Óptimo',
    cost: (mockIngredients.find(m => m.id === (i.id || i.ID)) as any)?.cost || 0
  }));
}

// Ovens
export async function getOvens(): Promise<OvenTelemetry[]> {
  const { data, error } = await supabase.from('oven_telemetry').select('*');
  if (error) {
    console.error('Error fetching ovens:', error);
    return [];
  }
  return data.map((o: any) => ({
    id: o.id,
    name: o.name,
    temperature: o.temperature,
    targetTemp: o.target_temp,
    humidity: o.humidity,
    status: o.status,
    timerSeconds: o.timer_seconds,
  }));
}

// Invima Checks
export async function getInvimaChecks(): Promise<InvimaCheck[]> {
  // Always use local initial checklist to ensure new INVIMA standards are met,
  // bypassing the outdated supabase DB structure.
  return INITIAL_CHECKLIST as InvimaCheck[];
}

// Transactions
export async function getTransactions(): Promise<Transaction[]> {
  // Bypass supabase entirely for now to prevent outdated "Hoy" transactions 
  // from ruining the daily profit metrics.
  return mockTransactions as Transaction[];
}

// Suppliers
export async function getSuppliers(): Promise<Supplier[]> {
  const { data, error } = await supabase.from('proveedores').select('*');
  if (error || !data || data.length === 0) {
    if (error) console.error('Error fetching suppliers:', error);
    return mockSuppliers as Supplier[];
  }
  return data.map((s: any) => ({
    id: s.id || s.ID,
    name: s.nombre_empresa || s.Nombre_Empresa,
    nit: s.nit || s.Categoria_Suministro, 
    phone: s.telefono || s.Telefono,
    email: s.email || s.Email,
    address: s.address,
  }));
}

// Pending Orders
export async function getPendingOrders(): Promise<PendingOrder[]> {
  const { data, error } = await supabase.from('pending_orders').select(`
    id,
    product_id,
    qty,
    timestamp,
    products ( name, image )
  `);
  if (error) {
    console.error('Error fetching pending orders:', error);
    return [];
  }
  return data.map((o: any) => ({
    id: o.id,
    productId: o.product_id,
    qty: o.qty,
    timestamp: o.timestamp,
    productName: o.products?.name,
    productImage: o.products?.image,
  }));
}

// RPC Calls
export async function processSale(transactionId: string, itemsName: string, amount: number, paymentMethod: string, cartItems: any[]) {
  const { error } = await supabase.rpc('process_pos_sale', {
    p_transaction_id: transactionId,
    p_items_name: itemsName,
    p_amount: amount,
    p_payment_method: paymentMethod,
    p_cart_items: cartItems,
  });
  if (error) throw error;
}

export async function produceBatch(productId: string, qty: number, orderId: string) {
  const { error } = await supabase.rpc('produce_product_batch', {
    p_product_id: productId,
    p_qty: qty,
    p_order_id: orderId,
  });
  if (error) throw error;
}

export async function updateProductStock(id: string, newStock: number) {
  const { error } = await supabase.from('products').update({ stock: newStock }).eq('id', id);
  if (error) throw error;
}

export async function updateIngredientStock(id: string, newCurrentKgs: number, newStatus: string) {
  const { error } = await supabase.from('ingredients').update({ 
    current_kgs: newCurrentKgs, 
    status: newStatus 
  }).eq('id', id);
  if (error) throw error;
}

export async function updateProductLimits(id: string, minLimit: number, maxLimit: number) {
  const { error } = await supabase.from('products').update({ min_stock: minLimit, max_stock: maxLimit }).eq('id', id);
  if (error) throw error;
}

export async function updateIngredientLimits(id: string, minLimit: number, maxLimit: number, status: string) {
  const { error } = await supabase.from('ingredients').update({ min_kgs: minLimit, max_kgs: maxLimit, status }).eq('id', id);
  if (error) throw error;
}

export async function createProduct(product: Partial<Product>) {
  const { error } = await supabase.from('products').insert({
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    min_stock: product.minStock,
    max_stock: product.maxStock,
    category: product.category,
    image: product.image,
    rotation: product.rotation,
  });
  if (error) throw error;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function createTransaction(tx: Transaction) {
  const { error } = await supabase.from('transactions').insert({
    id: tx.id,
    timestamp: tx.timestamp,
    items_name: tx.itemsName,
    type: tx.type,
    amount: tx.amount,
    payment_method: tx.paymentMethod,
  });
  if (error) throw error;
}

export async function createSupplier(sup: Supplier) {
  const { error } = await supabase.from('suppliers').insert({
    id: sup.id,
    name: sup.name,
    nit: sup.nit,
    phone: sup.phone,
    email: sup.email,
    address: sup.address,
  });
  if (error) throw error;
}

export async function deletePendingOrder(id: string) {
  const { error } = await supabase.from('pending_orders').delete().eq('id', id);
  if (error) throw error;
}

export async function updateOvenStatus(id: string, status: string, timerSeconds: number) {
  const { error } = await supabase.from('oven_telemetry').update({ status, timer_seconds: timerSeconds }).eq('id', id);
  if (error) throw error;
}

export async function updateInvimaStatus(id: string, status: string) {
  const { error } = await supabase.from('invima_checks').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function updateInvimaObs(id: string, obs: string) {
  const { error } = await supabase.from('invima_checks').update({ obs }).eq('id', id);
  if (error) throw error;
}

