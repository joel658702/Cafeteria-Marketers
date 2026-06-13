-- ==========================================
-- SUPER PAN COMMAND CENTER - SUPABASE RPC FUNCTIONS
-- Run this in the Supabase SQL Editor
-- ==========================================

-- Function to process a POS sale atomically
-- It iterates over an array of items, deducts stock from products, and creates a transaction record.
CREATE OR REPLACE FUNCTION process_pos_sale(
    p_transaction_id VARCHAR,
    p_items_name TEXT,
    p_amount DECIMAL,
    p_payment_method payment_method,
    p_cart_items JSONB -- Array of { "product_id": "P-01", "quantity": 2 }
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    item JSONB;
    v_product_id VARCHAR;
    v_qty INTEGER;
    v_current_stock INTEGER;
BEGIN
    -- 1. Deduct stock for each item in the cart
    FOR item IN SELECT * FROM jsonb_array_elements(p_cart_items)
    LOOP
        v_product_id := item->>'product_id';
        v_qty := (item->>'quantity')::INTEGER;

        -- Check current stock (lock row for update)
        SELECT stock INTO v_current_stock FROM products WHERE id = v_product_id FOR UPDATE;
        
        IF v_current_stock < v_qty THEN
            RAISE EXCEPTION 'Insufficient stock for product ID %', v_product_id;
        END IF;

        -- Update stock
        UPDATE products 
        SET stock = stock - v_qty 
        WHERE id = v_product_id;
    END LOOP;

    -- 2. Insert transaction
    INSERT INTO transactions (id, items_name, type, amount, payment_method)
    VALUES (p_transaction_id, p_items_name, 'Venta', p_amount, p_payment_method);
END;
$$;

-- Function to produce a batch of products and deduct raw materials
CREATE OR REPLACE FUNCTION produce_product_batch(
    p_product_id VARCHAR,
    p_qty INTEGER,
    p_order_id VARCHAR
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    v_formula_record RECORD;
    v_current_kgs DECIMAL;
    v_needed_kgs DECIMAL;
    v_product_name VARCHAR;
    v_product_image TEXT;
BEGIN
    -- 1. Get product info
    SELECT name, image INTO v_product_name, v_product_image FROM products WHERE id = p_product_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Product ID % not found', p_product_id;
    END IF;

    -- 2. Check and deduct ingredients
    FOR v_formula_record IN SELECT ingredient_id, amount FROM product_formulas WHERE product_id = p_product_id
    LOOP
        v_needed_kgs := v_formula_record.amount * p_qty;
        
        SELECT current_kgs INTO v_current_kgs FROM ingredients WHERE id = v_formula_record.ingredient_id FOR UPDATE;

        IF v_current_kgs < v_needed_kgs THEN
            RAISE EXCEPTION 'Insufficient ingredient ID %', v_formula_record.ingredient_id;
        END IF;

        UPDATE ingredients
        SET current_kgs = current_kgs - v_needed_kgs
        WHERE id = v_formula_record.ingredient_id;
    END LOOP;

    -- 3. Insert into pending_orders
    INSERT INTO pending_orders (id, product_id, qty)
    VALUES (p_order_id, p_product_id, p_qty);

    -- 4. Create transaction log for consumption
    INSERT INTO transactions (id, items_name, type, amount)
    VALUES (
        'CONS-' || p_order_id, 
        'Consumo de silos para fórmula de ' || p_qty || 'x ' || v_product_name, 
        'Compra', 
        0
    );
END;
$$;
