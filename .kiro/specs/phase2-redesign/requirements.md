# Phase 2 Redesign: Customer-Centric Dairy Management with Item Tracking

## Overview
System redesigned to be **customer-centric** with complete khata (ledger) showing:
- Individual milk deliveries (morning/evening)
- Items issued with quantity tracking (Choker, Feed, Bus Fare, etc.)
- Payment history
- Running balance calculation

## Core Requirements

### 1. Customer Account = Complete Khata
**Architecture**:
- Each customer has ONE account page (no separate "Deliveries")
- All transactions visible in one place:
  - Milk deliveries (₹ amount)
  - Items issued (₹ deduction with quantity tracking)
  - Payments made (₹ reduction)
  - Running balance (cumulative)

### 2. Item Tracking with Quantities
**Problem**: Need to track items like choker, feed with quantities and costs

**Solution**:
- Dairy owner configures **ItemTypes** (Choker = ₹100, Feed = ₹500, etc.)
- When customer takes item, dairy owner adds entry:
  - Item type (Choker, Feed, Bus Fare, etc.)
  - Quantity (2 chokers, 1 bag feed, etc.)
  - Date
  - System calculates: quantity × unit price
- Items tracked in customer history with verification status

**Example**: 
- Customer takes 2 chokers on Dec 3
- System creates deduction: 2 × ₹100 = ₹200
- Shows in customer ledger: "2 Chokers × ₹100 = ₹200"
- Marked as "Unverified" until dairy owner confirms

### 3. Deductions vs Items
**Two types of deductions**:
- **Item Issues**: Tracked quantity + unit cost (Choker, Feed, Bus Fare)
- **Cash Deductions**: Direct amount (miscellaneous costs)

### 4. Verification Workflow
**Tracking accuracy**:
- Items issued marked as "Unverified" when added
- Dairy owner can verify items later (mark as confirmed)
- Helps prevent double-counting or errors

### 5. Balance Calculation
**Formula**:
```
Balance = Milk Amount - Items Issued - Payments + Opening Balance
```

**Display**:
- Show running balance per date
- GREEN = we owe customer
- RED = customer owes us
- Summary cards at top

### 6. Customer Detail Page Structure
```
Customer Info Card
├── 🥛 Milk Deliveries Section
│   ├── Date range selector (1M, 2M, Custom)
│   ├── Delivery history table
│   └── [Add Delivery] button
├── 📦 Items Issued Section
│   ├── Items with quantity tracking
│   ├── Verification status (✓ Verified / ⚠️ Unverified)
│   └── [Issue Item] button (dropdown)
├── 💳 Payments Section
│   ├── Payment history
│   └── [Record Payment] button
├── 💰 Summary (Balance Calculation)
│   ├── Total Milk Amount
│   ├── Total Items Issued
│   ├── Total Payments
│   └── Outstanding Balance
└── [Export Ledger] [Verify Items]
```

### 7. Item Configuration
**New Page: Settings → Item Types**
- Dairy owner can add/edit/delete item types
- Item name (Choker, Feed, Bus Fare, etc.)
- Unit price (₹ per unit)
- Description
- Active/Inactive toggle

## Data Models

### New: ItemType Model
```typescript
{
  dairyId: ObjectId (tenant - required)
  name: String (Choker, Feed, Bus Fare, etc.)
  unitPrice: Number (₹ per unit)
  description: String (optional)
  active: Boolean
  createdAt: Date
  updatedAt: Date
}
```

### New: Deduction Model
```typescript
{
  dairyId: ObjectId
  customerId: ObjectId
  date: String (YYYY-MM-DD)
  
  // Type of deduction
  deductionType: enum ['itemIssue', 'cashDeduction']
  
  // For itemIssue type:
  itemTypeId: ObjectId (ref to ItemType)
  quantity: Number (how many units)
  unitPrice: Number (price per unit at time of issue)
  totalAmount: Number (quantity × unitPrice)
  
  // For cashDeduction type:
  amount: Number (direct amount)
  
  // Tracking
  notes: String
  verified: Boolean (default: false)
  verifiedBy: ObjectId (ref to User, optional)
  verifiedAt: Date (optional)
  
  createdAt: Date
}
```

### Enhanced: Delivery Model
Current model stays same - already supports morning/evening

### Enhanced: Customer Model
No changes needed - balance calculated from transactions

### Enhanced: Payment Model
No changes needed - already properly structured

## Implementation Tasks

### Phase 2.1: Backend - ItemType Management
- [ ] Create ItemType model with indexes
- [ ] GET `/api/itemtypes` - List all item types
- [ ] POST `/api/itemtypes` - Create item type
- [ ] PATCH `/api/itemtypes/:id` - Update item type
- [ ] DELETE `/api/itemtypes/:id` - Deactivate item type
- [ ] Add validation (unique name per dairy, positive price)

### Phase 2.2: Backend - Deduction Management
- [ ] Create Deduction model with indexes
- [ ] GET `/api/deductions?customerId=...&from=...&to=...` - List deductions
- [ ] POST `/api/deductions` - Add deduction (item or cash)
- [ ] PATCH `/api/deductions/:id` - Update deduction
- [ ] PATCH `/api/deductions/:id/verify` - Verify deduction
- [ ] DELETE `/api/deductions/:id` - Delete deduction
- [ ] Add validation (verify itemTypeId exists, quantities valid)

### Phase 2.3: Backend - Customer Ledger Endpoint
- [ ] Create GET `/api/customers/:id/ledger?from=YYYY-MM-DD&to=YYYY-MM-DD`
- [ ] Fetch deliveries for date range
- [ ] Fetch deductions for date range
- [ ] Fetch payments for date range
- [ ] Calculate running balance with all three types
- [ ] Group items by type for summary breakdown
- [ ] Return structured ledger data with transactions array

### Phase 2.4: Frontend - Item Configuration Page
- [ ] Create new page: `/dashboard/settings/items`
- [ ] Display table of ItemTypes
- [ ] Add button to create new item type
- [ ] Edit and delete functionality
- [ ] Form validation

### Phase 2.5: Frontend - Customer Detail Complete Redesign
- [ ] Redesign layout with 3 main sections (Deliveries, Items, Payments)
- [ ] Add date range selector for filtering
- [ ] Fetch and display deliveries
- [ ] Fetch and display items issued with verification badges
- [ ] Fetch and display payments
- [ ] Implement running balance calculation
- [ ] Add summary cards (Milk Amount, Items, Payments, Balance)
- [ ] Responsive design for mobile

### Phase 2.6: Frontend - Item Issue UI
- [ ] Create "Issue Item" dropdown button
- [ ] Modal to select item type
- [ ] Input for quantity
- [ ] Date picker
- [ ] Notes field
- [ ] Submit and cancel buttons
- [ ] Add to deductions section with unverified badge

### Phase 2.7: Frontend - Deduction Verification
- [ ] Add verify button on unverified items
- [ ] Confirm verification action
- [ ] Show verified badge (checkmark)
- [ ] Show who verified and when

### Phase 2.8: Frontend - Balance Calculation Display
- [ ] Calculate running balance on frontend
- [ ] Color code: GREEN (positive/we owe) RED (negative/they owe)
- [ ] Show in transaction table
- [ ] Display in summary cards
- [ ] Export ledger as CSV

### Phase 2.9: Backend & Frontend - Integration Testing
- [ ] Test item creation flow
- [ ] Test item issuance to customer
- [ ] Test deduction calculation
- [ ] Test balance calculation with multiple transactions
- [ ] Test verification workflow
- [ ] Test ledger export

### Phase 2.10: Remove Deliveries Page
- [ ] Remove from navigation
- [ ] Keep route for 404 handling
- [ ] Confirm with user if Option B chosen

## Success Criteria
- [ ] ItemTypes can be configured (add/edit/delete)
- [ ] Items can be issued to customers with quantities
- [ ] Customer ledger shows complete transaction history
- [ ] Running balance calculated correctly
- [ ] Deductions tracked with verification status
- [ ] Items display with quantity information
- [ ] Balance shows as GREEN (we owe) or RED (they owe)
- [ ] Verification workflow prevents errors
- [ ] Ledger can be exported for records
- [ ] All transactions visible in one customer account page
