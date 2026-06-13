-- ==========================================
-- SUPER PAN COMMAND CENTER - DATABASE SCHEMA
-- Target Engine: PostgreSQL 15+ (Compatible with Cloud SQL)
-- ==========================================

-- ENUM TYPES DEFINITION
CREATE TYPE product_category AS ENUM ('Panes', 'Dulces', 'Bebidas', 'Especiales', 'Materias Primas', 'Insumos');
CREATE TYPE product_rotation AS ENUM ('Alta', 'Media', 'Baja');
CREATE TYPE ingredient_status AS ENUM ('Crítico', 'Advertencia', 'Óptimo');
CREATE TYPE invima_category AS ENUM ('Higene', 'Almacenamiento', 'Temperatura', 'Documentación');
CREATE TYPE invima_status AS ENUM ('Cumple', 'No Cumple', 'N/A');
CREATE TYPE transaction_type AS ENUM ('Venta', 'Compra');
CREATE TYPE payment_method AS ENUM ('Efectivo', 'Tarjeta', 'Transferencia');
CREATE TYPE oven_status AS ENUM ('Precalentando', 'Horneando', 'Inactivo', 'Enfriando');

-- 1. SUPPLIERS (Proveedores)
CREATE TABLE suppliers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    nit VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. PRODUCTS (Productos)
CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    min_stock INTEGER NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
    max_stock INTEGER NOT NULL DEFAULT 1000 CHECK (max_stock >= min_stock),
    category product_category NOT NULL,
    image TEXT,
    rotation product_rotation NOT NULL DEFAULT 'Media',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. INGREDIENTS / RAW MATERIALS (Materias Primas)
CREATE TABLE ingredients (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    current_kgs DECIMAL(12, 3) NOT NULL DEFAULT 0.000 CHECK (current_kgs >= 0),
    min_kgs DECIMAL(12, 3) NOT NULL DEFAULT 0.000 CHECK (min_kgs >= 0),
    max_kgs DECIMAL(12, 3) NOT NULL DEFAULT 0.000 CHECK (max_kgs >= min_kgs),
    unit VARCHAR(10) NOT NULL DEFAULT 'Kg',
    status ingredient_status NOT NULL DEFAULT 'Óptimo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. PRODUCT FORMULA / RECIPE (Relación Muchos a Muchos entre Productos e Ingredientes)
CREATE TABLE product_formulas (
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE CASCADE,
    ingredient_id VARCHAR(50) REFERENCES ingredients(id) ON DELETE RESTRICT,
    amount DECIMAL(12, 4) NOT NULL CHECK (amount > 0), -- Cantidad requerida de materia prima por unidad de producto terminado
    PRIMARY KEY (product_id, ingredient_id)
);

-- 5. TRANSACTIONS (Registro de Ventas POS y Compras de Insumos)
CREATE TABLE transactions (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    items_name TEXT NOT NULL,
    type transaction_type NOT NULL,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
    payment_method payment_method,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. INVIMA CHECKS (Control de Calidad y Registro Sanitario)
CREATE TABLE invima_checks (
    id VARCHAR(50) PRIMARY KEY,
    category invima_category NOT NULL,
    metric VARCHAR(255) NOT NULL,
    status invima_status NOT NULL DEFAULT 'Cumple',
    obs TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. OVEN TELEMETRY (Monitoreo de Hornos en Tiempo Real)
CREATE TABLE oven_telemetry (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    temperature DECIMAL(5, 2) NOT NULL,
    target_temp DECIMAL(5, 2) NOT NULL,
    humidity DECIMAL(5, 2) NOT NULL CHECK (humidity BETWEEN 0 AND 100),
    status oven_status NOT NULL DEFAULT 'Inactivo',
    timer_seconds INTEGER CHECK (timer_seconds >= 0),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. PENDING ORDERS (Pedidos Pendientes de Clientes / Encargos)
CREATE TABLE pending_orders (
    id VARCHAR(50) PRIMARY KEY,
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE RESTRICT,
    qty INTEGER NOT NULL CHECK (qty > 0),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXATION & OPTIMIZATION FOR THE COMMAND CENTER
-- ==========================================

-- Index for searching products by category
CREATE INDEX idx_products_category ON products(category);

-- Index for checking critical stocks on products and raw materials
CREATE INDEX idx_products_stock ON products(stock, min_stock);
CREATE INDEX idx_ingredients_stock ON ingredients(current_kgs, min_kgs);

-- Index for transaction queries based on date ranges and transaction type
CREATE INDEX idx_transactions_type_timestamp ON transactions(type, timestamp);

-- Index for fast relational lookup in recipes
CREATE INDEX idx_formulas_ingredient ON product_formulas(ingredient_id);

-- ==========================================
-- AUTOMATIC TIMESTAMP TRIGGER (PostgreSQL helper)
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_modtime BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ingredients_modtime BEFORE UPDATE ON ingredients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_suppliers_modtime BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invima_checks_modtime BEFORE UPDATE ON invima_checks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oven_telemetry_modtime BEFORE UPDATE ON oven_telemetry FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
