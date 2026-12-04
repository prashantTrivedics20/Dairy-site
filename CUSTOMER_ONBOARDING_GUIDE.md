# ग्राहक Onboarding - संपूर्ण गाइड

## 🎯 Customer Onboarding क्या है?

Dairy owner को नए customers (दूध बेचने वाले farmers या दूध खरीदने वाले buyers) को system में add करना होता है। यह गाइड बताता है कि पूरी प्रक्रिया कैसे होती है।

---

## 📍 कहाँ जाएं?

**Navigation**: Sidebar → **ग्राहक** → आपको **"नया ग्राहक जोड़ें"** button दिखेगा

```
डैशबोर्ड
├── ग्राहक ← यहाँ क्लिक करें
├── रिपोर्ट
├── आपूर्तिकर्ता
└── प्रोफाइल
```

---

## 📋 Customer Type क्या है?

नए form में सबसे पहले चीज़ है **"ग्राहक का प्रकार"** - यह बहुत important है:

### 1. 🐄 **Milk Provider (दूध देने वाला - Farmer)**
- जो **दूध dairy को देता** है
- Deliveries record होती हैं
- यह default type है
- Example: "राजेश किसान", "भैंस वाली गीता"

### 2. 🛒 **Milk Buyer (दूध लेने वाला - Wholesale Buyer)**
- जो **dairy से दूध खरीदता** है
- Milk Procurements record होती हैं
- Deliveries record नहीं होती
- Example: "राजेश Wholesale", "शहर दूध स्टोर"

### 3. 🔄 **Both (दोनों - Dual)**
- जो **दोनों करता** है (दूध देता भी, लेता भी)
- Deliveries और Procurements दोनों हो सकते हैं
- Example: "बड़ी डेयरी" जो farmers से लेती है और retailers को देती है

---

## ➕ नया Farmer Add करना

### Step 1: Click करो "नया ग्राहक जोड़ें"

आपको यह form दिखेगा:

```
┌─────────────────────────────────────┐
│  👤 ग्राहक का प्रकार              │
├─────────────────────────────────────┤
│ ⚫ 🐄 दूध देने वाला (Farmer)       │ ← यह select होगा
│ ⚪ 🛒 दूध लेने वाला (Buyer)        │
│ ⚪ 🔄 दोनों (Supplier)             │
└─────────────────────────────────────┘
```

### Step 2: Fill करो बुनियादी जानकारी

```
नाम *                    : राजेश कुमार
कोड (Optional)           : 101  (या खाली छोड़ दो, auto-generate हो जाएगा)
फोन नंबर                 : 9876543210
गाँव                     : राजस्थान
```

**नोट**: * वाली fields जरूरी हैं

### Step 3: पशु का प्रकार चुनो

```
🐄 पशु का प्रकार
├─ ⚫ 🐄 गाय (Cow)      ← अगर गायों का दूध देता है
├─ ⚪ 🐃 भैंस (Buffalo)  ← अगर भैंसों का दूध देता है
└─ ⚪ 🔄 मिश्रित (Mixed) ← दोनों तरह के पशु
```

### Step 4: Opening Balance सेट करो

```
💰 वित्तीय जानकारी

Opening Balance (₹) : 500
```

**Opening Balance क्या है?**
- 🟢 **Positive (+₹500)**: आप उन्हें ₹500 देते हो (advance/prepaid)
- 🔴 **Negative (-₹500)**: वह आपको ₹500 देते हैं (bakaya/due)
- **0**: कोई advance/due नहीं

**Example**:
- पिछले महीने आपने राजेश को ₹500 advance दिए
- तो opening balance = **+500**
- नए deliveries के बाद यह balance update होता रहेगा

### Step 5: Payment Info दो (Optional पर सही है)

```
🏦 भुगतान विवरण

UPI ID            : rajesh@paytm
बैंक का नाम       : HDFC
खाता नंबर         : 1234567890
IFSC कोड          : HDFC0001234
```

ये जानकारी payment के लिए useful है।

### Step 6: "✓ ग्राहक जोड़ें" दबाओ

✅ Success! आपका farmer add हो गया।

---

## ➕ नया Buyer Add करना

**वही process है, बस यह अलग**:

### Step 1: Type चुनो
```
🛒 दूध लेने वाला (Buyer) ← यह select करो
```

### Step 2: बाकी fill करो (name, phone, village, etc.)

### Step 3: पशु का प्रकार नहीं दिखेगा
जब buyer type select करोगे, तो "पशु का प्रकार" section hide हो जाएगा (क्योंकि buyers के पास पशु नहीं होते)

### Step 4: Payment info दो

### Step 5: Submit

---

## 🔄 Existing Customer को Edit करना

### कहाँ दिखता है?

Customers list में:

```
सूची:
┌─────────────────────────────────────┐
│ राजेश कुमार  | 101 | 🐄 Farmer   │
│            [👁️] [✏️] [🗑️]         │ ← Edit button यहाँ
│            View  Edit Delete        │
└─────────────────────────────────────┘
```

### Edit करने के लिए

1. **✏️ Edit button** दबाओ
2. Form में सभी fields fill हो जाएंगे
3. कोई भी field update करो
4. "✓ अपडेट करें" दबाओ

**क्या update कर सकते हो?**
- ✅ Phone, village, payment info
- ✅ Animal type (Farmer के लिए)
- ✅ Customer type (farmer ↔ buyer convert कर सकते हो)
- ✅ Opening balance (अगर कोई mistake थी)

**क्या update नहीं कर सकते?**
- ❌ Name और Code (दोनों को edit करना technically possible है पर recommended नहीं है)

---

## 🗑️ Customer Delete करना

### ⚠️ WARNING - यह बहुत important है!

```
Delete बटन को सावधानी से use करो!
```

### Delete करने पर क्या होता है?

Clicking "🗑️" (Delete) → Warning popup आएगी:

```
⚠️ राजेश कुमार को delete करेंगे?
   सभी data/credit DELETE हो जाएगा
   और recover नहीं हो सकता।

   क्या आप सुनिश्चित हैं?

   [हाँ, Delete करो] [नहीं, रद्द करो]
```

### Permanently Delete होता है:

✅ **Customer record** - Delete
✅ **Opening balance** - Delete
✅ **सभी Deliveries** - Delete
✅ **सभी Payments** - Delete  
✅ **सभी Procurements** - Delete (अगर buyer था)
✅ **पूरी History** - DELETE!

### **कब Delete करते हो?**

केवल ये cases में:
1. गलती से add किया था (duplicate entry)
2. Customer ने business छोड़ दिया (और सभी data साथ delete करना चाहते हो)
3. पुरानी entry को clean करना है

### **Delete करने से पहले:**

1. ✅ सभी payments settle करो
2. ✅ Opening balance check करो
3. ✅ Confirm करो कि यह final है

---

## 👁️ Customer Detail देखना

Customers list में **👁️ View button** दबाओ:

```
यहाँ आपको दिखेगा:
├─ Customer की पूरी जानकारी
├─ सभी Deliveries (अगर Farmer है)
├─ सभी Payments
├─ Current Balance
├─ Transaction Ledger (History)
└─ "+ डिलीवरी जोड़ें" button
```

---

## 📊 Customers List में क्या दिखता है?

| कॉलम | क्या है |
|------|--------|
| कोड | Unique code (101, 102, SUP-001, etc.) |
| नाम | Customer का नाम |
| प्रकार | 🐄 Farmer / 🛒 Buyer / 🔄 Both |
|    | (गाय) / (भैंस) / (मिश्रित) |
| संपर्क | Phone number |
| गाँव | Village |
| कार्य | View / Edit / Delete buttons |

**Example:**

```
┌──────┬──────────┬──────────┬────────────┬─────────┬──────┐
│ कोड │   नाम    │  प्रकार │   संपर्क   │  गाँव  │ कार्य│
├──────┼──────────┼──────────┼────────────┼─────────┼──────┤
│ 101  │ राजेश   │ 🐄 Farm. │ 9876543210 │ जयपुर  │ 👁️✏️🗑│
│ 102  │ अनीता    │ 🐃 Farm. │ 9876543211 │ दिल्ली │ 👁️✏️🗑│
│ S01  │ दूध स्टोर│ 🛒 Buyer │ 9876543212 │ शहर    │ 👁️✏️🗑│
└──────┴──────────┴──────────┴────────────┴─────────┴──────┘
```

---

## 🔍 Customers खोजना

**Search bar** में ये से खोज सकते हो:

```
नाम:      "राजेश" लिखो → सभी राजेश दिखेंगे
कोड:      "101" लिखो → code 101 वाला दिखेगा
फोन:      "9876543210" → फोन नंबर से खोज
```

---

## 💡 Best Practices

### 1. Code का नाम-सही तरीका से रखो
```
✅ GOOD:
- Farmers: 101, 102, 103 (simple numbers)
- Buyers: S01, B01, W01 (starting with letter)

❌ BAD:
- RandomCode123 (confusing)
- राज123 (mixing languages in code)
```

### 2. Opening Balance सही रखो
```
✅ Positive (+500): You owe them (advance दिया)
❌ Mistake: हमेशा positive रखना (tracking wrong हो जाती है)
```

### 3. Payment Info पूरा करो
```
✅ UPI/Bank details भरो (payment के लिए useful)
❌ खाली छोड़ मत दो (payment issue होगा)
```

### 4. Village info add करो
```
✅ Proper location track करने के लिए
❌ Blank छोड़ने से location tracking fail होती है
```

---

## 📝 Examples - Different Scenarios

### Scenario 1: पहली बार Farmer add कर रहे हो

```
1. Click "नया ग्राहक जोड़ें"
2. Type: 🐄 दूध देने वाला
3. Name: राजेश कुमार
4. Code: 101 (या खाली छोड़ दो)
5. Phone: 9876543210
6. Village: जयपुर
7. Animal Type: 🐄 गाय
8. Opening Balance: 0 (नया customer)
9. Payment Info: UPI/Bank दो
10. Submit!
```

### Scenario 2: Wholesale buyer add कर रहे हो

```
1. Click "नया ग्राहक जोड़ें"
2. Type: 🛒 दूध लेने वाला ← Important!
3. Name: शहर दूध स्टोर
4. Code: W01 (Wholesale का W)
5. Phone: 9876543220
6. Village: शहर के बीच
7. Animal Type: (यह दिखेगा ही नहीं - buyer के लिए)
8. Opening Balance: 1000 (पहले से amount बकाया है)
9. Payment Info: दो
10. Submit!
```

### Scenario 3: Farmer को edit कर रहे हो (phone update)

```
1. Customers list में 👁️ दबाओ
2. पुराना phone: 9876543210
3. नया phone: 9876543999
4. "✓ अपडेट करें" दबाओ
```

---

## ✅ Verification Checklist

नया customer add करने के बाद:

- [ ] Name सही है?
- [ ] Code unique है (दूसरा customer same code नहीं रखता)?
- [ ] Phone number सही है?
- [ ] Type सही चुना (Farmer/Buyer/Both)?
- [ ] Animal type सही है (Farmer के लिए)?
- [ ] Opening balance सही है (positive/negative)?
- [ ] Payment info पूरी है?
- [ ] Customer list में दिख रहा है?

---

## 🆘 Issues & Troubleshooting

### समस्या: "नाम जरूरी है" error

**Solution**: Name field को खाली मत छोड़ो। कम से कम 1 character जरूरी है।

### समस्या: "यह कोड पहले से exists करता है"

**Solution**: 
- Code पहले से किसी दूसरे customer के पास है
- Unique code चुनो या खाली छोड़ दो (auto-generate होगा)

### समस्या: "डेयरी नहीं मिली"

**Solution**: 
- यह normally नहीं होना चाहिए
- Admin से contact करो

### समस्या: Farmers Deliveries section में नहीं दिख रहे

**Solution**:
- Check करो कि customer type "milk_provider" या "both" है
- अगर "milk_buyer" रखा है तो वह deliveries में नहीं आएगा

### समस्या: Delete के बाद सभी data चला गया

**यह expected है!** Delete करने पर सभी कुछ permanently delete हो जाता है। अगर accident था तो backup से restore करो।

---

## 🎓 Summary

### Quick Flow:

```
Customers Page
     ↓
"नया ग्राहक जोड़ें"
     ↓
Type चुनो (Farmer/Buyer/Both)
     ↓
Info भरो (Name, Phone, Village, etc.)
     ↓
Payment Details दो
     ↓
Submit
     ↓
✅ Customer added!
     ↓
अब यहाँ Deliveries/Procurements add कर सकते हो
```

### क्या होता है next?

आपके customer के हिसाब से:

- 🐄 **Farmer**: अब Deliveries add कर सकते हो
- 🛒 **Buyer**: अब Procurements add कर सकते हो
- 🔄 **Both**: दोनों add कर सकते हो

---

**तैयार हो? चलो एक नया customer add करते हैं! 🚀**

Generated: December 4, 2026
Dairy Management System: Customer Onboarding Guide
