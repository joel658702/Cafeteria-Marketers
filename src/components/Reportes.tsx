/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Printer, 
  Eye, 
  Calendar, 
  HelpCircle, 
  Info, 
  Plus, 
  Search,
  CheckCircle,
  FileText,
  CreditCard,
  Smartphone,
  Truck,
  PlusSquare,
  Users,
  CheckSquare,
  UserPlus,
  Sliders,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { Transaction, Supplier, Ingredient, Product } from '../types';

interface ReportesProps {
  transactions: Transaction[];
  suppliers: Supplier[];
  ingredients: Ingredient[];
  products: Product[];
  onAddSupplier: (sup: { name: string; nit: string; phone?: string; email?: string; address?: string }) => void;
  onPurchaseInsumo: (p: { 
    supplierName: string; 
    supplierNit: string; 
    ingredientId?: string; 
    ingredientName?: string; 
    amountKgs?: number; 
    totalPrice: number;
    productId?: string;
    productName?: string;
    isFinishedProduct?: boolean;
    targetProductId?: string;
    targetProductName?: string;
    targetProductQty?: number;
  }) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
}

export default function Reportes({ 
  transactions, 
  suppliers, 
  ingredients, 
  products, 
  onAddSupplier, 
  onPurchaseInsumo,
  onAddTransaction 
}: ReportesProps) {
  const [filterType, setFilterType] = useState<'Venta' | 'Compra'>('Venta');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showSupplierCard, setShowSupplierCard] = useState(true);

  // States for interactive analysis
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('Todos');
  const [projectionSlider, setProjectionSlider] = useState<number>(0);
  const [chartSubMetric, setChartSubMetric] = useState<'amount' | 'count'>('amount');

  // Helper to map a transaction to a specific day of the week deterministically
  const getTransactionDay = (txId: string): string => {
    let sum = 0;
    for (let i = 0; i < txId.length; i++) {
      sum += txId.charCodeAt(i);
    }
    const days = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
    return days[sum % 7];
  };

  // States for creating a Supplier beforehand
  const [newSupName, setNewSupName] = useState('');
  const [newSupNit, setNewSupNit] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupAddress, setNewSupAddress] = useState('');
  const [supplierSearchQuery, setSupplierSearchQuery] = useState('');
  const [supplierActionMsg, setSupplierActionMsg] = useState<string | null>(null);

  // States for registering an Insumos Purchase Modal
  const [purchaseType, setPurchaseType] = useState<'Compra' | 'Venta'>('Compra');
  const [purchaseItemCategory, setPurchaseItemCategory] = useState<'Insumo' | 'ProductoTerminado'>('Insumo');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedIngredientId, setSelectedIngredientId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedFinishedProductId, setSelectedFinishedProductId] = useState('');
  const [purchaseWeightKgs, setPurchaseWeightKgs] = useState('25');
  const [purchaseProductQty, setPurchaseProductQty] = useState('50');
  const [purchaseTotalPrice, setPurchaseTotalPrice] = useState('85.00');

  // Success Notification state
  const [successPurchaseMsg, setSuccessPurchaseMsg] = useState<string | null>(null);

  // Handle supplier submittal
  const handleCreateSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName || !newSupNit) {
      setSupplierActionMsg('Error: Proporcione el nombre y NIT del proveedor.');
      return;
    }
    onAddSupplier({
      name: newSupName,
      nit: newSupNit,
      phone: newSupPhone || undefined,
      email: newSupEmail || undefined,
      address: newSupAddress || undefined
    });
    setSupplierActionMsg(`Proveedor "${newSupName}" registrado exitosamente.`);
    setNewSupName('');
    setNewSupNit('');
    setNewSupPhone('');
    setNewSupEmail('');
    setNewSupAddress('');
    setTimeout(() => setSupplierActionMsg(null), 3500);
  };

  // Handle invoice purchase receipt submittal
  const handleRegisterInvoice = () => {
    const provId = selectedSupplierId || (suppliers[0]?.id || '');
    const prov = suppliers.find(s => s.id === provId);

    if (!prov) {
      alert('Por favor seleccione o cree un proveedor válido.');
      return;
    }

    const price = parseFloat(purchaseTotalPrice) || 0;

    if (purchaseItemCategory === 'ProductoTerminado') {
      const prodId = selectedFinishedProductId || (products[0]?.id || '');
      const prod = products.find(p => p.id === prodId);

      if (!prod) {
        alert('Por favor seleccione un producto terminado válido.');
        return;
      }

      const qty = parseInt(purchaseProductQty) || 0;
      if (qty <= 0) {
        alert('Por favor ingrese una cantidad mayor a cero.');
        return;
      }

      // Call state modifier for finished product purchase
      onPurchaseInsumo({
        supplierName: prov.name,
        supplierNit: prov.nit,
        totalPrice: price,
        isFinishedProduct: true,
        targetProductId: prod.id,
        targetProductName: prod.name,
        targetProductQty: qty
      });

      setSuccessPurchaseMsg(`Factura ingresada: ${qty} un. de ${prod.name} comprados a terceros.`);
    } else {
      const ingId = selectedIngredientId || (ingredients[0]?.id || '');
      const ing = ingredients.find(i => i.id === ingId);

      if (!ing) {
        alert('Por favor seleccione un insumo/materia prima válido.');
        return;
      }

      const qty = parseFloat(purchaseWeightKgs) || 0;
      if (qty <= 0) {
        alert('Por favor ingrese una cantidad de kilos mayor a cero.');
        return;
      }

      let asocProdId: string | undefined = undefined;
      let asocProdName: string | undefined = undefined;

      if (selectedProductId) {
        const pMatch = products.find(prod => prod.id === selectedProductId);
        if (pMatch) {
          asocProdId = pMatch.id;
          asocProdName = pMatch.name;
        }
      }

      // Call state modifier to add transaction and increase physical grain/item stock
      onPurchaseInsumo({
        supplierName: prov.name,
        supplierNit: prov.nit,
        ingredientId: ing.id,
        ingredientName: ing.name,
        amountKgs: qty,
        totalPrice: price,
        productId: asocProdId,
        productName: asocProdName
      });

      setSuccessPurchaseMsg(`Factura ingresada: ${qty} Kg de ${ing.name} agregados al stock de muelle.`);
    }
    
    // Auto reset states and close
    setShowInvoiceModal(false);
    setSelectedSupplierId('');
    setSelectedIngredientId('');
    setSelectedProductId('');
    setSelectedFinishedProductId('');
    setPurchaseWeightKgs('25');
    setPurchaseProductQty('50');
    setPurchaseTotalPrice('85.00');

    setTimeout(() => {
      setSuccessPurchaseMsg(null);
    }, 5000);
  };

  // Filter transactions with day select capability in real-time
  const filteredTx = transactions.filter(t => {
    if (t.type !== filterType) return false;
    if (selectedDayFilter !== 'Todos') {
      return getTransactionDay(t.id) === selectedDayFilter;
    }
    return true;
  });

  // Filter for today's transactions to align with the "Hoy" report view
  const todaysTransactions = transactions.filter(t => t.timestamp.includes('Hoy') || t.timestamp.includes(new Date().toLocaleDateString('es-CO')));

  // Totals calculations
  const totalEgresos = todaysTransactions.filter(t => t.type === 'Compra').reduce((acc, t) => acc + t.amount, 0);
  const totalIngresos = todaysTransactions.filter(t => t.type === 'Venta').reduce((acc, t) => acc + t.amount, 0);

  // Dynamic utility calculation: Parse itemsName, look up formulas, compute cost
  let totalCostOfSales = 0;
  todaysTransactions.filter(t => t.type === 'Venta').forEach(t => {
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
             // use the cost we seeded in mockIngredients
             const ingCost = (ing as any)?.cost || 0;
             const multiplier = (ing?.unit === 'gramos' || ing?.unit === 'mililitros') ? 1000 : 1;
             costForOne += (f.amount * multiplier) * ingCost;
           });
           totalCostOfSales += costForOne * qty;
        }
      }
    });
  });

  const utilidadReal = totalIngresos - totalCostOfSales;

  // Selected ticket reference for the Receipt Mirror view
  const [selectedTicketId, setSelectedTicketId] = useState<string>('T-9811');
  
  // High-fidelity reactive receipt matching:
  const activeTxForReceipt = 
    transactions.find(t => t.id === selectedTicketId && t.type === filterType) || 
    transactions.find(t => t.type === filterType) || 
    transactions[0] || 
    {
      id: 'T-TEMP',
      itemsName: filterType === 'Venta' ? 'Sin transacciones de venta registradas' : 'Sin compras de insumos registradas',
      timestamp: 'Ahora',
      type: filterType,
      amount: 0
    };

  // Helper to switch tabs and select the first item of that tab for instant receipt feedback
  const handleSetFilterType = (type: 'Venta' | 'Compra') => {
    setFilterType(type);
    const firstOfNewType = transactions.find(t => t.type === type);
    if (firstOfNewType) {
      setSelectedTicketId(firstOfNewType.id);
    } else {
      setSelectedTicketId('T-TEMP');
    }
  };

  const handleBarClick = (day: string) => {
    if (selectedDayFilter === day) {
      setSelectedDayFilter('Todos');
    } else {
      setSelectedDayFilter(day);
    }
  };

  const chartDays = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-100 text-stone-900" id="reports-and-docs-workspace">
      
      {/* Page Header */}
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-stone-950 tracking-tight font-mono uppercase">
            Informes, Finanzas y Docs
          </h2>
          <p className="text-sm text-stone-500 font-medium">Documentos fiscales, gestión de proveedores, egresos e ingresos históricos del terminal.</p>
        </div>
        
        <div className="flex gap-2">
          <button className="bg-amber-600 hover:bg-stone-900 hover:text-white text-stone-950 font-black tracking-wider py-3 px-5 rounded-xl border-2 border-amber-400 flex items-center justify-center gap-2 text-xs uppercase" style={{ minHeight: '44px' }}>
            <Calendar className="w-4.5 h-4.5 stroke-[2.5]" />
            Hoy, Octubre 24
          </button>
        </div>
      </header>

      {/* Success Banner */}
      {successPurchaseMsg && (
        <div className="p-4 bg-green-50 border-3 border-green-600 text-green-950 rounded-2xl flex items-center justify-between gap-4 font-mono text-xs shadow-bold animate-bounce">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="text-green-600 w-5 h-5 flex-shrink-0" />
            <span><strong>[NOTIFICACIÓN DE STOCK]</strong> {successPurchaseMsg}</span>
          </div>
          <button 
            onClick={() => setSuccessPurchaseMsg(null)} 
            className="p-1 px-2.5 bg-stone-950/5 hover:bg-stone-950/10 text-stone-900 font-extrabold rounded-lg"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Summary KPI Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-2xl border-2 border-stone-850 shadow-bold relative overflow-hidden flex flex-col justify-between h-36">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-stone-500">Utilidad Neta (Tiempo Real)</span>
            <p className="text-3xl font-black font-mono text-stone-950 mt-1">${utilidadReal.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-1 text-amber-700 font-extrabold text-xs">
            <Sparkles className="w-4 h-4 stroke-[2.5]" /> Ventas menos Costos de Fórmula
          </div>
          <div className="absolute -right-4 -bottom-4 text-stone-100 font-black text-[100px] select-none font-mono pointer-events-none opacity-40 leading-none font-serif">
            $
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-stone-850 shadow-bold flex flex-col justify-between h-36 border-l-8 border-l-red-600">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-red-600">Egresos de Planta (Compras de MP)</span>
            <p className="text-3xl font-black font-mono text-stone-950 mt-1">${(totalEgresos).toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono font-bold text-stone-500">
              <span>Presupuesto Insumos Sincronizado</span>
              <span>45% ocupado</span>
            </div>
            <div className="h-2 bg-stone-100 rounded-full overflow-hidden border">
              <div className="h-full bg-red-600 rounded-full" style={{ width: '45%' }} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-stone-850 shadow-bold flex flex-col justify-between h-36 border-l-8 border-l-green-600">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-green-600">Ingresos Brutos de Caja</span>
            <p className="text-3xl font-black font-mono text-stone-950 mt-1">${(totalIngresos).toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono font-bold text-stone-500">
              <span>Meta de Despacho Diario</span>
              <span>85% completado</span>
            </div>
            <div className="h-2 bg-stone-100 rounded-full overflow-hidden border">
              <div className="h-full bg-green-500 rounded-full" style={{ width: '85%' }} />
            </div>
          </div>
        </div>

      </section>

      {/* Interactive Actions & Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border-2 border-stone-850">
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              if (suppliers.length === 0) {
                alert('Debe crear al menos un proveedor en el "Directorio de Proveedores" antes de ingresar compras.');
                return;
              }
              setShowInvoiceModal(true);
            }}
            className="bg-amber-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 text-stone-950 font-black tracking-wide py-3 px-5 rounded-xl border-2 border-amber-400 flex items-center justify-center gap-2 text-xs uppercase"
            style={{ minHeight: '44px' }}
          >
            <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
            Ingreso facturas
          </button>

          <button
            onClick={() => setShowSupplierCard(!showSupplierCard)}
            className={`font-black font-mono text-xs px-4 py-3 rounded-xl border-2 uppercase flex items-center gap-2 transition-all ${
              showSupplierCard 
                ? 'bg-stone-900 text-white border-stone-900' 
                : 'bg-white text-stone-700 hover:bg-stone-100 border-stone-300'
            }`}
            style={{ minHeight: '44px' }}
          >
            <Users className="w-4 h-4" />
            {showSupplierCard ? 'Ocultar Proveedores' : 'Mostrar Proveedores'}
          </button>
        </div>

        {/* Categories toggle controls */}
        <div className="flex items-center gap-1.5 bg-stone-105 p-1 border-2 border-stone-300 rounded-xl bg-stone-100">
          <button
            onClick={() => handleSetFilterType('Venta')}
            className={`px-4 py-2.5 rounded-lg font-black font-mono text-[10px] uppercase tracking-wider transition-all ${
              filterType === 'Venta'
                ? 'bg-white text-amber-700 shadow-sm border border-stone-300'
                : 'text-stone-600 hover:bg-stone-200'
            }`}
          >
            Facturas de Ventas (POS)
          </button>
          <button
            onClick={() => handleSetFilterType('Compra')}
            className={`px-4 py-2.5 rounded-lg font-black font-mono text-[10px] uppercase tracking-wider transition-all ${
              filterType === 'Compra'
                ? 'bg-white text-amber-700 shadow-sm border border-stone-300'
                : 'text-stone-600 hover:bg-stone-200'
            }`}
          >
            Facturas de Compra (Insumos)
          </button>
        </div>
      </section>

      {/* 🏭 SECCIÓN NUEVA: DIRECTORIO DE PROVEEDORES CERTIFICADOS (REQUISITO FUNDAMENTAL) */}
      {showSupplierCard && (
        <section className="bg-white border-3 border-stone-800 rounded-3xl shadow-bold overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Col: Directory */}
          <div className="lg:col-span-8 p-6 space-y-4 border-b lg:border-b-0 lg:border-r border-stone-200">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-amber-500 rounded-lg text-stone-950 font-bold border border-stone-800">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-mono font-black text-stone-900 text-sm uppercase tracking-tight leading-none">
                    Directorio del Registro de Proveedores
                  </h3>
                  <p className="text-[10px] text-stone-500 mt-0.5">Asociación de NIT para el cumplimiento de normativas de facturación nacional colombiana.</p>
                </div>
              </div>
              <span className="bg-amber-100 text-amber-800 font-mono text-[9px] px-2 py-0.5 rounded font-black uppercase">
                {suppliers.length} Registrados
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="w-4 h-4 text-stone-400" />
              </span>
              <input
                type="text"
                placeholder="Buscar proveedor por nombre, NIT, teléfono, correo o dirección..."
                value={supplierSearchQuery}
                onChange={(e) => setSupplierSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl focus:bg-white focus:border-stone-500 font-mono text-xs transition-all text-stone-950"
                style={{ minHeight: '44px' }}
                id="supplier-search-input"
              />
              {supplierSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSupplierSearchQuery('')}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400 hover:text-stone-700 font-bold text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {suppliers.filter(s => {
                const q = supplierSearchQuery.toLowerCase().trim();
                if (!q) return true;
                return (
                  s.name.toLowerCase().includes(q) ||
                  s.nit.toLowerCase().includes(q) ||
                  (s.phone && s.phone.toLowerCase().includes(q)) ||
                  (s.email && s.email.toLowerCase().includes(q)) ||
                  (s.address && s.address.toLowerCase().includes(q))
                );
              }).map(s => (
                <div key={s.id} className="p-3.5 bg-stone-50 rounded-xl border border-stone-250 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-stone-200 text-stone-700 font-black flex items-center justify-center font-mono text-[10px] flex-shrink-0 mt-0.5">
                    {s.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-stone-900 font-black text-xs truncate leading-none mb-1">{s.name}</p>
                    <p className="font-mono text-[10px] text-stone-500 uppercase tracking-tight">
                      NIT: <strong className="text-stone-900">{s.nit}</strong>
                    </p>
                    {s.phone && (
                      <p className="font-mono text-[10px] text-stone-700 mt-1.5 flex items-center gap-1.5">
                        <span className="text-stone-400">📞</span> <span className="truncate font-semibold">{s.phone}</span>
                      </p>
                    )}
                    {s.email && (
                      <p className="font-mono text-[10px] text-stone-700 mt-0.5 flex items-center gap-1.5">
                        <span className="text-stone-400">✉️</span> <span className="truncate font-medium text-stone-600">{s.email}</span>
                      </p>
                    )}
                    {s.address && (
                      <p className="font-mono text-[9px] text-stone-550 mt-1 pt-1 border-t border-stone-200 flex items-start gap-1">
                        <span className="text-stone-400">📍</span> <span>{s.address}</span>
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {suppliers.filter(s => {
                const q = supplierSearchQuery.toLowerCase().trim();
                if (!q) return true;
                return (
                  s.name.toLowerCase().includes(q) ||
                  s.nit.toLowerCase().includes(q) ||
                  (s.phone && s.phone.toLowerCase().includes(q)) ||
                  (s.email && s.email.toLowerCase().includes(q)) ||
                  (s.address && s.address.toLowerCase().includes(q))
                );
              }).length === 0 && (
                <p className="col-span-2 text-center text-xs text-stone-400 py-6 italic">No se encontraron proveedores para esta búsqueda.</p>
              )}
            </div>
          </div>

          {/* Right Col: Register Form */}
          <div className="lg:col-span-4 bg-stone-50 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h4 className="font-mono font-black text-xs text-stone-855 uppercase tracking-wide flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-amber-600" />
                  Crear Proveedor beforehand
                </h4>
                <p className="text-[9px] text-stone-400 mt-0.5">Registrar nit de la empresa proveedora.</p>
              </div>

              {supplierActionMsg && (
                <div className="p-2.5 bg-green-50 border border-green-350 text-green-800 font-bold text-[10px] font-mono rounded-lg">
                  {supplierActionMsg}
                </div>
              )}

              <form onSubmit={handleCreateSupplierSubmit} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-stone-550 font-mono uppercase mb-1">Nombre / Razón Social:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Levadura de Colombia S.A."
                    value={newSupName}
                    onChange={(e) => setNewSupName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-bold font-mono"
                    style={{ minHeight: '38px' }}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-550 font-mono uppercase mb-1">NIT / ID de Impuestos:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 890.345.123-4"
                    value={newSupNit}
                    onChange={(e) => setNewSupNit(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono font-bold"
                    style={{ minHeight: '38px' }}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-550 font-mono uppercase mb-1">Teléfono:</label>
                  <input
                    type="text"
                    placeholder="e.g. +57 (312) 456-7890"
                    value={newSupPhone}
                    onChange={(e) => setNewSupPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono font-bold"
                    style={{ minHeight: '38px' }}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-550 font-mono uppercase mb-1">Correo Electrónico:</label>
                  <input
                    type="email"
                    placeholder="e.g. ventas@proveedor.com"
                    value={newSupEmail}
                    onChange={(e) => setNewSupEmail(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono font-bold"
                    style={{ minHeight: '38px' }}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-stone-550 font-mono uppercase mb-1">Dirección Física:</label>
                  <input
                    type="text"
                    placeholder="e.g. Calle 10 #15-30, Bogotá"
                    value={newSupAddress}
                    onChange={(e) => setNewSupAddress(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono font-bold"
                    style={{ minHeight: '38px' }}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-stone-900 hover:bg-amber-600 hover:text-stone-950 font-mono text-[10px] font-black text-white hover:border-amber-400 border border-stone-800 rounded-lg uppercase transition-all flex items-center justify-center gap-1.5"
                  style={{ minHeight: '36px' }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  Registrar en Base de Datos
                </button>
              </form>
            </div>
          </div>

        </section>
      )}

      {/* Main Grid: Transaction History (Left) & Ticket Thermal Mirror (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Trend Columns Chart + Left Table list */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Transactions List */}
          <div className="bg-white rounded-2xl border-2 border-stone-850 shadow-bold overflow-hidden transition-all hover:shadow-giant duration-300">
            <div className="p-4 bg-stone-100 border-b flex justify-between items-center">
              <h3 className="font-extrabold font-mono tracking-tight text-sm uppercase flex items-center gap-2 text-stone-900">
                <span>Historial Reciente ({filterType === 'Venta' ? 'Venta POS' : 'Egresos'})</span>
                {selectedDayFilter !== 'Todos' && (
                  <span className="bg-amber-500/10 text-amber-800 text-[9px] px-2 py-0.5 border border-amber-300 rounded font-black">
                    Filtrado por: {selectedDayFilter}
                  </span>
                )}
              </h3>
              {selectedDayFilter !== 'Todos' && (
                <button
                  type="button"
                  onClick={() => setSelectedDayFilter('Todos')}
                  className="bg-white hover:bg-stone-200 border border-stone-300 text-[9px] font-mono font-black uppercase text-stone-700 px-2 py-1 rounded transition-all"
                >
                  Mostrar Todos ✕
                </button>
              )}
            </div>

            <div className="overflow-x-auto select-none">
              <table className="w-full text-left font-sans text-xs">
                <tbody className="divide-y divide-stone-100 font-bold">
                  {filteredTx.map(t => (
                    <tr 
                      key={t.id} 
                      onClick={() => setSelectedTicketId(t.id)}
                      className={`hover:bg-amber-50/20 cursor-pointer transition-colors ${
                        selectedTicketId === t.id ? 'bg-amber-500/10' : ''
                      }`}
                    >
                      <td className="px-6 py-4 font-mono text-amber-800 w-[100px]">#{t.id}</td>
                      <td className="px-6 py-4 font-mono text-stone-400 w-[120px]">{t.timestamp}</td>
                      <td className="px-6 py-4 text-stone-950 font-extrabold max-w-[280px] truncate">
                        {t.itemsName}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-sm w-[110px]">
                        ${t.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center w-[100px]">
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 border border-green-300 rounded-full text-[9px] font-black uppercase font-mono">
                          PAGADA
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right w-[60px]">
                        <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => setSelectedTicketId(t.id)}
                            className="p-1 px-2 text-stone-600 hover:bg-stone-100 rounded border"
                            title="Visualizar Recibo"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredTx.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-xs text-stone-450 italic">Ningún documento emitido en esta categoría.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-stone-50 p-3 px-6 flex justify-between items-center text-[11px] font-mono border-t">
              <span className="text-stone-500">Mostrando {filteredTx.length} de {filteredTx.length} documentos emitidos</span>
              <span className="text-green-600 font-bold">Resumen Diario Conciliado con INVIMA</span>
            </div>
          </div>

          {/* 📊 Sales chart */}
          <div className="bg-white p-6 rounded-3xl border-3 border-stone-900 shadow-giant space-y-6 relative overflow-hidden" id="interactive-analysis-card">
            <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-stone-900 text-amber-400 rounded-xl border-2 border-stone-950 shadow-md">
                  <BarChart3 className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-black font-mono uppercase tracking-tight text-stone-950 flex items-center gap-1.5">
                    Consola Analítica de Rendimiento
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-stone-500 font-mono">Consolidación en tiempo real y simulación de demanda estimada.</p>
                </div>
              </div>

              {/* Day filter indicator badge */}
              {selectedDayFilter !== 'Todos' && (
                <button
                  onClick={() => setSelectedDayFilter('Todos')}
                  className="px-2.5 py-1 bg-amber-500 border-2 border-stone-900 text-stone-950 text-[10px] font-black font-mono rounded-lg hover:bg-stone-950 hover:text-white transition-all shadow-md animate-pulse flex items-center gap-1.5 uppercase"
                >
                  Día: {selectedDayFilter} <span className="text-xs">✕</span>
                </button>
              )}
            </div>

            {/* Interactive Metrics Toggles & Value Previews */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-stone-50 p-3.5 rounded-2xl border-2 border-stone-250">
              <div className="md:col-span-2 flex items-center gap-1 bg-stone-200/60 p-1 border border-stone-300 rounded-xl">
                <button
                  type="button"
                  onClick={() => setChartSubMetric('amount')}
                  className={`flex-1 py-1.5 rounded-lg font-black font-mono text-[10px] uppercase tracking-wide transition-all ${
                    chartSubMetric === 'amount'
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-550 hover:bg-stone-200'
                  }`}
                  style={{ minHeight: '30px' }}
                >
                  Monto Bruto ($)
                </button>
                <button
                  type="button"
                  onClick={() => setChartSubMetric('count')}
                  className={`flex-1 py-1.5 rounded-lg font-black font-mono text-[10px] uppercase tracking-wide transition-all ${
                    chartSubMetric === 'count'
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-550 hover:bg-stone-200'
                  }`}
                  style={{ minHeight: '30px' }}
                >
                  Volumen (Docs)
                </button>
              </div>

              <div className="text-right sm:text-left">
                <p className="text-[8px] uppercase tracking-wider font-mono font-bold text-stone-500">Semana Proyectada</p>
                <p className="text-base font-black font-mono text-stone-900">
                  ${chartDays.reduce((sum, d) => {
                    const dayTxs = transactions.filter(t => t.type === filterType && getTransactionDay(t.id) === d);
                    const realSum = dayTxs.reduce((currSum, t) => currSum + t.amount, 0);
                    const base = filterType === 'Venta' 
                      ? ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[d] || 40) 
                      : ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[d] || 40) * 0.45;
                    return sum + ((base + realSum) * (1 + (projectionSlider / 100)));
                  }, 0).toFixed(2)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[8px] uppercase tracking-wider font-mono font-bold text-stone-500">Operaciones Est.</p>
                <p className="text-base font-black font-mono text-amber-700">
                  {chartDays.reduce((sum, d) => {
                    const dayTxs = transactions.filter(t => t.type === filterType && getTransactionDay(t.id) === d);
                    const baseCount = filterType === 'Venta' ? Math.ceil(({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[d] || 40) / 15) : 1;
                    return sum + Math.round((baseCount + dayTxs.length) * (1 + (projectionSlider / 100)));
                  }, 0)} un.
                </p>
              </div>
            </div>

            {/* Custom interactive columns chart */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1 text-[9px] font-mono font-bold text-stone-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Gráfico de Rendimiento ({filterType === 'Venta' ? 'Facturado' : 'Gastos'})
                </span>
                <span>Clic en barra para filtrar el historial de arriba</span>
              </div>
              
              <div className="h-48 relative border-b border-stone-200 pb-1.5 flex items-end">
                
                {/* SVG Trend line component Overlay - Calculated Dynamically */}
                <svg className="absolute inset-0 w-full h-28 pointer-events-none z-30 overflow-visible" viewBox="0 0 700 112" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradientSpec" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={filterType === 'Venta' ? '#22c55e' : '#f43f5e'} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={filterType === 'Venta' ? '#06b6d4' : '#f97316'} stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="0" y1="15" x2="700" y2="15" stroke="#e7e5e4" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="56" x2="700" y2="56" stroke="#e7e5e4" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="97" x2="700" y2="97" stroke="#e7e5e4" strokeWidth="1" strokeDasharray="3,3" />

                  {/* Dynamic Area Under Curve */}
                  {(() => {
                    const points = chartDays.map((day, i) => {
                      const dayTxs = transactions.filter(t => t.type === filterType && getTransactionDay(t.id) === day);
                      const multiplier = 1 + (projectionSlider / 100);
                      let val = 0;
                      if (chartSubMetric === 'amount') {
                        const realSum = dayTxs.reduce((sum, t) => sum + t.amount, 0);
                        const base = filterType === 'Venta' 
                          ? ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) 
                          : ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) * 0.45;
                        val = (base + realSum) * multiplier;
                      } else {
                        const baseCount = filterType === 'Venta' ? Math.ceil(({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) / 15) : 1;
                        val = Math.round((baseCount + dayTxs.length) * multiplier);
                      }
                      const maxVal = chartSubMetric === 'amount' 
                        ? (filterType === 'Venta' ? 350 : 150) * multiplier
                        : 20 * multiplier;
                      const percentageHeight = Math.max(10, Math.min(100, (val / maxVal) * 100));
                      const x = 50 + i * 100;
                      const y = 112 - (percentageHeight / 100) * 92 - 10;
                      return { x, y };
                    });

                    // Build Cubic Spline path
                    const pathString = points.reduce((acc, p, i, arr) => {
                      if (i === 0) return `M ${p.x} ${p.y}`;
                      const prev = arr[i - 1];
                      const cpX1 = prev.x + 50;
                      const cpY1 = prev.y;
                      const cpX2 = p.x - 50;
                      const cpY2 = p.y;
                      return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
                    }, '');

                    const areaString = `${pathString} L 650 112 L 50 112 Z`;

                    return (
                      <>
                        <path d={areaString} fill="url(#chartGradientSpec)" />
                        <path 
                          d={pathString} 
                          fill="none" 
                          stroke={filterType === 'Venta' ? '#0ea5e9' : '#f97316'} 
                          strokeWidth="4" 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          className="opacity-25"
                        />
                        <path 
                          d={pathString} 
                          fill="none" 
                          stroke={filterType === 'Venta' ? '#10b981' : '#f43f5e'} 
                          strokeWidth="2.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                        />
                        {points.map((p, idx) => {
                          const isSel = selectedDayFilter === chartDays[idx];
                          return (
                            <g key={idx}>
                              {isSel && (
                                <circle cx={p.x} cy={p.y} r="10" fill={filterType === 'Venta' ? '#10b981' : '#f43f5e'} className="opacity-30 animate-ping" />
                              )}
                              <circle 
                                cx={p.x} 
                                cy={p.y} 
                                r={isSel ? "6.5" : "4.5"} 
                                fill={isSel ? '#ffffff' : (filterType === 'Venta' ? '#10b981' : '#f43f5e')} 
                                stroke={isSel ? (filterType === 'Venta' ? '#10b981' : '#f43f5e') : '#ffffff'} 
                                strokeWidth="2" 
                              />
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>

                {/* Vertical columns container aligned centerwise */}
                <div className="w-full flex justify-between gap-2.5 sm:gap-4 px-2 select-none h-28 relative z-20">
                  {chartDays.map((day) => {
                    const dayTxs = transactions.filter(t => t.type === filterType && getTransactionDay(t.id) === day);
                    const multiplier = 1 + (projectionSlider / 100);
                    
                    let val = 0;
                    let displayValue = '';
                    
                    if (chartSubMetric === 'amount') {
                      const realSum = dayTxs.reduce((sum, t) => sum + t.amount, 0);
                      const base = filterType === 'Venta' 
                        ? ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) 
                        : ({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) * 0.45;
                      val = (base + realSum) * multiplier;
                      displayValue = `$${val.toFixed(2)}`;
                    } else {
                      const baseCount = filterType === 'Venta' ? Math.ceil(({ 'Lun': 60, 'Mar': 85, 'Mie': 70, 'Jue': 110, 'Vie': 140, 'Sab': 50, 'Dom': 30 }[day] || 40) / 15) : 1;
                      val = Math.round((baseCount + dayTxs.length) * multiplier);
                      displayValue = `${val} docs`;
                    }

                    const maxVal = chartSubMetric === 'amount' 
                      ? (filterType === 'Venta' ? 350 : 150) * multiplier
                      : 20 * multiplier;
                    
                    const percentageHeight = Math.max(10, Math.min(100, (val / maxVal) * 100));
                    const isFiltered = selectedDayFilter === day;
                    const hasSelection = selectedDayFilter !== 'Todos';

                    return (
                      <div 
                        key={day} 
                        onClick={() => handleBarClick(day)}
                        className="flex-1 flex flex-col justify-end items-center h-full cursor-pointer group"
                      >
                        {/* Interactive dynamic column fill */}
                        <div 
                          className={`w-full rounded-t-lg transition-all duration-300 relative border-l-2 border-r-2 ${
                            isFiltered 
                              ? 'bg-gradient-to-t from-amber-500 to-amber-400 border-amber-600 scale-102 shadow-lg ring-3 ring-amber-300' 
                              : hasSelection 
                                ? 'bg-stone-250/20 border-stone-200 opacity-20 hover:opacity-100 hover:bg-stone-300' 
                                : filterType === 'Venta'
                                  ? 'bg-gradient-to-t from-emerald-500/15 to-emerald-400/35 border-emerald-600/50 group-hover:from-emerald-500/25 group-hover:to-emerald-400/55'
                                  : 'bg-gradient-to-t from-rose-500/15 to-rose-400/35 border-rose-600/50 group-hover:from-rose-500/25 group-hover:to-rose-400/55'
                          }`}
                          style={{ height: `${percentageHeight}%` }}
                        >
                          {/* Inner soft animation pulsing line inside the bar */}
                          {isFiltered && (
                            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                          )}
                        </div>
                        
                        {/* Interactive hover tooltip markup */}
                        <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-10 bg-stone-950 text-white border border-stone-800 text-[10px] font-mono p-2 rounded-xl shadow-giant pointer-events-none transition-all duration-150 transform translate-y-2 group-hover:translate-y-0 whitespace-nowrap z-50 text-center">
                          <p className="font-extrabold text-amber-400">{displayValue}</p>
                          <p className="text-[7.5px] text-stone-400">{dayTxs.length} transacciones reales</p>
                          <p className="text-[7px] text-stone-500 font-sans italic">Haga clic para filtar lista</p>
                        </div>
                        
                        <span className={`text-[10px] font-mono font-bold uppercase transition-all mt-1.5 tracking-wider ${
                          isFiltered 
                            ? 'text-amber-800 font-black underline decoration-2' 
                            : 'text-stone-550 group-hover:text-stone-900'
                        }`}>
                          {day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Simulated projection slider widget */}
            <div className="bg-stone-50 border-2 border-dashed border-stone-300 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-stone-700 font-extrabold">
                  <Sliders className="w-4 h-4 text-stone-600" />
                  <span>SIMULADOR DE ESTIMACIÓN DE DEMANDA</span>
                </div>
                <span className="px-2 py-0.5 bg-amber-100 border border-amber-300 text-amber-800 font-mono text-[9px] font-black rounded uppercase">
                  Factor: +{projectionSlider}%
                </span>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={projectionSlider}
                  onChange={(e) => setProjectionSlider(Number(e.target.value))}
                  className="flex-1 accent-stone-900 cursor-ew-resize py-1.5"
                  style={{ minHeight: '38px' }}
                />
                <button
                  type="button"
                  onClick={() => setProjectionSlider(0)}
                  disabled={projectionSlider === 0}
                  className="px-2.5 py-1.5 bg-white hover:bg-stone-200 disabled:opacity-30 border border-stone-300 rounded-lg text-[9px] font-mono font-bold uppercase text-stone-700 transition-all shadow-sm"
                  style={{ minHeight: '34px' }}
                >
                  Reiniciar
                </button>
              </div>

              <p className="text-[9px] text-stone-500 font-mono italic leading-normal">
                Nota: Ajuste el selector para planificar la proyección de compras de harina, levadura e insumos o estimar los picos de facturación para la próxima semana.
              </p>
            </div>
          </div>

        </div>

        {/* Right Twin column: Warnings and Receipt mimic */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Audit Advice banner */}
          <div className="bg-amber-100/50 p-5 rounded-2xl border-2 border-amber-300 flex items-start gap-3">
            <Info className="w-6 h-6 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold text-amber-900 text-sm">Próximos Vencimientos</h4>
              <p className="text-xs text-amber-800 leading-normal mt-1.5">
                Tiene 3 facturas de proveedores que vencen en los próximos 5 días. Asegúrese de programar los pagos para evitar recargos aduanales en bultos de harina de trigo.
              </p>
            </div>
          </div>

          {/* Thermal Receipt Simulation */}
          <div className="bg-white p-5 rounded-2xl border-3 border-dashed border-stone-800 relative flex flex-col items-center">
            {/* Visual tape */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-2.5 bg-stone-300 rounded-b-xl" />
            
            <div className="text-center mt-4 w-full">
              <h4 className="font-black text-stone-900 text-xl uppercase tracking-tighter font-mono">
                {activeTxForReceipt.type === 'Compra' ? 'EGRESO DE ALMACÉN' : 'SUPER PAN'}
              </h4>
              <p className="text-[10px] text-stone-500 font-mono">
                {activeTxForReceipt.type === 'Compra' ? 'PROV / SUMINISTROS PLANTA' : 'NIT: 800.123.456-1'}
              </p>
              <p className="text-[10px] text-stone-500 font-mono">
                {activeTxForReceipt.type === 'Compra' ? 'DOCUMENTACIÓN DE INVENTARIO' : 'CALLE DE LOS PANADEROS COLOMBIA'}
              </p>
              
              <div className="border-t-2 border-dotted border-stone-300 w-full my-3" />
              
              <p className="font-black text-xs font-mono uppercase text-stone-800 leading-none">
                {activeTxForReceipt.type === 'Compra' ? 'Factura de Compra / Insumo' : 'Ticket Fiscal de Caja'}
              </p>
              <p className="text-[10px] text-stone-550 font-mono mt-1">
                Ref ID: #{activeTxForReceipt.id} | {activeTxForReceipt.timestamp}
              </p>
            </div>

            {/* List items representation */}
            <div className="w-full font-mono text-[11px] leading-relaxed space-y-1.5 my-4 text-stone-800">
              <div className="flex justify-between border-b pb-1 font-bold">
                <span>CONCEPTO DESCRIPCIóN</span>
                <span>TOTAL</span>
              </div>
              <div className="flex justify-between items-start pt-1">
                <span className="truncate max-w-[180px] capitalize">{activeTxForReceipt.itemsName}</span>
                <span className="font-bold flex-shrink-0 ml-2">${activeTxForReceipt.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                <span>{activeTxForReceipt.type === 'Compra' ? 'Silos: Planta Principal' : 'Unidad: Terminal POS A-01'}</span>
                <span>{activeTxForReceipt.type === 'Compra' ? 'Retención en Fte. Auto' : 'Impuesto IVA Inc. 13%'}</span>
              </div>
            </div>

            <div className="border-t-2 border-dotted border-stone-300 w-full my-3" />

            <div className="w-full flex justify-between font-black text-base text-stone-950 font-mono leading-none">
              <span>{activeTxForReceipt.type === 'Compra' ? 'TOTAL DESEMBOLSADO:' : 'VALOR LIQUIDADO:'}</span>
              <span className={activeTxForReceipt.type === 'Compra' ? 'text-red-700' : 'text-green-700'}>
                ${activeTxForReceipt.amount.toFixed(2)}
              </span>
            </div>

            {/* QR Code */}
            <div className="mt-6 w-full text-center">
              <div className="w-28 h-28 mx-auto border-2 border-stone-300 rounded-xl p-1.5 bg-stone-50 flex items-center justify-center">
                <img 
                  alt="QR Code de Facturación" 
                  className="w-full h-full opacity-80" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAcFl7_WHMhMajH6cOCn7tKlBh35ZBfJu60P_bkcvoGk_zm1rdAMu8jrpCka7z70cVfO-A0RSY5y2IBGAj5wIPJ2x-CJkZPCg_8NKz3nsald9jmyh_LT2vd8gle1_L8VNkSpOb5tYrenyMd3Y--sbsUFePc0R6K-a7VcZTciIVKcsjtwV1zerAN0yvftz2-6lzwUWf1S5JJI4M9gZtFETEMlvacONvtVVy5EVWffDSegTVT8OruTZ1v3lrmsh-qAh2rTKWghWECbxRd"
                />
              </div>
              <p className="text-[9px] text-stone-400 font-mono mt-3 uppercase tracking-wider font-bold">
                Sincronización Fiscal Certificada
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice purchase modal overlay */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-900 shadow-giant max-w-md w-full">
            <h3 className="font-extrabold text-stone-950 text-base uppercase tracking-tight font-mono border-b pb-3" id="modal-invoice-title">
              Ingreso facturas
            </h3>
            
            <div className="py-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Tipo de Documento</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl border">
                  <button
                    type="button"
                    onClick={() => setPurchaseType('Compra')}
                    className={`py-2 text-[11px] font-mono font-bold rounded-lg transition-all ${
                      purchaseType === 'Compra' ? 'bg-white text-stone-950 border shadow-sm' : 'text-stone-500'
                    }`}
                    id="doc-type-compra"
                  >
                    Compra (Gasto Silos)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseType('Venta')}
                    className={`py-2 text-[11px] font-mono font-bold rounded-lg transition-all ${
                      purchaseType === 'Venta' ? 'bg-white text-stone-950 border shadow-sm' : 'text-stone-500'
                    }`}
                    id="doc-type-venta"
                  >
                    Venta Especial
                  </button>
                </div>
              </div>

              {/* Categoría de Factura: Permite seleccionar si es Insumo o Producto Terminado de terceros */}
              <div>
                <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Categoría de Factura</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl border">
                  <button
                    type="button"
                    onClick={() => setPurchaseItemCategory('Insumo')}
                    className={`py-2 text-[10px] font-mono font-bold rounded-lg transition-all uppercase ${
                      purchaseItemCategory === 'Insumo' ? 'bg-amber-600 text-stone-950 border border-amber-500 font-black shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                    id="category-insumo-btn"
                  >
                    Materia Prima/Insumo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPurchaseItemCategory('ProductoTerminado')}
                    className={`py-2 text-[10px] font-mono font-bold rounded-lg transition-all uppercase ${
                      purchaseItemCategory === 'ProductoTerminado' ? 'bg-amber-600 text-stone-950 border border-amber-500 font-black shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                    id="category-finished-btn"
                  >
                    Producto Terminado
                  </button>
                </div>
              </div>

              {/* 1. Proveedor: Lista Desplegable (REQUISITO FUNDAMENTAL) */}
              <div>
                <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Proveedor (Seleccionar Nit)</label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-stone-50 focus:bg-white border-2 border-stone-300 rounded-xl text-stone-950 font-bold font-mono text-xs"
                  style={{ minHeight: '44px' }}
                  id="supplier-select-dropdown"
                >
                  <option value="">-- Seleccionar Proveedor --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} (NIT: {s.nit})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-stone-400 mt-1">¿No encuentra el proveedor? Ciérre e infórmelo en el Directorio de Proveedores.</p>
              </div>

              {purchaseItemCategory === 'Insumo' ? (
                <>
                  {/* 2. Insumo / Materia prima: Lista Desplegable */}
                  <div>
                    <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1 mr-1">Materia Prima / Insumo Surtido</label>
                    <select
                      value={selectedIngredientId}
                      onChange={(e) => setSelectedIngredientId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-stone-50 focus:bg-white border-2 border-stone-300 rounded-xl text-stone-950 font-bold font-mono text-xs"
                      style={{ minHeight: '44px' }}
                      id="ingredient-select-dropdown"
                    >
                      <option value="">-- Seleccionar Insumo --</option>
                      {ingredients.map(ing => (
                        <option key={ing.id} value={ing.id}>
                          {ing.name} ({ing.unit}) — En stock: {ing.currentKgs} Kg
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3. Producto Relacionado (Opcional): Lista Desplegable */}
                  <div>
                    <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Producto de Destino Relacionado (Opcional)</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-stone-50 focus:bg-white border-2 border-stone-300 rounded-xl text-stone-904 font-bold font-mono text-xs"
                      style={{ minHeight: '44px' }}
                      id="asoc-product-select-dropdown"
                    >
                      <option value="">-- Ninguno (Suministro General de Silo) --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-stone-400 mt-1">Asociación analítica para cálculo de márgenes y costo industrial por pieza.</p>
                  </div>
                </>
              ) : (
                <>
                  {/* 2. Producto Terminado para compra a terceros */}
                  <div>
                    <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Producto Terminado (Compra Terceros)</label>
                    <select
                      value={selectedFinishedProductId}
                      onChange={(e) => setSelectedFinishedProductId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-stone-50 focus:bg-white border-2 border-stone-300 rounded-xl text-stone-950 font-bold font-mono text-xs"
                      style={{ minHeight: '44px' }}
                      id="finished-product-purchase-select"
                    >
                      <option value="">-- Seleccionar Producto --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Stock vitrina: {p.stock} un.)
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-stone-400 mt-1">Suma directa al stock físico de vitrina para venta.</p>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-4">
                {purchaseItemCategory === 'Insumo' ? (
                  <div>
                    <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Cantidad (Kg / un.)</label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      value={purchaseWeightKgs}
                      onChange={(e) => setPurchaseWeightKgs(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl text-stone-950 font-mono font-bold"
                      style={{ minHeight: '44px' }}
                      id="purchase-weight-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Cantidad (Unidades)</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={purchaseProductQty}
                      onChange={(e) => setPurchaseProductQty(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl text-stone-950 font-mono font-bold"
                      style={{ minHeight: '44px' }}
                      id="purchase-product-qty-input"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-600 font-mono uppercase mb-1">Monto Total Factura ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={purchaseTotalPrice}
                    onChange={(e) => setPurchaseTotalPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-stone-300 rounded-xl text-stone-950 font-mono font-bold"
                    style={{ minHeight: '44px' }}
                    id="purchase-price-input"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="py-3 bg-stone-100 rounded-xl font-bold text-stone-600 hover:bg-stone-200 transition-colors"
                style={{ minHeight: '44px' }}
                id="cancel-invoice-btn"
              >
                Cancelar
              </button>
              <button
                onClick={handleRegisterInvoice}
                className="py-3 bg-amber-600 text-stone-950 font-extrabold border-2 border-amber-400 rounded-xl hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
                style={{ minHeight: '44px' }}
                id="submit-invoice-btn"
              >
                Ingresar Factura
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
