# Design: Customer-Centric Ledger with Item Tracking

## 1. Customer Detail Page Layout (Complete Redesign)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back                        Prashant Kumar (C0001) | Edit      │
├─────────────────────────────────────────────────────────────────┤
│ 📞 9876543210 | 📍 Village XYZ                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 💰 FINANCIAL SUMMARY (Updated in Real-Time)                     │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────┐│
│ │ Milk Amount  │ │ Items Issued │ │ Payments     │ │ BALANCE  ││
│ │ ₹4,800       │ │ -₹800        │ │ -₹3,500      │ │ ₹500     ││
│ │ (80L)        │ │ (Tracked)    │ │ (To Customer)│ │ DUE      ││
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────┘│
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 🥛 MILK DELIVERIES                                              │
│ [Date Range: Last 1M ▼] [Last 2M] [Custom]                      │
│ ┌────────┬──────────┬──────────┬──────────┐                     │
│ │ Date   │ Morning  │ Evening  │ Total (₹)│                     │
│ ├────────┼──────────┼──────────┼──────────┤                     │
│ │ Dec 1  │5L×₹60    │3L×₹60    │ ₹480    │                     │
│ │ Dec 2  │4L×₹60    │4L×₹60    │ ₹480    │                     │
│ └────────┴──────────┴──────────┴──────────┘                     │
│ [Add Delivery]                                                   │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 📦 ITEMS ISSUED (Deductions with Quantity Tracking)             │
│ ┌────────┬──────────────┬──────┬──────────┬────────────┐        │
│ │ Date   │ Item Type    │ Qty  │ U.Price  │ Total (₹)  │        │
│ ├────────┼──────────────┼──────┼──────────┼────────────┤        │
│ │ Dec 3  │ Choker       │ 2    │ ₹100     │ ₹200 ⚠️ *  │        │
│ │ Dec 5  │ Feed (20kg)  │ 1    │ ₹500     │ ₹500 ✓     │        │
│ │ Dec 7  │ Bus Fare     │ -    │ -        │ ₹100 ✓     │        │
│ └────────┴──────────────┴──────┴──────────┴────────────┘        │
│ * Unverified - Not yet confirmed                                 │
│ [Issue Item ▼] [Verify Items]                                   │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 💳 PAYMENTS MADE TO CUSTOMER                                    │
│ ┌────────┬──────────┬──────────┬────────────────────┐            │
│ │ Date   │ Method   │ Amount   │ Reference          │            │
│ ├────────┼──────────┼──────────┼────────────────────┤            │
│ │ Dec 10 │ Cash     │ ₹2,000   │ -                  │            │
│ │ Dec 20 │ UPI      │ ₹1,500   │ HDFC1234567890     │            │
│ └────────┴──────────┴──────────┴────────────────────┘            │
│ [Record Payment]                                                  │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│ [Add Delivery] [Issue Item ▼] [Record Payment]                  │
│ [Export Ledger] [Download PDF]                                   │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Item Configuration Page (New)

```
Settings → Item Types

┌─────────────────────────────────────────────────────┐
│ Item Types Configuration                            │
├─────────────────────────────────────────────────────┤
│ [+ Add New Item Type]                               │
├─────────────────────────────────────────────────────┤
│ ┌────────────┬────────────┬──────────┬──────────┐  │
│ │ Item Name  │ Unit Price │ Status   │ Actions  │  │
│ ├────────────┼────────────┼──────────┼──────────┤  │
│ │ Choker     │ ₹100       │ Active   │ Edit Del │  │
│ │ Feed (20kg)│ ₹500       │ Active   │ Edit Del │  │
│ │ Bus Fare   │ ₹50        │ Active   │ Edit Del │  │
│ │ Rope       │ ₹30        │ Inactive │ Edit Del │  │
│ └────────────┴────────────┴──────────┴──────────┘  │
└─────────────────────────────────────────────────────┘

Add/Edit Modal:
┌─────────────────────────────────────────────────────┐
│ [+ Add Item Type]                                   │
├─────────────────────────────────────────────────────┤
│ Item Name: [Choker                       ]          │
│ Unit Price: [₹100          ]                        │
│ Description: [Milk strainer]                        │
│ Active: [✓ Checkbox]                                │
├─────────────────────────────────────────────────────┤
│ [Save] [Cancel]                                     │
└─────────────────────────────────────────────────────┘
```

## 3. Issue Item Modal

```
┌─────────────────────────────────────────────────────┐
│ Issue Item to Prashant Kumar                         │
├─────────────────────────────────────────────────────┤
│ Date: [2024-12-03    ▼]                             │
│                                                      │
│ Select Item: [Choker    ▼]                          │
│              ├─ Choker (₹100 per unit)             │
│              ├─ Feed (₹500 per bag)                │
│              ├─ Bus Fare (₹50)                      │
│              └─ Rope (₹30 per meter)               │
│                                                      │
│ Quantity: [2         ]  (units)                     │
│                                                      │
│ Unit Price: ₹100 (auto-filled, can edit)           │
│                                                      │
│ Total Cost: ₹200                                    │
│                                                      │
│ Notes: [Given 2 chokers for milk storage]          │
│                                                      │
├─────────────────────────────────────────────────────┤
│ [Issue Item] [Cancel]                              │
└─────────────────────────────────────────────────────┘
```

## 4. Data Flow

### Reading Customer Ledger (Enhanced)
```
Frontend: GET /api/customers/:id/ledger?from=2024-12-01&to=2024-12-31

Backend returns:
{
  customer: { _id, name, code, phone, ... },
  transactions: [
    {
      date: "2024-12-01",
      type: "delivery",
      deliveries: {
        morning: { qty: 5, rate: 60, amount: 300 },
        evening: { qty: 3, rate: 60, amount: 180 },
        totalAmount: 480
      }
    },
    {
      date: "2024-12-03",
      type: "itemIssue",
      item: {
        name: "Choker",
        quantity: 2,
        unitPrice: 100,
        totalAmount: 200,
        verified: false
      }
    },
    {
      date: "2024-12-05",
      type: "itemIssue",
      item: {
        name: "Feed (20kg)",
        quantity: 1,
        unitPrice: 500,
        totalAmount: 500,
        verified: true
      }
    },
    {
      date: "2024-12-10",
      type: "payment",
      payment: {
        method: "cash",
        amount: 2000
      }
    }
  ],
  summary: {
    totalMilkDelivered: 80,
    totalMilkAmount: 4800,
    totalItemsIssued: 800,
    itemsBreakdown: {
      "Choker": { qty: 2, amount: 200 },
      "Feed": { qty: 1, amount: 500 },
      "Bus Fare": { qty: 1, amount: 100 }
    },
    totalPayments: 3500,
    openingBalance: 0,
    outstandingBalance: 500  // 4800 - 800 - 3500
  }
}
```

### Adding Item to Customer
```
Frontend: POST /api/deductions
{
  customerId: "...",
  date: "2024-12-03",
  deductionType: "itemIssue",
  itemTypeId: "...",
  quantity: 2,
  unitPrice: 100,
  notes: "2 chokers for milk straining"
}

Backend:
- Fetches ItemType to verify exists
- Creates deduction with verified: false
- Returns deduction with _id
- Frontend refreshes ledger
```

### Verifying Item
```
Frontend: PATCH /api/deductions/:id/verify
{}

Backend:
- Updates deduction: verified: true, verifiedAt: now, verifiedBy: userId
- Returns updated deduction
- Frontend shows verification badge
```

## 5. Balance Color Coding

```
Positive Balance (GREEN) = We owe customer
Example: ₹500 due to customer → Display in green

Negative Balance (RED) = Customer owes us
Example: -₹200 (customer owes) → Display in red

Zero Balance (NEUTRAL) = No outstanding amount
Example: ₹0 → Display in neutral gray
```

## 6. Mobile Responsive Design

### Desktop (Full Table)
- 7+ columns: Date, Morning, Evening, Items, Payments, Balance, Actions

### Tablet
- Condensed: Date, Total Amount, Items, Balance
- Expandable rows for details

### Mobile
- 3 columns: Date, Amount, Balance
- Click to expand and see breakdown
- Swipe for item verification
