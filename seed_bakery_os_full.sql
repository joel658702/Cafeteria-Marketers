-- =======================================================
-- BAKERY OS - ESTRUCTURA Y DATOS SEMILLA (SEED DATA)
-- =======================================================

-- Borramos las tablas anteriores para evitar conflictos
DROP TABLE IF EXISTS product_formulas CASCADE;
DROP TABLE IF EXISTS productos_terminados CASCADE;
DROP TABLE IF EXISTS materias_primas CASCADE;
DROP TABLE IF EXISTS proveedores CASCADE;

-- 1. TABLA PROVEEDORES
CREATE TABLE proveedores (
    ID VARCHAR(50) PRIMARY KEY,
    Nombre_Empresa VARCHAR(255) NOT NULL,
    Categoria_Suministro VARCHAR(100) NOT NULL,
    Telefono VARCHAR(50),
    Email VARCHAR(255)
);

-- 2. TABLA MATERIAS PRIMAS (INVENTARIO)
CREATE TABLE materias_primas (
    ID VARCHAR(50) PRIMARY KEY,
    Nombre VARCHAR(255) NOT NULL,
    Unidad_Medida VARCHAR(20) NOT NULL,
    Costo_Unitario DECIMAL(12, 4) NOT NULL,
    Stock_Actual DECIMAL(12, 2) NOT NULL DEFAULT 0
);

-- 3. TABLA PRODUCTOS TERMINADOS
CREATE TABLE productos_terminados (
    ID VARCHAR(50) PRIMARY KEY,
    Nombre VARCHAR(255) NOT NULL,
    Categoria VARCHAR(100) NOT NULL,
    Precio_Venta DECIMAL(12, 2) NOT NULL
);

-- 4. TABLA FÓRMULAS (RECETAS)
CREATE TABLE product_formulas (
    product_id VARCHAR(50) REFERENCES productos_terminados(ID) ON DELETE CASCADE,
    ingredient_id VARCHAR(50) REFERENCES materias_primas(ID) ON DELETE CASCADE,
    amount DECIMAL(12, 4) NOT NULL,
    PRIMARY KEY (product_id, ingredient_id)
);

-- =======================================================
-- DATOS SEMILLA
-- =======================================================

INSERT INTO proveedores (ID, Nombre_Empresa, Categoria_Suministro, Telefono, Email) VALUES
('SUP-001', 'Harinas del Valle SAS', 'Molienda', '315-123-4567', 'ventas@harinasdelvalle.com.co'),
('SUP-002', 'Lácteos La Pradera', 'Lácteos', '310-987-6543', 'pedidos@lapradera.co'),
('SUP-003', 'Empaques Bio Colombia', 'Empaques', '300-444-5555', 'contacto@empaquesbio.com.co'),
('SUP-004', 'Huevos Santa Clara', 'Avicultura', '320-111-2222', 'distribucion@santaclara.co'),
('SUP-005', 'Azúcares Providencia', 'Endulzantes', '311-333-4444', 'comercial@providencia.com.co'),
('SUP-006', 'Levaduras Fleischmann', 'Insumos Panadería', '314-555-6666', 'pedidos@fleischmann.co'),
('SUP-007', 'Margarinas y Grasas Industriales', 'Grasas', '312-777-8888', 'ventas@grasasind.com'),
('SUP-008', 'Café Quindío Export', 'Café', '318-999-0000', 'logistica@cafequindio.co'),
('SUP-009', 'Cacao Nacional de Colombia', 'Cacao', '319-121-2121', 'cacao@nacional.co'),
('SUP-010', 'Sal Marina Manaure', 'Condimentos', '301-232-3232', 'ventas@salmanaure.co'),
('SUP-011', 'Esencias y Sabores Ltda', 'Saborizantes', '313-454-5454', 'info@esencias.co'),
('SUP-012', 'Frutas en Almíbar San Jorge', 'Conservas', '316-565-6565', 'frutas@sanjorge.com.co'),
('SUP-013', 'Quesos Andinos', 'Lácteos', '317-676-7676', 'pedidos@quesosandinos.co'),
('SUP-014', 'Carnes y Embutidos La Fazenda', 'Cárnicos', '315-787-8787', 'comercial@lafazenda.co'),
('SUP-015', 'Descartables Eco-Friendly', 'Empaques', '310-898-9898', 'eco@descartables.com'),
('SUP-016', 'Distribuidora de Nueces y Semillas', 'Frutos Secos', '300-909-0909', 'nueces@distribuidora.co'),
('SUP-017', 'Agua Pura Manantial', 'Bebidas', '320-010-1010', 'aguas@manantial.co'),
('SUP-018', 'Colorantes Artificiales Bogota', 'Insumos', '311-121-1212', 'colorantes@bogota.co'),
('SUP-019', 'Mieles de la Montaña', 'Endulzantes', '314-232-2323', 'miel@montana.co'),
('SUP-020', 'Mermeladas Caseras Doña Rosa', 'Conservas', '312-343-3434', 'ventas@donarosa.co'),
('SUP-021', 'Polvo de Hornear Supremo', 'Insumos Panadería', '318-454-4545', 'pedidos@supremo.co'),
('SUP-022', 'Aceites Vegetales del Llano', 'Grasas', '319-565-5656', 'aceites@llano.co'),
('SUP-023', 'Aromáticas y Tés Colombia', 'Bebidas', '301-676-6767', 'tes@aromaticas.co'),
('SUP-024', 'Pulpefruit de Antioquia', 'Frutas', '313-787-7878', 'pulpefruit@antioquia.co'),
('SUP-025', 'Vinagres y Salsas Industriales', 'Condimentos', '316-898-8989', 'salsas@industriales.co'),
('SUP-026', 'Avenas y Cereales El Molino', 'Cereales', '317-909-9090', 'avena@elmolino.co'),
('SUP-027', 'Plásticos Especializados', 'Empaques', '315-010-0101', 'ventas@plasticos.co'),
('SUP-028', 'Extractos de Vainilla Real', 'Saborizantes', '310-121-2121', 'vainilla@real.co'),
('SUP-029', 'Decoraciones Repostería Dulce', 'Insumos', '300-232-3232', 'dulce@decoraciones.co'),
('SUP-030', 'Productos de Limpieza Industrial', 'Aseo', '320-343-4343', 'aseo@limpieza.co')
ON CONFLICT (ID) DO NOTHING;

INSERT INTO materias_primas (ID, Nombre, Unidad_Medida, Costo_Unitario, Stock_Actual) VALUES
('MP-001', 'Harina de Trigo Fortificada', 'gramos', 0.0025, 250000),
('MP-002', 'Azúcar Blanca Refinada', 'gramos', 0.0030, 100000),
('MP-003', 'Huevos Tipo AA', 'unidades', 450.00, 3000),
('MP-004', 'Leche Entera Pasteurizada', 'mililitros', 0.0040, 50000),
('MP-005', 'Café en Grano Premium', 'gramos', 0.0350, 20000),
('MP-006', 'Cacao en Polvo Alcalinizado', 'gramos', 0.0180, 15000),
('MP-007', 'Levadura Fresca', 'gramos', 0.0120, 10000),
('MP-008', 'Mantequilla Industrial', 'gramos', 0.0150, 40000),
('MP-009', 'Sal Marina Fina', 'gramos', 0.0010, 25000),
('MP-010', 'Agua Tratada', 'mililitros', 0.0005, 500000),
('MP-011', 'Esencia de Vainilla Oscura', 'mililitros', 0.0250, 4000),
('MP-012', 'Queso Mozzarella', 'gramos', 0.0220, 30000),
('MP-013', 'Jamón de Cerdo', 'gramos', 0.0280, 15000),
('MP-014', 'Empaque Bolsa Papel (Pan)', 'unidades', 120.00, 5000),
('MP-015', 'Vaso Cartón (Bebidas)', 'unidades', 250.00, 3000)
ON CONFLICT (ID) DO NOTHING;

INSERT INTO productos_terminados (ID, Nombre, Categoria, Precio_Venta) VALUES
('PT-001', 'Pan Francés Artesanal', 'Panes', 1500.00),
('PT-002', 'Pan de Queso Tradicional', 'Panes', 2200.00),
('PT-003', 'Pan Integral con Semillas', 'Panes', 3500.00),
('PT-004', 'Pan de Bono', 'Panes', 2500.00),
('PT-005', 'Baguette Rústica', 'Panes', 4500.00),
('PT-006', 'Rollo de Canela Glaseado', 'Dulces', 5500.00),
('PT-007', 'Torta de Chocolate (Porción)', 'Dulces', 8500.00),
('PT-008', 'Galleta Chocochip', 'Dulces', 3000.00),
('PT-009', 'Croissant de Almendras', 'Dulces', 6500.00),
('PT-010', 'Milhojas de Arequipe', 'Dulces', 5000.00),
('PT-011', 'Capuchino Clásico', 'Bebidas', 6500.00),
('PT-012', 'Jugo Natural de Naranja', 'Bebidas', 4500.00),
('PT-013', 'Café Tinto Tradicional', 'Bebidas', 2000.00),
('PT-014', 'Chocolate Caliente', 'Bebidas', 5500.00),
('PT-015', 'Latte Vainilla', 'Bebidas', 7000.00),
('PT-016', 'Sándwich Premium Jamón y Queso', 'Especiales', 12500.00),
('PT-017', 'Sándwich Croissant', 'Especiales', 14000.00),
('PT-018', 'Combo Desayuno (Café + Pan de Queso)', 'Especiales', 4000.00),
('PT-019', 'Wrap de Pollo y Vegetales', 'Especiales', 15000.00),
('PT-020', 'Empanada Horneada al Horno', 'Especiales', 3500.00)
ON CONFLICT (ID) DO NOTHING;

INSERT INTO product_formulas (product_id, ingredient_id, amount) VALUES
('PT-001', 'MP-001', 500),
('PT-001', 'MP-010', 300),
('PT-001', 'MP-009', 10),
('PT-001', 'MP-007', 5),
('PT-002', 'MP-001', 200),
('PT-002', 'MP-012', 300),
('PT-002', 'MP-003', 1),
('PT-002', 'MP-008', 50),
('PT-003', 'MP-001', 400),
('PT-003', 'MP-010', 250),
('PT-003', 'MP-009', 8),
('PT-003', 'MP-007', 5),
('PT-004', 'MP-001', 150),
('PT-004', 'MP-012', 350),
('PT-004', 'MP-003', 1),
('PT-004', 'MP-004', 50),
('PT-005', 'MP-001', 600),
('PT-005', 'MP-010', 350),
('PT-005', 'MP-009', 12),
('PT-005', 'MP-007', 6),
('PT-006', 'MP-001', 300),
('PT-006', 'MP-002', 100),
('PT-006', 'MP-008', 80),
('PT-006', 'MP-003', 1),
('PT-007', 'MP-001', 200),
('PT-007', 'MP-006', 150),
('PT-007', 'MP-002', 200),
('PT-007', 'MP-003', 2),
('PT-007', 'MP-004', 100),
('PT-008', 'MP-001', 100),
('PT-008', 'MP-008', 50),
('PT-008', 'MP-002', 50),
('PT-008', 'MP-006', 20),
('PT-009', 'MP-001', 300),
('PT-009', 'MP-008', 200),
('PT-009', 'MP-010', 100),
('PT-009', 'MP-009', 5),
('PT-010', 'MP-001', 200),
('PT-010', 'MP-008', 150),
('PT-010', 'MP-002', 100),
('PT-011', 'MP-005', 18),
('PT-011', 'MP-004', 150),
('PT-011', 'MP-015', 1),
('PT-012', 'MP-010', 200),
('PT-012', 'MP-002', 20),
('PT-012', 'MP-015', 1),
('PT-013', 'MP-005', 15),
('PT-013', 'MP-010', 150),
('PT-013', 'MP-015', 1),
('PT-014', 'MP-006', 25),
('PT-014', 'MP-004', 200),
('PT-014', 'MP-002', 15),
('PT-014', 'MP-015', 1),
('PT-015', 'MP-005', 18),
('PT-015', 'MP-004', 150),
('PT-015', 'MP-011', 15),
('PT-015', 'MP-015', 1),
('PT-016', 'MP-001', 150),
('PT-016', 'MP-012', 50),
('PT-016', 'MP-013', 50),
('PT-017', 'MP-001', 100),
('PT-017', 'MP-008', 50),
('PT-017', 'MP-012', 40),
('PT-017', 'MP-013', 40),
('PT-018', 'MP-005', 15),
('PT-018', 'MP-010', 150),
('PT-018', 'MP-001', 100),
('PT-018', 'MP-012', 100),
('PT-019', 'MP-001', 80),
('PT-019', 'MP-009', 2),
('PT-020', 'MP-001', 120),
('PT-020', 'MP-009', 5),
('PT-020', 'MP-010', 50)
ON CONFLICT DO NOTHING;
