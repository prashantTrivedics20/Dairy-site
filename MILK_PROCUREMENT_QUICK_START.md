# Milk Procurement Feature - Quick Start Guide

## 🚀 Feature Overview

The Dairy Management System now has a complete **Milk Procurement** module that tracks milk purchases from suppliers and manages payments to them.

### What Problem Does It Solve?
Previously: ✗ System only tracked farmers delivering milk TO dairy
Now: ✓ System also tracks dairy BUYING milk FROM wholesale suppliers

---

## 📍 How to Access

### From Dashboard
1. Login as Dairy Owner
2. Click **"आपूर्तिकर्ता"** (Suppliers) in left sidebar
3. You'll see all your milk suppliers

### Navigation Path
```
Sidebar → आपूर्तिकर्ता → Suppliers List → Click Supplier → Detail Page
```

---

## 👥 Supplier Management

### Setting Up Suppliers
Suppliers are created from existing customers by changing their **customerType**:

1. Go to **Customers** page
2. Create a new customer or edit existing
3. Set `customerType` to:
   - `'milk_buyer'`: Only buys milk (doesn't supply)
   - `'both'`: Both supplies AND buys milk

### Adding a Supplier
To convert a customer into a supplier:
- API: `PATCH /customers/:id` with `customerType: 'milk_buyer'`
- Or create new customer with that type

---

## 📊 Suppliers Page Features

### What You See
```
┌─────────────────────────────────────┐
│  Supplier Card                      │
├─────────────────────────────────────┤
│ 📛 Name: Rajesh Enterprises         │
│ 🏷️  Code: SUP-001                   │
│ 📞 Phone: 9876543210                │
│ 📍 Village: Jaipur                  │
│                                     │
│ 💰 Balance: ₹5,000 (We owe them)   │
│    Status: 🟢 Green = We owe        │
│                                     │
│ 📈 Total Bought: ₹50,000            │
│ 💳 Total Paid: ₹45,000              │
│                                     │
│ [View Details →]                    │
└─────────────────────────────────────┘
```

### Summary Stats (Bottom)
- Total Suppliers
- Total Amount Procured (All-Time)
- Total Amount Paid (All-Time)

---

## 🥛 Recording Milk Purchase

### Step 1: Navigate to Supplier Detail
- Click on any supplier card
- You'll see supplier detail page with balance info

### Step 2: Click "+ दूध खरीद जोड़ें" (Add Milk Purchase)

### Step 3: Fill the Form
```
تاریخ (Date)*           : 2026-12-04
دودھ کی قسم (Type)*     : 🐄 गाय (Cow) / 🐃 भैंस (Buffalo)
مقدار (Quantity)*       : 25.5 (liters)
شرح رقم (Rate)*         : 60 (₹/liter)

اختياري معلومات (Optional):
فیٹ %                   : 4.2
ایس این ایف %           : 8.5
Grade                   : A
نوٹ                     : High quality morning milk
```

### Step 4: Submit
- Click "दूध खरीद जोड़ें"
- Form submits → Toast shows ✓ Success
- Ledger updates → Balance recalculates

---

## 💳 Recording Payment to Supplier

### Step 1: Same Supplier Detail Page

### Step 2: Click "+ भुगतान दर्ज करें" (Record Payment)

### Step 3: Fill Payment Form
```
तारीख (Date)*          : 2026-12-04
राशि (Amount)*         : 1500 (₹)
भुगतान विधि (Method)   : नकद / UPI / बैंक / अन्य
संदर्भ (Reference)      : Optional - UTR, Txn ID, etc
```

### Step 4: Submit
- Click "भुगतान दर्ज करें"
- Payment recorded → Balance updates
- Example: 
  - Was owed: ₹5,000
  - Paid: ₹1,500
  - Now owed: ₹3,500 (reduced)

---

## 📋 Supplier Ledger

### What Shows in Ledger Table

| तारीख | विवरण | खरीद | भुगतान | बकाया |
|--------|--------|--------|---------|--------|
| Opening Balance | - | - | - | ₹1,000 |
| 2026-12-01 | 25.5L दूध (गाय) | ₹1,530 | - | ₹2,530 |
| 2026-12-03 | 20L दूध (भैंस) | ₹1,200 | - | ₹3,730 |
| 2026-12-04 | भुगतान (बैंक) | - | ₹1,500 | ₹2,230 |

**Color Coding:**
- 🟢 Green Balance = We owe them (advance)
- 🔴 Red Balance = They owe us (bakaya)
- ⚫ Black Balance = Even (₹0)

---

## 🔢 Balance Logic

### Balance Calculation Formula
```
BALANCE = Opening Balance + Total Procured - Total Paid

Example:
Opening Balance: ₹1,000 (we owe them)
+ Total Procured: ₹5,000 (we bought)
- Total Paid: ₹2,500 (we gave them)
= Current Balance: ₹3,500 (we still owe)

Color: 🟢 Green (Positive = We owe them)
```

### What Positive/Negative Means
- **Positive (🟢)**: We owe them money (they're ahead)
- **Negative (🔴)**: They owe us money (we're ahead)
- **Zero**: Settlement complete

---

## 📅 Date Range Filtering

### On Supplier Detail Page
- 1 महीना (1 Month): Last 30 days from today
- 2 महीने (2 Months): Last 60 days from today
- Automatically recalculates ledger for selected range
- Opening balance shown for context

---

## 🥛 Milk Type Tracking

### Why Important?
- Cow milk (गाय) and Buffalo milk (भैंस) have different rates
- Both tracked separately in procurements
- Helps analyze procurement mix

### In Procurement Form
```
Milk Type Selector:
┌─────────────────┐
│ 🐄 गाय (Cow)    │ ← Select one
│ 🐃 भैंस (Buffalo)│
└─────────────────┘
```

### In Ledger
```
2026-12-01  |  25.5L दूध (गाय)    |  ₹1,530
2026-12-03  |  20L दूध (भैंस)    |  ₹1,200
```

---

## 🏆 Quality Metrics (Optional)

### When to Use
Only needed if your dairy tracks quality. Leave blank if not needed.

### Fields Available
- **FAT %**: Percentage of fat (e.g., 4.2%)
- **SNF %**: Solids-not-fat percentage (e.g., 8.5%)
- **Grade**: Letter grade (A, B, C, etc.)

### Example
```
FAT: 4.2% ✓ (Good - Above 4%)
SNF: 8.5% ✓ (Good - Above 8%)
Grade: A ✓ (Premium quality)
```

---

## 🔐 Data Security

### Multi-Tenancy
- Each dairy sees only their suppliers
- No cross-dairy data visible
- Payments isolated per dairy

### Authentication
- Must be logged in as dairy owner/staff
- Cannot access other dairies' suppliers
- API enforces dairyId check on every call

---

## 🎯 Common Tasks

### Task: "Add today's milk purchase"
1. Suppliers → Select supplier → Add Milk Purchase
2. Date: Today (auto-filled)
3. Milk Type: Choose (गाय/भैंस)
4. Quantity: Enter liters
5. Rate: Enter ₹/liter
6. Submit ✓

### Task: "Record payment to supplier"
1. Suppliers → Select supplier → Record Payment
2. Date: Today
3. Amount: ₹ entered
4. Method: Cash/UPI/Bank
5. Submit ✓

### Task: "Check how much we owe supplier"
1. Suppliers → Select supplier
2. See "बकाया बैलेंस" card at top
3. 🟢 Green = We owe them
4. Amount shown in ₹

### Task: "View all transactions with supplier"
1. Suppliers → Select supplier
2. Scroll down to Ledger table
3. See all procurements (खरीद column)
4. See all payments (भुगतान column)
5. Running balance in last column

---

## ⚠️ Important Notes

### Opening Balance
- Set when creating customer
- Represents past dues/advances
- Can be positive (we owe) or negative (they owe)
- Included in current balance calculation

### Payment Linking (Future)
- Currently can record payments without linking to specific purchases
- System recalculates balance automatically
- Future: Option to link payments to specific procurements

### Date Format
- Always YYYY-MM-DD (System handles)
- Pick from date picker (no manual entry needed)
- Ledger shows dates in Indian format

### Status Tracking
- 'recorded': First saved state
- 'verified': Can be marked later (admin feature)
- 'paid': Automatically set when payment recorded

---

## 🆘 Troubleshooting

### "Supplier not showing in list"
- ✓ Check if customer has customerType: 'milk_buyer' or 'both'
- ✓ Check if customer is 'active': true
- ✓ Verify you're on /dashboard/suppliers page

### "Balance shows 0"
- ✓ Could be exact settlement (all procured paid)
- ✓ Check opening balance
- ✓ See ledger to verify transactions

### "Payment not updating balance"
- ✓ Refresh page (F5) to see latest
- ✓ Check if payment was submitted (look for toast)
- ✓ Verify amount was entered correctly

### "Can't find supplier"
- ✓ Search using name, code, or phone
- ✓ Check supplier is active
- ✓ Verify customerType is 'milk_buyer' or 'both'

---

## 📊 Sample Workflow (Complete Example)

```
Day 1: Add Supplier
└─ Customer: "Rajesh Wholesale"
└─ Code: "SUP-001"  
└─ customerType: "milk_buyer"
└─ Opening Balance: ₹2,000 (we owe them)
└─ Opening Balance Dialog

Day 1: Add First Purchase
├─ Date: 2026-12-01
├─ Milk Type: गाय
├─ Quantity: 25L
├─ Rate: ₹60/L
├─ Amount: ₹1,500
├─ New Balance: ₹2,000 + ₹1,500 = ₹3,500 ✓

Day 2: Add Second Purchase
├─ Date: 2026-12-02
├─ Milk Type: भैंस
├─ Quantity: 20L
├─ Rate: ₹50/L
├─ Amount: ₹1,000
├─ New Balance: ₹3,500 + ₹1,000 = ₹4,500 ✓

Day 3: Record Payment
├─ Date: 2026-12-03
├─ Amount: ₹2,000
├─ Method: Bank Transfer
├─ New Balance: ₹4,500 - ₹2,000 = ₹2,500 ✓
└─ Ledger shows all 3 transactions with running balance

Day 4: View Complete Ledger
└─ Opening: ₹2,000
└─ Transaction 1: +₹1,500 (Procure) → ₹3,500
└─ Transaction 2: +₹1,000 (Procure) → ₹4,500
└─ Transaction 3: -₹2,000 (Payment) → ₹2,500
```

---

## ✅ Feature Checklist

- ✅ Add multiple suppliers
- ✅ Record milk purchases (Cow/Buffalo)
- ✅ Track optional quality metrics
- ✅ Record payments to suppliers
- ✅ View complete ledger with running balance
- ✅ Date range filtering
- ✅ Real-time balance calculation
- ✅ Multi-dairy support
- ✅ Responsive mobile UI
- ✅ Search functionality

---

**Ready to track your milk procurement! 🎉**

For technical details, see: PHASE_2_COMPLETION_SUMMARY.md
