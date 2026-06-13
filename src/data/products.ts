/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Ingredient, InvimaCheck, OvenTelemetry, Transaction } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'P-001',
    name: 'Pan de Masa Madre',
    price: 4.50,
    stock: 3,
    minStock: 5,
    maxStock: 20,
    category: 'Panes',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.250 },
      { ingredientId: 'I-004', ingredientName: 'Levadura Seca Activa', amount: 0.008 },
      { ingredientId: 'I-006', ingredientName: 'Sal Refinada Yodada', amount: 0.005 }
    ]
  },
  {
    id: 'P-002',
    name: 'Croissant de Mantequilla',
    price: 1.25,
    stock: 42,
    minStock: 10,
    maxStock: 50,
    category: 'Dulces',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.120 },
      { ingredientId: 'I-002', ingredientName: 'Mantequilla de Bloque', amount: 0.080 },
      { ingredientId: 'I-004', ingredientName: 'Levadura Seca Activa', amount: 0.004 },
      { ingredientId: 'I-005', ingredientName: 'Azúcar Refinada Alta Purificación', amount: 0.015 }
    ]
  },
  {
    id: 'P-003',
    name: 'Baguette Rústica',
    price: 2.00,
    stock: 8,
    minStock: 5,
    maxStock: 15,
    category: 'Panes',
    image: 'https://images.unsplash.com/photo-1597079910443-60c43fc4f72f?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.350 },
      { ingredientId: 'I-004', ingredientName: 'Levadura Seca Activa', amount: 0.010 },
      { ingredientId: 'I-006', ingredientName: 'Sal Refinada Yodada', amount: 0.007 }
    ]
  },
  {
    id: 'P-004',
    name: 'Dona Glaseada',
    price: 0.85,
    stock: 30,
    minStock: 8,
    maxStock: 40,
    category: 'Dulces',
    image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=400',
    rotation: 'Media',
    formula: [
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.080 },
      { ingredientId: 'I-005', ingredientName: 'Azúcar Refinada Alta Purificación', amount: 0.035 },
      { ingredientId: 'I-004', ingredientName: 'Levadura Seca Activa', amount: 0.003 }
    ]
  },
  {
    id: 'P-005',
    name: 'Café Americano',
    price: 1.50,
    stock: 99,
    minStock: 15,
    maxStock: 150,
    category: 'Bebidas',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: []
  },
  {
    id: 'P-006',
    name: 'Jugo de Naranja',
    price: 2.50,
    stock: 12,
    minStock: 5,
    maxStock: 25,
    category: 'Bebidas',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=400',
    rotation: 'Media',
    formula: []
  },
  {
    id: 'P-007',
    name: 'Pan de Chocolate',
    price: 1.75,
    stock: 18,
    minStock: 8,
    maxStock: 30,
    category: 'Dulces',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.140 },
      { ingredientId: 'I-002', ingredientName: 'Mantequilla de Bloque', amount: 0.040 },
      { ingredientId: 'I-004', ingredientName: 'Levadura Seca Activa', amount: 0.004 },
      { ingredientId: 'I-005', ingredientName: 'Azúcar Refinada Alta Purificación', amount: 0.020 }
    ]
  },
  {
    id: 'P-008',
    name: 'Pan de Bono Costeño',
    price: 0.90,
    stock: 5,
    minStock: 15,
    maxStock: 80,
    category: 'Especiales',
    image: 'https://images.unsplash.com/photo-1589367920969-ab8e0509a22a?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-003', ingredientName: 'Queso Costeño Molido', amount: 0.100 },
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.040 },
      { ingredientId: 'I-005', ingredientName: 'Azúcar Refinada Alta Purificación', amount: 0.010 },
      { ingredientId: 'I-006', ingredientName: 'Sal Refinada Yodada', amount: 0.002 }
    ]
  },
  {
    id: 'P-009',
    name: 'Buñuelo Calientito',
    price: 0.75,
    stock: 4,
    minStock: 20,
    maxStock: 100,
    category: 'Especiales',
    image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=400',
    rotation: 'Alta',
    formula: [
      { ingredientId: 'I-003', ingredientName: 'Queso Costeño Molido', amount: 0.120 },
      { ingredientId: 'I-001', ingredientName: 'Harina de Trigo Industrial', amount: 0.030 },
      { ingredientId: 'I-005', ingredientName: 'Azúcar Refinada Alta Purificación', amount: 0.010 },
      { ingredientId: 'I-006', ingredientName: 'Sal Refinada Yodada', amount: 0.001 }
    ]
  }
];

export const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: 'I-001', name: 'Harina de Trigo Industrial', currentKgs: 12, minKgs: 100, maxKgs: 500, unit: 'Kg', status: 'Crítico' },
  { id: 'I-002', name: 'Mantequilla de Bloque', currentKgs: 5, minKgs: 30, maxKgs: 150, unit: 'Kg', status: 'Crítico' },
  { id: 'I-003', name: 'Queso Costeño Molido', currentKgs: 8, minKgs: 40, maxKgs: 120, unit: 'Kg', status: 'Crítico' },
  { id: 'I-004', name: 'Levadura Seca Activa', currentKgs: 14, minKgs: 15, maxKgs: 50, unit: 'Kg', status: 'Advertencia' },
  { id: 'I-005', name: 'Azúcar Refinada Alta Purificación', currentKgs: 185, minKgs: 50, maxKgs: 300, unit: 'Kg', status: 'Óptimo' },
  { id: 'I-006', name: 'Sal Refinada Yodada', currentKgs: 45, minKgs: 10, maxKgs: 50, unit: 'Kg', status: 'Óptimo' }
];

export const INITIAL_CHECKLIST: InvimaCheck[] = [
  // 1. Temperatura
  { id: 'CH-T1', category: 'Temperatura', metric: 'Neveras de lácteos y vitrinas (< 4°C)', status: 'N/A', obs: '' },
  { id: 'CH-T2', category: 'Temperatura', metric: 'Hornos y equipos de calor operando en rangos', status: 'N/A', obs: '' },
  // 2. Higiene y Manipulación
  { id: 'CH-H1', category: 'Higiene', metric: 'Uso obligatorio de cofia y tapabocas', status: 'N/A', obs: '' },
  { id: 'CH-H2', category: 'Higiene', metric: 'Uñas cortas, limpias y sin esmalte', status: 'N/A', obs: '' },
  { id: 'CH-H3', category: 'Higiene', metric: 'Lavado de manos estricto cada hora', status: 'N/A', obs: '' },
  { id: 'CH-H4', category: 'Higiene', metric: 'Uniformes limpios, zapatos cerrados antideslizantes', status: 'N/A', obs: '' },
  // 3. Almacenamiento
  { id: 'CH-A1', category: 'Almacenamiento', metric: 'Rotación de materias primas (PEPS/FIFO)', status: 'N/A', obs: '' },
  { id: 'CH-A2', category: 'Almacenamiento', metric: 'Insumos y estibas a mínimo 15cm del piso y pared', status: 'N/A', obs: '' },
  { id: 'CH-A3', category: 'Almacenamiento', metric: 'Ausencia total de evidencia de plagas', status: 'N/A', obs: '' },
  { id: 'CH-A4', category: 'Almacenamiento', metric: 'Químicos de aseo separados de los alimentos', status: 'N/A', obs: '' },
  // 4. Documentación y Saneamiento
  { id: 'CH-D1', category: 'Documentación', metric: 'Limpieza y desinfección de superficies y mesones', status: 'N/A', obs: '' },
  { id: 'CH-D2', category: 'Documentación', metric: 'Solución desinfectante (Amonio/Hipoclorito) activa', status: 'N/A', obs: '' },
  { id: 'CH-D3', category: 'Documentación', metric: 'Recolección y disposición de residuos sólidos', status: 'N/A', obs: '' },
];

export const INITIAL_OVEN_TELEMETRY: OvenTelemetry[] = [
  { id: 'H-01', name: 'Horno Rotativo A (Panes)', temperature: 185, targetTemp: 180, humidity: 32, status: 'Horneando', timerSeconds: 420 },
  { id: 'H-02', name: 'Horno Convector B (Pastelería)', temperature: 162, targetTemp: 165, humidity: 15, status: 'Precalentando', timerSeconds: 150 },
  { id: 'H-03', name: 'Horno de Piso C (Rústicos)', temperature: 240, targetTemp: 240, humidity: 60, status: 'Horneando', timerSeconds: 780 },
  { id: 'H-04', name: 'Cámara de Crecimiento D', temperature: 38, targetTemp: 38, humidity: 85, status: 'Inactivo' }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'T-9812', timestamp: '14:25 PM', itemsName: '3x Croissant de Mantequilla, 2x Café Americano', type: 'Venta', amount: 6.75, paymentMethod: 'Efectivo' },
  { id: 'T-9811', timestamp: '14:18 PM', itemsName: '2x Pan de Masa Madre, 1x Jugo de Naranja', type: 'Venta', amount: 11.50, paymentMethod: 'Tarjeta' },
  { id: 'T-9810', timestamp: '13:02 PM', itemsName: '5x Pan de Bono Costeño, 2x Buñuelo Calientito', type: 'Venta', amount: 6.00, paymentMethod: 'Efectivo' },
  { id: 'T-9809', timestamp: '11:45 AM', itemsName: 'Compra de Emergencia: Levadura Seca Activa (15Kg)', type: 'Compra', amount: 45.00 },
  { id: 'T-9808', timestamp: '08:30 AM', itemsName: '1x Baguette Rústica, 1x Croissant de Mantequilla', type: 'Venta', amount: 3.25, paymentMethod: 'Tarjeta' }
];

export const INITIAL_SUPPLIERS = [
  { id: 'S-001', name: 'Molinos del Norte S.A.', nit: '800.234.567-1', phone: '+57 (601) 489-0932', email: 'contacto@molinosdelnorte.com', address: 'Calle 80 #112-40, Bogotá' },
  { id: 'S-002', name: 'Distribuidora Lácteos de Oriente', nit: '901.456.789-2', phone: '+57 (602) 315-4491', email: 'lacteosoriente@gmail.com', address: 'Avenida Sexta #25N-89, Cali' },
  { id: 'S-003', name: 'Levapan S.A. Colombia', nit: '860.005.141-3', phone: '+57 (601) 519-2000', email: 'servicioalcliente@levapan.com', address: 'Carrera 46 #13-20, Bogotá' },
  { id: 'S-004', name: 'Alquería de la Sabana Ltda', nit: '890.103.541-0', phone: '+57 (601) 884-4000', email: 'distribucion@alqueria.com.co', address: 'Km 2 Vía Chía-Cajicá, Chía' }
];

