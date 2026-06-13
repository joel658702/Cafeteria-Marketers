/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  AlertTriangle, 
  TrendingUp, 
  Gauge, 
  Flame, 
  ChevronRight, 
  CheckCircle,
  HelpCircle,
  Clock,
  BriefcaseMedical,
  PlusCircle,
  Sparkles
} from 'lucide-react';
import { Product, Ingredient, OvenTelemetry, InvimaCheck, FormulaItem, PendingOrder } from '../types';
import OvenTelemetryDashboard from './OvenTelemetryDashboard';

interface CommandCenterProps {
  products: Product[];
  ingredients: Ingredient[];
  ovens: OvenTelemetry[];
  checklist: InvimaCheck[];
  setTab: (tab: string) => void;
  onRestockIngredient: (id: string, amount: number) => void;
  onTriggerBake: (ovenId: string) => void;
  onProduceProduct: (productId: string, qty: number) => Promise<{ success: boolean; message: string }>;
  onUpdateFormula?: (productId: string, formula: FormulaItem[]) => void;
  pendingOrders?: PendingOrder[];
  onCompletePendingOrder?: (orderId: string) => void;
  transactions?: Transaction[];
}

export default function CommandCenter({
  products,
  ingredients,
  ovens,
  checklist,
  setTab,
  onRestockIngredient,
  onTriggerBake,
  onProduceProduct,
  onUpdateFormula,
  pendingOrders = [],
  onCompletePendingOrder,
  transactions = []
}: CommandCenterProps) {
  const [selectedOven, setSelectedOven] = useState<string | null>(null);
  const [showCriticalModal, setShowCriticalModal] = useState<boolean>(false);
  
  // States for Production / Recipe Formulation Panel
  const [selectedProdId, setSelectedProdId] = useState<string>('P-001');
  const [produceQty, setProduceQty] = useState<number>(10);
  const [productionMsg, setProductionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // States for Editing Formulas
  const [isEditingFormula, setIsEditingFormula] = useState<boolean>(false);
  const [editedFormulaItems, setEditedFormulaItems] = useState<FormulaItem[]>([]);
  const [newFormulaIngId, setNewFormulaIngId] = useState<string>('');
  const [newFormulaIngAmount, setNewFormulaIngAmount] = useState<string>('0.050');
  
  // Calculate aggregate values
  const criticalSupplies = ingredients.filter(i => i.status === 'Crítico');
  const criticalProducts = products.filter(p => p.stock <= (p.minStock ?? 5));
  
  // Real calculation for daily profit based on today's transactions
  const todaysSales = transactions.filter(t => t.type === 'Venta' && (t.timestamp.includes('Hoy') || t.timestamp.includes(new Date().toLocaleDateString('es-CO'))));
  
  let totalCostOfSales = 0;
  todaysSales.forEach(t => {
    const parts = t.itemsName.split(',');
    parts.forEach(p => {
      const match = p.trim().match(/^(\d+)x\s+(.+)$/);
      if (match) {
        const qty = parseInt(match[1], 10);
        const prodName = match[2].trim();
        const prod = products.find(x => x.name === prodName);
        if (prod && prod.formula) {
           let costForOne = 0;
           prod.formula.forEach(f => {
             const ing = ingredients.find(i => i.id === f.ingredientId);
             const ingCost = (ing as any)?.cost || 0;
             const multiplier = (ing?.unit === 'gramos' || ing?.unit === 'mililitros') ? 1000 : 1;
             costForOne += (f.amount * multiplier) * ingCost;
           });
           totalCostOfSales += costForOne * qty;
        }
      }
    });
  });

  const dailyRevenue = todaysSales.reduce((acc, t) => acc + t.amount, 0);
  const dailyProfit = dailyRevenue - totalCostOfSales;
  const averageMargin = dailyRevenue > 0 ? ((dailyProfit / dailyRevenue) * 100).toFixed(1) : '0.0';

  // High rotation products for check
  const highRotationProducts = products
    .filter(p => p.rotation === 'Alta')
    .sort((a, b) => a.stock - b.stock); // lowest stock first

  // Interactive reorder ingredient model state
  const [reorderItem, setReorderItem] = useState<Ingredient | null>(null);
  const [reorderAmount, setReorderAmount] = useState<number>(100);

  // Quick action handling
  const handleReorder = (ing: Ingredient) => {
    setReorderItem(ing);
    setReorderAmount(ing.maxKgs - ing.currentKgs);
  };

  const submitReorder = () => {
    if (reorderItem) {
      onRestockIngredient(reorderItem.id, reorderAmount);
      setReorderItem(null);
    }
  };

  // State for AI Recommendation / Copilot check
  const [showCopilot, setShowCopilot] = useState<boolean>(true);

  // Helper functions for Editing Formulas
  const handleStartEditing = (product: Product) => {
    setEditedFormulaItems(product.formula ? JSON.parse(JSON.stringify(product.formula)) : []);
    setIsEditingFormula(true);
    
    // Set default potential ingredient to add
    const remaining = ingredients.filter(ing => 
      !(product.formula || []).some(f => f.ingredientId === ing.id)
    );
    if (remaining.length > 0) {
      setNewFormulaIngId(remaining[0].id);
    } else {
      setNewFormulaIngId('');
    }
  };

  const handleAddIngredientToFormula = () => {
    const ingObj = ingredients.find(i => i.id === newFormulaIngId);
    const qtyVal = parseFloat(newFormulaIngAmount);
    if (!ingObj || isNaN(qtyVal) || qtyVal <= 0) return;
    
    const newItem: FormulaItem = {
      ingredientId: ingObj.id,
      ingredientName: ingObj.name,
      amount: qtyVal
    };
    
    const updated = [...editedFormulaItems, newItem];
    setEditedFormulaItems(updated);
    
    // update new selection
    const remaining = ingredients.filter(ing => 
      !updated.some(f => f.ingredientId === ing.id)
    );
    if (remaining.length > 0) {
      setNewFormulaIngId(remaining[0].id);
    } else {
      setNewFormulaIngId('');
    }
    setNewFormulaIngAmount('0.050');
  };

  const handleRemoveIngredientFromFormula = (ingId: string) => {
    const updated = editedFormulaItems.filter(item => item.ingredientId !== ingId);
    setEditedFormulaItems(updated);
    
    // Update potential add choice if empty
    const remaining = ingredients.filter(ing => 
      !updated.some(f => f.ingredientId === ing.id)
    );
    if (remaining.length > 0) {
      setNewFormulaIngId(remaining[0].id);
    } else {
      setNewFormulaIngId('');
    }
  };

  const handleUpdateIngredientAmountInFormula = (ingId: string, value: string) => {
    const parsed = parseFloat(value);
    setEditedFormulaItems(prev => prev.map(item => {
      if (item.ingredientId === ingId) {
        return { ...item, amount: isNaN(parsed) ? 0 : parsed };
      }
      return item;
    }));
  };

  const handleSaveFormula = () => {
    if (onUpdateFormula) {
      onUpdateFormula(selectedProdId, editedFormulaItems);
      setProductionMsg({
        type: 'success',
        text: 'Fórmula guardada y actualizada con éxito. Todos los cálculos volumétricos de consumo de silos han sido recalculados.'
      });
    }
    setIsEditingFormula(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-amber-50/10 text-stone-900 font-sans" id="command-center-container">
      {/* Upper Layout: Critical Stats Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Module 1: Alerta de Insumos Críticos */}
        <div 
          onClick={() => {
            if (criticalSupplies.length > 0) {
              setShowCriticalModal(true);
            }
          }}
          className={`bg-white border-3 rounded-2xl shadow-bold overflow-hidden flex flex-col cursor-pointer transition-all ${
            criticalSupplies.length > 0 
              ? 'border-red-650 hover:scale-[1.01] hover:shadow-giant' 
              : 'border-stone-850 hover:border-amber-600 hover:scale-[1.01]'
          }`}
          title={criticalSupplies.length > 0 ? "Ver detalles de insumos críticos" : "Ver insumos"}
        >
          <div className={`${criticalSupplies.length > 0 ? 'bg-red-600 text-white' : 'bg-stone-900 text-white'} p-4 flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
              <h3 className="font-extrabold font-mono tracking-tight uppercase text-xs">
                Insumos Estructurales
              </h3>
            </div>
            <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] font-mono ${
              criticalSupplies.length > 0 ? 'bg-white text-red-700' : 'bg-stone-800 text-stone-300 border border-stone-700'
            }`}>
              {criticalSupplies.length} ALERTA(S)
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black uppercase text-stone-400 font-mono tracking-wider">Métricas de silos</span>
              <p className="text-xl font-mono font-black text-stone-950 mt-1 leading-snug">
                {criticalSupplies.length > 0 ? `${criticalSupplies.length} Insumos críticos` : 'Insumos estables'}
              </p>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                {criticalSupplies.length > 0 
                  ? 'La capacidad mínima de harina o levadura está comprometida. Haga clic para diagnosticar.' 
                  : 'Todos los niveles de silo cumplen con las métricas mínimas requeridas por producción.'}
              </p>
            </div>

            {criticalSupplies.length > 0 ? (
              <div className="mt-4">
                <span className="inline-flex w-full bg-red-50 text-red-700 border-2 border-red-200 py-2 rounded-xl text-xs font-black uppercase items-center justify-center gap-2 shadow-sm font-mono">
                  🔑 Examinar Alertas 🔎
                </span>
              </div>
            ) : (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTab('inventario');
                  }}
                  className="w-full bg-stone-100 hover:bg-stone-200 border-2 border-stone-300 text-stone-700 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 font-mono"
                  style={{ minHeight: '40px' }}
                >
                  Abrir Inventario
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Module 2: Margen de Utilidad Diario */}
        <div className="bg-white border-3 border-stone-900 rounded-2xl shadow-bold overflow-hidden flex flex-col">
          <div className="bg-stone-900 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 stroke-[2.5] text-amber-500" />
              <h3 className="font-extrabold font-mono tracking-tight uppercase text-xs">
                Utilidad Diaria
              </h3>
            </div>
            <span className="bg-amber-400/10 text-amber-400 border border-amber-400/30 font-black px-2 py-0.5 rounded text-[9px] font-mono tracking-wider">
              EN TIEMPO REAL
            </span>
          </div>
          
          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-stone-400 font-mono tracking-wider">Utilidad de caja</span>
                <span className="text-xs font-black text-green-700 font-mono bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                  +{averageMargin}% Margen
                </span>
              </div>
              <div className="text-3xl font-mono font-black text-stone-950 mt-1">
                ${dailyProfit.toFixed(2)}
              </div>
            </div>

            <div className="space-y-1 mt-4">
              <div className="flex justify-between text-[10px] font-mono text-stone-500">
                <span>Meta: $1,000</span>
                <span>78.5%</span>
              </div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
                <div 
                  className="h-full bg-amber-500 rounded-full transition-all" 
                  style={{ width: '78.5%' }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Module 3: Control Sanitario INVIMA */}
        <div className="bg-white border-3 border-amber-600/60 rounded-2xl shadow-bold overflow-hidden flex flex-col">
          <div className="bg-stone-100 border-b border-stone-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BriefcaseMedical className="w-5 h-5 stroke-[2.5] text-amber-600" />
              <h3 className="font-extrabold font-mono tracking-tight uppercase text-xs text-stone-800">
                Control INVIMA
              </h3>
            </div>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded font-mono ${
              checklist.some(c => c.status === 'No Cumple') 
                ? 'bg-red-50 text-red-600 border border-red-200' 
                : 'bg-green-50 text-green-600 border border-green-200'
            }`}>
              {checklist.filter(c => c.status === 'No Cumple').length} Alerta(s)
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center bg-stone-50 p-2 rounded-xl border border-stone-200 mb-2">
                <span className="text-[10px] uppercase font-mono text-stone-500 font-black">Estatus de Auditoría</span>
                <span className="text-xs font-mono font-black text-amber-700">
                  {checklist.filter(c => c.status === 'Cumple').length}/{checklist.length} Aprobados
                </span>
              </div>
              <div className="text-3xl font-mono font-black text-stone-950">
                {Math.round((checklist.filter(c => c.status === 'Cumple').length / checklist.length) * 100)}%
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setTab('auditoria-invima')}
                className="w-full bg-amber-600 hover:bg-stone-900 hover:text-white text-stone-950 border-2 border-amber-400 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
                style={{ minHeight: '40px' }}
              >
                <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                Auditar Turno
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* 🏭 PANEL DE PRODUCCIÓN & ELABORACIÓN (FÓRMULAS E INSUMOS) */}
      <section className="bg-white border-3 border-stone-800 rounded-3xl shadow-bold overflow-hidden flex flex-col">
        <div className="bg-stone-900 text-stone-100 p-4 border-b-2 border-stone-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-xl text-stone-950 font-mono font-black border-2 border-amber-300 text-xs">
              M-P
            </div>
            <div>
              <h3 className="font-mono font-black text-sm tracking-tight uppercase">
                Panel de Elaboración y Gestión de Fórmulas
              </h3>
              <p className="text-stone-400 text-[10px]">Cálculo de materia prima por lote horneado y deducción directa según INVIMA.</p>
            </div>
          </div>
          <span className="bg-amber-400/10 text-amber-450 border border-amber-400/40 font-black px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-wider">
            Consumo de Silos Sincronizado
          </span>
        </div>

        {/* Mensaje de Estado / Notificación */}
        {productionMsg && (
          <div className={`p-4 mx-6 mt-6 rounded-xl border-2 flex items-center justify-between gap-4 text-xs ${
            productionMsg.type === 'success' 
              ? 'bg-green-50 border-green-300 text-green-800' 
              : 'bg-red-50 border-red-300 text-red-800'
          }`}>
            <div className="flex items-center gap-2 font-bold">
              <span className="font-mono">
                [{productionMsg.type === 'success' ? 'ÉXITO' : 'ATENCIÓN'}]
              </span>
              <span>{productionMsg.text}</span>
            </div>
            <button 
              onClick={() => setProductionMsg(null)}
              className="p-1 px-2.5 bg-stone-950/5 hover:bg-stone-950/10 text-stone-900 font-black rounded-lg"
            >
              Cerrar
            </button>
          </div>
        )}

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 select-none">
          {/* Col 7: Catálogo de recetas */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex justify-between items-center bg-stone-100 p-2.5 rounded-xl border border-stone-200">
              <span className="text-[10px] font-black uppercase text-stone-600 font-mono">Recetario Industrial ({products.filter(p => p.formula && p.formula.length > 0).length} Fórmulas)</span>
              <span className="text-[9px] font-mono text-stone-400">Seleccione un producto</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {products
                .filter(p => p.formula && p.formula.length > 0)
                .map(p => {
                  const isSelected = selectedProdId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedProdId(p.id);
                        setProductionMsg(null);
                        setIsEditingFormula(false);
                      }}
                      className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        isSelected 
                          ? 'bg-amber-500/5 border-amber-600 ring-2 ring-amber-500/10' 
                          : 'bg-white hover:bg-stone-50 border-stone-300'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <img 
                          src={p.image} 
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-stone-350 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-extrabold text-stone-950 text-xs leading-snug truncate">{p.name}</p>
                          <span className="text-[9px] uppercase font-mono tracking-widest text-stone-500 block leading-none mt-1">
                            Vitrina: {p.stock} / {p.maxStock} pz
                          </span>
                        </div>
                      </div>

                      {/* Receta */}
                      <div className="pt-2 border-t border-stone-100 space-y-1">
                        <span className="text-[8px] uppercase font-mono font-bold text-stone-400 block">Fórmula (por pieza):</span>
                        <div className="flex flex-wrap gap-1">
                          {p.formula?.map((f, fIdx) => (
                            <span key={fIdx} className="text-[8px] font-mono bg-stone-100 text-stone-600 px-1 rounded hover:bg-stone-200">
                              {f.ingredientName.split(' ')[0]}: {f.amount.toFixed(3)}Kg
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Col 5: Simulador de Horneo, Descuento y Edición de Fórmulas */}
          {(() => {
            const selectedProduct = products.find(p => p.id === selectedProdId) || products[0];
            const formulaItems = selectedProduct?.formula || [];
            
            const liveIngredientsStatus = formulaItems.map(item => {
              const ing = ingredients.find(i => i.id === item.ingredientId);
              const needed = item.amount * produceQty;
              const ok = ing ? ing.currentKgs >= needed : false;
              return {
                ...item,
                current: ing ? ing.currentKgs : 0,
                needed,
                unit: ing ? ing.unit : 'Kg',
                ok
              };
            });

            const canProduce = liveIngredientsStatus.every(s => s.ok) && produceQty > 0;

            const handleExecuteProduction = async () => {
              if (!canProduce) return;
              const res = await onProduceProduct(selectedProdId, produceQty);
              if (res.success) {
                setProductionMsg({ type: 'success', text: res.message });
              } else {
                setProductionMsg({ type: 'error', text: res.message });
              }
            };

            if (isEditingFormula) {
              const potentialIngredientsToAdd = ingredients.filter(ing => 
                !editedFormulaItems.some(f => f.ingredientId === ing.id)
              );

              return (
                <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-stone-850 p-4 shadow-sm flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="border-b pb-2.5 flex justify-between items-center bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                      <div>
                        <span className="text-[8px] uppercase font-mono tracking-widest text-stone-500 font-extrabold block">Fórmula del Producto</span>
                        <h4 className="font-mono font-black text-stone-900 text-xs leading-none uppercase mt-1">
                          {selectedProduct?.name}
                        </h4>
                      </div>
                      <span className="text-[9px] font-mono bg-amber-500 text-stone-950 px-2 py-0.5 rounded-lg font-black uppercase shadow-inner">
                        Editar
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      <span className="text-[10px] font-black text-stone-600 font-mono uppercase block">Ingredientes & Cantidad (Kg/pieza):</span>
                      {editedFormulaItems.map((item) => (
                        <div key={item.ingredientId} className="flex gap-2 items-center p-2 bg-stone-50 rounded-xl border border-stone-200 justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-extrabold text-stone-900 text-[11px] truncate">{item.ingredientName}</p>
                            <span className="text-[8px] font-mono text-stone-405 uppercase font-bold">Código: {item.ingredientId}</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <input
                              type="number"
                              step="0.001"
                              min="0"
                              value={item.amount}
                              placeholder="0.000"
                              onChange={(e) => handleUpdateIngredientAmountInFormula(item.ingredientId, e.target.value)}
                              className="w-20 px-2 py-1 bg-white border border-stone-300 rounded-lg text-right font-mono text-xs font-bold"
                              style={{ minHeight: '32px' }}
                            />
                            <span className="text-[9px] font-mono text-stone-600 font-bold">Kg</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveIngredientFromFormula(item.ingredientId)}
                              className="px-2 py-1 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all text-[11px] font-black font-mono cursor-pointer"
                              title="Eliminar de la fórmula"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}

                      {editedFormulaItems.length === 0 && (
                        <p className="text-xs text-stone-400 italic text-center py-4 bg-stone-50 rounded-xl border border-dashed border-stone-200">Fórmula vacía. Agregue materias primas abajo.</p>
                      )}
                    </div>

                    {potentialIngredientsToAdd.length > 0 && (
                      <div className="p-3 bg-amber-500/5 rounded-xl border border-dashed border-amber-500/40 space-y-2">
                        <span className="text-[9px] uppercase font-mono font-black text-amber-800 block">Agregar nuevo ingrediente:</span>
                        <div className="flex gap-2 items-center">
                          <select
                            value={newFormulaIngId}
                            onChange={(e) => setNewFormulaIngId(e.target.value)}
                            className="flex-1 bg-white border-2 border-stone-300 rounded-lg py-1 px-2 text-xs font-extrabold focus:border-amber-600"
                            style={{ minHeight: '34px' }}
                          >
                            {potentialIngredientsToAdd.map(ing => (
                              <option key={ing.id} value={ing.id}>{ing.name}</option>
                            ))}
                          </select>

                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              step="0.005"
                              min="0.001"
                              value={newFormulaIngAmount}
                              onChange={(e) => setNewFormulaIngAmount(e.target.value)}
                              className="w-16 px-2 py-1 bg-white border-2 border-stone-300 rounded-lg text-right font-mono text-xs font-bold"
                              style={{ minHeight: '34px' }}
                            />
                            <span className="text-[9px] font-mono text-stone-500 font-bold">Kg</span>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddIngredientToFormula}
                            className="px-3 bg-stone-900 hover:bg-stone-850 text-white rounded-lg font-black text-xs cursor-pointer transition-colors"
                            style={{ minHeight: '34px' }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t-2 border-stone-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingFormula(false)}
                      className="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-xl font-bold font-mono text-xs uppercase cursor-pointer"
                      style={{ minHeight: '40px' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveFormula}
                      className="flex-1 py-2 bg-amber-600 hover:bg-stone-900 hover:text-white text-stone-950 rounded-xl font-black font-mono text-xs uppercase border-2 border-amber-450 cursor-pointer shadow-sm"
                      style={{ minHeight: '40px' }}
                    >
                      Aceptar Cambios
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div className="lg:col-span-5 bg-stone-50 rounded-2xl border-2 border-stone-300 p-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="border-b pb-2 flex justify-between items-center">
                    <div>
                      <span className="text-[8px] uppercase font-mono tracking-widest text-[500] text-stone-400">Receta Seleccionada</span>
                      <h4 className="font-black text-stone-900 text-xs leading-none uppercase mt-1">
                        {selectedProduct?.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStartEditing(selectedProduct)}
                      className="text-[9px] font-mono font-black uppercase bg-amber-600 hover:bg-stone-900 hover:text-white text-stone-955 px-2.5 py-1.5 rounded-lg border-2 border-amber-400 hover:border-stone-900 transition-all cursor-pointer"
                    >
                      🛠️ Modificar Fórmula
                    </button>
                  </div>

                  {/* Lote Presets */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-stone-600 font-mono uppercase">Tamaño del Lote (pz):</label>
                    <div className="grid grid-cols-4 gap-1">
                      {[5, 10, 25, 50].map(val => (
                        <button
                          key={val}
                          onClick={() => {
                            setProduceQty(val);
                            setProductionMsg(null);
                          }}
                          className={`py-1 rounded text-[11px] font-black font-mono transition-all ${
                            produceQty === val 
                              ? 'bg-amber-500 text-stone-950 border-2 border-amber-300' 
                              : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-250'
                          }`}
                          style={{ minHeight: '34px' }}
                        >
                          {val} pz
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={produceQty || ''}
                        onChange={(e) => {
                          setProduceQty(Math.max(1, parseInt(e.target.value) || 0));
                          setProductionMsg(null);
                        }}
                        className="flex-1 px-3 py-1.5 bg-white border border-stone-300 rounded-lg font-mono font-bold text-xs"
                        style={{ minHeight: '38px' }}
                      />
                      <span className="text-[10px] font-bold text-stone-500 font-mono">Unidades</span>
                    </div>
                  </div>

                  {/* Cálculo en Vivo */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] uppercase font-mono font-bold text-stone-450">Proyección de Consumo Directo:</span>
                    <div className="space-y-1">
                      {liveIngredientsStatus.map((ingStat, idx) => (
                        <div key={idx} className="p-2 bg-white rounded-lg border border-stone-200 text-[10px] flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-stone-905">{ingStat.ingredientName}</p>
                            <p className="font-mono text-[9px] text-stone-400 mt-0.5">
                              Requerido: <strong>{ingStat.needed.toFixed(3)} Kg</strong> / En Silo: <span>{ingStat.current.toFixed(2)} Kg</span>
                            </p>
                          </div>

                          {ingStat.ok ? (
                            <span className="px-1.5 py-0.5 rounded font-black text-[8px] font-mono text-green-700 bg-green-100 uppercase border border-green-200/50">
                              Disponib.
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded font-black text-[8px] font-mono text-red-700 bg-red-100 uppercase border border-red-250 animate-pulse">
                              Falta
                            </span>
                          )}
                        </div>
                      ))}

                      {liveIngredientsStatus.length === 0 && (
                        <p className="text-[11px] text-stone-500 italic p-2 bg-white rounded border border-stone-200 text-center">
                          Esta referencia no tiene consumos de silos.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t">
                  <button
                    onClick={handleExecuteProduction}
                    disabled={!canProduce}
                    className={`w-full py-2.5 rounded-xl font-mono text-xs font-black tracking-wider uppercase border-2 flex items-center justify-center gap-2 transition-all ${
                      canProduce
                        ? 'bg-amber-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 text-stone-950 border-amber-400'
                        : 'bg-stone-200 text-stone-400 border-stone-300 cursor-not-allowed'
                    }`}
                    style={{ minHeight: '44px' }}
                    id="elaborar-formula-btn"
                  >
                    <Flame className="w-4 h-4" />
                    Elaborar Fórmula
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 📋 ÓRDENES DE PRODUCCIÓN PENDIENTES o GENERADAS */}
      <section className="bg-white border-3 border-stone-800 rounded-3xl shadow-bold overflow-hidden" id="pending-orders-section">
        <div className="bg-amber-600 text-stone-950 p-4 border-b-3 border-stone-850 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-stone-950 text-white rounded-xl font-mono font-black border-2 border-stone-800 text-xs text-center min-w-[2.5rem]">
              {pendingOrders.length}
            </div>
            <div>
              <h3 className="font-mono font-black text-sm tracking-tight uppercase">
                Control de Órdenes Pendientes o Generadas
              </h3>
              <p className="text-stone-950 text-[10px] font-bold">Fórmulas cargadas en espera de finalización física en horno/piso.</p>
            </div>
          </div>
          <span className="bg-white/20 text-stone-950 border border-stone-950/20 font-black px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-wider">
            Línea en Proceso
          </span>
        </div>

        <div className="p-6">
          {pendingOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 bg-stone-50 rounded-2xl border-2 border-dashed border-stone-300 text-center px-4">
              <span className="text-3xl mb-2">🧑‍🍳</span>
              <p className="text-sm font-extrabold text-stone-700 font-mono uppercase">Línea de producción desocupada</p>
              <p className="text-xs text-stone-500 mt-1 max-w-md leading-relaxed">
                No hay órdenes en espera. Configure una fórmula arriba, defina la cantidad de unidades y presione el botón <strong className="font-mono bg-stone-200 px-1 py-0.5 rounded border border-stone-350">Elaborar Fórmula</strong> para deducir el silo e iniciar la cola.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {pendingOrders.map((order) => (
                <div 
                  key={order.id} 
                  className="bg-white rounded-2xl border-3 border-stone-900 p-4 flex flex-col justify-between hover:border-amber-600 transition-all shadow-bold relative"
                  id={`pending-order-${order.id}`}
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <img 
                        src={order.productImage} 
                        alt={order.productName} 
                        className="w-12 h-12 rounded-xl object-cover border-2 border-stone-800 shadow-sm flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] font-mono bg-stone-900 text-white font-black px-2 py-0.5 rounded uppercase">
                          {order.id}
                        </span>
                        <h4 className="font-mono font-black text-xs text-stone-950 uppercase truncate mt-1.5">
                          {order.productName}
                        </h4>
                        <p className="text-[10px] text-stone-500 font-mono mt-0.5">{order.timestamp}</p>
                      </div>
                    </div>

                    <div className="mt-4 bg-stone-50 p-3 rounded-xl border border-stone-200">
                      <span className="text-[8px] uppercase font-mono font-black text-stone-400 block tracking-wider">Unidades a producir:</span>
                      <p className="text-lg font-black text-stone-950 font-mono mt-0.5">
                        {order.qty} <span className="text-xs text-stone-500 font-sans font-bold">piezas</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t-2 border-stone-100 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onCompletePendingOrder && onCompletePendingOrder(order.id)}
                      className="w-full bg-green-600 hover:bg-stone-900 text-white hover:text-white border-2 border-green-500 hover:border-stone-900 px-4 py-2.5 rounded-xl text-xs font-black font-mono tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      style={{ minHeight: '40px' }}
                      title="Confirmar finalización y sumarlo al stock en vitrina"
                      id={`complete-order-btn-${order.id}`}
                    >
                      <CheckCircle className="w-4 h-4 stroke-[3]" />
                      COMPLETAR ELABORACIÓN (FINALIZAR)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Grid: Telemetry View (Left) & Prioritized Baking List / High Rotation Alerts (Right) */}
      <div className="grid grid-cols-1 gap-6 mb-6">
        <OvenTelemetryDashboard />
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* High Rotation / Immediate Production Alerts (Right now Full Width) */}
        <div className="bg-white border-2 border-stone-800 rounded-2xl shadow-bold p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h3 className="text-lg font-black text-stone-900 tracking-tight">
                  Priorización de Rotación
                </h3>
                <p className="text-xs text-stone-500">Prevención de Quiebre de Stock ("Stockouts")</p>
              </div>
              <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2 py-1 rounded text-[10px] font-black uppercase font-mono">
                ALTA ROTACIóN
              </span>
            </div>

            {/* List with prioritisation */}
            <div className="space-y-3 mt-4">
              {highRotationProducts.map(p => {
                const stockPercent = (p.stock / p.maxStock) * 100;
                let stockStatus = 'Crítico';
                let alertColor = 'border-red-500 bg-red-100 text-red-700';
                
                if (stockPercent > 40) {
                  stockStatus = 'Óptimo';
                  alertColor = 'border-green-400 bg-green-100 text-green-700';
                } else if (stockPercent > 15) {
                  stockStatus = 'Advertencia';
                  alertColor = 'border-amber-400 bg-amber-100 text-amber-700';
                }

                return (
                  <div 
                    key={p.id}
                    className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <img 
                          src={p.image} 
                          alt={p.name}
                          className="w-8 h-8 rounded-lg object-cover border border-stone-300"
                        />
                        <div>
                          <p className="font-extrabold text-stone-900 text-xs truncate max-w-[150px]">{p.name}</p>
                          <span className="text-[9px] uppercase font-mono bg-stone-200 text-stone-600 px-1.5 py-0.5 rounded font-bold">
                            Cat: {p.category}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[9px] uppercase px-2 py-0.5 rounded-full font-black border-2 ${alertColor}`}>
                        Stock {stockStatus} ({p.stock} pz)
                      </span>
                    </div>

                    {/* Stock percentage bars */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            stockStatus === 'Crítico' ? 'bg-red-600' :
                            stockStatus === 'Advertencia' ? 'bg-amber-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${stockPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-stone-500">
                        {Math.round(stockPercent)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100">
            <button
              onClick={() => setTab('caja')}
              className="w-full bg-stone-900 hover:bg-stone-850 text-white font-heavy border-2 border-stone-900 py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              style={{ minHeight: '48px' }}
            >
              Ir a Terminal de Caja POS
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

      </div>

      {/* Critical supplies diagnosis modal */}
      {showCriticalModal && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-900 shadow-giant max-w-lg w-full relative">
            <h3 className="font-extrabold text-stone-950 text-base font-mono uppercase tracking-tight flex items-center justify-between border-b-2 border-stone-900 pb-3">
              <span className="flex items-center gap-2">
                <AlertTriangle className="text-red-600 w-5 h-5 stroke-[2.5]" />
                Insumos en Estado Crítico
              </span>
              <span className="bg-red-100 text-red-700 font-mono text-[10px] font-black px-2 py-0.5 rounded-full">
                {criticalSupplies.length} ALERTA(S)
              </span>
            </h3>
            
            <div className="py-4 space-y-4 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
              <p className="text-xs text-stone-500 leading-relaxed">
                Los siguientes ingredientes estructurados han cruzado su umbral mínimo configurado. Autorice de forma rápida lotes de reorden de silos:
              </p>

              {criticalSupplies.map(ing => (
                <div key={ing.id} className="p-3.5 bg-red-50/60 rounded-xl border border-red-200 hover:bg-red-50 transition-colors flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-stone-950 text-sm truncate">{ing.name}</p>
                    <div className="flex items-center gap-2.5 mt-2">
                      <div className="flex-grow bg-red-100 h-2 rounded-full overflow-hidden max-w-[120px]">
                        <div 
                          className="bg-red-600 h-full rounded-full" 
                          style={{ width: `${(ing.currentKgs / ing.maxKgs) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-black text-red-700 whitespace-nowrap">
                        {ing.currentKgs.toFixed(1)} / {ing.maxKgs} {ing.unit}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowCriticalModal(false);
                      handleReorder(ing);
                    }}
                    className="bg-red-600 hover:bg-stone-900 text-white hover:text-white border-2 border-red-500 hover:border-stone-900 rounded-xl font-black font-mono px-3.5 py-2.5 text-xs transition-colors flex-shrink-0 cursor-pointer"
                    style={{ minHeight: '44px' }}
                  >
                    REABASTECER
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t-2 border-stone-150 pt-4 flex justify-end gap-3">
              <button
                onClick={() => setShowCriticalModal(false)}
                className="px-6 py-2.5 bg-stone-900 text-white rounded-xl font-black font-mono text-xs uppercase tracking-wider hover:bg-stone-850 cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                Cerrar Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reorder modal overlay */}
      {reorderItem && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-900 shadow-giant max-w-md w-full relative">
            <h3 className="font-extrabold text-stone-950 text-xl font-mono uppercase tracking-tight flex items-center gap-2 border-b-2 border-stone-900 pb-3">
              <AlertTriangle className="text-red-600 w-6 h-6 stroke-[2.5]" />
              Orden de Compra: Insumos de Suministro
            </h3>
            
            <div className="py-4 space-y-4">
              <div>
                <span className="text-[10px] uppercase font-mono text-stone-500">Insumo Seleccionado</span>
                <p className="font-black text-stone-900 text-lg leading-tight mt-0.5">{reorderItem.name}</p>
                <p className="text-xs text-red-600 mt-1 font-bold">
                  Stock Crítico Actual: {reorderItem.currentKgs} {reorderItem.unit} (Mínimo requerido: {reorderItem.minKgs} {reorderItem.unit})
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700 font-mono">
                  Cantidad a Solicitar ({reorderItem.unit}):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={reorderAmount}
                    onChange={(e) => setReorderAmount(Number(e.target.value))}
                    className="flex-1 px-4 py-3 bg-stone-100 border-2 border-stone-300 rounded-xl focus:border-amber-600 focus:bg-white text-stone-950 font-mono font-bold"
                    style={{ minHeight: '48px' }}
                  />
                  <span className="font-black text-stone-700">{reorderItem.unit}</span>
                </div>
              </div>

              <div className="bg-amber-100/60 rounded-xl p-3 border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p>
                  Sugerencia Inteligente: Abastecer con <strong>{reorderItem.maxKgs - reorderItem.currentKgs} {reorderItem.unit}</strong> para completar capacidad máxima del silo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t-2 border-stone-200 pt-4">
              <button
                onClick={() => setReorderItem(null)}
                className="py-3 bg-stone-100 border-2 border-stone-300 rounded-xl font-bold text-stone-600 hover:bg-stone-200 transition-colors"
                style={{ minHeight: '48px' }}
              >
                Cancelar
              </button>
              <button
                onClick={submitReorder}
                className="py-3 bg-amber-600 text-stone-950 border-2 border-amber-400 rounded-xl font-extrabold hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
                style={{ minHeight: '48px' }}
              >
                AUTORIZAR INGRESO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
