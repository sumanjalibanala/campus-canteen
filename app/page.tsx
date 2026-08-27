'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  MenuItem,
  PickupSlot,
  Order,
  DailyFoodRotation,
  PaymentMethod,
  AnalyticsMetrics,
} from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { Navbar } from '@/components/shared/Navbar';
import { DemoRoleSwitcher } from '@/components/shared/DemoRoleSwitcher';
import { HeroPeakStatus } from '@/components/student/HeroPeakStatus';
import { MenuFilters } from '@/components/student/MenuFilters';
import { FoodCard } from '@/components/student/FoodCard';
import { CartDrawer, CartItem } from '@/components/student/CartDrawer';
import { PaymentModal } from '@/components/student/PaymentModal';
import { OrderConfirmedModal } from '@/components/student/OrderConfirmedModal';
import { OrderTrackingView } from '@/components/student/OrderTrackingView';
import { StudentProfileView } from '@/components/student/StudentProfileView';
import { StaffHeader } from '@/components/staff/StaffHeader';
import { BatchPrepSummary } from '@/components/staff/BatchPrepSummary';
import { KitchenKanban } from '@/components/staff/KitchenKanban';
import { PickupScanner } from '@/components/staff/PickupScanner';
import { StaffStockManager } from '@/components/staff/StaffStockManager';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { PeakFlowAnalytics } from '@/components/admin/PeakFlowAnalytics';
import { MenuManager } from '@/components/admin/MenuManager';
import { SlotCapacityConfig } from '@/components/admin/SlotCapacityConfig';
import { formatINR } from '@/lib/utils';
import { ArrowRight, Shield, Utensils } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CampusCanteenApp() {
  // State Initialization from reactive store
  const [currentUser, setCurrentUser] = useState<User>(() => CanteenStore.getCurrentUser());
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => CanteenStore.getMenuItems());
  const [slots, setSlots] = useState<PickupSlot[]>(() => CanteenStore.getPickupSlots());
  const [orders, setOrders] = useState<Order[]>(() => CanteenStore.getOrders());
  const [rotations, setRotations] = useState<DailyFoodRotation[]>(() => CanteenStore.getDailyRotation());
  const [currentDay, setCurrentDay] = useState<string>(() => CanteenStore.getCurrentDay());

  // Student Flow State
  const [studentTab, setStudentTab] = useState<'menu' | 'orders' | 'profile'>('menu');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(() => {
    const initialSlots = CanteenStore.getPickupSlots();
    const openSlot = initialSlots.find((s) => s.status !== 'FULL' && s.status !== 'CLOSED');
    return openSlot ? openSlot.id : null;
  });

  // Modals & Tracking
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string | null>(null);

  // Staff Sub-tab State
  const [staffTab, setStaffTab] = useState<'batch' | 'kanban' | 'scanner' | 'stock'>('batch');

  // Admin Sub-tab State
  const [adminTab, setAdminTab] = useState<'analytics' | 'menu' | 'capacity'>('analytics');

  // Sync state from store
  const refreshData = useCallback(() => {
    setMenuItems(CanteenStore.getMenuItems());
    const latestSlots = CanteenStore.getPickupSlots();
    setSlots(latestSlots);
    setOrders(CanteenStore.getOrders());
    setRotations(CanteenStore.getDailyRotation());
    setCurrentDay(CanteenStore.getCurrentDay());
  }, []);

  useEffect(() => {
    // Listen to multi-tab storage sync events
    const handleStorage = () => refreshData();
    window.addEventListener('storage', handleStorage);

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => console.log('SW failed', err));
    }

    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshData]);

  // Cart Handlers
  const handleAddToCart = (item: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.item.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.item.id === item.id ? { ...i, quantity: Math.min(item.stock, i.quantity + 1) } : i
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (item: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.item.id === item.id);
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        return prev.filter((i) => i.item.id !== item.id);
      }
      return prev.map((i) =>
        i.item.id === item.id ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  };

  const handleUpdateQuantity = (item: MenuItem, delta: number) => {
    if (delta > 0) handleAddToCart(item);
    else handleRemoveFromCart(item);
  };

  const handleClearCart = () => setCartItems([]);

  // Checkout and Payment
  const handleProceedToPayment = () => {
    setIsCartOpen(false);
    setIsPaymentOpen(true);
  };

  const handleProcessPayment = async (method: PaymentMethod, simulateSuccess: boolean) => {
    // Artificial 600ms network feel
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (!selectedSlotId) {
      throw new Error('Please select a 10-minute pickup slot.');
    }

    const payload = {
      items: cartItems.map((i) => ({ itemId: i.item.id, quantity: i.quantity })),
      pickupSlotId: selectedSlotId,
      paymentMethod: method,
      paymentSuccess: simulateSuccess,
      user: currentUser,
    };

    const result = CanteenStore.placeOrder(payload);

    if (!result.success) {
      if (result.nextAvailableSlot) {
        setSelectedSlotId(result.nextAvailableSlot.id);
      }
      throw new Error(result.error || 'Payment failed.');
    }

    // Success
    refreshData();
    setCartItems([]);
    setIsPaymentOpen(false);
    setConfirmedOrder(result.order || null);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ea580c', '#10b981', '#f59e0b'],
      });
    } catch {
      // ignore
    }
  };

  // Filtered Menu Items
  const filteredMenuItems = menuItems.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (vegOnly && item.foodType !== 'veg') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const categories = ['All', 'Meals', 'Rice', 'Curries', 'Egg', 'Snacks', 'Beverages'];
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotalAmount = cartItems.reduce((sum, i) => sum + i.item.price * i.quantity, 0);
  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || slots[0];
  const nextAvailableSlot = slots.find((s) => s.status !== 'FULL' && s.status !== 'CLOSED');
  const todayRotation = rotations.find((r) => r.day.toLowerCase() === currentDay.toLowerCase());
  const activeStudentOrder = orders.find(
    (o) => (o.userId === currentUser.id || !o.userId.startsWith('user-student-')) && o.status !== 'PICKED_UP'
  );
  const analyticsMetrics: AnalyticsMetrics = CanteenStore.getAnalyticsMetrics();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* 1. Faculty Presentation Sticky Demo Bar */}
      <DemoRoleSwitcher
        currentUser={currentUser}
        onUserChange={(user) => {
          setCurrentUser(user);
          refreshData();
        }}
        onRefreshData={refreshData}
      />

      {/* 2. Liquid Glass Top Navbar */}
      <Navbar
        currentUser={currentUser}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        activeTab={studentTab}
        setActiveTab={(tab: string) => setStudentTab(tab as 'menu' | 'orders' | 'profile')}
      />

      {/* 3. Main Dynamic Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ========================================================================= */}
        {/* A. STUDENT VIEW */}
        {/* ========================================================================= */}
        {currentUser.role === 'STUDENT' && (
          <div className="space-y-6">
            {studentTab === 'menu' && (
              <>
                {/* Hero Status & Peak Indicators */}
                <HeroPeakStatus
                  userName={currentUser.name}
                  nextAvailableSlot={nextAvailableSlot}
                  activeOrder={activeStudentOrder}
                  todayRotation={todayRotation}
                  onSelectSlotAndScroll={(slotId) => {
                    setSelectedSlotId(slotId);
                    setIsCartOpen(true);
                  }}
                  onViewActiveOrder={(order) => {
                    setSelectedTrackingOrderId(order.id);
                    setStudentTab('orders');
                  }}
                />

                {/* Search & Category Filter Pills */}
                <MenuFilters
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  vegOnly={vegOnly}
                  onToggleVegOnly={setVegOnly}
                  currentDay={currentDay}
                />

                {/* Food Cards Grid */}
                {filteredMenuItems.length === 0 ? (
                  <div className="glass-panel p-12 rounded-3xl text-center max-w-md mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <Utensils className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">No dishes found</h3>
                    <p className="text-xs text-slate-500">
                      Try adjusting your search query or removing the dietary filter.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 pb-24 sm:pb-8">
                    {filteredMenuItems.map((item) => {
                      const inCart = cartItems.find((i) => i.item.id === item.id)?.quantity || 0;
                      return (
                        <FoodCard
                          key={item.id}
                          item={item}
                          cartQuantity={inCart}
                          onAddToCart={handleAddToCart}
                          onRemoveFromCart={handleRemoveFromCart}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {studentTab === 'orders' && (
              <OrderTrackingView
                orders={orders}
                currentUserId={currentUser.id}
                selectedOrderId={selectedTrackingOrderId}
                onBackToMenu={() => setStudentTab('menu')}
              />
            )}

            {studentTab === 'profile' && (
              <StudentProfileView
                user={currentUser}
                orders={orders}
                onViewOrderTimeline={(order) => {
                  setSelectedTrackingOrderId(order.id);
                  setStudentTab('orders');
                }}
              />
            )}

            {/* Mobile Floating Cart Pill */}
            {cartCount > 0 && studentTab === 'menu' && (
              <div className="fixed bottom-4 left-4 right-4 sm:hidden z-40 animate-in slide-in-from-bottom duration-300">
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="w-full bg-slate-900 text-white p-4 rounded-2xl shadow-xl flex items-center justify-between border border-slate-700 active:scale-95 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="bg-orange-500 text-white font-extrabold text-xs px-2.5 py-1 rounded-xl">
                      {cartCount}
                    </span>
                    <div className="text-left">
                      <span className="text-xs font-bold block">View Dinner Tray</span>
                      <span className="text-[10px] text-slate-400">
                        Slot: {selectedSlot?.label || 'Select Slot'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-amber-400">
                      {formatINR(cartTotalAmount)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300" />
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* B. KITCHEN / CANTEEN STAFF VIEW */}
        {/* ========================================================================= */}
        {currentUser.role === 'STAFF' && (
          <div className="space-y-6">
            <StaffHeader
              activeTab={staffTab}
              onSelectTab={setStaffTab}
              slots={slots}
              orders={orders}
              onRefresh={refreshData}
            />

            {staffTab === 'batch' && (
              <BatchPrepSummary
                slots={slots}
                orders={orders}
                onOrderUpdated={refreshData}
              />
            )}

            {staffTab === 'kanban' && (
              <KitchenKanban
                orders={orders}
                onOrderUpdated={refreshData}
              />
            )}

            {staffTab === 'scanner' && (
              <PickupScanner
                orders={orders}
                onOrderUpdated={refreshData}
              />
            )}

            {staffTab === 'stock' && (
              <StaffStockManager
                menuItems={menuItems}
                onStockUpdated={refreshData}
              />
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* C. CANTEEN ADMIN & FLOW ANALYTICS VIEW */}
        {/* ========================================================================= */}
        {currentUser.role === 'ADMIN' && (
          <div className="space-y-6">
            {/* Admin Header */}
            <div className="glass-panel p-5 sm:p-6 rounded-3xl bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200/80 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-100 text-indigo-900 border border-indigo-200 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-indigo-700" />
                    Campus Hospitality Administration
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                  Canteen Flow Control & Analytics
                </h1>
                <p className="text-xs text-slate-500">
                  Manage campus food distribution, weekly dietary rotation, and 10-minute capacity ceilings.
                </p>
              </div>

              {/* Admin Tabs */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button
                  onClick={() => setAdminTab('analytics')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    adminTab === 'analytics'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Flow Analytics
                </button>
                <button
                  onClick={() => setAdminTab('menu')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    adminTab === 'menu'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Menu & Rotation
                </button>
                <button
                  onClick={() => setAdminTab('capacity')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    adminTab === 'capacity'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Slot Capacities
                </button>
              </div>
            </div>

            {/* KPI Cards Overview */}
            <AdminOverview metrics={analyticsMetrics} />

            {/* Admin Subviews */}
            {adminTab === 'analytics' && <PeakFlowAnalytics metrics={analyticsMetrics} />}

            {adminTab === 'menu' && (
              <MenuManager
                menuItems={menuItems}
                dailyRotations={rotations}
                currentDay={currentDay}
                onMenuUpdated={refreshData}
              />
            )}

            {adminTab === 'capacity' && (
              <SlotCapacityConfig
                slots={slots}
                onSlotsUpdated={refreshData}
              />
            )}
          </div>
        )}
      </main>

      {/* Cart Bottom Sheet / Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        slots={slots}
        selectedSlotId={selectedSlotId}
        onSelectSlot={setSelectedSlotId}
        onProceedToCheckout={handleProceedToPayment}
      />

      {/* Payment Simulator Modal */}
      {selectedSlot && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          items={cartItems.map((i) => ({
            itemId: i.item.id,
            name: i.item.name,
            price: i.item.price,
            quantity: i.quantity,
          }))}
          totalAmount={cartTotalAmount}
          selectedSlot={selectedSlot}
          onProcessPayment={handleProcessPayment}
        />
      )}

      {/* Order Confirmed Restrained Celebration Modal */}
      <OrderConfirmedModal
        order={confirmedOrder}
        isOpen={!!confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onViewOrderTimeline={(order) => {
          setConfirmedOrder(null);
          setSelectedTrackingOrderId(order.id);
          setStudentTab('orders');
        }}
      />
    </div>
  );
}
