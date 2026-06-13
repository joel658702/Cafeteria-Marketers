/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBasket, 
  Coins, 
  CheckCircle,
  Clock,
  Sparkles,
  Award
} from 'lucide-react';
import { Product, CartItem } from '../types';

interface CajaProps {
  products: Product[];
  cart: CartItem[];
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onProcessSale: (paymentMethod: 'Efectivo' | 'Tarjeta') => void;
  successMessage: string | null;
  setSuccessMessage: (msg: string | null) => void;
  onUndoSale: () => void;
}

export default function Caja({
  products,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onClearCart,
  onProcessSale,
  successMessage,
  setSuccessMessage,
  onUndoSale
}: CajaProps) {
  const [filterCategory, setFilterCategory] = useState<'Todas' | 'Panes' | 'Dulces' | 'Bebidas' | 'Especiales'>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Tax and calculation configuration (Colombian custom IVA 19% included in price)
  const TAX_RATE = 0.19;
  
  const total = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const subtotal = total / (1 + TAX_RATE);
  const tax = total - subtotal;

  // Filter products based on search and category
  const filteredProducts = products.filter(p => {
    const matchesCategory = filterCategory === 'Todas' || p.category === filterCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort: High translation items first (hierarchy recommendation)
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (a.rotation === 'Alta' && b.rotation !== 'Alta') return -1;
    if (a.rotation !== 'Alta' && b.rotation === 'Alta') return 1;
    return 0; // maintain original or name sorting
  });

  // Hotkey simulation or quick amount suggestion
  const [cashGiven, setCashGiven] = useState<string>('');

  const cashNum = parseFloat(cashGiven);
  const suggestedChange = (!isNaN(cashNum) && cashNum >= total) ? cashNum - total : null;

  const calculateChange = (val: string) => {
    setCashGiven(val);
  };

  const handleCheckout = (method: 'Efectivo' | 'Tarjeta') => {
    if (cart.length === 0) return;
    onProcessSale(method);
    setCashGiven('');
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-stone-100" id="POS-workspace-container">
      {/* Product Grid Panel (Left 60%) */}
      <section className="flex-grow flex flex-col overflow-hidden p-6 gap-6 min-w-0" id="POS-products-panel">
        
        {/* Top filter and search bar - High contrast */}
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-4 rounded-2xl shadow-bold border-2 border-stone-800">
          
          {/* Touch-Friendly Categorization buttons */}
          <div className="flex gap-2 overflow-x-auto w-full sm:w-auto scrollbar-hide py-1">
            {(['Todas', 'Panes', 'Dulces', 'Bebidas', 'Especiales'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-3 rounded-xl font-bold font-mono text-xs uppercase tracking-wider transition-all whitespace-nowrap whitespace-nowrap active:scale-95 ${
                  filterCategory === cat
                    ? 'bg-amber-600 text-stone-950 border-2 border-amber-400 font-black shadow-md'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border-2 border-transparent'
                }`}
                style={{ minHeight: '44px' }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Large high-legibility Search Bar */}
          <div className="relative w-full sm:flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500">
              <Search className="w-5 h-5 stroke-[2.5]" />
            </span>
            <input
              type="text"
              placeholder="Buscar productos por nombre o código (e.g. Pan de Bono)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-stone-50 hover:bg-stone-100/50 focus:bg-white border-2 border-stone-300 focus:border-amber-600 focus:ring-0 focus:outline-none rounded-2xl font-bold text-stone-900 placeholder-stone-500 font-mono text-sm"
              style={{ minHeight: '48px' }}
            />
          </div>
        </div>

        {/* Dynamic Multi-column Product Display list */}
        <div className="flex-1 overflow-y-auto no-scrollbar" id="POS-product-list">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {sortedProducts.map(p => {
              const isCritic = p.stock <= (p.minStock ?? 5);
              const isLowStock = p.stock <= (p.minStock ?? 5) * 1.5;
              const inCart = cart.find(ci => ci.product.id === p.id);
              
              let stockLabelColor = "bg-green-600 border-green-400 text-white";
              if (isCritic) {
                stockLabelColor = "bg-red-600 border-red-400 text-white";
              } else if (isLowStock) {
                stockLabelColor = "bg-amber-500 border-amber-300 text-stone-950";
              }

              return (
                <div
                  key={p.id}
                  onClick={() => p.stock > 0 && onAddToCart(p.id)}
                  className={`relative group bg-white border-2 rounded-2xl overflow-hidden shadow-bold transition-all select-none cursor-pointer p-1.5 active:scale-95 ${
                    p.stock === 0 ? 'opacity-40 border-stone-300' :
                    inCart ? 'border-amber-600 ring-4 ring-amber-600/20' : 'border-stone-800 hover:border-amber-600'
                  }`}
                  id={`product-card-${p.id}`}
                >
                  {/* High Quality Image Container */}
                  <div className="h-44 rounded-xl overflow-hidden relative bg-stone-100">
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    
                    {/* Stock status indicator pill */}
                    <div className={`absolute top-2.5 right-2.5 px-3 py-1.5 rounded-xl border-2 font-black font-mono text-[10px] tracking-wide shadow-md ${stockLabelColor}`}>
                      {p.stock === 0 ? 'SIN EXISTENCIA' : `STOCK: ${p.stock}`}
                    </div>

                    {/* High rotation tag badge */}
                    {p.rotation === 'Alta' && (
                      <div className="absolute top-2.5 left-2.5 bg-stone-900 border-2 border-amber-400 text-amber-400 px-3 py-1.5 rounded-xl font-black font-mono text-[9px] flex items-center gap-1 shadow-md">
                        <Award className="w-3.5 h-3.5" />
                        ROTACIÓN S+
                      </div>
                    )}

                    {/* In cart count badge */}
                    {inCart && (
                      <div className="absolute bottom-2.5 right-2.5 bg-amber-600 border-2 border-amber-400 text-stone-950 px-3.5 py-1 rounded-xl font-black font-mono text-sm shadow-md">
                        {inCart.quantity} Agregados
                      </div>
                    )}
                  </div>

                  {/* Body details */}
                  <div className="p-3 pt-4">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-extrabold text-stone-950 text-base leading-snug truncate">
                        {p.name}
                      </h4>
                      <span className="text-xs font-mono font-bold text-stone-400">ID: {p.id}</span>
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      {/* Generous layout price */}
                      <span className="text-2xl font-black font-mono text-amber-700 leading-none">
                        ${p.price.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">
                        {p.category}
                      </span>
                    </div>
                  </div>

                  {p.stock === 0 && (
                    <div className="absolute inset-0 bg-stone-100/60 flex items-center justify-center font-black text-red-700 text-lg uppercase tracking-wider select-none font-mono">
                      Agotado
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </section>

      {/* Persistent Lateral Checkout/Cart Sidebar (Right 40%) */}
      <aside className="w-96 bg-white border-l-2 border-stone-850 flex flex-col shadow-bold flex-shrink-0" id="POS-cart-sidebar">
        
        {/* Cart Title */}
        <div className="p-4 bg-stone-900 text-white flex justify-between items-center border-b">
          <div className="flex items-center gap-2">
            <ShoppingBasket className="w-6 h-6 stroke-[2.5]" />
            <h3 className="font-extrabold font-mono tracking-tight uppercase text-sm">
              Pedido del Operador
            </h3>
          </div>
          {cart.length > 0 && (
            <button
              onClick={onClearCart}
              className="text-red-500 stroke-[2.5] hover:text-red-400 font-bold font-mono text-xs uppercase flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" /> Vaciar
            </button>
          )}
        </div>

        {/* Scrollable list of items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" id="POS-cart-items-list">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-stone-400 text-center space-y-4">
              <div className="w-16 h-16 bg-stone-100 border-2 border-stone-200 rounded-full flex items-center justify-center">
                <ShoppingBasket className="w-8 h-8 text-stone-400 stroke-[2.5]" />
              </div>
              <div>
                <p className="font-bold text-stone-800">Caja vacía</p>
                <p className="text-xs text-stone-500 max-w-xs mt-1">
                  Ingrese mercadería presionando los paneles de alta rotación para procesar la venta.
                </p>
              </div>
            </div>
          ) : (
            cart.map(item => (
              <div
                key={item.product.id}
                className="p-3 bg-stone-50 rounded-2xl border-2 border-stone-200 flex items-center gap-3 shadow-sm select-none"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-12 h-12 rounded-xl object-cover border border-stone-300 flex-shrink-0"
                />

                <div className="flex-grow min-w-0">
                  <p className="font-extrabold text-stone-950 text-xs truncate leading-tight">
                    {item.product.name}
                  </p>
                  <p className="font-bold font-mono text-amber-700 text-xs mt-1">
                    ${item.product.price.toFixed(2)} x {item.quantity} = ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                {/* Touch Fat-finger Friendly Counter controls */}
                <div className="flex items-center gap-1.5 bg-white border border-stone-300 rounded-xl p-1 shrink-0 flex-shrink-0">
                  <button
                    onClick={() => onUpdateCartQty(item.product.id, -1)}
                    className="w-9 h-9 bg-stone-100 active:bg-stone-200 border border-stone-300 hover:border-stone-400 hover:text-stone-950 rounded-lg flex items-center justify-center text-stone-600"
                    style={{ minHeight: '36px', minWidth: '36px' }}
                  >
                    <Minus className="w-4 h-4 stroke-[2.5]" />
                  </button>
                  <span className="w-7 text-center font-extrabold font-mono text-stone-950 text-sm">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onUpdateCartQty(item.product.id, 1)}
                    className="w-9 h-9 bg-stone-100 active:bg-stone-200 border border-stone-300 hover:border-stone-400 hover:text-stone-950 rounded-lg flex items-center justify-center text-stone-600"
                    style={{ minHeight: '36px', minWidth: '36px' }}
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Change / Cash register calculation helper (for flour environment cash transactions) */}
        {cart.length > 0 && (
          <div className="p-4 bg-stone-50 border-t-2 border-stone-300 space-y-3">
            <h4 className="text-xs uppercase font-black text-stone-500 font-mono tracking-wider flex items-center gap-1">
              <Coins className="w-4 h-4 text-amber-600" />
              Calculadora de Cambio (Efectivo)
            </h4>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[10px] text-stone-500 font-bold font-mono">Efectivo Recibido</label>
                <input
                  type="number"
                  placeholder="$0.00"
                  value={cashGiven}
                  onChange={(e) => calculateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white border-2 border-stone-300 focus:border-amber-600 rounded-xl font-mono text-sm font-bold text-stone-950"
                  style={{ minHeight: '38px' }}
                />
              </div>

              <div className="bg-white border rounded-xl p-2 h-14 flex flex-col justify-center text-center">
                <span className="text-[9px] uppercase text-stone-400 font-mono font-bold leading-none">Cambio a Entregar</span>
                <span className="text-base font-black font-mono text-stone-950 mt-1">
                  {suggestedChange !== null ? `$${suggestedChange.toFixed(2)}` : 'INGRESE DINERO'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Summary Block */}
        <div className="bg-stone-950 text-white p-5 space-y-4" id="POS-summary-checkout">
          <div className="space-y-1 text-sm font-mono text-stone-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-500 font-bold mb-2">
              <span>IVA (19% Incluido)</span>
              <span className="font-mono">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-100 font-black text-2xl mt-4 pt-4 border-t border-stone-800">
              <span>Total a Cobrar</span>
              <span className="font-mono text-amber-400">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout triggers - fat finger friendly */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleCheckout('Efectivo')}
              disabled={cart.length === 0}
              className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-black tracking-wide py-4.5 rounded-xl transition-all active:scale-95 flex flex-col items-center justify-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
              style={{ minHeight: '56px' }}
            >
              <Coins className="w-5 h-5" />
              <span className="text-xs uppercase font-mono tracking-wider font-extrabold">Efectivo</span>
            </button>

            <button
              onClick={() => handleCheckout('Tarjeta')}
              disabled={cart.length === 0}
              className="bg-stone-800 hover:bg-stone-700 text-amber-400 font-black tracking-wide py-4.5 rounded-xl border-2 border-stone-700 transition-all active:scale-95 flex flex-col items-center justify-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
              style={{ minHeight: '56px' }}
            >
              <Coins className="w-5 h-5" />
              <span className="text-xs uppercase font-mono tracking-wider font-extrabold">Tarjeta / POS</span>
            </button>
          </div>
        </div>

      </aside>

      {/* Sale complete overlay */}
      {successMessage && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 text-center border-4 border-amber-600 shadow-giant max-w-md w-full">
            <div className="w-20 h-20 bg-green-100 border-2 border-green-400 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 stroke-[2.5]" />
            </div>
            
            <h3 className="text-2xl font-black text-stone-950 tracking-tight font-mono uppercase">
              Venta Exitosa
            </h3>
            
            <p className="text-stone-600 text-sm mt-3 leading-relaxed">
              {successMessage}
            </p>

            <div className="bg-stone-100 p-4 border rounded-2xl my-4 text-left font-mono text-xs text-stone-500">
              <div className="flex justify-between">
                <span>Total Facturado:</span>
                <span className="font-bold text-stone-900">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Caja Sincronizada:</span>
                <span className="font-bold text-stone-900">SÍ (ONLINE)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                onClick={() => onUndoSale()}
                className="w-full bg-stone-200 hover:bg-stone-300 text-stone-700 font-heavy border-2 border-transparent py-3.5 rounded-xl font-bold tracking-wider uppercase text-sm"
                style={{ minHeight: '48px' }}
              >
                Deshacer Venta
              </button>
              <button
                onClick={() => {
                  setSuccessMessage(null);
                  onClearCart();
                }}
                className="w-full bg-amber-600 hover:bg-stone-900 hover:text-white text-stone-950 font-heavy border-2 border-amber-400 py-3.5 rounded-xl font-bold tracking-wider uppercase text-sm"
                style={{ minHeight: '48px' }}
              >
                Nueva Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
