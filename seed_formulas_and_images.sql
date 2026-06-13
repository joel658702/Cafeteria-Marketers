-- ==========================================
-- SEED DATA: FORMULAS & IMÁGENES
-- Asigna imágenes por defecto y fórmulas a los productos creados
-- ==========================================

-- 1. Actualizar imágenes y max_stock de los productos para que no se vean sin foto ni den alertas falsas
UPDATE products SET image = 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80', max_stock = 100 WHERE id = 'PT-021'; -- Pan Francés
UPDATE products SET image = 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', max_stock = 80 WHERE id = 'PT-022'; -- Croissant
UPDATE products SET image = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', max_stock = 150 WHERE id = 'PT-023'; -- Pan de Queso
UPDATE products SET image = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80', max_stock = 20 WHERE id = 'PT-024'; -- Torta Chocolate
UPDATE products SET image = 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80', max_stock = 200 WHERE id = 'PT-025'; -- Galletas Avena
UPDATE products SET image = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', max_stock = 120 WHERE id = 'PT-026'; -- Pandebono
UPDATE products SET image = 'https://images.unsplash.com/photo-1509365465994-3e8c25526868?w=400&q=80', max_stock = 60 WHERE id = 'PT-027'; -- Rollo Canela
UPDATE products SET image = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', max_stock = 50 WHERE id = 'PT-028'; -- Pan Integral
UPDATE products SET image = 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80', max_stock = 100 WHERE id = 'PT-029'; -- Empanada
UPDATE products SET image = 'https://images.unsplash.com/photo-1584314318712-4eb2e3164cc8?w=400&q=80', max_stock = 80 WHERE id = 'PT-030'; -- Tostadas

-- 2. Insertar Fórmulas en product_formulas (Relaciona PT con MP)
INSERT INTO product_formulas (product_id, ingredient_id, amount) VALUES
-- PT-021: Pan Francés (Harina, Agua, Levadura, Sal)
('PT-021', 'MP-001', 0.250), -- 250g Harina
('PT-021', 'MP-009', 0.150), -- 150ml Agua
('PT-021', 'MP-003', 0.005), -- 5g Levadura
('PT-021', 'MP-006', 0.005), -- 5g Sal

-- PT-022: Croissant (Harina, Mantequilla, Agua, Levadura, Sal, Azúcar)
('PT-022', 'MP-001', 0.120),
('PT-022', 'MP-004', 0.080), -- Mucha mantequilla
('PT-022', 'MP-009', 0.050),
('PT-022', 'MP-003', 0.004),
('PT-022', 'MP-002', 0.015),

-- PT-023: Pan de Queso (Harina, Huevos, Sal) -> Asumimos queso no está en la lista MP, usamos huevos
('PT-023', 'MP-001', 0.100),
('PT-023', 'MP-005', 0.050), 
('PT-023', 'MP-006', 0.002),

-- PT-024: Torta de Chocolate (Harina, Cacao, Huevos, Azúcar, Leche, Vainilla)
('PT-024', 'MP-001', 0.300),
('PT-024', 'MP-010', 0.150), -- Cacao
('PT-024', 'MP-005', 0.180), -- Huevos
('PT-024', 'MP-002', 0.200),
('PT-024', 'MP-007', 0.200),
('PT-024', 'MP-008', 0.010),

-- PT-025: Galletas de Avena (Harina, Azúcar, Mantequilla, Huevos)
('PT-025', 'MP-001', 0.050),
('PT-025', 'MP-002', 0.030),
('PT-025', 'MP-004', 0.040),
('PT-025', 'MP-005', 0.020),

-- PT-026: Pandebono (Harina, Huevos, Sal)
('PT-026', 'MP-001', 0.080),
('PT-026', 'MP-005', 0.030),
('PT-026', 'MP-006', 0.002),

-- PT-027: Rollo de Canela (Harina, Azúcar, Mantequilla, Levadura, Leche)
('PT-027', 'MP-001', 0.150),
('PT-027', 'MP-002', 0.050),
('PT-027', 'MP-004', 0.040),
('PT-027', 'MP-003', 0.004),
('PT-027', 'MP-007', 0.080)

ON CONFLICT DO NOTHING;
