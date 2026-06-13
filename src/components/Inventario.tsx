/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Edit3, 
  SlidersHorizontal,
  Trash2, 
  AlertTriangle, 
  RefreshCw, 
  CircleDot, 
  CheckCircle,
  HelpCircle,
  ChevronRight,
  PlusCircle,
  History,
  Info
} from 'lucide-react';
import { Product, Ingredient } from '../types';

interface InventarioProps {
  products: Product[];
  ingredients: Ingredient[];
  onAdjustStock: (productId: string, delta: number) => void;
  onAddProduct: (prod: Omit<Product, 'id'>) => void;
  onDeleteProduct: (productId: string) => void;
  onRegisterAdjustment: (adj: {
    productName: string;
    type: 'Entrada' | 'Salida';
    causal: string;
    qty: number;
  }) => void;
  onUpdateLimits: (id: string, minLimit: number, maxLimit: number) => void;
  recentAdjustments: {
    timestamp: string;
    productName: string;
    type: 'Entrada' | 'Salida';
    causal: string;
    qty: number;
  }[];
}

export default function Inventario({
  products,
  ingredients,
  onAdjustStock,
  onAddProduct,
  onDeleteProduct,
  onRegisterAdjustment,
  onUpdateLimits,
  recentAdjustments
}: InventarioProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas las Categorías');
  const [inventoryTab, setInventoryTab] = useState<'terminado' | 'insumos'>('terminado');

  // Threshold / Alert edit states
  const [editingLimitsItemId, setEditingLimitsItemId] = useState<string | null>(null);
  const [editMinVal, setEditMinVal] = useState<string>('');
  const [editMaxVal, setEditMaxVal] = useState<string>('');
  const [editItemName, setEditItemName] = useState<string>('');

  const [adjustProductIdx, setAdjustProductIdx] = useState<string>('');
  const [adjustType, setAdjustType] = useState<'Entrada' | 'Salida'>('Entrada');
  const [adjustCausal, setAdjustCausal] = useState('Merma');
  const [adjustQty, setAdjustQty] = useState<string>('');

  // Add Product modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<'Panes' | 'Dulces' | 'Bebidas' | 'Especiales' | 'Materias Primas' | 'Insumos'>('Panes');
  const [newProdPrice, setNewProdPrice] = useState('1.50');
  const [newProdStock, setNewProdStock] = useState('20');
  const [newProdMin, setNewProdMin] = useState('5');
  const [newProdMax, setNewProdMax] = useState('50');

  const handleAdjustSubmit = () => {
    if (!adjustProductIdx || !adjustQty) return;
    const targetProduct = allItems.find(p => p.id === adjustProductIdx) || products[0];
    const qty = parseFloat(adjustQty);
    if (isNaN(qty)) return;

    onRegisterAdjustment({
      productName: targetProduct.name,
      type: adjustType,
      causal: adjustCausal,
      qty: qty
    });

    // Make live inventory adjustments 
    const delta = adjustType === 'Entrada' ? qty : -qty;
    onAdjustStock(targetProduct.id, delta);

    // Reset input fields
    setAdjustQty('');
    setAdjustProductIdx('');
  };

  const handleCreateProduct = () => {
    if (!newProdName) return;
    const maxVal = parseInt(newProdMax) || 30;
    const minVal = parseInt(newProdMin) || 5;
    onAddProduct({
      name: newProdName,
      category: newProdCategory,
      price: parseFloat(newProdPrice) || 1.00,
      stock: parseInt(newProdStock) || 0,
      minStock: minVal,
      maxStock: maxVal,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400',
      rotation: 'Media'
    });
    
    // Close modal
    setShowAddModal(false);
    setNewProdName('');
  };

  const handleSaveLimits = () => {
    if (!editingLimitsItemId) return;
    const minVal = parseFloat(editMinVal);
    const maxVal = parseFloat(editMaxVal);
    if (isNaN(minVal) || isNaN(maxVal) || minVal < 0 || maxVal < minVal) {
      alert("Los límites de stock ingresados no son válidos. El stock máximo debe ser mayor al límite mínimo y ambos deben ser positivos.");
      return;
    }
    onUpdateLimits(editingLimitsItemId, minVal, maxVal);
    setEditingLimitsItemId(null);
  };

  const handleOpenLimitEdit = (id: string, name: string, currentMin: number, currentMax: number) => {
    setEditingLimitsItemId(id);
    setEditItemName(name);
    setEditMinVal(String(currentMin));
    setEditMaxVal(String(currentMax));
  };

  const getIngredientCategory = (id: string): 'Materias Primas' | 'Insumos' => {
    return ['I-001', 'I-004', 'I-005', 'I-006'].includes(id) ? 'Materias Primas' : 'Insumos';
  };

  // Stats calculation
  const totalProductsCount = products.length + ingredients.length;
  const criticalProductsCount = 
    products.filter(p => p.stock <= (p.minStock ?? 5)).length + 
    ingredients.filter(i => i.currentKgs <= i.minKgs).length;
  const totalCategoriesCount = 6; 
  
  const rawValuation = ingredients.reduce((acc, ing) => {
    const cost = ing.id === 'I-001' ? 1.80 : ing.id === 'I-002' ? 3.50 : ing.id === 'I-003' ? 4.20 : 2.50;
    return acc + (cost * ing.currentKgs);
  }, 0);
  const totalValuation = products.reduce((acc, p) => acc + p.price * p.stock, 0) + rawValuation;

  // Map ingredients into generic Product interface items for direct display in the main inventory table if category matches
  const mappedIngredients: Product[] = ingredients.map(ing => {
    const category = getIngredientCategory(ing.id);
    let image = 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&q=80&w=400';
    if (ing.id === 'I-002') image = 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400';
    if (ing.id === 'I-003') image = 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=400';
    if (ing.id === 'I-004') image = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400';
    if (ing.id === 'I-005') image = 'https://images.unsplash.com/photo-1581798459219-318e76aecc7b?auto=format&fit=crop&q=80&w=400';
    if (ing.id === 'I-006') image = 'https://images.unsplash.com/photo-1613082265512-0920536c0b2f?auto=format&fit=crop&q=80&w=400';

    return {
      id: ing.id,
      name: ing.name,
      price: ing.id === 'I-001' ? 1.80 : ing.id === 'I-002' ? 3.50 : ing.id === 'I-003' ? 4.20 : 2.50,
      stock: Math.round(ing.currentKgs),
      minStock: ing.minKgs,
      maxStock: ing.maxKgs,
      category: category,
      image: image,
      rotation: 'Media'
    };
  });

  const allItems = [...products, ...mappedIngredients];

  // Filters for distinct panels
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'Todas las Categorías' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredIngredients = ingredients.filter(i => {
    const matchesCategory = selectedCategory === 'Todas las Categorías' || getIngredientCategory(i.id) === selectedCategory;
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || i.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  let quantityLabel = 'Cantidad (pz)';
  if (adjustProductIdx) {
    if (adjustProductIdx.startsWith('MP-') || adjustProductIdx.startsWith('I-')) {
      const ing = ingredients.find(i => i.id === adjustProductIdx);
      if (ing) {
        quantityLabel = `Cantidad (${ing.unit === 'gramos' ? 'g' : ing.unit === 'mililitros' ? 'ml' : 'unidades'})`;
      }
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-100 text-stone-900" id="inventory-workspace">
      
      {/* Page Header */}
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-stone-950 tracking-tight font-mono uppercase">
            Administración de Inventario
          </h2>
          <p className="text-sm text-stone-500">Gestione el stock, precios y categorías de sus productos horneados.</p>
        </div>
        <div className="bg-white border-2 border-stone-850 px-4 py-2 rounded-xl flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
          <span className="text-xs font-mono font-black text-stone-800 uppercase">Estación de Depósito</span>
        </div>
      </header>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border-2 border-stone-850 shadow-bold">
          <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-stone-500">Total Referencias</p>
          <p className="text-3xl font-black font-mono text-stone-950 mt-1">{totalProductsCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-red-600 shadow-bold border-l-8 flex justify-between items-center">
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-red-600">Stock Bajo</p>
            <p className="text-3xl font-black font-mono text-stone-950 mt-1">{criticalProductsCount}</p>
          </div>
          <AlertTriangle className="w-8 h-8 text-red-600 animate-pulse stroke-[2.5]" />
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-stone-850 shadow-bold">
          <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-stone-500">Categorías Activas</p>
          <p className="text-3xl font-black font-mono text-stone-950 mt-1">{totalCategoriesCount}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-stone-850 shadow-bold">
          <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-stone-500">Valorización Estimada</p>
          <p className="text-3xl font-black font-mono text-amber-700 mt-1">${totalValuation.toFixed(2)}</p>
        </div>
      </div>

      {/* Primary Catalog Management Panel */}
      <section className="bg-white rounded-2xl border-2 border-stone-800 shadow-bold overflow-hidden" id="primary-material-pt-catalog">
        
        {/* Segmented Tab Headers */}
        <div className="flex border-b-2 border-stone-800 bg-stone-50 p-1.5 gap-2">
          <button
            type="button"
            onClick={() => {
              setInventoryTab('terminado');
              setSelectedCategory('Todas las Categorías');
            }}
            className={`flex-1 text-center py-3 px-4 font-mono text-xs font-black uppercase rounded-xl tracking-wider transition-all border-2 ${
              inventoryTab === 'terminado'
                ? 'bg-amber-600 text-stone-950 border-stone-800 shadow-inner'
                : 'bg-transparent text-stone-500 hover:text-stone-900 border-transparent'
            }`}
            style={{ minHeight: '44px' }}
          >
            📦 Producto Terminado ({products.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setInventoryTab('insumos');
              setSelectedCategory('Todas las Categorías');
            }}
            className={`flex-1 text-center py-3 px-4 font-mono text-xs font-black uppercase rounded-xl tracking-wider transition-all border-2 ${
              inventoryTab === 'insumos'
                ? 'bg-amber-600 text-stone-950 border-stone-800 shadow-inner'
                : 'bg-transparent text-stone-500 hover:text-stone-900 border-transparent'
            }`}
            style={{ minHeight: '44px' }}
          >
            🌾 Materias Primas e Insumos ({ingredients.length})
          </button>
        </div>

        {/* Filters and trigger head */}
        <div className="p-4 bg-white border-b-2 border-stone-200 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:flex-1 max-w-2xl">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500">
                <Search className="w-5 h-5 stroke-[2.5]" />
              </span>
              <input
                type="text"
                placeholder={inventoryTab === 'terminado' ? "Buscar por ID o nombre de producto..." : "Buscar por ID o nombre de insumo..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-stone-300 focus:border-amber-600 rounded-xl font-bold font-mono text-stone-900 text-xs"
                style={{ minHeight: '44px' }}
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-white border-2 border-stone-300 rounded-xl font-mono text-xs font-bold focus:border-amber-600"
              style={{ minHeight: '44px' }}
            >
              <option value="Todas las Categorías">Todas las Categorías</option>
              {inventoryTab === 'terminado' ? (
                <>
                  <option value="Panes">Panes</option>
                  <option value="Dulces">Dulces</option>
                  <option value="Bebidas">Bebidas</option>
                  <option value="Especiales">Especiales</option>
                </>
              ) : (
                <>
                  <option value="Materias Primas">Materias Primas</option>
                  <option value="Insumos">Insumos</option>
                </>
              )}
            </select>
          </div>

          {inventoryTab === 'terminado' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="w-full md:w-auto bg-amber-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 text-stone-950 font-black tracking-wider py-3 px-6 rounded-xl border-2 border-amber-400 flex items-center justify-center gap-2 uppercase text-xs"
              style={{ minHeight: '44px' }}
              id="btn-add-product"
            >
              <PlusCircle className="w-5 h-5 stroke-[2.5]" />
              Añadir Producto
            </button>
          )}
        </div>

        {/* Dynamic Display Grid Table */}
        {inventoryTab === 'terminado' ? (
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-stone-100 text-stone-500 uppercase tracking-widest font-mono text-[10px] border-b">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Producto</th>
                  <th className="px-6 py-4">Categoría</th>
                  <th className="px-6 py-4 font-mono text-stone-600">Límites Mín/Máx</th>
                  <th className="px-6 py-4">Nivel de Stock</th>
                  <th className="px-6 py-4">Estado Alerta</th>
                  <th className="px-6 py-4 text-right">Precio Unitario</th>
                  <th className="px-6 py-4 text-center">Acciones Rápidas</th>
                  <th className="px-6 py-4 text-right">Gestión de Alertas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-bold">
                {filteredProducts.map(p => {
                  const minRule = p.minStock ?? 5;
                  const maxRule = p.maxStock ?? 20;
                  const stockPercent = (p.stock / maxRule) * 100;
                  
                  let stockBarColor = "bg-green-500";
                  let textStockColor = "text-stone-900";
                  let alertBadge = (
                    <span className="px-2.5 py-1 bg-green-50 border border-green-200 text-green-700 rounded-lg text-[9px] uppercase font-mono">
                      Óptimo
                    </span>
                  );

                  if (p.stock <= minRule) {
                    stockBarColor = "bg-red-655 animate-pulse";
                    textStockColor = "text-red-700 font-black";
                    alertBadge = (
                      <span className="px-2.5 py-1 bg-red-100 border border-red-300 text-red-700 rounded-lg text-[9px] uppercase font-mono flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3 h-3 text-red-600" />
                        Crítico
                      </span>
                    );
                  } else if (p.stock <= minRule * 1.5) {
                    stockBarColor = "bg-amber-500";
                    textStockColor = "text-amber-600";
                    alertBadge = (
                      <span className="px-2.5 py-1 bg-amber-50 border border-amber-300 text-amber-700 rounded-lg text-[9px] uppercase font-mono w-max">
                        Advertencia
                      </span>
                    );
                  }

                  return (
                    <tr key={p.id} className="hover:bg-amber-50/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-stone-500">{p.id}</td>
                      
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-stone-300 flex-shrink-0"
                          />
                          <div>
                            <p className="text-stone-950 font-extrabold text-[13px]">{p.name}</p>
                            <span className="text-[9px] text-stone-400 font-mono tracking-wider font-bold">
                              Rotación: {p.rotation}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-lg text-[9px] uppercase font-mono border">
                          {p.category}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div 
                          onClick={() => handleOpenLimitEdit(p.id, p.name, minRule, maxRule)}
                          className="flex items-center gap-1.5 text-[11px] font-mono hover:bg-amber-100/70 p-1.5 rounded-lg border border-transparent hover:border-amber-300 transition-all cursor-pointer select-none group w-max"
                          title="Click para ajustar mínimos y máximos"
                        >
                          <span className="text-stone-700">Mín: <b className="text-stone-950 bg-stone-100 group-hover:bg-white px-1.5 py-0.5 rounded border border-stone-200">{minRule}</b></span>
                          <span className="text-stone-300">|</span>
                          <span className="text-stone-700">Máx: <b className="text-stone-950 bg-stone-100 group-hover:bg-white px-1.5 py-0.5 rounded border border-stone-200">{maxRule}</b></span>
                          <Edit3 className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-700 transition-colors ml-1 stroke-[2.5]" />
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-stone-100 border rounded-full h-2.5 overflow-hidden flex-shrink-0">
                            <div 
                              className={`h-full rounded-full ${stockBarColor}`} 
                              style={{ width: `${Math.min(stockPercent, 100)}%` }}
                            />
                          </div>
                          <span className={`font-mono text-xs ${textStockColor} whitespace-nowrap`}>
                            {p.stock} / {maxRule} pz
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {alertBadge}
                      </td>

                      <td className="px-6 py-4 text-right font-mono text-sm text-stone-950">
                        ${p.price.toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onAdjustStock(p.id, 1)}
                            className="w-11 h-11 bg-white hover:bg-stone-900 hover:text-white hover:border-stone-900 border-2 border-stone-300 rounded-xl flex items-center justify-center transition-all cursor-pointer"
                            title="Aumentar Stock (+1)"
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            <Plus className="w-5 h-5 stroke-[2.5]" />
                          </button>
                          <button
                            onClick={() => p.stock > 0 && onAdjustStock(p.id, -1)}
                            className="w-11 h-11 bg-white hover:bg-stone-900 hover:text-white hover:border-stone-900 border-2 border-stone-300 rounded-xl flex items-center justify-center transition-all cursor-pointer disabled:opacity-30"
                            title="Quitar Stock (-1)"
                            disabled={p.stock === 0}
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            <Minus className="w-5 h-5 stroke-[2.5]" />
                          </button>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenLimitEdit(p.id, p.name, minRule, maxRule)}
                            className="p-2.5 text-stone-600 hover:bg-amber-600 hover:text-stone-950 hover:border-amber-450 rounded-xl border border-stone-300 transition-colors cursor-pointer"
                            title="Ajustar Alertas de Stock"
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            <SlidersHorizontal className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                            title="Eliminar Producto"
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-stone-100 text-stone-500 uppercase tracking-widest font-mono text-[10px] border-b">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Materia Prima / Insumo</th>
                  <th className="px-6 py-4">Categoría</th>
                  <th className="px-6 py-4 font-mono text-stone-600">Límites Mín/Máx</th>
                  <th className="px-6 py-4">Stock Disponible</th>
                  <th className="px-6 py-4">Estado Alerta</th>
                  <th className="px-6 py-4 text-center">Ajuste Rápido (Kg)</th>
                  <th className="px-6 py-4 text-right">Gestión de Alertas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-bold">
                {filteredIngredients.map(i => {
                  const category = getIngredientCategory(i.id);
                  const minRule = i.minKgs;
                  const maxRule = i.maxKgs;
                  const stockPercent = (i.currentKgs / maxRule) * 100;

                  let stockBarColor = "bg-green-500";
                  let textStockColor = "text-stone-900";
                  let alertBadge = (
                    <span className="px-2.5 py-1 bg-green-50 border border-green-200 text-green-700 rounded-lg text-[9px] uppercase font-mono">
                      Óptimo
                    </span>
                  );

                  if (i.currentKgs <= minRule) {
                    stockBarColor = "bg-red-655 animate-pulse";
                    textStockColor = "text-red-700 font-black";
                    alertBadge = (
                      <span className="px-2.5 py-1 bg-red-100 border border-red-300 text-red-700 rounded-lg text-[9px] uppercase font-mono flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3 h-3 text-red-605" />
                        Crítico
                      </span>
                    );
                  } else if (i.currentKgs <= minRule * 1.5) {
                    stockBarColor = "bg-amber-500";
                    textStockColor = "text-amber-600";
                    alertBadge = (
                      <span className="px-2.5 py-1 bg-amber-50 border border-amber-300 text-amber-700 rounded-lg text-[9px] uppercase font-mono w-max">
                        Advertencia
                      </span>
                    );
                  }

                  // Retrieve matching background image
                  let image = 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&q=80&w=400';
                  if (i.id === 'I-002') image = 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400';
                  if (i.id === 'I-003') image = 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=400';
                  if (i.id === 'I-004') image = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400';
                  if (i.id === 'I-005') image = 'https://images.unsplash.com/photo-1581798459219-318e76aecc7b?auto=format&fit=crop&q=80&w=400';
                  if (i.id === 'I-006') image = 'https://images.unsplash.com/photo-1613082265512-0920536c0b2f?auto=format&fit=crop&q=80&w=400';

                  return (
                    <tr key={i.id} className="hover:bg-amber-50/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-stone-500">{i.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={image}
                            alt={i.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-stone-300 flex-shrink-0"
                          />
                          <div>
                            <p className="text-stone-950 font-extrabold text-[13px]">{i.name}</p>
                            <span className="text-[9px] text-stone-400 font-mono tracking-wider font-bold">
                              Control de Pesos
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-900 rounded-lg text-[9px] uppercase font-mono border border-amber-200">
                          {category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div 
                          onClick={() => handleOpenLimitEdit(i.id, i.name, minRule, maxRule)}
                          className="flex items-center gap-1.5 text-[11px] font-mono hover:bg-amber-100/70 p-1.5 rounded-lg border border-transparent hover:border-amber-300 transition-all cursor-pointer select-none group w-max"
                          title="Click para ajustar mínimos y máximos"
                        >
                          <span className="text-stone-700">Mín: <b className="text-stone-955 bg-stone-100 group-hover:bg-white px-1.5 py-0.5 rounded border border-stone-200">{minRule} Kg</b></span>
                          <span className="text-stone-300">|</span>
                          <span className="text-stone-700">Máx: <b className="text-stone-955 bg-stone-100 group-hover:bg-white px-1.5 py-0.5 rounded border border-stone-200">{maxRule} Kg</b></span>
                          <Edit3 className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-700 transition-colors ml-1 stroke-[2.5]" />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-stone-100 border rounded-full h-2.5 overflow-hidden flex-shrink-0">
                            <div 
                              className={`h-full rounded-full ${stockBarColor}`} 
                              style={{ width: `${Math.min(stockPercent, 100)}%` }}
                            />
                          </div>
                          <span className={`font-mono text-xs ${textStockColor} whitespace-nowrap`}>
                            {i.currentKgs.toFixed(1)} / {maxRule} Kg
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {alertBadge}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onAdjustStock(i.id, 5)}
                            className="w-11 h-11 bg-white hover:bg-stone-900 hover:text-white hover:border-stone-900 border-2 border-stone-300 rounded-xl flex items-center justify-center transition-all font-mono font-bold text-xs cursor-pointer"
                            title="Ingresar Stock (+5 Kg)"
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            +5
                          </button>
                          <button
                            onClick={() => i.currentKgs > 0 && onAdjustStock(i.id, -5)}
                            className="w-11 h-11 bg-white hover:bg-stone-900 hover:text-white hover:border-stone-900 border-2 border-stone-300 rounded-xl flex items-center justify-center transition-all font-mono font-bold text-xs cursor-pointer disabled:opacity-30"
                            title="Reducir Stock (-5 Kg)"
                            disabled={i.currentKgs === 0}
                            style={{ minHeight: '44px', minWidth: '44px' }}
                          >
                            -5
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenLimitEdit(i.id, i.name, minRule, maxRule)}
                          className="p-2.5 text-stone-600 hover:bg-amber-600 hover:text-stone-950 hover:border-amber-450 rounded-xl border border-stone-300 transition-colors cursor-pointer"
                          title="Ajustar Alertas de Insumo"
                          style={{ minHeight: '44px', minWidth: '44px' }}
                        >
                          <SlidersHorizontal className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* Section: Ajustes Manuales de Inventario */}
      <section className="bg-white rounded-2xl border-2 border-stone-800 shadow-bold overflow-hidden" id="stock-adjustments-panel">
        <div className="p-4 bg-stone-950 text-white flex justify-between items-center border-b">
          <div>
            <h3 className="text-base font-black font-mono uppercase tracking-tight">
              Registro Manual de Ajustes de Inventario
            </h3>
            <p className="text-xs text-stone-400">Inserciones especiales por merma o ingresos de producción diurna.</p>
          </div>
          <History className="w-5 h-5 text-amber-500" />
        </div>

        {/* Input Form Fields */}
        <div className="p-6 bg-stone-50/50 border-b grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-extrabold text-stone-600 font-mono mb-1.5 uppercase">Seleccionar Producto</label>
            <select
              value={adjustProductIdx}
              onChange={(e) => setAdjustProductIdx(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border-2 border-stone-300 rounded-xl font-bold text-xs"
              style={{ minHeight: '44px' }}
            >
              <option value="">Seleccionar...</option>
              <optgroup label="Productos Terminados">
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.stock} pz)</option>
                ))}
              </optgroup>
              <optgroup label="Materias Primas & Insumos">
                {ingredients.map(i => (
                  <option key={i.id} value={i.id}>{i.name} ({i.currentKgs} Kg)</option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-stone-600 font-mono mb-1.5 uppercase">Tipo de Movimiento</label>
            <div className="grid grid-cols-2 gap-1.5 bg-white p-1 border-2 border-stone-300 rounded-xl">
              <button
                type="button"
                onClick={() => setAdjustType('Entrada')}
                className={`py-2 text-[10px] font-black uppercase rounded-lg font-mono tracking-wider transition-all ${
                  adjustType === 'Entrada' ? 'bg-green-600 text-white' : 'hover:bg-stone-100 text-stone-600'
                }`}
                style={{ minHeight: '32px' }}
              >
                Entrada
              </button>
              <button
                type="button"
                onClick={() => setAdjustType('Salida')}
                className={`py-2 text-[10px] font-black uppercase rounded-lg font-mono tracking-wider transition-all ${
                  adjustType === 'Salida' ? 'bg-red-600 text-white' : 'hover:bg-stone-100 text-stone-600'
                }`}
                style={{ minHeight: '32px' }}
              >
                Salida
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-stone-600 font-mono mb-1.5 uppercase">Causales</label>
            <select
              value={adjustCausal}
              onChange={(e) => setAdjustCausal(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border-2 border-stone-300 rounded-xl font-bold text-xs"
              style={{ minHeight: '44px' }}
            >
              <option>Merma (Harinas húmedas / Caída)</option>
              <option>Amortiguamiento por error de conteo</option>
              <option>Donaciones autorizadas</option>
              <option>Ingreso de lote horneado</option>
              <option>Vencimiento / Descarte de vitrina</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-stone-600 font-mono mb-1.5 uppercase">{quantityLabel}</label>
            <input
              type="number"
              step="any"
              placeholder="0"
              value={adjustQty}
              onChange={(e) => setAdjustQty(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border-2 border-stone-300 rounded-xl font-bold text-xs font-mono"
              style={{ minHeight: '44px' }}
            />
          </div>

          <div>
            <button
              onClick={handleAdjustSubmit}
              className="w-full bg-stone-900 border-2 border-stone-900 hover:bg-stone-850 text-white font-heavy py-3 rounded-xl uppercase font-black font-mono tracking-wider text-xs"
              style={{ minHeight: '44px' }}
            >
              Confirmar
            </button>
          </div>
        </div>

        {/* Recent Adjustments Subtable */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-stone-50 border-b text-[10px] font-mono tracking-wider uppercase text-stone-500">
              <tr>
                <th className="px-6 py-3">Fecha/Hora</th>
                <th className="px-6 py-3">Referencia</th>
                <th className="px-6 py-3">Tipo</th>
                <th className="px-6 py-3">Causal / Comentarios</th>
                <th className="px-6 py-3 text-right">Cantidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-bold">
              {recentAdjustments.map((item, idx) => (
                <tr key={idx} className="hover:bg-stone-50/60">
                  <td className="px-6 py-3 text-stone-500 font-mono">{item.timestamp}</td>
                  <td className="px-6 py-3 text-stone-950 font-extrabold">{item.productName}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase font-mono ${
                      item.type === 'Entrada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-stone-500">{item.causal}</td>
                  <td className={`px-6 py-3 text-right font-mono text-sm ${
                    item.type === 'Entrada' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {item.type === 'Entrada' ? `+${item.qty}` : `-${item.qty}`} pz
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Atmospheric Footer tips */}
      <footer className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-amber-100/40 p-4 rounded-xl border border-amber-200 flex gap-3">
          <Info className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold text-amber-900 uppercase">Sugerencias de Producción</h4>
            <p className="text-xs text-amber-800 leading-normal mt-1">
              Las referencias con clasificación <strong>"ALTA ROTACIÓN"</strong> como el <strong>"Pan de Bono"</strong> registran despachos intensificados en horas de la tarde. Mantenga horneados escalonados.
            </p>
          </div>
        </div>

        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex gap-3">
          <RefreshCw className="w-5 h-5 text-stone-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold text-stone-800 uppercase">Última Sincronización Telemetría</h4>
            <p className="text-xs text-stone-500 leading-normal mt-1">
              Lectura automatizada de básculas e inventario completada correctamente hace menos de 5 minutos.
            </p>
          </div>
        </div>
      </footer>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-900 shadow-giant max-w-md w-full">
            <h3 className="font-extrabold text-stone-950 text-lg uppercase tracking-tight font-mono border-b pb-3">
              Crear Nuevo Producto en Catálogo
            </h3>
            
            <div className="py-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  placeholder="e.g. Buñuelo de Queso"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 focus:bg-white border-2 border-stone-300 rounded-xl"
                  style={{ minHeight: '44px' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Categoría</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl"
                    style={{ minHeight: '44px' }}
                  >
                    <option value="Panes">Panes</option>
                    <option value="Dulces">Dulces</option>
                    <option value="Bebidas">Bebidas</option>
                    <option value="Especiales">Especiales</option>
                    <option value="Materias Primas">Materias Primas</option>
                    <option value="Insumos">Insumos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Precio ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl"
                    style={{ minHeight: '44px' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 font-mono uppercase mb-1 whitespace-nowrap">Stock Inicial</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full px-2 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl font-mono text-xs"
                    style={{ minHeight: '44px' }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 font-mono uppercase mb-1 whitespace-nowrap">Stock Mínimo</label>
                  <input
                    type="number"
                    value={newProdMin}
                    onChange={(e) => setNewProdMin(e.target.value)}
                    className="w-full px-2 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl font-mono text-xs"
                    style={{ minHeight: '44px' }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 font-mono uppercase mb-1 whitespace-nowrap">Stock Máximo</label>
                  <input
                    type="number"
                    value={newProdMax}
                    onChange={(e) => setNewProdMax(e.target.value)}
                    className="w-full px-2 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl font-mono text-xs"
                    style={{ minHeight: '44px' }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="py-3 bg-stone-100 rounded-xl font-bold text-stone-600 hover:bg-stone-200 transition-colors"
                style={{ minHeight: '44px' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateProduct}
                className="py-3 bg-amber-600 text-stone-950 font-extrabold border-2 border-amber-400 rounded-xl hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
                style={{ minHeight: '44px' }}
              >
                Crear Registro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thresholds Limits Config Modal */}
      {editingLimitsItemId && (
        <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-800 shadow-bold max-w-sm w-full select-none">
            <h3 className="font-extrabold text-stone-950 text-base uppercase tracking-tight font-mono border-b pb-3 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-amber-600" />
              Configurar Alertas
            </h3>
            
            <div className="py-4 space-y-4">
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                <span className="text-[10px] text-stone-400 font-mono uppercase font-black">Ítem Seleccionado</span>
                <p className="text-sm font-black text-stone-900 mt-0.5">{editItemName}</p>
                <span className="text-[10px] text-amber-700 font-mono bg-amber-100 px-1.5 py-0.5 rounded font-bold">
                  Código: {editingLimitsItemId}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-stone-600 font-mono uppercase mb-1">
                    Umbral Mínimo
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={editMinVal}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setEditMinVal(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 focus:border-amber-600 focus:bg-white rounded-xl font-bold text-xs"
                    style={{ minHeight: '44px' }}
                  />
                  <p className="text-[9px] text-stone-500 mt-1 leading-tight">Genera alarma roja/amarilla si cae por debajo.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-stone-600 font-mono uppercase mb-1">
                    Límite Máximo
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={editMaxVal}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setEditMaxVal(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 focus:border-amber-600 focus:bg-white rounded-xl font-bold text-xs"
                    style={{ minHeight: '44px' }}
                  />
                  <p className="text-[9px] text-stone-500 mt-1 leading-tight">Capacidad máxima del estante o contenedor.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t pt-4">
              <button
                onClick={() => setEditingLimitsItemId(null)}
                className="py-2.5 bg-stone-100 rounded-xl font-bold text-xs text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveLimits}
                className="py-2.5 bg-amber-600 text-stone-950 font-black border-2 border-stone-800 rounded-xl hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors text-xs uppercase cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                Aplicar Regla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
