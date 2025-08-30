// Core Types for Krive School Transport System

export interface User {
  uid: string;
  role: UserRole;
  phone: string;
  email?: string;
  name: string;
  locale: string;
  parentChildren?: string[]; // child IDs
  providerId?: string;
  schoolId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'parent' | 'student' | 'driver' | 'conductor' | 'school_admin' | 'provider_admin' | 'krive_admin';

export interface Child {
  childId: string;
  name: string;
  dob?: Date;
  schoolId: string;
  grade: string;
  photoUrl?: string;
  guardianIds: string[]; // user IDs
  routeId?: string;
  studentCode: string;
  emergencyContact?: EmergencyContact;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface School {
  schoolId: string;
  name: string;
  address: string;
  contact: ContactInfo;
  locales: string[];
  termsUrl: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}

export interface Route {
  routeId: string;
  schoolId: string;
  name: string;
  stops: Stop[];
  capacity: number;
  windows: TimeWindow[];
  providerId: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface Stop {
  stopId: string;
  name: string;
  lat: number;
  lng: number;
  order: number;
  estimatedTime?: string;
}

export interface TimeWindow {
  type: 'AM' | 'PM';
  start: string; // HH:MM format
  end: string; // HH:MM format
}

export interface Provider {
  providerId: string;
  name: string;
  payoutAccount: PayoutAccount;
  docs: Document[];
  status: 'active' | 'pending' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutAccount {
  type: 'bank' | 'mobile_money';
  accountNumber: string;
  accountName: string;
  bankName?: string;
}

export interface Document {
  type: 'license' | 'insurance' | 'inspection' | 'other';
  url: string;
  expiryDate?: Date;
  status: 'valid' | 'expired' | 'pending';
}

export interface Vehicle {
  vehicleId: string;
  providerId: string;
  plate: string;
  capacity: number;
  docs: Document[];
  status: 'active' | 'maintenance' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface Driver {
  driverId: string;
  providerId: string;
  name: string;
  phone: string;
  licenseNo: string;
  docExpiry: Date;
  deviceId?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  productId: string;
  type: ProductType;
  title: string;
  description: string;
  rideCount: number;
  validityDays: number;
  price: number;
  currency: string;
  schoolId: string;
  routeId?: string;
  constraints: ProductConstraints;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export type ProductType = 'daily_return' | 'one_way' | 'monthly_pass';

export interface ProductConstraints {
  maxTransfers?: number;
  allowSiblingTransfer?: boolean;
  refundPolicy?: RefundPolicy;
  blackoutDates?: Date[];
}

export interface RefundPolicy {
  allowed: boolean;
  percentage: number;
  conditions: string[];
}

export interface Voucher {
  voucherId: string;
  productId: string;
  purchaserUid: string;
  assigneeChildId: string;
  state: VoucherState;
  rideBalance: number;
  validFrom: Date;
  validTo: Date;
  routeId: string;
  policy: VoucherPolicy;
  transferHistory: TransferRecord[];
  checksum: string;
  createdAt: Date;
  updatedAt: Date;
}

export type VoucherState = 'draft' | 'pending_payment' | 'active' | 'partially_used' | 'paused' | 'expired' | 'refunded' | 'cancelled';

export interface VoucherPolicy {
  allowOffline: boolean;
  gracePeriod: number; // minutes
  maxDailyRides: number;
}

export interface TransferRecord {
  fromChildId: string;
  toChildId: string;
  ridesTransferred: number;
  timestamp: Date;
  reason: string;
}

export interface Validation {
  validationId: string;
  voucherId: string;
  childId: string;
  driverId: string;
  routeId: string;
  stopId: string;
  window: 'AM' | 'PM';
  timestamp: Date;
  status: 'SUCCESS' | 'REJECTED';
  reason?: string;
  deviceId: string;
  geo: GeoLocation;
  offline: boolean;
  createdAt: Date;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface Payment {
  paymentId: string;
  voucherId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  providerRef: string;
  status: PaymentStatus;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export type PaymentMethod = 'telebirr' | 'm_pesa' | 'card' | 'bank_transfer';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Refund {
  refundId: string;
  paymentId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  reason: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

export type NotificationType = 
  | 'payment_success' 
  | 'payment_failed' 
  | 'pickup_validation' 
  | 'drop_validation' 
  | 'late_bus' 
  | 'route_change' 
  | 'low_balance' 
  | 'expiry_warning' 
  | 'refund_processed' 
  | 'emergency';

export interface QRToken {
  childId: string;
  voucherId: string;
  routeId: string;
  validFrom: Date;
  validTo: Date;
  nonce: string;
  signature: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AppState {
  theme: 'light' | 'dark';
  language: string;
  isOnline: boolean;
  lastSync: Date | null;
}

export interface ValidationResult {
  success: boolean;
  message: string;
  voucher?: Voucher;
  validation?: Validation;
}

export interface RouteSession {
  sessionId: string;
  routeId: string;
  driverId: string;
  date: Date;
  window: 'AM' | 'PM';
  status: 'active' | 'completed' | 'cancelled';
  validations: Validation[];
  startTime?: Date;
  endTime?: Date;
}

export interface IncidentReport {
  id: string;
  sessionId: string;
  type: 'no_show' | 'late_pickup' | 'emergency_drop' | 'other';
  childId: string;
  description: string;
  location?: GeoLocation;
  timestamp: Date;
  status: 'pending' | 'resolved';
}

export interface PayoutStatement {
  id: string;
  providerId: string;
  period: {
    start: Date;
    end: Date;
  };
  rides: number;
  amount: number;
  fees: number;
  netAmount: number;
  status: 'pending' | 'processed' | 'paid';
  createdAt: Date;
}

// Form Types
export interface LoginForm {
  phone: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  password: string;
  confirmPassword: string;
}

export interface ChildForm {
  name: string;
  dob?: Date;
  schoolId: string;
  grade: string;
  emergencyContact?: EmergencyContact;
}

export interface PaymentForm {
  voucherId: string;
  amount: number;
  method: PaymentMethod;
  metadata?: Record<string, any>;
}

// API Request/Response Types
export interface CreateVoucherRequest {
  productId: string;
  childId: string;
  paymentMethod: PaymentMethod;
}

export interface ValidateVoucherRequest {
  token: string;
  driverId: string;
  routeId: string;
  stopId: string;
  window: 'AM' | 'PM';
  location: GeoLocation;
  offline: boolean;
}

export interface TransferVoucherRequest {
  voucherId: string;
  fromChildId: string;
  toChildId: string;
  ridesToTransfer: number;
  reason: string;
}

export interface RefundRequest {
  voucherId: string;
  reason: string;
  ridesToRefund?: number;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Parent: undefined;
  Driver: undefined;
  Student: undefined;
  Admin: undefined;
};

export type ParentStackParamList = {
  ParentDashboard: undefined;
  Children: undefined;
  AddChild: undefined;
  EditChild: { childId: string };
  BuyVoucher: { childId?: string };
  VoucherDetails: { voucherId: string };
  Payment: { voucherId: string; amount: number };
  RideHistory: { childId: string };
  Notifications: undefined;
  Settings: undefined;
  Help: undefined;
};

export type DriverStackParamList = {
  DriverDashboard: undefined;
  TodayRoutes: undefined;
  RouteSession: { routeId: string; window: 'AM' | 'PM' };
  ScanQR: { sessionId: string };
  Roster: { routeId: string };
  IncidentReport: { sessionId: string };
  Settings: undefined;
};

export type StudentStackParamList = {
  StudentDashboard: undefined;
  MyVouchers: undefined;
  QRCode: { voucherId: string };
  RideHistory: undefined;
  Settings: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  Schools: undefined;
  Routes: undefined;
  Students: undefined;
  Reports: undefined;
  Settings: undefined;
};
