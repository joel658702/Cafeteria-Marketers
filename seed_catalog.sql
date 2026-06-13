-- ==========================================
-- SEED DATA: ANTIGRAVITY BAKERY OS
-- 30 Ítems Catalogados
-- ==========================================

-- Asegurarse de tener al menos un proveedor
INSERT INTO suppliers (id, name, nit) VALUES ('PROV-001', 'Distribuidora Panadera Nacional', '900123456-1') ON CONFLICT DO NOTHING;

-- CATEGORÍA A: MATERIAS PRIMAS (10 Ítems)
-- Usamos la tabla `ingredients`
INSERT INTO ingredients (id, name, unit, status, min_kgs, current_kgs, supplier_id) VALUES
('MP-001', 'Harina de Trigo Fortificada (Saco 50kg)', 'Kg', 'Óptimo', 100, 500, 'PROV-001'),
('MP-002', 'Azúcar Blanca Refinada (Bulto 25kg)', 'Kg', 'Óptimo', 50, 150, 'PROV-001'),
('MP-003', 'Levadura Fresca (Bloque 500g)', 'Kg', 'Óptimo', 5, 20, 'PROV-001'),
('MP-004', 'Mantequilla Industrial (Bloque 10kg)', 'Kg', 'Óptimo', 20, 80, 'PROV-001'),
('MP-005', 'Huevos AA (Bandeja x30)', 'Ud', 'Óptimo', 300, 1200, 'PROV-001'),
('MP-006', 'Sal Marina Fina (Saco 10kg)', 'Kg', 'Óptimo', 10, 40, 'PROV-001'),
('MP-007', 'Leche Entera Pasteurizada (Cantina 20L)', 'L', 'Óptimo', 40, 100, 'PROV-001'),
('MP-008', 'Esencia de Vainilla Oscura (Galón 4L)', 'L', 'Óptimo', 4, 12, 'PROV-001'),
('MP-009', 'Agua Tratada Osmosis Inversa (Red directa)', 'L', 'Óptimo', 0, 9999, 'PROV-001'),
('MP-010', 'Cacao en Polvo Alcalinizado (Saco 5kg)', 'Kg', 'Óptimo', 10, 25, 'PROV-001')
ON CONFLICT DO NOTHING;

-- BATCHES PARA MATERIAS PRIMAS (Ejemplo de Lotes y Caducidad)
INSERT INTO inventory_batches (id, ingredient_id, quantity, expiration_date) VALUES
('L-MP-001-A', 'MP-001', 250, '2026-12-31'),
('L-MP-002-A', 'MP-002', 150, '2027-06-30'),
('L-MP-003-A', 'MP-003', 20, '2026-07-15'),
('L-MP-004-A', 'MP-004', 80, '2026-08-01')
ON CONFLICT DO NOTHING;

-- CATEGORÍA B: INSUMOS Y EMPAQUES (10 Ítems)
-- Insertamos en `ingredients` ya que la tabla original no tenía tabla separada para insumos no consumibles
INSERT INTO ingredients (id, name, unit, status, min_kgs, current_kgs, supplier_id) VALUES
('INS-011', 'Bolsas de Papel Kraft (Para Pan Francés)', 'Ud', 'Óptimo', 500, 2000, 'PROV-001'),
('INS-012', 'Cajas de Cartón Troqueladas (Para Tortas)', 'Ud', 'Óptimo', 100, 400, 'PROV-001'),
('INS-013', 'Etiquetas Autoadhesivas con Código de Barras', 'Ud', 'Óptimo', 1000, 5000, 'PROV-001'),
('INS-014', 'Papel Parafinado (Rollo industrial)', 'M', 'Óptimo', 50, 200, 'PROV-001'),
('INS-015', 'Capacillos de Papel (Para Cupcakes)', 'Ud', 'Óptimo', 1000, 3000, 'PROV-001'),
('INS-016', 'Cintas de Sellado de Seguridad (Sello INVIMA)', 'M', 'Óptimo', 100, 500, 'PROV-001'),
('INS-017', 'Guantes de Nitrilo Azules (Grado alimenticio)', 'Ud', 'Óptimo', 200, 1000, 'PROV-001'),
('INS-018', 'Mallas para Cabello/Cofias (Sanidad)', 'Ud', 'Óptimo', 100, 300, 'PROV-001'),
('INS-019', 'Desinfectante Amonio Cuaternario (Galón)', 'L', 'Óptimo', 5, 15, 'PROV-001'),
('INS-020', 'Jabón Antibacterial Sin Olor (Galón)', 'L', 'Óptimo', 5, 20, 'PROV-001')
ON CONFLICT DO NOTHING;

-- CATEGORÍA C: PRODUCTOS TERMINADOS (10 Ítems)
INSERT INTO products (id, name, price, cost, stock, min_stock, category, rotation, image_prompt) VALUES
('PT-021', 'Pan Francés Artesanal', 1.50, 0.40, 50, 20, 'Panes', 'Alta', 'Fotografía macro de un baguette francés rústico recién horneado, corteza crujiente y dorada con ligeros cortes diagonales, espolvoreado con un toque de harina, sobre una tabla de madera de roble oscuro, iluminación cálida de panadería, 8k, photorealistic'),
('PT-022', 'Croissant de Mantequilla', 2.00, 0.80, 40, 15, 'Dulces', 'Alta', 'Croissant clásico francés, capas perfectamente hojaldradas y brillantes, interior aireado, luz de mañana entrando por una ventana, estilo cinematográfico'),
('PT-023', 'Pan de Queso Tradicional Colombiano', 1.00, 0.35, 80, 30, 'Especiales', 'Alta', 'Pan de queso redondo y esponjoso, textura porosa, color dorado, queso derretido ligeramente visible, fondo neutro de cafetería, alta resolución'),
('PT-024', 'Torta de Chocolate y Trufa', 25.00, 8.50, 5, 2, 'Dulces', 'Baja', 'Torta de chocolate decadente de tres pisos, glaseado brillante tipo espejo, virutas de chocolate negro en la parte superior, fondo oscuro, iluminación dramática'),
('PT-025', 'Galletas de Avena y Pasas', 0.80, 0.25, 100, 40, 'Dulces', 'Media', 'Pila de galletas de avena rústicas con pasas jugosas, textura rugosa, junto a un vaso de leche fría, estilo acogedor, luz suave'),
('PT-026', 'Pandebono Valluno', 1.20, 0.45, 60, 25, 'Especiales', 'Alta', 'Pandebonos frescos y calientes, corteza ligeramente dorada y suave, interior de queso chicloso, sobre una cesta de mimbre con servilleta de lino'),
('PT-027', 'Rollo de Canela Glaseado', 2.50, 0.90, 30, 10, 'Dulces', 'Media', 'Cinnamon roll grande, espiral perfecta, glaseado de queso crema goteando por los lados, vapor saliendo ligeramente, fotografía culinaria premium'),
('PT-028', 'Pan Integral con Semillas', 3.50, 1.20, 20, 5, 'Panes', 'Media', 'Hogaza de pan integral rebanada, corteza cubierta de semillas de girasol, chía y lino, miga oscura y densa, luz natural cenital'),
('PT-029', 'Empanada Horneada de Pollo', 2.20, 0.85, 45, 15, 'Especiales', 'Alta', 'Empanada de masa quebrada horneada, repulgue perfecto, color dorado brillante por el baño de huevo, sobre papel encerado'),
('PT-030', 'Tostadas de Ajo y Orégano', 1.80, 0.50, 35, 10, 'Panes', 'Media', 'Rebanadas finas de pan tostado, brillantes por el aceite de oliva, trozos de ajo asado y hojas de orégano fresco, perspectiva picada')
ON CONFLICT DO NOTHING;
