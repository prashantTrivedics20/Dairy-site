# खुदरा बिक्रय प्रबंधन - संपूर्ण गाइड

## 🎯 Retail Sales System क्या है?

यह system **गाँव के लोगों को दूध बेचने** का complete management है। ये लोग:
- 🏘️ गाँव में रहते हैं
- 🥛 दूध अपने खाने-पीने के लिए लेते हैं dairy से
- 💰 महीने का बिल settle करते हैं
- 📝 उनका पूरा credit/debit track होता है

---

## 📍 कहाँ जाएं?

**Navigation**: Sidebar → **खुदरा ग्राहक**

```
डैशबोर्ड
├── ग्राहक (Farmers - दूध देने वाले)
├── खुदरा ग्राहक ← यहाँ क्लिक करें (Retail - दूध लेने वाले)
├── आपूर्तिकर्ता (Suppliers - wholesale)
├── रिपोर्ट
└── प्रोफाइल
```

---

## 👤 Retail Customer जोड़ना

### क्या difference है Regular Customer से?

| Feature | Regular Customer | Retail Customer |
|---------|------------------|-----------------|
| **दूध कहाँ देता है** | Dairy को (Deliveries) | Dairy से लेता है |
| **Record होता है** | Deliveries | Sales (बिक्रय) |
| **क्या होता है** | Farmer supplies milk | Consumer buys milk |
| **Payment** | Dairy देता है | Dairy लेता है |

### Step 1: "नया खुदरा ग्राहक जोड़ें" दबाओ

### Step 2: Form भरो

```
नाम *                    : राजेश शर्मा
फोन नंबर                 : 9876543210
गाँव                     : जयपुर
पता                      : राज नगर, 123 street
Opening Balance (₹)      : 500  (पहले से कितना दे दिया, या ले रहा है)
Default Rate (₹/लीटर)   : 60   (normally कौन सी rate)
```

### Step 3: Submit

✅ Done! Retail customer add हो गया

---

## 📊 Retail Customer Data Page

**खुदरा ग्राहकों की List में हर customer के लिए दिखता है**:

```
┌─────────────────────────────────────┐
│ राजेश शर्मा          | खुदरा        │
│ 📞 9876543210                        │
│ 📍 जयपुर                             │
│                                     │
│ Opening Balance: ₹500                │
│ Default Rate: ₹60/L                 │
│                                     │
│ [विवरण]  [✏️ Edit]  [🗑️ Delete]    │
└─────────────────────────────────────┘
```

---

## 💧 Retail Sales - दूध बिक्रय कैसे Record करें?

### भाई, यह process है:

1. **खुदरा ग्राहक** list में जाओ
2. किसी ग्राहक पर click करो **"विवरण"** button
3. उस ग्राहक का detail page खुलेगा
4. **"+ दूध बिक्रय दर्ज करें"** button दबाओ
5. Form भरो:

```
तारीख *              : 2026-12-05 (आज की)
दूध प्रकार *         : 🐄 गाय (या 🐃 भैंस)
मात्रा (लीटर) *      : 2.5 (कितना दूध दिया)
दर (₹/लीटर) *       : 60 (कितने rupee per liter)
नोट्स (optional)     : Morning delivery
```

6. **"दूध बिक्रय दर्ज करें"** दबाओ
7. ✅ Done!

**क्या होता है automatically?**
- Amount calculate हो जाता है: `2.5 L × ₹60 = ₹150`
- Sales record create होता है
- Customer का बकाया balance update होता है

---

## 💰 Payment कैसे लें?

**Same customer detail page में**:

1. **"+ भुगतान दर्ज करें"** button दबाओ
2. Form भरो:

```
तारीख *              : 2026-12-05 (आज की)
राशि (₹) *           : 500 (कितना पैसा दिया)
भुगतान विधि *        : नकद / UPI / बैंक / अन्य
```

3. **"भुगतान दर्ज करें"** दबाओ
4. ✅ Payment recorded!

**Balance automatically update हो जाता है**:
```
पहले का balance: ₹5,000 (बकाया)
नई बिक्रय: +₹500 (राजेश को 2.5L दूध दिया)
Payment: -₹1,000 (राजेश ने दिया)
नया balance: ₹4,500
```

---

## 📈 Retail Customer Detail Page - क्या दिखता है?

### Top Cards (Summary):
```
┌─────────────────────────────┐
│ कुल बिक्रय: ₹15,000         │ (कुल कितना दूध दिया)
│ कुल भुगतान: ₹10,000        │ (कुल कितना पैसा लिया)
│ बकाया बैलेंस: ₹5,000       │ (कितना बाकी है)
│ Opening Balance: ₹2,000      │ (शुरुआत में कितना था)
└─────────────────────────────┘
```

### Date Range Selection:
```
[1 महीना] [2 महीने]
```
- सिर्फ इस महीने का data दिखेगा
- Date range change करने से ledger और balance भी update होता है

### Two Tables - Side by Side:
```
LEFT: दूध बिक्रय          RIGHT: भुगतान
┌─────────────────┐    ┌──────────────┐
│ तारीख | मात्रा  │    │ तारीख | राशि │
├─────────────────┤    ├──────────────┤
│ 05-Dec | 2.5L   │    │ 05-Dec | ₹500 │
│ 03-Dec | 3.0L   │    │ 02-Dec | ₹500 │
└─────────────────┘    └──────────────┘
```

---

## 🔄 Workflow Example - Complete Scenario

### Day 1: नया Retail Customer Add करना
```
1. खुदरा ग्राहक page जाओ
2. "नया खुदरा ग्राहक जोड़ें" दबाओ
3. Form भरो:
   - Name: राजेश शर्मा
   - Phone: 9876543210
   - Village: जयपुर
   - Address: 123 street
   - Opening Balance: 0 (नया customer)
   - Default Rate: 60/L
4. Submit ✅
```

### Day 2: दूध दिया
```
1. राजेश पर click करो → विवरण
2. "+ दूध बिक्रय दर्ज करें" दबाओ
3. Form भरो:
   - Date: 2026-12-02
   - Milk Type: 🐄 गाय
   - Quantity: 2.5L
   - Rate: 60/L
   - Amount: ₹150 (auto-calculated)
4. Submit ✅

राजेश का बकाया:
Opening: ₹0
+ Milk given: ₹150
= Current Balance: ₹150 (राजेश बकाया है)
```

### Day 3: और दूध दिया
```
Same process
- दूसरी बार 3.0L दूध दिया
- Amount: ₹180

नया balance: ₹150 + ₹180 = ₹330
```

### Day 4: Payment लिया
```
1. Same customer page
2. "+ भुगतान दर्ज करें" दबाओ
3. Form भरो:
   - Date: 2026-12-04
   - Amount: ₹200 (राजेश ने दिया)
   - Method: नकद
4. Submit ✅

नया balance: ₹330 - ₹200 = ₹130 (अभी बाकी है)
```

### View Ledger:
```
पूरा Transaction History:

Opening Balance    : ₹0
+ 02-Dec (2.5L)   : +₹150 → Balance: ₹150
+ 03-Dec (3.0L)   : +₹180 → Balance: ₹330
- 04-Dec (Payment): -₹200 → Balance: ₹130
```

---

## 📊 Sales Status

हर sale का एक status होता है:

```
recorded  → डिफ़ॉल्ट (अभी record की गई है)
billed    → जब payment के साथ link किया (भविष्य में)
paid      → जब पूरी तरह paid हो गई (भविष्य में)
```

---

## 🗑️ Retail Customer Delete करना

### ⚠️ WARNING!

Delete करने पर:
- ✅ Customer record delete
- ✅ सभी sales delete
- ✅ सभी payments delete
- ✅ पूरी history delete!

### Delete करने से पहले:

1. ✅ सभी payments settle करो
2. ✅ Opening balance check करो
3. ✅ सुनिश्चित करो कि यह final है

---

## 💡 Tips & Tricks

### 1. Opening Balance क्यों जरूरी है?
```
Scenario: राजेश पहले से ₹500 advance दे चुका है
तब:
Opening Balance = ₹500 (positive)
जब नया दूध दोगे:
Balance = ₹500 + ₹150 (milk) - ₹X (payment)
```

### 2. Default Rate क्यों?
```
अगर सेट करोगे Default Rate = ₹60/L
तब हर बार sale करते समय automatically fill हो जाएगा
(manually edit कर सकते हो जरूरत से)
```

### 3. Milk Type (Cow vs Buffalo)
```
अगर सेट करोगे:
Default: गाय (गाय)
तब हर बार fill होगा गाय
पर भैंस दूध दे रहे हो तो change कर सकते हो
```

### 4. Date Range Filter
```
"1 महीना" लगाया तो:
- सिर्फ आखिरी 30 दिन का data दिखेगा
- Balance calculation भी उसी के लिए होगी
- पुराना opening balance होगा context के लिए
```

---

## 📋 Retail Sales के लिए बेहतरीन Practice

### Daily Routine:
```
सुबह:
1. खुदरा ग्राहक page खोलो
2. हर customer को एक-एक click करो
3. दूध दिया तो "दूध बिक्रय दर्ज करें" दबाओ
4. हर sale record करो

महीने का आखिर:
1. सभी customers का balance check करो
2. Payment collection करो
3. पूरा settlement करो
```

### Opening Balance सही रखना:
```
✅ GOOD:
- Previous month का balance आगे carry करो
- Transparent रहो

❌ BAD:
- हर महीने reset मत करो
- Opening balance को ignore मत करो
```

---

## 🆘 Issues & Troubleshooting

### समस्या: Balance गलत दिख रहा है

**Solution**:
1. Opening Balance check करो (सही है या नहीं)
2. Date range change करके देखो
3. सभी sales और payments recheck करो

### समस्या: Customer delete नहीं हो रहा

**Solution**:
1. पहले सभी sales delete करो
2. फिर सभी payments delete करो
3. तब customer delete हो जाएगा

### समस्या: Same quantity और rate लगातार है

**Solution**:
1. Default Rate set कर दो
2. फिर हर बार automatically fill हो जाएगा
3. Manually edit सिर्फ जरूरत पड़ने पर

---

## ✅ Verification Checklist

हर sale/payment के बाद:

- [ ] Customer name सही है?
- [ ] Date सही है?
- [ ] Quantity सही है?
- [ ] Rate सही है?
- [ ] Amount calculate correctly हुई?
- [ ] Balance update हुआ?
- [ ] Records नजर आ रहे हैं?

---

## 🎓 Summary

### Quick Flow:

```
खुदरा ग्राहक Page
     ↓
"नया खुदरा ग्राहक जोड़ें"
     ↓
Customer Info भरो
     ↓
Submit
     ↓
✅ Customer Added!
     ↓
उस पर Click करो → विवरण
     ↓
"दूध बिक्रय दर्ज करें" दबाओ
     ↓
Milk sold record
     ↓
"भुगतान दर्ज करें" दबाओ
     ↓
Payment recorded
     ↓
✅ Complete!
```

---

## 🚀 Ready?

अब आप retail sales system को use कर सकते हो:

1. ✅ Retail customers add करो
2. ✅ Daily sales record करो
3. ✅ Payments लो
4. ✅ Balance track करो
5. ✅ Monthly settlement करो

**Ready to manage retail customers! 🎉**

---

Generated: December 4, 2026
Dairy Management System: Retail Sales System
