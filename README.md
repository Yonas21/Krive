# Krive - School Transport Mobile App

A comprehensive React Native mobile application for managing school transport vouchers and ride validation.

## 🚌 Overview

Krive enables parents/guardians to purchase, manage, and monitor school transport vouchers so kids can safely commute between home and school. The app provides role-based interfaces for parents, drivers, students, and administrators.

## ✨ Features

### 🔐 Authentication
- Phone number-based login/registration
- Role-based access control (Parent, Driver, Student, Admin)
- Secure token management
- Password reset functionality

### 👨‍👩‍👧‍👦 Parent Features
- Dashboard with overview of children and vouchers
- Add and manage children profiles
- Purchase and manage transport vouchers
- View ride history and notifications
- Transfer vouchers between children
- Request refunds

### 🚗 Driver Features
- View assigned routes and schedules
- QR code scanner for voucher validation
- Real-time ride tracking
- Incident reporting
- Daily ride reports

### 🎓 Student Features
- View active vouchers
- Display QR code for driver scanning
- Ride history tracking
- Simple, student-friendly interface

### 👨‍💼 Admin Features
- School and route management
- User management
- System reports and analytics
- Payment reconciliation

### 🔧 Technical Features
- Offline-first architecture
- Real-time notifications
- Multi-language support (Amharic, Oromo, English)
- Dark/Light theme support
- QR code generation and scanning
- Location tracking and geofencing
- Payment integration (Telebirr, M-Pesa)

## 🏗️ Architecture

### Tech Stack
- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation v6
- **UI Components**: Custom components with consistent design system
- **Storage**: AsyncStorage for local data
- **API**: RESTful API with offline sync

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── common/         # Basic components (Button, Input, Card, etc.)
│   ├── forms/          # Form-specific components
│   └── ui/             # Complex UI components
├── screens/            # Screen components
│   ├── auth/           # Authentication screens
│   ├── parent/         # Parent-specific screens
│   ├── driver/         # Driver-specific screens
│   ├── student/        # Student-specific screens
│   └── admin/          # Admin-specific screens
├── navigation/         # Navigation configuration
├── store/              # State management
│   └── slices/         # Zustand store slices
├── services/           # API and external services
├── types/              # TypeScript type definitions
├── constants/          # App constants and configuration
├── utils/              # Utility functions
├── hooks/              # Custom React hooks
└── assets/             # Images, fonts, etc.
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.17.0 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd KriveApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## 📱 App Flow

### Authentication Flow
1. User opens app
2. App checks for existing authentication
3. If not authenticated, shows login screen
4. User can register new account or login
5. Based on user role, navigates to appropriate interface

### Parent Flow
1. **Dashboard**: Overview of children, vouchers, and recent activities
2. **Children**: Add, edit, and manage children profiles
3. **Vouchers**: Purchase, view, and manage transport vouchers
4. **Notifications**: View ride updates and system notifications
5. **Settings**: Manage account preferences

### Driver Flow
1. **Dashboard**: View today's routes and assignments
2. **Routes**: See detailed route information and student roster
3. **Scan**: QR code scanner for voucher validation
4. **Reports**: Daily ride reports and statistics
5. **Settings**: Driver account settings

### Student Flow
1. **Dashboard**: View active vouchers and ride information
2. **Vouchers**: See voucher details and remaining rides
3. **QR Code**: Display QR code for driver scanning
4. **Settings**: Student account settings

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
API_BASE_URL=https://api.krive.com
PAYMENT_GATEWAY_URL=https://payments.krive.com
```

### App Configuration
Key configuration files:
- `src/constants/index.ts` - App-wide constants
- `app.json` - Expo configuration
- `tsconfig.json` - TypeScript configuration

## 🧪 Testing

### Running Tests
```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e
```

### Test Structure
- Unit tests for components and utilities
- Integration tests for API services
- E2E tests for critical user flows

## 📦 Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

### Web
```bash
expo build:web
```

## 🔒 Security Features

- JWT token authentication
- Secure storage for sensitive data
- Input validation and sanitization
- Role-based access control
- API rate limiting
- Offline data encryption

## 🌐 Internationalization

The app supports multiple languages:
- English (default)
- Amharic (አማርኛ)
- Oromo (Afaan Oromoo)

Language files are located in `src/locales/`.

## 🎨 Design System

The app uses a consistent design system with:
- **Colors**: Primary blue, secondary green, and semantic colors
- **Typography**: System fonts with consistent sizing
- **Spacing**: 8px grid system
- **Components**: Reusable UI components with variants

## 📊 Analytics & Monitoring

- Crash reporting with Sentry
- User analytics with Firebase Analytics
- Performance monitoring
- Error tracking and reporting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Email: support@krive.com
- Documentation: [docs.krive.com](https://docs.krive.com)
- Issues: [GitHub Issues](https://github.com/krive/app/issues)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic authentication and user management
- ✅ Parent dashboard and voucher management
- ✅ Driver QR scanning and route management
- ✅ Student voucher display

### Phase 2 (Next)
- 🔄 Real-time notifications
- 🔄 Payment integration
- 🔄 Offline sync improvements
- 🔄 Advanced analytics

### Phase 3 (Future)
- 📋 NFC support for voucher validation
- 📋 Advanced route optimization
- 📋 Multi-school support
- 📋 API for third-party integrations

---

**Built with ❤️ for safe school transport**
