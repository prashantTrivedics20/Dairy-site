# 💳 Payment Management System Guide

## Overview
Dairy owner को हर customer का complete billing control मिला है। वह सब कुछ manage कर सकता है:
- Deliveries (दूध की डिलीवरी)
- Items issued (वस्तुएं दी गईं)
- Payments received (भुगतान प्राप्त)
- Running balance (चलता हुआ बैलेंस)

---

## How It Works

### 1️⃣ Customer Account Access
```
Dashboard → किसी भी ग्राहक पर क्लिक → "खाता देखें"
```
यहाँ dairy owner को customer का **पूरा खाता (Khata)** दिखता है।

### 2️⃣ Billing Summary Section
जब आप customer detail page खोलते हो, तो नीचे एक **📊 बिलिंग सारांश** मिलता है जो दिखाता है:

#### Four Key Metrics:
1. **कुल दूध** - कितना दूध दिया गया (लीटर में)
2. **दूध राशि** - दूध की कुल कीमत (₹ में)
3. **वस्तु/कटौती** - कितनी वस्तुएं काटी गईं (₹ में)
4. **भुगतान प्राप्त** - कितना पैसा मिला (₹ में)

#### Outstanding Balance (बकाया राशि):
यह सबसे महत्वपूर्ण हिस्सा है। यह automatically calculate होता है:

```
बकाया = दूध राशि - वस्तु/कटौती - भुगतान प्राप्त
```

**उदाहरण:**
```
दूध राशि:        ₹5000
वस्तु/कटौती:    - ₹500
भुगतान:         - ₹3000
─────────────────────
बकाया:          ₹1500  ← ग्राहक को देना है
```

---

## Three Payment Scenarios

### Scenario 1: Normal Case (ग्राहक बकाया है)
```
ग्राहक को ₹1500 देना है
✅ Green color में दिखता है
✅ "ग्राहक को ₹1500 देना बाकी है"
```

### Scenario 2: Over-payment (ग्राहक ने अतिरिक्त दिया)
```
ग्राहक ने ₹200 अतिरिक्त दिया है
⚠️ Orange color में दिखता है
⚠️ "ग्राहक ने ₹200 अतिरिक्त दिया है"
```

### Scenario 3: Settled Account (खाता समायोजित)
```
कोई बकाया नहीं
✅ Gray color में दिखता है
✅ "खाता समायोजित है - कोई बकाया नहीं"
```

---

## Daily Operations

### Morning: Check Dashboard
```
Dashboard पर सभी customers दिखते हैं
देखो कि किसे कितना बकाया है
```

### Record a Delivery
```
1. किसी customer को click करो
2. "+ डिलीवरी जोड़ें" button दबाओ
3. तारीख, सुबह/शाम की मात्रा और दर डालो
4. "जोड़ें" करो
```

### Record a Payment
```
1. Customer detail में "+ भुगतान दर्ज करें" दबाओ
2. तारीख, राशि, विधि (नकद/UPI/बैंक) डालो
3. "भुगतान दर्ज करें" करो
```

### Issue an Item
```
1. "+ वस्तु दें" दबाओ
2. वस्तु चुनो (जैसे - Choker, Feed, etc)
3. मात्रा डालो
4. "वस्तु दें" करो
```

---

## Calculations Explained

### Why Payments Reduce Balance?

```
Case: ₹5000 milk value, customer paid ₹3000

Formula:
Outstanding Balance = Total Milk Amount - Payments - Items Issued

5000 - 3000 - 0 = ₹2000 बाकी है
```

### Why Items/Deductions Reduce Balance?

```
Case: ₹5000 milk, ₹500 items issued

Formula:
5000 - 0 - 500 = ₹4500 बाकी है

Items are like discounts or adjustments against the bill
```

---

## Transaction History (लेनदेन विवरण)

नीचे एक table दिखता है जो सभी transactions को date-wise दिखाता है:

**Columns:**
- **तारीख** - कब transaction हुआ
- **दूध (L)** - कितना दूध दिया गया
- **दूध राशि** - दूध की कीमत
- **वस्तु/कटौती** - क्या items काटे गए
- **भुगतान** - कितना payment मिला
- **बैलेंस** - उस दिन के बाद क्या balance रहा

---

## Example: Real Scenario

### Customer: Rajesh (राज़ेश)

**Day 1 (1 Dec):**
- Morning: 5L @ ₹60 = ₹300
- Evening: 4L @ ₹60 = ₹240
- **Daily Total:** ₹540
- **Running Balance:** ₹540 (ग्राहक को देना है)

**Day 2 (2 Dec):**
- Morning: 6L @ ₹60 = ₹360
- Evening: 3L @ ₹60 = ₹180
- **Daily Total:** ₹540
- **Running Balance:** ₹1080 (कल का + आज का)

**Day 3 (3 Dec):**
- Payment: -₹500 (नकद)
- **Daily Total:** -₹500
- **Running Balance:** ₹580 (₹1080 - ₹500)

**Day 4 (4 Dec):**
- Items issued: - ₹100 (1 Choker)
- **Daily Total:** -₹100
- **Running Balance:** ₹480 (₹580 - ₹100)

---

## Important Features

### ✅ Date Range Selection
```
Customer detail पर:
- "1 महीना" - last 30 days
- "2 महीने" - last 60 days

यह automatically सभी calculations को update करता है
```

### ✅ Auto-calculation
```
कोई भी entry करने के बाद:
- Balance automatically update होता है
- Transactions table में तुरंत दिखता है
- Summary cards refresh होते हैं
```

### ✅ Payment Methods Supported
- नकद (Cash)
- UPI
- बैंक ट्रांसफर
- अन्य (Other)

### ✅ Item Types
जो items आप setup करते हो वही दिखते हैं। जैसे:
- Choker
- Feed
- Supplements
- etc.

---

## Data Sync Guarantee

सभी data **real-time sync** होता है:

```
Frontend (UI)
    ↓
Backend API
    ↓
MongoDB Database
    ↓
Back to Frontend
```

**Result:** जो कुछ भी record करो, तुरंत सभी places पर update हो जाता है।

---

## Verification Checklist

✅ Customer account से payment record हो सकते हो
✅ Balance automatically calculate होता है
✅ सभी transactions date-wise दिखते हैं
✅ Items issue कर सकते हो
✅ Deliveries add कर सकते हो
✅ Date ranges change कर सकते हो
✅ Dashboard से सभी customers का overview मिलता है
✅ Reports page में summary data दिखता है

---

## Common Issues & Solutions

### Issue: Balance नहीं बदल रहा?
**Solution:** 
- Ctrl+Shift+R से hard refresh करो
- डेटा फिर से load होगा

### Issue: Payment record नहीं हुआ?
**Solution:**
- Networking check करो
- Amount और तारीख को verify करो
- फिर से try करो

### Issue: Old data दिख रहा है?
**Solution:**
- Different date range select करो
- Dashboard पर जाकर फिर return करो

---

## Final Summary

आपके पास अब एक **complete billing system** है जहाँ:

1. ✅ हर customer का पूरा account है
2. ✅ Deliveries, items, और payments सब manage हो सकते हो
3. ✅ Balance automatically calculate होता है
4. ✅ Date-wise transactions visible हैं
5. ✅ Clear financial overview मिलता है
6. ✅ No manual calculations needed
7. ✅ Data always in sync

**Start using it now! 🚀**
