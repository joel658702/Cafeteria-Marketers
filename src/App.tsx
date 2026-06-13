/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  HelpCircle, 
  UserCheck, 
  CheckCircle2, 
  Settings, 
  VolumeX, 
  Volume2,
  Clock,
  LogOut,
  X,
  PlusSquare,
  BadgeAlert
} from 'lucide-react';

import { Product, CartItem, Ingredient, InvimaCheck, OvenTelemetry, Transaction, Supplier, PendingOrder } from './types';
import { 
  getProducts, getIngredients, getOvens, getInvimaChecks, getTransactions, getSuppliers, getPendingOrders,
  processSale, produceBatch, updateProductStock, updateIngredientStock, updateProductLimits,
  updateIngredientLimits, createProduct, deleteProduct, createTransaction, createSupplier,
  deletePendingOrder, updateOvenStatus, updateInvimaStatus, updateInvimaObs
} from './services/api';

import Sidebar from './components/Sidebar';
import CommandCenter from './components/CommandCenter';
import CommandCenterDark from './components/CommandCenterDark';
import Caja from './components/Caja';
import Inventario from './components/Inventario';
import Reportes from './components/Reportes';
import AuditoriaInvima from './components/AuditoriaInvima';

export default function App() {
  // Navigation tab state
  const [currentTab, setTab] = useState<string>('command-center');
  
  // App-wide dataset states for real time interactivity
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [checklist, setChecklist] = useState<InvimaCheck[]>([]);
  const [ovens, setOvens] = useState<OvenTelemetry[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);

  useEffect(() => {
    async function loadData() {
      const cachedTransactions = localStorage.getItem('bakery_transactions');
      const cachedChecklist = localStorage.getItem('bakery_checklist');

      const safeParse = (data: string | null, fallback: any) => {
        if (!data) return fallback;
        try {
          return JSON.parse(data) || fallback;
        } catch {
          return fallback;
        }
      };

      const cachedProducts = localStorage.getItem('bakery_products');
      if (cachedProducts && safeParse(cachedProducts, null)) setProducts(safeParse(cachedProducts, []));
      else setProducts(await getProducts());

      const cachedIngredients = localStorage.getItem('bakery_ingredients');
      if (cachedIngredients && safeParse(cachedIngredients, null)) setIngredients(safeParse(cachedIngredients, []));
      else setIngredients(await getIngredients());

      if (cachedTransactions && safeParse(cachedTransactions, null)) setTransactions(safeParse(cachedTransactions, []));
      else setTransactions(await getTransactions());

      const cachedPendingOrders = localStorage.getItem('bakery_orders');
      if (cachedPendingOrders && safeParse(cachedPendingOrders, null)) setPendingOrders(safeParse(cachedPendingOrders, []));
      else setPendingOrders(await getPendingOrders());

      const cachedAdjustments = localStorage.getItem('bakery_adjustments');
      if (cachedAdjustments) {
        const parsedAdj = safeParse(cachedAdjustments, []);
        if (Array.isArray(parsedAdj) && parsedAdj.length > 0) setRecentAdjustments(parsedAdj);
      }

      if (cachedChecklist && safeParse(cachedChecklist, null)) setChecklist(safeParse(cachedChecklist, []));
      else setChecklist(await getInvimaChecks());

      // Fetch ones that don't have local cache yet
      setOvens(await getOvens());
      setSuppliers(await getSuppliers());
    }
    loadData();
  }, []);

  // Guardar estado localmente cuando cambian las variables clave
  useEffect(() => {
    if (products.length > 0) localStorage.setItem('bakery_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (ingredients.length > 0) localStorage.setItem('bakery_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    if (transactions.length > 0) localStorage.setItem('bakery_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    if (pendingOrders.length > 0) localStorage.setItem('bakery_orders', JSON.stringify(pendingOrders));
  }, [pendingOrders]);
  
  
  // User/Operator selection state
  const [operatorName, setOperatorName] = useState<string>('Marta Rodríguez');
  const [terminalId, setTerminalId] = useState<string>('Terminal 01 - Principal');

  // Volume alert sound state (industrial feedback simulation)
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Success message state for POS validation
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Recent stock adjustment forms memory list
  const [recentAdjustments, setRecentAdjustments] = useState<
    { timestamp: string; productName: string; type: 'Entrada' | 'Salida'; causal: string; qty: number }[]
  >([
    { timestamp: 'Hoy, 10:45 AM', productName: 'Bolillo Integral', type: 'Salida', causal: 'Merma (Harinas húmedas / Caída)', qty: 5 },
    { timestamp: 'Hoy, 06:00 AM', productName: 'Croissant de Mantequilla', type: 'Entrada', causal: 'Ingreso de lote horneado', qty: 50 },
    { timestamp: 'Ayer, 08:30 PM', productName: 'Pan de Masa Madre', type: 'Salida', causal: 'Donaciones autorizadas', qty: 12 }
  ]);

  useEffect(() => {
    if (recentAdjustments.length > 0) localStorage.setItem('bakery_adjustments', JSON.stringify(recentAdjustments));
  }, [recentAdjustments]);

  // Turn closing action state
  const [showShiftCloseModal, setShowShiftCloseModal] = useState(false);

  // Interactive core state handlers
  const handleAddToCart = (productId: string) => {
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct || targetProduct.stock <= 0) return;

    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === productId);
      if (existing) {
        if (existing.quantity < targetProduct.stock) {
          playAudioClick();
          return prevCart.map(item => 
            item.product.id === productId 
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return prevCart;
      } else {
        playAudioClick();
        return [...prevCart, { product: targetProduct, quantity: 1 }];
      }
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct) return;

    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === productId);
      if (!existing) return prevCart;

      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        playAudioClick();
        return prevCart.filter(item => item.product.id !== productId);
      } else if (nextQty <= targetProduct.stock) {
        playAudioClick();
        return prevCart.map(item =>
          item.product.id === productId
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return prevCart;
    });
  };

  const handleClearCart = () => {
    setCart([]);
    playAudioClick();
  };

  // Deduced stock once sale is authorized
  // Deduced stock once sale is authorized
  const handleProcessSale = async (paymentMethod: 'Efectivo' | 'Tarjeta') => {
    if (cart.length === 0) return;

    const fileId = 'T-98' + (transactions.length + 12);
    const timestamp = 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const total = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const itemsName = cart.map(item => `${item.quantity}x ${item.product.name}`).join(', ');

    // Workflow: Iterar sobre la fórmula de cada producto para descontar Materias Primas
    const deductionMap = new Map<string, number>();

    cart.forEach(item => {
      if (item.product.formula) {
        item.product.formula.forEach(f => {
          const ing = ingredients.find(i => i.id === f.ingredientId);
          const multiplier = (ing?.unit === 'gramos' || ing?.unit === 'mililitros') ? 1000 : 1;
          const totalIngredientUsed = f.amount * multiplier * item.quantity;
          deductionMap.set(f.ingredientId, (deductionMap.get(f.ingredientId) || 0) + totalIngredientUsed);
        });
      }
    });

    try {
      // Descontar inventario de materias primas asegurando inmutabilidad para React
      const nextIngredients = ingredients.map(ing => {
        const qtyUsed = deductionMap.get(ing.id);
        if (qtyUsed) {
          const newStock = Math.max(0, ing.currentKgs - qtyUsed);
          const limitedStock = Number(Math.min(newStock, ing.maxKgs).toFixed(3));
          const status = limitedStock <= ing.minKgs ? 'Crítico' : limitedStock <= ing.minKgs * 1.5 ? 'Advertencia' : 'Óptimo';
          
          updateIngredientStock(ing.id, limitedStock, status).catch(() => {});
          return { ...ing, currentKgs: limitedStock, status };
        }
        return ing;
      });

      // También descontar el stock del producto terminado
      const nextProducts = products.map(p => {
        const cartItem = cart.find(c => c.product.id === p.id);
        if (cartItem) {
          const newStock = Math.max(0, p.stock - cartItem.quantity);
          updateProductStock(p.id, newStock).catch(() => {});
          return { ...p, stock: newStock };
        }
        return p;
      });

      const newTx: Transaction = {
        id: fileId,
        timestamp,
        itemsName,
        type: 'Venta',
        amount: total,
        paymentMethod
      };

      try {
        await createTransaction(newTx);
      } catch (err) {
        console.warn('Fallback: created local transaction instead of DB', err);
      }

      setIngredients(nextIngredients);
      setProducts(nextProducts);
      setTransactions(prev => [newTx, ...prev]);
      
      const totalProducts = cart.reduce((sum, item) => sum + item.quantity, 0);
      setSuccessMessage(`Recibo impreso bajo el Ticket ID #${fileId}. Venta de ${totalProducts} producto(s) registrada correctamente.`);
      playBongSound();
    } catch (e: any) {
      alert("Error procesando venta: " + e.message);
    }
  };

  const handleUndoLastSale = () => {
    const deductionMap = new Map<string, number>();
    cart.forEach(item => {
      if (item.product.formula) {
        item.product.formula.forEach(f => {
          const ing = ingredients.find(i => i.id === f.ingredientId);
          const multiplier = (ing?.unit === 'gramos' || ing?.unit === 'mililitros') ? 1000 : 1;
          const totalIngredientUsed = f.amount * multiplier * item.quantity;
          deductionMap.set(f.ingredientId, (deductionMap.get(f.ingredientId) || 0) + totalIngredientUsed);
        });
      }
    });

    const revertedIngredients = ingredients.map(ing => {
      const qtyUsed = deductionMap.get(ing.id);
      if (qtyUsed) {
        const restoredStock = Math.min(ing.currentKgs + qtyUsed, ing.maxKgs);
        const status = restoredStock <= ing.minKgs ? 'Crítico' : restoredStock <= ing.minKgs * 1.5 ? 'Advertencia' : 'Óptimo';
        updateIngredientStock(ing.id, restoredStock, status).catch(() => {});
        return { ...ing, currentKgs: restoredStock, status };
      }
      return ing;
    });

    const revertedProducts = products.map(p => {
      const cartItem = cart.find(c => c.product.id === p.id);
      if (cartItem) {
        const restoredStock = Math.min(p.stock + cartItem.quantity, p.maxStock);
        updateProductStock(p.id, restoredStock).catch(() => {});
        return { ...p, stock: restoredStock };
      }
      return p;
    });

    const match = successMessage?.match(/Ticket ID #([^.]+)/);
    const lastTxId = match ? match[1] : null;
    
    if (lastTxId) {
      setTransactions(prev => prev.filter(t => t.id !== lastTxId));
    }

    setIngredients(revertedIngredients);
    setProducts(revertedProducts);
    setSuccessMessage(null);
    playAudioClick();
  };

  // Stock increment adjustments on physical depot
  const handleAdjustStock = async (productId: string, delta: number) => {
    if (productId.startsWith('I-') || productId.startsWith('MP-')) {
      const target = ingredients.find(i => i.id === productId);
      if (!target) return;
      const nextStock = Math.max(target.currentKgs + delta, 0);
      const limitedStock = Number(Math.min(nextStock, target.maxKgs).toFixed(3));
      const status = limitedStock <= target.minKgs ? 'Crítico' : limitedStock <= target.minKgs * 1.5 ? 'Advertencia' : 'Óptimo';
      
      const nextIngs = ingredients.map(i => i.id === productId ? { ...i, currentKgs: limitedStock, status } : i);
      setIngredients(nextIngs);
      playAudioClick();

      try {
        await updateIngredientStock(productId, limitedStock, status);
      } catch (e: any) {
        console.warn("Offline mode: inventory adjustment saved locally");
      }
      return;
    }

    const targetProd = products.find(p => p.id === productId);
    if (!targetProd) return;
    const nextStock = Math.max(targetProd.stock + delta, 0);
    const limitedProdStock = Math.min(nextStock, targetProd.maxStock);
    
    const nextProds = products.map(p => p.id === productId ? { ...p, stock: limitedProdStock } : p);
    setProducts(nextProds);
    playAudioClick();

    try {
      await updateProductStock(productId, limitedProdStock);
    } catch (e: any) {
      console.warn("Offline mode: inventory adjustment saved locally");
    }
  };

  // Rapid creations of catalog references 
  const handleAddProduct = async (newProd: Omit<Product, 'id'>) => {
    const fresh: Product = {
      ...newProd,
      minStock: (newProd as any).minStock ?? Math.round(newProd.maxStock * 0.15),
      id: 'P-0' + (products.length + 10)
    };
    
    setProducts([...products, fresh]);
    playBongSound();

    try {
      await createProduct(fresh);
    } catch(e: any) {
      console.warn("Offline mode: added product locally");
    }
  };

  const handleUpdateLimits = async (id: string, minLimit: number, maxLimit: number) => {
    if (id.startsWith('I-')) {
      const ing = ingredients.find(i => i.id === id);
      if (!ing) return;
      const nextStatus = ing.currentKgs <= minLimit ? 'Crítico' : ing.currentKgs <= minLimit * 1.5 ? 'Advertencia' : 'Óptimo';
      setIngredients(ingredients.map(i => i.id === id ? { ...i, minKgs: minLimit, maxKgs: maxLimit, status: nextStatus } : i));
      
      try { await updateIngredientLimits(id, minLimit, maxLimit, nextStatus); } catch(e) {}
    } else {
      setProducts(products.map(p => p.id === id ? { ...p, minStock: minLimit, maxStock: maxLimit } : p));
      
      try { await updateProductLimits(id, minLimit, maxLimit); } catch(e) {}
    }
    playBongSound();
  };

  const handleDeleteProduct = async (id: string) => {
    setProducts(products.filter(p => p.id !== id));
    playAudioClick();

    try {
      await deleteProduct(id);
    } catch(e: any) {
      console.warn("Offline mode: deleted product locally");
    }
  };

  // Restock supply of ingredient triggers
  const handleRestockIngredient = (ingId: string, amount: number) => {
    setIngredients(prevIngs => {
      return prevIngs.map(i => {
        if (i.id === ingId) {
          return {
            ...i,
            currentKgs: Math.min(i.currentKgs + amount, i.maxKgs),
            status: 'Óptimo'
          };
        }
        return i;
      });
    });

    // Create a transaction of buying expenditure
    const restockItem = ingredients.find(i => i.id === ingId);
    if (restockItem) {
      const expenses = amount * 3.50; // simulated cost per kg
      const freshExpense: Transaction = {
        id: 'COM-' + (transactions.length + 4500),
        timestamp: 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        itemsName: `Suministro de ${restockItem.name} (${amount} Kg)`,
        type: 'Compra',
        amount: expenses
      };
      setTransactions(prev => [freshExpense, ...prev]);
    }

    playBongSound();
  };

  // Register purchase of supplies (Materia Prima/Insumos) & adjust warehouse stocks
  const handleRegisterPurchaseInsumo = (purchase: {
    supplierName: string;
    supplierNit: string;
    ingredientId: string;
    ingredientName: string;
    amountKgs: number;
    totalPrice: number;
    productId?: string;
    productName?: string;
    isFinishedProduct?: boolean;
    targetProductId?: string;
    targetProductName?: string;
    targetProductQty?: number;
  }) => {
    const fileId = 'COM-' + (transactions.length + 500);
    const timestamp = 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    
    let detail = '';
    if (purchase.isFinishedProduct && purchase.targetProductId && purchase.targetProductName) {
      detail = `Compra Terceros: ${purchase.targetProductName} (${purchase.targetProductQty} un) - Proveedor: ${purchase.supplierName}`;
    } else {
      detail = `Suministro de: ${purchase.ingredientName} (${purchase.amountKgs} Kg) - Proveedor: ${purchase.supplierName}`;
      if (purchase.productId && purchase.productName) {
        detail += ` | Beneficio: ${purchase.productName}`;
      }
    }

    const freshTx: Transaction = {
      id: fileId,
      timestamp,
      itemsName: detail,
      type: 'Compra',
      amount: purchase.totalPrice,
      paymentMethod: 'Transferencia'
    };
    setTransactions(prev => [freshTx, ...prev]);

    if (purchase.isFinishedProduct && purchase.targetProductId) {
      // Update finished product stock when buying from third parties!
      setProducts(prevProds => {
        return prevProds.map(p => {
          if (p.id === purchase.targetProductId) {
            return {
              ...p,
              stock: Math.min(p.stock + (purchase.targetProductQty || 0), p.maxStock)
            };
          }
          return p;
        });
      });

      // Registrar también un ajuste reciente de inventario
      const freshAdjustment = {
        timestamp,
        productName: purchase.targetProductName || '',
        type: 'Entrada' as const,
        causal: `Compra a Terceros - Proveedor: ${purchase.supplierName}`,
        qty: purchase.targetProductQty || 0
      };
      setRecentAdjustments(prev => [freshAdjustment, ...prev]);
    } else {
      // Update raw materials stock in silos
      setIngredients(prevIngs => {
        return prevIngs.map(i => {
          if (i.id === purchase.ingredientId) {
            const nextStock = Math.min(i.currentKgs + purchase.amountKgs, i.maxKgs);
            let nextStatus: 'Crítico' | 'Advertencia' | 'Óptimo' = 'Óptimo';
            if (nextStock <= i.minKgs) {
              nextStatus = 'Crítico';
            } else if (nextStock <= i.minKgs * 1.5) {
              nextStatus = 'Advertencia';
            }

            return {
              ...i,
              currentKgs: Number(nextStock.toFixed(3)),
              status: nextStatus
            };
          }
          return i;
        });
      });
    }

    playBongSound();
  };

  // Add new Supplier beforehand with custom ID
  const handleAddSupplier = (sup: { name: string; nit: string; phone?: string; email?: string; address?: string }) => {
    setSuppliers(prev => [
      ...prev,
      {
        id: 'S-0' + (prev.length + 10),
        name: sup.name,
        nit: sup.nit,
        phone: sup.phone,
        email: sup.email,
        address: sup.address
      }
    ]);
    playBongSound();
  };

  // Elaboración de producto terminado descontando materias primas según fórmula y agregando a Órdenes Pendientes
  const handleProduceProduct = async (productId: string, qty: number): Promise<{ success: boolean; message: string }> => {
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct) return { success: false, message: 'Producto no encontrado.' };

    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    
    // Calculate required ingredients
    let insufficient = false;
    let missingIng = '';
    const deductionMap = new Map<string, number>();

    if (targetProduct.formula) {
      for (const f of targetProduct.formula) {
        const ing = ingredients.find(i => i.id === f.ingredientId);
        const multiplier = (ing?.unit === 'gramos' || ing?.unit === 'mililitros') ? 1000 : 1;
        const requiredQty = f.amount * multiplier * qty;
        if (!ing || ing.currentKgs < requiredQty) {
          insufficient = true;
          missingIng = f.ingredientName || ing?.name || f.ingredientId;
          break;
        }
        deductionMap.set(f.ingredientId, requiredQty);
      }
    }

    if (insufficient) {
      return { success: false, message: `Insumo insuficiente para producir la orden. Falta: ${missingIng}.` };
    }

    try {
      try {
        await produceBatch(productId, qty, orderId);
      } catch (dbErr) {
        console.warn('Fallback: DB disabled for produceBatch. Creating order locally.', dbErr);
      }

      // Local deduction ensuring React state updates
      const nextIngredients = ingredients.map(ing => {
        const qtyUsed = deductionMap.get(ing.id);
        if (qtyUsed) {
          const newStock = Math.max(0, ing.currentKgs - qtyUsed);
          const limitedStock = Number(Math.min(newStock, ing.maxKgs).toFixed(3));
          const status = limitedStock <= ing.minKgs ? 'Crítico' : limitedStock <= ing.minKgs * 1.5 ? 'Advertencia' : 'Óptimo';
          
          updateIngredientStock(ing.id, limitedStock, status).catch(() => {});
          return { ...ing, currentKgs: limitedStock, status };
        }
        return ing;
      });

      const newOrder = {
        id: orderId,
        productId: targetProduct.id,
        productName: targetProduct.name,
        productImage: targetProduct.image,
        qty: qty,
        timestamp: 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
      };

      setIngredients(nextIngredients);
      setPendingOrders(prev => [newOrder, ...prev]);
      
      playBongSound();
      return { 
        success: true, 
        message: `Fórmula elaborada con éxito: ${qty} un. de ${targetProduct.name}. Insumos descontados de silos. La orden #${orderId} se encuentra ahora en Órdenes Pendientes.` 
      };
    } catch (e: any) {
      return { success: false, message: e.message || 'Error en validación de stock de insumos.' };
    }
  };

  // Finalización de orden pendiente, incrementa stock de producto terminado y remueve la orden
  const handleCompletePendingOrder = async (orderId: string) => {
    const order = pendingOrders.find(o => o.id === orderId);
    if (!order) return;

    try {
      const targetProduct = products.find(p => p.id === order.productId);
      if (!targetProduct) return;
      const nextStock = Math.min(targetProduct.stock + order.qty, targetProduct.maxStock);

      try {
        await updateProductStock(order.productId, nextStock);
        await deletePendingOrder(orderId);
      } catch (dbErr) {
        console.warn('Fallback: local complete pending order', dbErr);
      }
      
      setProducts(prev => prev.map(p => p.id === targetProduct.id ? { ...p, stock: nextStock } : p));
      setPendingOrders(prev => prev.filter(o => o.id !== orderId));
      
      const fileId = 'FIN-' + (transactions.length + 500);
      const timestamp = 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      
      const newTx: Transaction = {
        id: fileId,
        timestamp,
        itemsName: `Finalización: ${order.qty}x ${order.productName} fabricados`,
        type: 'Venta',
        amount: 0,
        paymentMethod: 'Efectivo'
      };

      try {
        await createTransaction(newTx);
      } catch (err) {
        console.warn('Fallback: local createTransaction', err);
      }
      setTransactions(prev => [newTx, ...prev]);

      setRecentAdjustments(prev => [{
        timestamp,
        productName: order.productName,
        type: 'Entrada' as const,
        causal: 'Finalización de orden pendiente elaborada',
        qty: order.qty
      }, ...prev]);
      playBongSound();
    } catch (e: any) {
      console.warn("Offline mode: completed pending order locally", e.message);
    }
  };

  // Manual Adjustments Form list triggeres
  const handleRegisterAdjustment = (adj: {
    productName: string;
    type: 'Entrada' | 'Salida';
    causal: string;
    qty: number;
  }) => {
    const timestamp = 'Hoy, ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    setRecentAdjustments(prev => [
      {
        timestamp,
        productName: adj.productName,
        type: adj.type,
        causal: adj.causal,
        qty: adj.qty
      },
      ...prev
    ]);
  };

  // Interactive baker cycle timers
  const handleTriggerBake = (ovenId: string) => {
    setOvens(prevOvens => {
      return prevOvens.map(o => {
        if (o.id === ovenId) {
          return {
            ...o,
            status: 'Precalentando',
            timerSeconds: 120
          };
        }
        return o;
      });
    });

    playBongSound();
    
    // Simulate count downs
    setTimeout(() => {
      setOvens(prev => prev.map(o => o.id === ovenId ? { ...o, status: 'Horneando', timerSeconds: 600 } : o));
    }, 4000);
  };

  // Toggle checks on INVIMA board
  const handleToggleCheck = async (id: string, newStatus: 'Cumple' | 'No Cumple' | 'N/A') => {
    try {
      await updateInvimaStatus(id, newStatus);
    } catch(e:any) {
      console.warn("Offline mode, saving locally");
    }
    const nextChecklist = checklist.map(c => c.id === id ? { ...c, status: newStatus } : c);
    setChecklist(nextChecklist);
    localStorage.setItem('bakery_checklist', JSON.stringify(nextChecklist));
    playAudioClick();
  };

  // Update observations
  const handleUpdateObservation = async (id: string, obs: string) => {
    try {
      await updateInvimaObs(id, obs);
    } catch(e:any) {
      console.warn("Offline mode, saving locally");
    }
    const nextChecklist = checklist.map(c => c.id === id ? { ...c, obs } : c);
    setChecklist(nextChecklist);
    localStorage.setItem('bakery_checklist', JSON.stringify(nextChecklist));
  };

  // Closing shift statistics
  const handleConfirmShiftClose = () => {
    setShowShiftCloseModal(false);
    alert(`Turno de la operaria ${operatorName} cerrado exitosamente. Enviando reporte de arqueo por correo.`);
    setCart([]);
  };

  // Audio elements feedbacks simulations
  const playAudioClick = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // browser restrictions guard
    }
  };

  const playBongSound = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, audioCtx.currentTime);
      osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      // guard
    }
  };

  // Render correct tab dynamically
  const renderTabContent = () => {
    switch (currentTab) {
      case 'command-center':
        return (
          <CommandCenter
            products={products}
            ingredients={ingredients}
            ovens={ovens}
            checklist={checklist}
            setTab={setTab}
            onRestockIngredient={handleRestockIngredient}
            onTriggerBake={handleTriggerBake}
            onProduceProduct={handleProduceProduct}
            onUpdateFormula={(productId, formula) => {
              setProducts(prev => prev.map(p => p.id === productId ? { ...p, formula } : p));
            }}
            pendingOrders={pendingOrders}
            onCompletePendingOrder={handleCompletePendingOrder}
            transactions={transactions}
          />
        );
      case 'caja':
        return (
          <Caja 
            products={products} 
            cart={cart} 
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onClearCart={handleClearCart}
            onProcessSale={handleProcessSale}
            successMessage={successMessage}
            setSuccessMessage={setSuccessMessage}
            onUndoSale={handleUndoLastSale}
          />
        );
      case 'inventario':
        return (
          <Inventario
            products={products}
            ingredients={ingredients}
            onAdjustStock={handleAdjustStock}
            onAddProduct={handleAddProduct}
            onDeleteProduct={handleDeleteProduct}
            onRegisterAdjustment={handleRegisterAdjustment}
            onUpdateLimits={handleUpdateLimits}
            recentAdjustments={recentAdjustments}
          />
        );
      case 'reportes':
        return (
          <Reportes
            transactions={transactions}
            suppliers={suppliers}
            ingredients={ingredients}
            products={products}
            onAddSupplier={handleAddSupplier}
            onPurchaseInsumo={handleRegisterPurchaseInsumo}
            onAddTransaction={(tx) => {
              const freshTx: Transaction = {
                ...tx,
                id: 'T-98' + (transactions.length + 12)
              };
              setTransactions(prev => [freshTx, ...prev]);
            }}
          />
        );
      case 'auditoria-invima':
        return (
          <AuditoriaInvima
            checklist={checklist}
            onToggleCheck={handleToggleCheck}
            onUpdateObservation={handleUpdateObservation}
          />
        );
      default:
        return null;
    }
  };

  if (currentTab === 'dark-os') {
    return <CommandCenterDark onBack={() => setTab('command-center')} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-stone-100 font-sans" id="applet-main-container">
      
      {/* Drawer navigation sidebar */}
      <div className="print:hidden flex shrink-0">
        <Sidebar
          currentTab={currentTab}
          setTab={setTab}
          onCerrarTurno={() => setShowShiftCloseModal(true)}
          terminalName={terminalId}
        />
      </div>

      {/* Main active viewport */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Persistent Top Industrial Status Header */}
        <header className="h-16 bg-white border-b-2 border-stone-200 px-6 flex items-center justify-between flex-shrink-0 z-30 select-none print:hidden">
          
          {/* Breadcrumb contextual display */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-black uppercase text-stone-400 font-mono">
              SISTEMA OPERATIVO INFORMATIVO
            </span>
            <div className="w-1.5 h-1.5 bg-stone-400 rounded-full" />
            <span className="text-xs font-mono font-bold text-stone-500 bg-stone-100 px-2 py-1 rounded">
              PANEL: {currentTab.toUpperCase().replace('-', ' ')}
            </span>
          </div>

          {/* Symmetrical User Identity & Alerts Block */}
          <div className="flex items-center gap-6">
            
            {/* Clickable Sound monitor alert */}
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                playAudioClick();
              }}
              className={`p-2.5 rounded-xl border-2 transition-all ${
                soundEnabled 
                  ? 'bg-amber-100/65 border-amber-300 text-amber-800 hover:bg-amber-200/50' 
                  : 'bg-stone-100 border-stone-300 text-stone-400 hover:bg-stone-200'
              }`}
              title="Sonidos de Retroalimentación de clicks"
              style={{ minHeight: '38px', minWidth: '38px' }}
            >
              {soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
            </button>

            {/* Operator reference box */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] uppercase font-mono tracking-widest text-stone-400 block leading-none">OPERARIA ACTIVA</span>
                <span className="text-sm font-black text-stone-900 block mt-1">{operatorName}</span>
              </div>

              <div className="w-10 h-10 rounded-full bg-amber-500 border-2 border-stone-850 flex items-center justify-center font-black text-stone-900 shadow-bold">
                M
              </div>
            </div>
          </div>

        </header>

        {/* Selected tab workspace viewport */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {renderTabContent()}
        </main>
      </div>

      {/* Shift shutdown confirmation dialog */}
      {showShiftCloseModal && (
        <div className="fixed inset-0 z-[110] bg-black/60 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 border-3 border-stone-950 shadow-giant max-w-sm w-full">
            <div className="w-14 h-14 bg-red-100 text-red-650 rounded-full flex items-center justify-center mb-4 border-2 border-red-305">
              <LogOut className="w-8 h-8 stroke-[2.5]" />
            </div>

            <h3 className="text-xl font-bold font-mono text-stone-950 uppercase border-b-2 pb-3">
              Arqueo de Caja y Cierre de Turno
            </h3>

            <p className="text-stone-600 text-xs mt-3 leading-relaxed">
              ¿Está plenamente segura de cerrar la sesión de caja del terminal? Este gatillo transmitirá de inmediato el reporte consolidado de facturación de <strong>{operatorName}</strong> al supervisor fiscal.
            </p>

            <div className="bg-stone-100 p-4 rounded-xl my-4 space-y-1 text-xs text-stone-500 font-mono">
              <div className="flex justify-between font-bold text-stone-950 text-sm pb-1 border-b">
                <span>VENTAS BRUTAS:</span>
                <span className="text-green-700">${transactions.filter(t => t.type === 'Venta').reduce((a, b) => a + b.amount, 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Operador:</span>
                <span className="text-stone-800">{operatorName}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowShiftCloseModal(false)}
                className="py-3 bg-stone-100 rounded-xl font-bold text-stone-600 hover:bg-stone-200 transition-colors"
                style={{ minHeight: '44px' }}
              >
                Seguir en POS
              </button>
              <button
                onClick={handleConfirmShiftClose}
                className="py-3 bg-red-600 text-white font-heavy border-2 border-red-400 rounded-xl font-bold hover:bg-stone-900 hover:border-stone-900 transition-colors"
                style={{ minHeight: '44px' }}
              >
                Cerrar Arqueo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
