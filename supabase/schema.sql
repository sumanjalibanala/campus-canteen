-- ==============================================================================
-- CAMPUS CANTEEN PRE-ORDERING & FLOW MANAGEMENT SYSTEM
-- Production PostgreSQL Database Schema (Supabase)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom Types
CREATE TYPE user_role AS ENUM ('STUDENT', 'STAFF', 'ADMIN');
CREATE TYPE food_type AS ENUM ('veg', 'egg', 'non-veg');
CREATE TYPE order_status AS ENUM ('PENDING_PAYMENT', 'CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY', 'PICKED_UP');
CREATE TYPE payment_status AS ENUM ('PENDING', 'SUCCESS', 'FAILED');
CREATE TYPE slot_status AS ENUM ('OPEN', 'LIMITED', 'FULL', 'CLOSED');

-- 1. USERS & PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role user_role DEFAULT 'STUDENT' NOT NULL,
    roll_number TEXT,
    department TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT check_college_email CHECK (email LIKE '%@college.edu' OR email LIKE '%@campus.edu' OR email LIKE '%.edu')
);

-- 2. MENU ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    food_type food_type NOT NULL,
    price NUMERIC(8, 2) NOT NULL CHECK (price >= 0),
    description TEXT,
    image_url TEXT,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
    is_available BOOLEAN DEFAULT TRUE NOT NULL,
    preparation_type TEXT DEFAULT 'BULK_80' NOT NULL,
    preparation_minutes INTEGER DEFAULT 5 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. PICKUP SLOTS TABLE
CREATE TABLE IF NOT EXISTS public.pickup_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    label TEXT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 50 CHECK (capacity > 0),
    booked_count INTEGER NOT NULL DEFAULT 0 CHECK (booked_count >= 0),
    status slot_status DEFAULT 'OPEN' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    token_number TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    pickup_slot_id UUID NOT NULL REFERENCES public.pickup_slots(id) ON DELETE RESTRICT,
    total_amount NUMERIC(8, 2) NOT NULL CHECK (total_amount >= 0),
    status order_status DEFAULT 'CONFIRMED' NOT NULL,
    payment_status payment_status DEFAULT 'SUCCESS' NOT NULL,
    payment_method TEXT NOT NULL,
    payment_ref_id TEXT,
    qr_code_data TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    accepted_at TIMESTAMPTZ,
    preparing_at TIMESTAMPTZ,
    ready_at TIMESTAMPTZ,
    picked_up_at TIMESTAMPTZ
);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(8, 2) NOT NULL CHECK (unit_price >= 0)
);

-- 6. WEEKLY FOOD ROTATION TABLE
CREATE TABLE IF NOT EXISTS public.daily_food_rotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    day_of_week TEXT NOT NULL UNIQUE,
    theme_name TEXT NOT NULL,
    allowed_food_types TEXT[] NOT NULL,
    special_note TEXT
);

-- Indexes for high-speed queries during peak hours
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_pickup_slot ON public.orders(pickup_slot_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON public.menu_items(is_available, stock);
CREATE INDEX IF NOT EXISTS idx_pickup_slots_status ON public.pickup_slots(status);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_food_rotations ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can view their own, Admin/Staff can view all
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Staff and admin can view all profiles" ON public.profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('STAFF', 'ADMIN')
        )
    );

-- 2. Menu Items: Everyone can view, Admin can insert/update/delete
CREATE POLICY "Public can view menu items" ON public.menu_items
    FOR SELECT USING (true);

CREATE POLICY "Admin can manage menu items" ON public.menu_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role = 'ADMIN'
        )
    );

-- 3. Pickup Slots: Everyone can view, Admin/Staff can update
CREATE POLICY "Public can view pickup slots" ON public.pickup_slots
    FOR SELECT USING (true);

CREATE POLICY "Staff can update pickup slots" ON public.pickup_slots
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('STAFF', 'ADMIN')
        )
    );

-- 4. Orders: Students can view their own, Staff and Admin can view/update all
CREATE POLICY "Students can view own orders" ON public.orders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students can create orders" ON public.orders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Staff can view all orders" ON public.orders
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('STAFF', 'ADMIN')
        )
    );

CREATE POLICY "Staff can update order status" ON public.orders
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('STAFF', 'ADMIN')
        )
    );

-- 5. Order Items: Accessible if the parent order is accessible
CREATE POLICY "Access order items via order permission" ON public.order_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.orders o
            WHERE o.id = order_items.order_id AND (
                o.user_id = auth.uid() OR
                EXISTS (
                    SELECT 1 FROM public.profiles p
                    WHERE p.id = auth.uid() AND p.role IN ('STAFF', 'ADMIN')
                )
            )
        )
    );
