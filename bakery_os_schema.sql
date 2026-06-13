-- ==========================================
-- ANTIGRAVITY BAKERY OS - V2 SCHEMA EXTENSION
-- ==========================================

-- 1. ADD NEW COLUMNS TO EXISTING TABLES
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_prompt TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost DECIMAL(12, 2) DEFAULT 0.00;

ALTER TABLE ingredients ADD COLUMN IF NOT EXISTS supplier_id VARCHAR(50) REFERENCES suppliers(id);

-- 2. INVENTORY BATCHES (Lotes de Materias Primas e Insumos)
CREATE TABLE IF NOT EXISTS inventory_batches (
    id VARCHAR(50) PRIMARY KEY, -- Lote ID (Ej: L-MP-001)
    ingredient_id VARCHAR(50) REFERENCES ingredients(id) ON DELETE CASCADE,
    quantity DECIMAL(12, 3) NOT NULL,
    expiration_date DATE,
    received_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCTION LOGS (Lotes de Producción de Producto Terminado)
CREATE TABLE IF NOT EXISTS production_logs (
    id VARCHAR(50) PRIMARY KEY, -- Lote de Producto Terminado (Ej: L-998)
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE RESTRICT,
    quantity_produced INTEGER NOT NULL,
    oven_id VARCHAR(50),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    operator_id VARCHAR(50)
);

-- 4. BATCH INGREDIENTS (Trazabilidad: Qué lote de MP se usó en qué lote de PT)
CREATE TABLE IF NOT EXISTS batch_ingredients (
    production_log_id VARCHAR(50) REFERENCES production_logs(id) ON DELETE CASCADE,
    inventory_batch_id VARCHAR(50) REFERENCES inventory_batches(id) ON DELETE RESTRICT,
    quantity_used DECIMAL(12, 3) NOT NULL,
    PRIMARY KEY (production_log_id, inventory_batch_id)
);

-- 5. OVEN TELEMETRY HISTORY (Para gráficas y auditoría)
CREATE TABLE IF NOT EXISTS oven_telemetry_history (
    id SERIAL PRIMARY KEY,
    oven_id VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    temperatura_interna_c DECIMAL(5, 2) NOT NULL,
    humedad_relativa_porcentaje DECIMAL(5, 2) NOT NULL,
    estado_puerta VARCHAR(20) NOT NULL, -- 'Abierta', 'Cerrada'
    consumo_energia_kw DECIMAL(8, 2) NOT NULL
);

-- Index for querying telemetry by time and oven (crucial for dashboards and INVIMA reports)
CREATE INDEX IF NOT EXISTS idx_telemetry_history_time ON oven_telemetry_history(oven_id, timestamp);

-- 6. INVIMA CHECKLISTS (Control Operativo)
CREATE TABLE IF NOT EXISTS invima_checklists (
    id SERIAL PRIMARY KEY,
    production_log_id VARCHAR(50) REFERENCES production_logs(id) ON DELETE CASCADE,
    operator_id VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    gloves_used BOOLEAN NOT NULL DEFAULT false,
    hairnet_used BOOLEAN NOT NULL DEFAULT false,
    area_disinfected BOOLEAN NOT NULL DEFAULT false,
    notes TEXT
);
