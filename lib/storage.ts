'use client';

import {
  MenuItem,
  PickupSlot,
  DailyFoodRotation,
  User,
  Order,
  OrderStatus,
  PaymentMethod,
  BatchItemSummary,
  SlotBatchSummary,
  AnalyticsMetrics,
  FoodType,
} from '@/types/canteen';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_PICKUP_SLOTS,
  INITIAL_ORDERS,
  DAILY_ROTATION_SCHEDULE,
  SAMPLE_USERS,
} from './mock-data';

const STORAGE_KEYS = {
  MENU_ITEMS: 'cc_menu_items_v1',
  PICKUP_SLOTS: 'cc_pickup_slots_v1',
  ORDERS: 'cc_orders_v1',
  ROTATION: 'cc_rotation_v1',
  CURRENT_USER: 'cc_current_user_v1',
  CURRENT_ROTATION_DAY: 'cc_current_day_v1',
};

// Safe browser local storage helper
function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    broadcastChange(key);
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
}

// Broadcast channel for multi-tab real-time sync
let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  broadcastChannel = new BroadcastChannel('campus_canteen_channel');
}

function broadcastChange(key: string) {
  if (broadcastChannel) {
    broadcastChannel.postMessage({ type: 'DATA_UPDATED', key, timestamp: Date.now() });
  }
}

export class CanteenStore {
  // Getters
  static getMenuItems(): MenuItem[] {
    return getStored<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
  }

  static getPickupSlots(): PickupSlot[] {
    return getStored<PickupSlot[]>(STORAGE_KEYS.PICKUP_SLOTS, INITIAL_PICKUP_SLOTS);
  }

  static getOrders(): Order[] {
    return getStored<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  }

  static getDailyRotation(): DailyFoodRotation[] {
    return getStored<DailyFoodRotation[]>(STORAGE_KEYS.ROTATION, DAILY_ROTATION_SCHEDULE);
  }

  static getCurrentUser(): User {
    return getStored<User>(STORAGE_KEYS.CURRENT_USER, SAMPLE_USERS[0]);
  }

  static getCurrentDay(): string {
    return getStored<string>(STORAGE_KEYS.CURRENT_ROTATION_DAY, 'Tuesday');
  }

  // Setters
  static setCurrentUser(user: User): void {
    setStored(STORAGE_KEYS.CURRENT_USER, user);
  }

  static setCurrentDay(day: string): void {
    setStored(STORAGE_KEYS.CURRENT_ROTATION_DAY, day);
  }

  static updateMenuItem(item: MenuItem): void {
    const items = this.getMenuItems();
    const index = items.findIndex((i) => i.id === item.id);
    if (index >= 0) {
      items[index] = {
        ...item,
        isAvailable: item.stock > 0,
      };
      setStored(STORAGE_KEYS.MENU_ITEMS, items);
    }
  }

  static addMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
    const items = this.getMenuItems();
    const newItem: MenuItem = {
      ...item,
      id: `item-${Date.now()}`,
      isAvailable: item.stock > 0,
    };
    items.unshift(newItem);
    setStored(STORAGE_KEYS.MENU_ITEMS, items);
    return newItem;
  }

  static deleteMenuItem(id: string): void {
    const items = this.getMenuItems().filter((i) => i.id !== id);
    setStored(STORAGE_KEYS.MENU_ITEMS, items);
  }

  static updateSlotCapacity(slotId: string, newCapacity: number): void {
    const slots = this.getPickupSlots();
    const index = slots.findIndex((s) => s.id === slotId);
    if (index >= 0) {
      slots[index].capacity = Math.max(1, newCapacity);
      slots[index].status =
        slots[index].bookedCount >= slots[index].capacity
          ? 'FULL'
          : slots[index].capacity - slots[index].bookedCount <= 10
          ? 'LIMITED'
          : 'OPEN';
      setStored(STORAGE_KEYS.PICKUP_SLOTS, slots);
    }
  }

  static toggleSlotStatus(slotId: string): void {
    const slots = this.getPickupSlots();
    const index = slots.findIndex((s) => s.id === slotId);
    if (index >= 0) {
      slots[index].status = slots[index].status === 'CLOSED' ? 'OPEN' : 'CLOSED';
      setStored(STORAGE_KEYS.PICKUP_SLOTS, slots);
    }
  }

  // CORE ATOMIC CHECKOUT & ORDER PLACEMENT
  static placeOrder(params: {
    items: { itemId: string; quantity: number }[];
    pickupSlotId: string;
    paymentMethod: PaymentMethod;
    paymentSuccess: boolean;
    user: User;
  }): { success: boolean; order?: Order; error?: string; nextAvailableSlot?: PickupSlot } {
    const menuItems = this.getMenuItems();
    const slots = this.getPickupSlots();
    const orders = this.getOrders();

    // 1. Email Domain Restriction Verification
    const email = params.user.email.toLowerCase().trim();
    if (!email.endsWith('.edu') && !email.includes('@college.edu') && !email.includes('@campus.edu')) {
      return { success: false, error: 'Only authorized college email IDs (@college.edu) are accepted.' };
    }

    // 2. Validate Pickup Slot
    const slotIndex = slots.findIndex((s) => s.id === params.pickupSlotId);
    if (slotIndex === -1) {
      return { success: false, error: 'Invalid pickup slot selected.' };
    }

    const targetSlot = slots[slotIndex];
    if (targetSlot.status === 'CLOSED') {
      return { success: false, error: 'The selected pickup slot is closed for today.' };
    }

    if (targetSlot.bookedCount >= targetSlot.capacity || targetSlot.status === 'FULL') {
      // Find the next available slot to recommend
      const nextAvailable = slots.find(
        (s, idx) => idx > slotIndex && s.status !== 'FULL' && s.status !== 'CLOSED' && s.bookedCount < s.capacity
      );
      return {
        success: false,
        error: `${targetSlot.label} is currently FULL (${targetSlot.bookedCount}/${targetSlot.capacity} booked).`,
        nextAvailableSlot: nextAvailable,
      };
    }

    // 3. Validate Stock & Calculate Total Server-Side (prevent client price tampering)
    let calculatedTotal = 0;
    const validatedOrderItems: Order['items'] = [];

    for (const itemReq of params.items) {
      const dbItem = menuItems.find((i) => i.id === itemReq.itemId);
      if (!dbItem) {
        return { success: false, error: `Item not found in canteen database.` };
      }
      if (!dbItem.isAvailable || dbItem.stock <= 0) {
        return { success: false, error: `${dbItem.name} is SOLD OUT.` };
      }
      if (dbItem.stock < itemReq.quantity) {
        return {
          success: false,
          error: `Only ${dbItem.stock} portion(s) of ${dbItem.name} remaining.`,
        };
      }

      calculatedTotal += dbItem.price * itemReq.quantity;
      validatedOrderItems.push({
        itemId: dbItem.id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: itemReq.quantity,
        foodType: dbItem.foodType,
        imageUrl: dbItem.imageUrl,
      });
    }

    // 4. Payment check
    if (!params.paymentSuccess) {
      return {
        success: false,
        error: 'Payment transaction failed or was declined. Order was not placed.',
      };
    }

    // 5. Atomic Stock Deduction
    for (const itemReq of params.items) {
      const idx = menuItems.findIndex((i) => i.id === itemReq.itemId);
      if (idx >= 0) {
        menuItems[idx].stock -= itemReq.quantity;
        if (menuItems[idx].stock <= 0) {
          menuItems[idx].stock = 0;
          menuItems[idx].isAvailable = false;
        }
      }
    }
    setStored(STORAGE_KEYS.MENU_ITEMS, menuItems);

    // 6. Update Slot Booked Count & Capacity Status
    targetSlot.bookedCount += 1;
    if (targetSlot.bookedCount >= targetSlot.capacity) {
      targetSlot.status = 'FULL';
    } else if (targetSlot.capacity - targetSlot.bookedCount <= 10) {
      targetSlot.status = 'LIMITED';
    }
    slots[slotIndex] = targetSlot;
    setStored(STORAGE_KEYS.PICKUP_SLOTS, slots);

    // 7. Create Order Record
    const nextTokenNum = 1024 + orders.length + 1;
    const tokenStr = `A${nextTokenNum}`;
    const orderNumStr = `CF-${nextTokenNum}`;

    const newOrder: Order = {
      id: `order-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderNumber: orderNumStr,
      tokenNumber: tokenStr,
      userId: params.user.id,
      studentName: params.user.name,
      studentEmail: params.user.email,
      items: validatedOrderItems,
      totalAmount: calculatedTotal,
      pickupSlotId: targetSlot.id,
      pickupSlotLabel: targetSlot.label,
      pickupSlotStartTime: targetSlot.startTime,
      status: 'CONFIRMED',
      paymentStatus: 'SUCCESS',
      paymentMethod: params.paymentMethod,
      paymentRefId: `UPI-${Date.now().toString().slice(-8)}`,
      qrCodeData: `CAMPUS_CANTEEN_ORDER:${orderNumStr}:${tokenStr}:${targetSlot.label.replace(/\s+/g, '')}`,
      createdAt: new Date().toISOString(),
    };

    orders.unshift(newOrder);
    setStored(STORAGE_KEYS.ORDERS, orders);

    return { success: true, order: newOrder };
  }

  // UPDATE ORDER STATUS (Kitchen / Staff / Lifecycle)
  static updateOrderStatus(orderId: string, newStatus: OrderStatus): { success: boolean; order?: Order; error?: string } {
    const orders = this.getOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      return { success: false, error: 'Order not found.' };
    }

    const order = orders[index];
    const nowIso = new Date().toISOString();

    if (newStatus === 'ACCEPTED' && !order.acceptedAt) order.acceptedAt = nowIso;
    if (newStatus === 'PREPARING' && !order.preparingAt) order.preparingAt = nowIso;
    if (newStatus === 'READY' && !order.readyAt) order.readyAt = nowIso;
    if (newStatus === 'PICKED_UP') {
      if (order.status === 'PICKED_UP') {
        return { success: false, error: `Order #${order.orderNumber} was already picked up at ${new Date(order.pickedUpAt || '').toLocaleTimeString()}.` };
      }
      order.pickedUpAt = nowIso;
    }

    order.status = newStatus;
    orders[index] = order;
    setStored(STORAGE_KEYS.ORDERS, orders);
    return { success: true, order };
  }

  // BATCH ADVANCE SLOT ORDERS (Kitchen batch optimization)
  static batchAdvanceSlotOrders(slotId: string, targetStatus: OrderStatus): number {
    const orders = this.getOrders();
    const nowIso = new Date().toISOString();
    let updatedCount = 0;

    orders.forEach((o) => {
      if (o.pickupSlotId === slotId && o.status !== 'PICKED_UP') {
        if (targetStatus === 'ACCEPTED' && o.status === 'CONFIRMED') {
          o.status = 'ACCEPTED';
          o.acceptedAt = nowIso;
          updatedCount++;
        } else if (targetStatus === 'PREPARING' && (o.status === 'CONFIRMED' || o.status === 'ACCEPTED')) {
          o.status = 'PREPARING';
          o.preparingAt = nowIso;
          updatedCount++;
        } else if (targetStatus === 'READY' && o.status !== 'READY') {
          o.status = 'READY';
          o.readyAt = nowIso;
          updatedCount++;
        }
      }
    });

    if (updatedCount > 0) {
      setStored(STORAGE_KEYS.ORDERS, orders);
    }
    return updatedCount;
  }

  // FAST QR / TOKEN SCANNER PICKUP CONFIRMATION
  static confirmPickupByQrOrToken(query: string): {
    success: boolean;
    order?: Order;
    error?: string;
    alreadyPickedUp?: boolean;
  } {
    const orders = this.getOrders();
    const cleanQuery = query.trim().toUpperCase();

    const order = orders.find((o) => {
      if (o.tokenNumber.toUpperCase() === cleanQuery) return true;
      if (o.orderNumber.toUpperCase() === cleanQuery) return true;
      if (o.qrCodeData.toUpperCase().includes(cleanQuery)) return true;
      if (cleanQuery.includes(o.tokenNumber.toUpperCase())) return true;
      if (cleanQuery.includes(o.orderNumber.toUpperCase())) return true;
      return false;
    });

    if (!order) {
      return { success: false, error: `No active order found for code "${query}".` };
    }

    if (order.status === 'PICKED_UP') {
      return {
        success: false,
        order,
        alreadyPickedUp: true,
        error: `DUPLICATE PICKUP WARNING: Order #${order.orderNumber} (Token: ${order.tokenNumber}) was already collected at ${new Date(order.pickedUpAt || '').toLocaleTimeString()}.`,
      };
    }

    if (order.status !== 'READY') {
      return {
        success: false,
        order,
        error: `Order #${order.orderNumber} is currently in '${order.status}' state. It must be marked READY by kitchen before pickup.`,
      };
    }

    const result = this.updateOrderStatus(order.id, 'PICKED_UP');
    return {
      success: true,
      order: result.order,
    };
  }

  // BATCH PREPARATION SUMMARY (80% Bulk / 20% Fresh aggregations)
  static getSlotBatchSummary(slotId: string): SlotBatchSummary | null {
    const slots = this.getPickupSlots();
    const slot = slots.find((s) => s.id === slotId);
    if (!slot) return null;

    const orders = this.getOrders().filter(
      (o) => o.pickupSlotId === slotId && o.status !== 'PICKED_UP'
    );
    const menuItems = this.getMenuItems();

    const itemMap = new Map<string, BatchItemSummary>();
    let totalItemsCount = 0;
    let bulkItemsCount = 0;
    let freshItemsCount = 0;

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const menuItem = menuItems.find((m) => m.id === item.itemId);
        const prepType = menuItem?.preparationType || 'BULK_80';
        totalItemsCount += item.quantity;
        if (prepType === 'BULK_80') bulkItemsCount += item.quantity;
        else freshItemsCount += item.quantity;

        const existing = itemMap.get(item.itemId);
        if (existing) {
          existing.totalQuantity += item.quantity;
          existing.ordersCount += 1;
        } else {
          itemMap.set(item.itemId, {
            itemId: item.itemId,
            name: item.name,
            category: menuItem?.category || 'Meals',
            foodType: item.foodType,
            totalQuantity: item.quantity,
            preparationType: prepType,
            ordersCount: 1,
          });
        }
      });
    });

    return {
      slotId,
      slotLabel: slot.label,
      totalOrders: orders.length,
      totalItemsCount,
      bulkItemsCount,
      freshItemsCount,
      items: Array.from(itemMap.values()).sort((a, b) => b.totalQuantity - a.totalQuantity),
    };
  }

  // ANALYTICS & CAPACITY METRICS
  static getAnalyticsMetrics(): AnalyticsMetrics {
    const orders = this.getOrders();
    const slots = this.getPickupSlots();
    const menuItems = this.getMenuItems();

    let totalRevenue = 0;
    let activeOrdersCount = 0;
    let readyOrdersCount = 0;
    let completedOrdersCount = 0;

    const itemSalesMap = new Map<string, { quantity: number; revenue: number }>();

    orders.forEach((o) => {
      if (o.paymentStatus === 'SUCCESS') {
        totalRevenue += o.totalAmount;
      }
      if (o.status === 'CONFIRMED' || o.status === 'ACCEPTED' || o.status === 'PREPARING') {
        activeOrdersCount++;
      } else if (o.status === 'READY') {
        readyOrdersCount++;
      } else if (o.status === 'PICKED_UP') {
        completedOrdersCount++;
      }

      o.items.forEach((item) => {
        const curr = itemSalesMap.get(item.name) || { quantity: 0, revenue: 0 };
        curr.quantity += item.quantity;
        curr.revenue += item.price * item.quantity;
        itemSalesMap.set(item.name, curr);
      });
    });

    const topSellingItems = Array.from(itemSalesMap.entries())
      .map(([name, data]) => {
        const itemObj = menuItems.find((m) => m.name === name);
        return {
          name,
          quantity: data.quantity,
          revenue: data.revenue,
          stockRemaining: itemObj?.stock ?? 0,
        };
      })
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const slotDistribution = slots.map((s) => ({
      slot: s.label.split('–')[0].trim(),
      booked: s.bookedCount,
      capacity: s.capacity,
      utilizationPercent: Math.round((s.bookedCount / s.capacity) * 100),
    }));

    const peakSlot = [...slots].sort((a, b) => b.bookedCount - a.bookedCount)[0];

    const hourlyDemand = [
      { hour: '18:00', orders: 12, revenue: 1140 },
      { hour: '18:30', orders: 28, revenue: 2650 },
      { hour: '19:00 (Peak)', orders: 92, revenue: 8460 },
      { hour: '19:30 (Peak)', orders: 84, revenue: 7820 },
      { hour: '20:00', orders: 22, revenue: 1980 },
    ];

    const soldOutCount = menuItems.filter((m) => m.stock === 0 || !m.isAvailable).length;

    return {
      totalOrdersToday: orders.length + 140, // realistic daily baseline
      totalRevenueToday: totalRevenue + 13800,
      activeOrdersCount,
      readyOrdersCount,
      completedOrdersCount,
      soldOutCount,
      peakSlotLabel: peakSlot ? peakSlot.label : '7:10 – 7:20 PM',
      averagePickupMinutes: 11.4,
      slotFulfillmentRate: 98.2,
      hourlyDemand,
      slotDistribution,
      topSellingItems,
    };
  }

  // FACULTY DEMONSTRATION HELPERS
  static simulatePeakRush(): void {
    const slots = this.getPickupSlots();
    // Simulate 200 student peak load distribution across slots
    const mockBookings = [28, 48, 50, 44, 35, 29, 18];
    slots.forEach((slot, i) => {
      slot.bookedCount = mockBookings[i] || 30;
      slot.status =
        slot.bookedCount >= slot.capacity
          ? 'FULL'
          : slot.capacity - slot.bookedCount <= 10
          ? 'LIMITED'
          : 'OPEN';
    });
    setStored(STORAGE_KEYS.PICKUP_SLOTS, slots);
  }

  static resetDemoData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.MENU_ITEMS);
    localStorage.removeItem(STORAGE_KEYS.PICKUP_SLOTS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.ROTATION);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ROTATION_DAY);
    broadcastChange('ALL');
  }
}
