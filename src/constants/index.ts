// App Constants for Krive School Transport System

// API Configuration
export const API_CONFIG = {
  BASE_URL: __DEV__ ? 'http://localhost:3000/api' : 'https://api.krive.com/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// Authentication
export const AUTH_CONFIG = {
  TOKEN_KEY: 'krive_auth_token',
  REFRESH_TOKEN_KEY: 'krive_refresh_token',
  USER_KEY: 'krive_user_data',
  TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000, // 5 minutes
};

// Storage Keys
export const STORAGE_KEYS = {
  USER_PREFERENCES: 'krive_user_preferences',
  OFFLINE_DATA: 'krive_offline_data',
  CACHED_ROUTES: 'krive_cached_routes',
  CACHED_VOUCHERS: 'krive_cached_vouchers',
  LAST_SYNC: 'krive_last_sync',
  NOTIFICATIONS: 'krive_notifications',
};

// Validation Rules
export const VALIDATION_RULES = {
  QR_TOKEN_ROTATION_INTERVAL: 60 * 1000, // 60 seconds
  OFFLINE_GRACE_PERIOD: 12 * 60 * 60 * 1000, // 12 hours
  GEOFENCE_RADIUS: 200, // meters
  TIME_WINDOW_GRACE: 15, // minutes
  DUPLICATE_SCAN_WINDOW: 5 * 60 * 1000, // 5 minutes
  MAX_DAILY_RIDES: 2,
};

// Payment Configuration
export const PAYMENT_CONFIG = {
  CURRENCY: 'ETB',
  MIN_AMOUNT: 10,
  MAX_AMOUNT: 10000,
  METHODS: {
    TELEBIRR: 'telebirr',
    M_PESA: 'm_pesa',
    CARD: 'card',
    BANK_TRANSFER: 'bank_transfer',
  },
  WEBHOOK_TIMEOUT: 30 * 1000, // 30 seconds
};

// Notification Types
export const NOTIFICATION_TYPES = {
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  PICKUP_VALIDATION: 'pickup_validation',
  DROP_VALIDATION: 'drop_validation',
  LATE_BUS: 'late_bus',
  ROUTE_CHANGE: 'route_change',
  LOW_BALANCE: 'low_balance',
  EXPIRY_WARNING: 'expiry_warning',
  REFUND_PROCESSED: 'refund_processed',
  EMERGENCY: 'emergency',
} as const;

// App Features
export const FEATURES = {
  OFFLINE_MODE: true,
  QR_SCANNING: true,
  NFC_SUPPORT: false, // Phase 2
  LOCATION_TRACKING: true,
  PUSH_NOTIFICATIONS: true,
  MULTI_LANGUAGE: true,
  DARK_MODE: true,
};

// Supported Languages
export const SUPPORTED_LANGUAGES = {
  AMHARIC: 'am',
  OROMO: 'om',
  ENGLISH: 'en',
} as const;

// Theme Colors
export const COLORS = {
  // Primary Colors
  PRIMARY: '#2563EB',
  PRIMARY_DARK: '#1D4ED8',
  PRIMARY_LIGHT: '#3B82F6',
  
  // Secondary Colors
  SECONDARY: '#10B981',
  SECONDARY_DARK: '#059669',
  SECONDARY_LIGHT: '#34D399',
  
  // Status Colors
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#3B82F6',
  
  // Neutral Colors
  WHITE: '#FFFFFF',
  BLACK: '#000000',
  GRAY_50: '#F9FAFB',
  GRAY_100: '#F3F4F6',
  GRAY_200: '#E5E7EB',
  GRAY_300: '#D1D5DB',
  GRAY_400: '#9CA3AF',
  GRAY_500: '#6B7280',
  GRAY_600: '#4B5563',
  GRAY_700: '#374151',
  GRAY_800: '#1F2937',
  GRAY_900: '#111827',
  
  // Background Colors
  BACKGROUND: '#F9FAFB',
  SURFACE: '#FFFFFF',
  CARD: '#FFFFFF',
  
  // Text Colors
  TEXT_PRIMARY: '#111827',
  TEXT_SECONDARY: '#6B7280',
  TEXT_DISABLED: '#9CA3AF',
  
  // Border Colors
  BORDER: '#E5E7EB',
  BORDER_LIGHT: '#F3F4F6',
  
  // Shadow Colors
  SHADOW: 'rgba(0, 0, 0, 0.1)',
  SHADOW_DARK: 'rgba(0, 0, 0, 0.25)',
} as const;

// Typography
export const TYPOGRAPHY = {
  FONT_FAMILY: {
    REGULAR: 'System',
    MEDIUM: 'System',
    BOLD: 'System',
  },
  FONT_SIZE: {
    XS: 12,
    SM: 14,
    BASE: 16,
    LG: 18,
    XL: 20,
    '2XL': 24,
    '3XL': 30,
    '4XL': 36,
  },
  LINE_HEIGHT: {
    TIGHT: 1.25,
    NORMAL: 1.5,
    RELAXED: 1.75,
  },
  FONT_WEIGHT: {
    NORMAL: '400',
    MEDIUM: '500',
    SEMIBOLD: '600',
    BOLD: '700',
  },
} as const;

// Spacing
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  '2XL': 48,
  '3XL': 64,
} as const;

// Border Radius
export const BORDER_RADIUS = {
  NONE: 0,
  SM: 4,
  MD: 8,
  LG: 12,
  XL: 16,
  '2XL': 24,
  FULL: 9999,
} as const;

// Shadows
export const SHADOWS = {
  SM: {
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  MD: {
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  LG: {
    shadowColor: COLORS.SHADOW,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

// Animation Durations
export const ANIMATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
} as const;

// Screen Names
export const SCREENS = {
  // Auth Screens
  LOGIN: 'Login',
  REGISTER: 'Register',
  FORGOT_PASSWORD: 'ForgotPassword',
  OTP_VERIFICATION: 'OTPVerification',
  
  // Parent Screens
  PARENT_DASHBOARD: 'ParentDashboard',
  CHILDREN: 'Children',
  ADD_CHILD: 'AddChild',
  EDIT_CHILD: 'EditChild',
  BUY_VOUCHER: 'BuyVoucher',
  VOUCHER_DETAILS: 'VoucherDetails',
  PAYMENT: 'Payment',
  RIDE_HISTORY: 'RideHistory',
  NOTIFICATIONS: 'Notifications',
  SETTINGS: 'Settings',
  HELP: 'Help',
  
  // Driver Screens
  DRIVER_DASHBOARD: 'DriverDashboard',
  TODAY_ROUTES: 'TodayRoutes',
  ROUTE_SESSION: 'RouteSession',
  SCAN_QR: 'ScanQR',
  ROSTER: 'Roster',
  INCIDENT_REPORT: 'IncidentReport',
  
  // Student Screens
  STUDENT_DASHBOARD: 'StudentDashboard',
  MY_VOUCHERS: 'MyVouchers',
  QR_CODE: 'QRCode',
  
  // Admin Screens
  ADMIN_DASHBOARD: 'AdminDashboard',
  SCHOOLS: 'Schools',
  ROUTES: 'Routes',
  STUDENTS: 'Students',
  REPORTS: 'Reports',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection error. Please check your internet connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  AUTH_ERROR: 'Authentication failed. Please log in again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  PAYMENT_ERROR: 'Payment failed. Please try again.',
  QR_SCAN_ERROR: 'QR code scan failed. Please try again.',
  LOCATION_ERROR: 'Location access denied. Please enable location services.',
  CAMERA_ERROR: 'Camera access denied. Please enable camera permissions.',
  OFFLINE_ERROR: 'You are offline. Some features may not be available.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in.',
  REGISTER_SUCCESS: 'Account created successfully.',
  PAYMENT_SUCCESS: 'Payment completed successfully.',
  VOUCHER_PURCHASED: 'Voucher purchased successfully.',
  CHILD_ADDED: 'Child added successfully.',
  CHILD_UPDATED: 'Child updated successfully.',
  VOUCHER_TRANSFERRED: 'Voucher transferred successfully.',
  REFUND_REQUESTED: 'Refund request submitted successfully.',
  QR_SCAN_SUCCESS: 'QR code scanned successfully.',
  SETTINGS_SAVED: 'Settings saved successfully.',
} as const;

// Validation Messages
export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 8 characters long.',
  PASSWORDS_DONT_MATCH: 'Passwords do not match.',
  INVALID_AMOUNT: 'Please enter a valid amount.',
  INVALID_DATE: 'Please enter a valid date.',
  INVALID_TIME: 'Please enter a valid time.',
  INVALID_LOCATION: 'Please enter a valid location.',
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  VERIFY_OTP: '/auth/verify-otp',
  FORGOT_PASSWORD: '/auth/forgot-password',
  
  // Users
  GET_USER: '/users/me',
  UPDATE_USER: '/users/me',
  CHANGE_PASSWORD: '/users/change-password',
  
  // Children
  GET_CHILDREN: '/children',
  CREATE_CHILD: '/children',
  UPDATE_CHILD: '/children/:id',
  DELETE_CHILD: '/children/:id',
  
  // Schools
  GET_SCHOOLS: '/schools',
  GET_SCHOOL: '/schools/:id',
  
  // Routes
  GET_ROUTES: '/routes',
  GET_ROUTE: '/routes/:id',
  GET_ROUTE_ROSTER: '/routes/:id/roster',
  
  // Products
  GET_PRODUCTS: '/products',
  GET_PRODUCT: '/products/:id',
  
  // Vouchers
  GET_VOUCHERS: '/vouchers',
  CREATE_VOUCHER: '/vouchers',
  GET_VOUCHER: '/vouchers/:id',
  TRANSFER_VOUCHER: '/vouchers/:id/transfer',
  REQUEST_REFUND: '/vouchers/:id/refund',
  
  // Payments
  CREATE_PAYMENT: '/payments',
  GET_PAYMENT: '/payments/:id',
  PAYMENT_WEBHOOK: '/payments/webhook',
  
  // Validations
  VALIDATE_VOUCHER: '/validations/scan',
  GET_VALIDATIONS: '/validations',
  
  // Route Sessions
  CREATE_SESSION: '/sessions',
  GET_SESSION: '/sessions/:id',
  UPDATE_SESSION: '/sessions/:id',
  
  // Notifications
  GET_NOTIFICATIONS: '/notifications',
  MARK_READ: '/notifications/:id/read',
  MARK_ALL_READ: '/notifications/read-all',
  
  // Reports
  GET_REPORTS: '/reports',
  GET_RIDE_HISTORY: '/reports/ride-history',
  GET_PAYOUT_STATEMENT: '/reports/payout-statement',
} as const;

// Localization
export const LOCALIZATION = {
  DEFAULT_LANGUAGE: 'en',
  FALLBACK_LANGUAGE: 'en',
  SUPPORTED_LANGUAGES: ['en', 'am', 'om'],
} as const;

// Offline Configuration
export const OFFLINE_CONFIG = {
  MAX_CACHE_SIZE: 50 * 1024 * 1024, // 50MB
  CACHE_EXPIRY: 24 * 60 * 60 * 1000, // 24 hours
  SYNC_INTERVAL: 5 * 60 * 1000, // 5 minutes
  MAX_RETRY_ATTEMPTS: 3,
} as const;

// Security
export const SECURITY = {
  PIN_LENGTH: 6,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
} as const;

// Performance
export const PERFORMANCE = {
  IMAGE_CACHE_SIZE: 100,
  API_CACHE_SIZE: 50,
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 1000,
} as const;
