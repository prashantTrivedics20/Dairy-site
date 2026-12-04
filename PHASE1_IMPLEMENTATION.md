# Phase 1: Setup, Auth, Multi-tenancy & Super Admin

## ✅ Folder Structure (Complete)

```
Dairy-site/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── constants.ts        # Roles, plans, rate methods
│   │   ├── middleware/
│   │   │   ├── auth.ts            # JWT auth + role checks
│   │   │   └── tenancy.ts         # Multi-tenant enforcement
│   │   ├── models/
│   │   │   ├── User.ts            # Super Admin + Dairy Owner + Staff
│   │   │   ├── Dairy.ts           # Tenant (dairy business)
│   │   │   ├── Customer.ts        # Farmers/milk providers
│   │   │   ├── MilkEntry.ts       # Daily milk collection records
│   │   │   ├── Product.ts         # Items for sale (chokar, feed)
│   │   │   ├── ItemSale.ts        # Sales to customers
│   │   │   ├── Payment.ts         # Payment records
│   │   │   ├── Bill.ts            # Generated bills
│   │   │   ├── Announcement.ts    # Admin broadcasts
│   │   │   └── AuditLog.ts        # Complete audit trail
│   │   ├── routes/
│   │   │   ├── auth.ts            # S01-S03: Login, Forgot, Reset
│   │   │   ├── admin.ts           # SA01-SA07: Super Admin panel
│   │   │   ├── dairies.ts         # Owner dashboard & settings
│   │   │   ├── customers.ts       # Customer management
│   │   │   ├── milkEntry.ts       # Milk collection
│   │   │   ├── rates.ts           # Rate management
│   │   │   ├── products.ts        # Stock & products
│   │   │   ├── billing.ts         # Bill generation
│   │   │   ├── payments.ts        # Payment tracking
│   │   │   └── reports.ts         # Analytics & exports
│   │   ├── utils/
│   │   │   ├── formulas.ts        # Rate calc, weighted FAT, net payable
│   │   │   ├── validation.ts      # Zod schemas
│   │   │   └── email.ts           # Password reset emails (future)
│   │   ├── types/
│   │   │   └── index.ts           # Shared TypeScript types
│   │   ├── db.ts                  # MongoDB connection
│   │   └── index.ts               # Express app
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/                # Reusable UI components
    │   │   │   ├── Button.tsx
    │   │   │   ├── Input.tsx
    │   │   │   ├── Select.tsx
    │   │   │   ├── Modal.tsx
    │   │   │   ├── Table.tsx
    │   │   │   ├── Badge.tsx
    │   │   │   ├── StatCard.tsx
    │   │   │   ├── Loading.tsx
    │   │   │   ├── EmptyState.tsx
    │   │   │   └── ErrorState.tsx
    │   │   ├── layout/
    │   │   │   ├── Sidebar.tsx
    │   │   │   ├── TopBar.tsx
    │   │   │   ├── BottomNav.tsx
    │   │   │   └── PageHeader.tsx
    │   │   └── forms/
    │   │       └── FormField.tsx
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── Login.tsx       # S01
    │   │   │   ├── ForgotPassword.tsx  # S02
    │   │   │   └── ResetPassword.tsx   # S03
    │   │   ├── admin/              # Super Admin (SA01-SA07)
    │   │   │   ├── Dashboard.tsx
    │   │   │   ├── DairyList.tsx
    │   │   │   ├── DairyForm.tsx
    │   │   │   ├── DairyDetail.tsx
    │   │   │   ├── Plans.tsx
    │   │   │   ├── Announcements.tsx
    │   │   │   └── AuditLog.tsx
    │   │   └── owner/              # Phase 2+
    │   ├── hooks/
    │   │   ├── useAuth.ts
    │   │   ├── useApi.ts
    │   │   └── useToast.ts
    │   ├── lib/
    │   │   ├── api.ts             # Axios instance
    │   │   ├── constants.ts       # Frontend constants
    │   │   └── utils.ts           # Helper functions
    │   ├── types/
    │   │   └── index.ts           # TypeScript types
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── .env.example
    ├── .env
    ├── package.json
    └── vite.config.ts
```

## 🎯 Phase 1 Tasks

### Backend

1. **Multi-tenancy Setup**
   - [x] Create `tenancy.ts` middleware
   - [ ] Update all models with `tenantId` and `dairyId`
   - [ ] Add tenant isolation to all queries

2. **Enhanced Auth**
   - [ ] Switch to httpOnly cookies instead of Bearer tokens
   - [ ] Add refresh token mechanism (7 days)
   - [ ] Add password reset with email tokens
   - [ ] Add "must change password" flag
   - [ ] Rate limiting on login (5 attempts → 15min lock)

3. **Models Update**
   - [ ] User model: Add `mustChangePassword`, `phone`, expand roles
   - [ ] Dairy model: Add plan, expiry, status, settings
   - [ ] Create Plan model
   - [ ] Create Announcement model
   - [ ] Create AuditLog model

4. **Super Admin Routes (SA01-SA07)**
   - [ ] Dashboard stats
   - [ ] Dairy CRUD with owner creation
   - [ ] Plan management
   - [ ] Announcements
   - [ ] Audit log with filtering
   - [ ] Impersonate feature with audit trail

5. **Business Logic Utils**
   - [ ] Create `formulas.ts` with all calculations
   - [ ] Unit tests for formulas

### Frontend

1. **UI Components (Design System)**
   - [ ] Update tokens to match spec (green #15803D, 48px targets)
   - [ ] Create all base components (Button, Input, Select, etc.)
   - [ ] Add Hindi + English i18n setup
   - [ ] Add Noto Sans Devanagari font

2. **Auth Pages (S01-S03)**
   - [ ] Login with split layout
   - [ ] Forgot Password
   - [ ] Reset Password with strength meter

3. **Super Admin Pages (SA01-SA07)**
   - [ ] Dashboard with stats & charts
   - [ ] Dairy List with filters & actions
   - [ ] Add/Edit Dairy form
   - [ ] Dairy Detail tabs
   - [ ] Plans management
   - [ ] Announcements
   - [ ] Audit Log viewer

4. **State Management**
   - [ ] Setup TanStack Query
   - [ ] Auth context with cookie-based session
   - [ ] API client with auto-refresh

## 📋 Key Requirements (Phase 1)

### Multi-tenancy Rules
- Every `Dairy` is a tenant with unique `tenantId`
- Every dairy-owned document has both `tenantId` AND `dairyId`
- Middleware enforces: user can only access their own dairy's data
- Super Admin can impersonate (with audit trail)
- Suspended/expired dairy → all APIs blocked

### Authentication
- Email + password ONLY (no OTP)
- JWT in httpOnly cookie (access: 15min, refresh: 7 days)
- Password: min 8 chars (letters + numbers)
- First-time login → force password change
- 5 failed attempts → 15min lockout

### Roles
- **SUPER_ADMIN**: Platform owner (you)
- **DAIRY_OWNER**: Dairy business owner
- **STAFF**: Owner's employee (Phase 2)
- **CUSTOMER**: Farmer/milk provider (Phase 2)

### Data Snapshots
- Rate and amount snapshot on EVERY milk entry
- Product prices snapshot on EVERY item sale
- Old entries never change when rates update

### Audit Trail
- Log ALL: login, create, update, delete, impersonate
- Store: user, role, dairy, action, entity, before/after values
- Audit entries are READ-ONLY (no edit/delete)

## 🚀 Implementation Order

1. ✅ Fix db.ts syntax
2. Create constants.ts with roles, plans
3. Update User model for multi-role
4. Create Dairy, Plan, Announcement, AuditLog models
5. Create tenancy middleware
6. Rewrite auth routes for cookies + reset password
7. Create admin routes (SA01-SA07)
8. Frontend: Design system components
9. Frontend: Auth pages (S01-S03)
10. Frontend: Super Admin pages (SA01-SA07)
11. Test complete Phase 1 flow
12. STOP FOR REVIEW

## ✅ Definition of Done (Phase 1)

- [ ] Super Admin can login
- [ ] Super Admin can create dairy owners (with temp password)
- [ ] Owner must change password on first login
- [ ] Super Admin dashboard shows platform stats
- [ ] Super Admin can view all dairies, suspend/activate
- [ ] Super Admin can create plans
- [ ] Super Admin can send announcements
- [ ] Super Admin can view audit log
- [ ] Super Admin can impersonate owner (with audit)
- [ ] All API routes enforce multi-tenancy
- [ ] All financial data uses integer paise
- [ ] Frontend matches design system (green theme, Hindi default)
- [ ] Mobile responsive (bottom nav for Owner, sidebar for Admin)
- [ ] Loading, empty, error states on every screen

## 🔄 Next Steps
After Phase 1 review approval → Start Phase 2 (Customers, Rates, Milk Entry)
