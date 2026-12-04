# 🧪 Testing & Verification Guide - Dairy Management System

## ✅ All Fixes Applied

| Issue | Status | Fix |
|-------|--------|-----|
| Customer address/village mismatch | ✅ FIXED | Frontend now uses `village` field |
| Deduction totalAmount calculation | ✅ VERIFIED | Already working correctly |
| Payment amount double conversion | ✅ FIXED | Frontend sends rupees, backend converts |
| ItemType population inconsistency | ✅ FIXED | Ledger now populates itemTypeId with select |
| Better error handling | ✅ ADDED | Missing itemType handling in ledger |
| Verification UI loading state | ✅ ADDED | Shows loading feedback |

---

## 🧬 Complete Test Flow (Step-by-Step)

### **Part 1: Setup & Create Test Data**

#### Step 1: Login as Dairy Owner
```
1. Go to http://localhost:5173
2. Login with dairy owner credentials
   Email: (your registered dairy owner email)
   Password: (your password)
3. You should see Dashboard → ग्राहक (Customers)
```

#### Step 2: Create Item Types
```
1. Click सभी मेनू → वस्तुएं (Items)
2. Click "+ नई वस्तु जोड़ें"
3. Add these items:

   Item 1:
   - नाम: चोकर (Choker)
   - दर: 100 (₹100 per unit)
   - विवरण: Milk strainer

   Item 2:
   - नाम: दाना (Feed)
   - दर: 50 (₹50 per kg)
   - विवरण: Animal feed

   Item 3:
   - नाम: बस किराया (Bus Fare)
   - दर: 20 (₹20 per trip)
   - विवरण: Transportation

✅ VERIFY: All items appear in table with ✓ Active status
```

#### Step 3: Create a Test Customer
```
1. Go to ग्राहक (Customers)
2. Click "+ नया ग्राहक जोड़ें"
3. Fill in:
   - नाम: Prashant Kumar
   - फोन: 9876543210
   - गाँव: Sector 5

✅ VERIFY: Customer appears in list with Code like C0001
✅ VERIFY: Phone and village show correctly
```

---

### **Part 2: Test Customer Account (Complete Khata)**

#### Step 4: Open Customer Account
```
1. Click on "Prashant Kumar" in customers list
2. You should see:
   ✅ Customer Info Card (Edit button)
   ✅ Summary Cards (Milk, Amount, Items, Balance)
   ✅ Date Range Selector (1 महीना, 2 महीने)
   ✅ Transaction Table (empty right now)
   ✅ Action Buttons: + डिलीवरी जोड़ें, + वस्तु दें, + भुगतान दर्ज करें
```

#### Step 5: Add Milk Delivery
```
1. Click "+ डिलीवरी जोड़ें"
2. Fill in:
   - तारीख: 2026-12-01 (or today)
   - सुबह की डिलीवरी:
     मात्रा: 5
     दर: 60
   - शाम की डिलीवरी:
     मात्रा: 3
     दर: 60
   - नोट्स: Good quality milk

3. Click "जोड़ें"

✅ VERIFY:
   - Toast shows: "डिलीवरी जोड़ी गई"
   - Form closes automatically
   - Transaction appears in table
   - कुल मात्रा: 8L
   - दूध राशि: ₹480 (5×60 + 3×60)
   - बकाया बैलेंस: ₹480 (GREEN - we owe customer)
```

#### Step 6: Add Another Delivery Next Day
```
1. Click "+ डिलीवरी जोड़ें" again
2. Fill in:
   - तारीख: 2026-12-02
   - सुबह: 4 L @ ₹60
   - शाम: 4 L @ ₹60
   - Click "जोड़ें"

✅ VERIFY:
   - कुल मात्रा: 16L (8 + 8)
   - दूध राशि: ₹960 (480 + 480)
   - बकाया बैलेंस: ₹960 (GREEN)
   - Both deliveries show in table
   - Running balance: ₹480 on Dec 1, ₹960 on Dec 2
```

---

### **Part 3: Test Item Issuance**

#### Step 7: Issue Items to Customer
```
1. Click "+ वस्तु दें"
2. Fill in:
   - तारीख: 2026-12-02
   - वस्तु चुनें: चोकर (Choker) ₹100 प्रति यूनिट
   - मात्रा: 2
   - नोट्स: 2 chokers for milk storage

3. Click "वस्तु दें"

✅ VERIFY:
   - Toast shows: "वस्तु जोड़ी गई"
   - वस्तु/कटौती column shows: 
     "-₹200 (चोकर × 2)"
     With "सत्यापित करें" button
   - बकाया बैलेंस: ₹760 (960 - 200)
   - Balance color still GREEN (we owe)
   - Items सम्मिलन: चोकर: 2 units, ₹200
```

#### Step 8: Issue More Items
```
1. Click "+ वस्तु दें"
2. Add Feed:
   - तारीख: 2026-12-03
   - वस्तु: दाना (Feed) ₹50 प्रति kg
   - मात्रा: 5
   - नोट्स: 5 kg feed

3. Click "वस्तु दें"

✅ VERIFY:
   - New transaction on Dec 3
   - Shows: "-₹250 (दाना × 5)" ⚠️ Unverified
   - बकाया बैलेंस: ₹510 (760 - 250)
   - Items सम्मिलन now shows:
     - चोकर: 2 units, ₹200
     - दाना: 5 units, ₹250
```

---

### **Part 4: Test Verification Workflow**

#### Step 9: Verify Items
```
1. Find the चोकर entry (Dec 2)
2. Click "सत्यापित करें" button
3. Wait for action to complete

✅ VERIFY:
   - Button changes to "✓" (checkmark icon)
   - Item marked as VERIFIED
   - Balance unchanged (still ₹760)
   
4. Find दाना entry (Dec 3)
5. Click "सत्यापित करें"

✅ VERIFY:
   - दाना now shows ✓ Verified
   - Balance still correct: ₹510
```

---

### **Part 5: Test Payments**

#### Step 10: Record Payment to Customer
```
1. Click "+ भुगतान दर्ज करें"
2. Fill in:
   - तारीख: 2026-12-05
   - राशि: 300
   - भुगतान विधि: नकद (Cash)
   - संदर्भ: (leave empty)

3. Click "भुगतान दर्ज करें"

✅ VERIFY:
   - Toast shows: "भुगतान दर्ज किया गया"
   - भुगतान column shows: "-₹300"
   - बकाया बैलेंस: ₹210 (510 - 300)
   - Balance still GREEN (we still owe)
```

#### Step 11: Record Another Payment (via UPI)
```
1. Click "+ भुगतान दर्ज करें"
2. Fill in:
   - तारीख: 2026-12-10
   - राशि: 210 (remaining balance)
   - भुगतान विधि: UPI
   - संदर्भ: UPI123456789

3. Click "भुगतान दर्ज करें"

✅ VERIFY:
   - New transaction shows: "-₹210 (UPI)"
   - बकाया बैलेंस: ₹0
   - Balance is now NEUTRAL (gray)
   - All dues settled ✅
```

---

### **Part 6: Test Date Range Filtering**

#### Step 12: Filter by 1 Month
```
1. Click "1 महीना" button
2. Table updates to show only last 30 days

✅ VERIFY:
   - All transactions still visible (created within last 30 days)
   - Totals remain same
   - Balance calculation same
```

#### Step 13: Filter by 2 Months
```
1. Click "2 महीने" button

✅ VERIFY:
   - Transactions still visible
   - Even older transactions appear if within 60 days
```

---

### **Part 7: Edit & Delete Operations**

#### Step 14: Create Another Customer & Test Multi-Customer
```
1. Go back to ग्राहक (Customers)
2. Create another customer:
   - नाम: Ramesh Singh
   - फोन: 9123456789
   - गाँव: Sector 10

3. Open Ramesh's account
4. Add same flow:
   - Add delivery: 6L morning, 4L evening @ ₹60 each = ₹600
   - Issue 3 Chokers
   - Record payment: ₹200

✅ VERIFY:
   - Ramesh's data is SEPARATE from Prashant's
   - Balance calculation correct: ₹600 - ₹300 - ₹200 = ₹100
   - No data mixing between customers
```

---

## 🔬 Data Validation Checks

### Check 1: Customer Field Mapping
```bash
# In MongoDB terminal:
db.customers.findOne({ name: "Prashant Kumar" })

✅ Should show:
{
  _id: ObjectId(...),
  name: "Prashant Kumar",
  phone: "9876543210",
  village: "Sector 5",    ← Should be "village" NOT "address"
  code: "C0001",
  dairyId: ObjectId(...),
  ...
}
```

### Check 2: Deduction Totalamount
```bash
# In MongoDB:
db.deductions.findOne({ deductionType: "itemIssue", quantity: 2 })

✅ Should show:
{
  deductionType: "itemIssue",
  itemTypeId: ObjectId(...),
  quantity: 2,
  unitPrice: 100,
  totalAmount: 200,    ← Should be 2 × 100 = 200
  verified: false,
  ...
}
```

### Check 3: Payment Amount (Paise)
```bash
# In MongoDB:
db.payments.findOne({ customerId: ObjectId(...) })

✅ Should show:
{
  amount: 30000,       ← Stored in paise (₹300 = 30000 paise)
  method: "cash",
  ...
}
```

### Check 4: Ledger API Response
```bash
# In Browser Console or Postman:
GET http://localhost:3001/api/customers/:id/ledger?from=2026-12-01&to=2026-12-10

✅ Response structure:
{
  customer: {
    _id: "...",
    name: "Prashant Kumar",
    code: "C0001",
    phone: "9876543210",
    village: "Sector 5"   ← Should have village
  },
  transactions: [
    {
      date: "2026-12-01",
      transactions: [
        {
          type: "delivery",
          morning: { quantity: 5, rate: 60 },
          evening: { quantity: 3, rate: 60 },
          totalAmount: 480
        }
      ],
      dailyDelivery: 480,
      dailyMilk: 8,
      runningBalance: 480
    },
    ...
  ],
  summary: {
    totalMilk: 16,
    totalMilkAmount: 960,
    totalItemsIssued: 550,
    totalPayments: 510,
    outstandingBalance: -100  ← If negative, customer owes us
  }
}
```

---

## 📊 Calculation Verification

### Manual Calculation Example:
```
Transactions:
  Dec 1: Milk ₹480
         Running Balance = 0 + 480 = ₹480

  Dec 2: Milk ₹480
         Items (Choker × 2) -₹200
         Running Balance = 480 + 480 - 200 = ₹760

  Dec 3: Items (Feed × 5) -₹250
         Running Balance = 760 - 250 = ₹510

  Dec 5: Payment -₹300
         Running Balance = 510 - 300 = ₹210

  Dec 10: Payment -₹210
          Running Balance = 210 - 210 = ₹0

Summary:
  Total Milk: 16 L
  Total Milk Amount: ₹960
  Total Items: ₹450
  Total Payments: ₹510
  Outstanding: ₹960 - ₹450 - ₹510 = ₹0 ✅
```

---

## 🎨 UI Verification Checklist

### Customer Detail Page
- [ ] Customer Info Card shows all fields correctly
- [ ] Edit button works, updates sync to database
- [ ] Summary Cards show correct calculations with proper colors
- [ ] Date range selector changes results (1M, 2M buttons work)
- [ ] Transaction table displays all transactions
- [ ] Running balance column shows correct cumulative values
- [ ] Balance colors: GREEN (positive), RED (negative), GRAY (zero)
- [ ] Items section shows breakdown by type
- [ ] All action buttons present: Add Delivery, Issue Item, Record Payment

### Forms Validation
- [ ] Add Delivery: Validates required fields, shows errors
- [ ] Issue Item: Dropdown loads item types correctly
- [ ] Record Payment: Amount field accepts decimals correctly
- [ ] All forms close after successful submission
- [ ] All forms show loading state during submission

### Data Sync
- [ ] After adding delivery, summary updates immediately
- [ ] After issuing item, balance recalculates
- [ ] After recording payment, balance updates
- [ ] After verifying item, verification badge appears
- [ ] Switching customers shows correct isolated data

---

## 🚨 Error Scenarios to Test

### Test: Invalid Customer ID
```
1. Go to URL: http://localhost:5173/dashboard/customers/invalid_id
2. Should show: "ग्राहक नहीं मिला" with back button
```

### Test: Empty Date Range
```
1. Remove date params from API
2. Should default to last 30 days
```

### Test: Missing ItemType
```
1. Delete an ItemType that has deductions
2. Customer ledger should show: "Unknown Item (deleted_id)"
3. Should NOT crash
```

### Test: Duplicate Deduction
```
1. Add delivery with same date/customer
2. Should create new record (not update old one)
```

---

## 📋 Final Sign-Off Checklist

### Backend ✅
- [ ] All routes compile without errors
- [ ] Server starts successfully on port 3001
- [ ] Health check endpoint responds
- [ ] Multi-tenancy filtering works
- [ ] All calculations return correct values
- [ ] Error handling returns meaningful messages in Hindi

### Frontend ✅
- [ ] Dev server runs without errors on port 5173
- [ ] All pages load without errors
- [ ] CustomerDetail page shows complete khata
- [ ] All calculations match backend
- [ ] Data persists after page refresh
- [ ] UI is responsive on mobile/tablet/desktop

### Data Integrity ✅
- [ ] No data mixing between customers
- [ ] No data mixing between dairies
- [ ] Running balance always correct
- [ ] Totals match sum of transactions
- [ ] Verification status tracks correctly
- [ ] All foreign keys resolve properly

### User Experience ✅
- [ ] All actions show success/error feedback
- [ ] No lagging or delays in updates
- [ ] Loading states visible during operations
- [ ] Forms validate before submission
- [ ] Clear error messages for failures
- [ ] All buttons and links functional

---

## 🎯 Ready for Production?

After completing ALL tests above:

✅ System is **production-ready** when:
1. All calculations verified correct
2. All data properly isolated per customer/dairy
3. No console errors
4. All forms working
5. UI responsive and professional
6. Database records accurate

---

**Server Status:**
- Backend: http://localhost:3001 ✅ Running
- Frontend: http://localhost:5173 ✅ Running

**Ready to test? Open http://localhost:5173 and follow the test flow above!**

