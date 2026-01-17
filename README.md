# Loyalty Rewards System

A full-stack web application for businesses to manage customers, staff, transactions, and a loyalty rewards system where customers earn points on purchases, which can be redeemed later.

---

## 🚀 Features

### 👤 User Management
- **Admin Dashboard** - Centralized control panel with analytics
- **Role-Based Access Control** - Admin and Sub-Admin roles with granular permissions
- **Staff Management** - Create, edit, and assign staff to specific locations
- **Customer Profiles** - Track customer details, transaction history, and reward balances

### 💳 Transaction Management
- **Transaction Logging** - Record purchases with multiple payment/product types
- **Quantity Tracking** - Track quantities per transaction
- **Multi-Location Support** - Manage multiple business locations from one dashboard
- **Transaction History** - Search, filter, and export transaction records

### 🎁 Reward System
- **Automatic Points Calculation** - Customers earn points based on purchase amount
- **Real-Time Balance Updates** - Points credited immediately after transaction
- **Redemption Requests** - Staff can request redemptions on behalf of customers
- **Approval Workflow** - Admins approve/reject redemption requests with reason tracking
- **Redemption History** - Complete audit trail of all point redemptions

### 🔔 Notifications
- **WhatsApp Integration** - Send transaction confirmations via Twilio WhatsApp API
- **SMS Notifications** - Fallback SMS notifications for transaction updates
- **Email Alerts** - Password reset and account-related emails
- **Multi-language Messages** - Notifications in multiple languages

### 🔐 Security
- **JWT Authentication** - Secure token-based authentication
- **API Key Validation** - Additional layer of API security
- **Request Encryption** - AES-256 encrypted request/response bodies
- **Password Hashing** - bcrypt for secure password storage
- **Rate Limiting** - Protection against brute-force attacks
- **Soft Delete** - Data preservation with `is_deleted` flags

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Library |
| TypeScript | Type Safety |
| Vite | Build Tool |
| React Router v7 | Client-side Routing |
| Redux Toolkit | State Management |
| TanStack Query | Server State & Caching |
| TanStack Table | Data Tables |
| React Hook Form + Yup | Form Handling & Validation |
| Axios | HTTP Client |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web Framework |
| TypeScript | Type Safety |
| Prisma ORM | Database ORM |
| PostgreSQL | Database |
| JWT | Authentication |
| bcrypt | Password Hashing |
| crypto-js | Encryption |
| Twilio | WhatsApp/SMS |
| Nodemailer | Email |

---

## 📁 Project Structure

```
├── api/                          # Backend API
│   ├── prisma/
│   │   └── schema.prisma         # Database schema
│   ├── src/
│   │   ├── config/               # Configuration & constants
│   │   ├── middlewares/          # Express middlewares
│   │   ├── modules/v1/user/
│   │   │   ├── controllers/      # Request handlers
│   │   │   ├── models/           # Business logic
│   │   │   ├── routes/           # API routes
│   │   │   └── validation-rules.ts
│   │   ├── types/                # TypeScript types
│   │   └── utils/                # Helper functions
│   └── package.json
│
├── web/                          # Frontend Application
│   ├── public/assets/            # Static assets
│   ├── src/
│   │   ├── api/                  # API service layer
│   │   ├── components/           # Reusable components
│   │   ├── context/              # React Context (Auth)
│   │   ├── hooks/                # Custom hooks
│   │   ├── layouts/              # Page layouts
│   │   ├── pages/                # Page components
│   │   ├── store/                # Redux store
│   │   ├── types/                # TypeScript types
│   │   └── utils/                # Helper functions
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Schema

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│      Admin      │────<│  LocationAdmin  │>────│    Location     │
│─────────────────│     │─────────────────│     │─────────────────│
│ id              │     │ admin_id        │     │ id              │
│ name            │     │ location_id     │     │ name            │
│ email           │                             │ address         │
│ role (ENUM)     │                             │ latitude        │
│ permissions     │                             │ longitude       │
└────────┬────────┘                             └────────┬────────┘
         │                                               │
         │           ┌─────────────────┐                │
         └──────────>│   Transaction   │<───────────────┘
                     │─────────────────│
                     │ customer_id     │
                     │ amount          │
                     │ type            │
                     │ quantity        │
                     │ reward_points   │
                     └────────┬────────┘
                              │
                     ┌────────┴────────┐
                     │    Customer     │
                     │─────────────────│
                     │ name            │
                     │ phone           │
                     │ total_earned    │
                     │ total_redeemed  │
                     │ current_balance │
                     └─────────────────┘
```

---

## ⚙️ Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/dhanji4U/loyalty-rewards-system.git
cd loyalty-rewards-system
```

### 2. Setup Backend
```bash
cd api
npm install
cp .env.example .env    # Configure your environment variables
npx prisma migrate dev  # Run database migrations
npx prisma db seed      # Seed initial admin user
npm run dev             # Start development server (port 7901)
```

### 3. Setup Frontend
```bash
cd web
npm install
cp .env.example .env    # Configure your environment variables
npm run dev             # Start development server (port 5173)
```

---

## 🔑 Environment Variables

### API (`api/.env`)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your_jwt_secret
API_KEY=your_api_key
KEY=your_encryption_key
IV=your_iv
EMAIL_ID=your_email
EMAIL_PASSWORD=your_email_password
ACCOUNT_SID=your_twilio_sid
AUTH_TOKEN=your_twilio_token
```

### Web (`web/.env`)
```env
VITE_BASE_URL=http://localhost:7901/api/v1
VITE_API_KEY=your_api_key
VITE_KEY=your_encryption_key
VITE_IV=your_iv
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/user/auth/login` | Admin login |
| POST | `/api/v1/user/auth/forgot-password` | Request password reset |
| GET | `/api/v1/user/customer/list` | Get paginated customers |
| POST | `/api/v1/user/customer/add` | Create new customer |
| GET | `/api/v1/user/transaction/list` | Get paginated transactions |
| POST | `/api/v1/user/transaction/add` | Record new transaction |
| GET | `/api/v1/user/redemption/list` | Get redemption history |
| POST | `/api/v1/user/redemption/request` | Create redemption request |
| GET | `/api/v1/user/dashboard` | Get dashboard analytics |

---

## 👨‍💻 Author

**Dhanji Bhagat**

---

## 📄 License

This project is private and proprietary.
