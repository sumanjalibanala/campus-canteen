export type UserRole = 'STUDENT' | 'STAFF' | 'ADMIN';

export type FoodType = 'veg' | 'egg' | 'non-veg';

export type StockStatus = 'AVAILABLE' | 'LOW_STOCK' | 'SOLD_OUT';

export type SlotStatus = 'OPEN' | 'LIMITED' | 'FULL' | 'CLOSED';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'PICKED_UP';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export type PaymentMethod = 'UPI_GPAY' | 'UPI_PHONEPE' | 'UPI_PAYTM' | 'UPI_QR' | 'CARD' | 'CAMPUS_ID';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  rollNumber?: string;
  department?: string;
  avatarUrl?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Meals' | 'Rice' | 'Curries' | 'Egg' | 'Snacks' | 'Beverages';
  foodType: FoodType;
  price: number;
  description: string;
  imageUrl: string;
  stock: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  preparationType: 'BULK_80' | 'FRESH_20'; // 80% bulk prepared, 20% freshly made
  preparationMinutes: number;
  tags?: string[];
}

export interface DailyFoodRotation {
  day: DayOfWeek;
  themeName: string;
  allowedFoodTypes: FoodType[];
  specialNote: string;
}

export interface PickupSlot {
  id: string;
  label: string; // e.g. "7:00 – 7:10 PM"
  startTime: string; // "19:00"
  endTime: string; // "19:10"
  capacity: number; // default 50
  bookedCount: number;
  status: SlotStatus;
}

export interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  foodType: FoodType;
  imageUrl?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "CF-1024"
  tokenNumber: string; // e.g. "A1024"
  userId: string;
  studentName: string;
  studentEmail: string;
  items: OrderItem[];
  totalAmount: number;
  pickupSlotId: string;
  pickupSlotLabel: string;
  pickupSlotStartTime: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentRefId?: string;
  qrCodeData: string;
  createdAt: string;
  acceptedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  pickedUpAt?: string;
  notes?: string;
}

export interface BatchItemSummary {
  itemId: string;
  name: string;
  category: string;
  foodType: FoodType;
  totalQuantity: number;
  preparationType: 'BULK_80' | 'FRESH_20';
  ordersCount: number;
}

export interface SlotBatchSummary {
  slotId: string;
  slotLabel: string;
  totalOrders: number;
  totalItemsCount: number;
  bulkItemsCount: number;
  freshItemsCount: number;
  items: BatchItemSummary[];
}

export interface AnalyticsMetrics {
  totalOrdersToday: number;
  totalRevenueToday: number;
  activeOrdersCount: number;
  readyOrdersCount: number;
  completedOrdersCount: number;
  soldOutCount: number;
  peakSlotLabel: string;
  averagePickupMinutes: number;
  slotFulfillmentRate: number; // e.g. 96.4%
  hourlyDemand: { hour: string; orders: number; revenue: number }[];
  slotDistribution: { slot: string; booked: number; capacity: number; utilizationPercent: number }[];
  topSellingItems: { name: string; quantity: number; revenue: number; stockRemaining: number }[];
}
