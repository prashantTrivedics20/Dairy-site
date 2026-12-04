# Implementation Tasks: Customer-Centric Redesign with Item Tracking

## Task 1: Create ItemType Model & Routes
- Create ItemType model in `backend/src/models/ItemType.ts`
- Add routes in `backend/src/routes/itemtypes.ts`
- Endpoints: GET, POST, PATCH, DELETE
- Add indexes for performance (dairyId, name unique per dairy)
- Validation: positive price, unique names per dairy
- Status: todo

## Task 2: Create Deduction Model & Routes
- Create Deduction model in `backend/src/models/Deduction.ts`
- Add routes in `backend/src/routes/deductions.ts`
- Endpoints: GET, POST, PATCH, DELETE, PATCH/:id/verify
- Support both itemIssue and cashDeduction types
- Verification workflow (marked as false by default)
- Status: todo

## Task 3: Backend - Customer Ledger Endpoint
- Create GET `/api/customers/:id/ledger?from=YYYY-MM-DD&to=YYYY-MM-DD`
- Fetch deliveries, deductions, and payments for date range
- Calculate running balance with all three transaction types
- Group items by type for summary breakdown
- Return structured ledger data
- Status: todo

## Task 4: Register New Routes in Backend
- Add ItemType routes to `/api/itemtypes`
- Add Deduction routes to `/api/deductions`
- Add Ledger endpoint to `/api/customers/:id/ledger`
- Verify all endpoints in backend index.ts
- Test with Postman/curl
- Status: todo

## Task 5: Frontend - Item Configuration Page
- Create new page: `/dashboard/settings/items`
- Display table of ItemTypes from backend
- Add button to create new item type
- Edit and delete functionality with modals
- Form validation (name, positive price)
- Responsive design
- Status: todo

## Task 6: Frontend - Customer Detail Complete Redesign
- Rewrite CustomerDetail.tsx
- Fetch customer data
- Fetch and display deliveries section
- Fetch and display items issued section
- Fetch and display payments section
- Calculate and display running balance
- Add date range selector (1M, 2M, Custom)
- Summary cards at top (Milk, Items, Payments, Balance)
- Responsive design for mobile
- Status: todo

## Task 7: Frontend - Issue Item UI Component
- Create IssueItemModal.tsx
- Select item type from dropdown (ItemTypes from backend)
- Input for quantity
- Date picker
- Notes field (optional)
- Auto-calculate total (quantity × unit price)
- Submit and cancel buttons
- Call POST /api/deductions endpoint
- Status: todo

## Task 8: Frontend - Item Verification UI
- Add verify button on unverified items
- Confirmation dialog before verification
- Call PATCH /api/deductions/:id/verify
- Show checkmark badge for verified items
- Show warning badge for unverified items
- Status: todo

## Task 9: Frontend - Balance Calculation & Display
- Calculate running balance on frontend from ledger data
- Color code: GREEN (positive/we owe) RED (negative/they owe)
- Show in transaction table
- Display in summary cards with proper colors
- Format as currency (₹)
- Status: todo

## Task 10: Frontend - Items Section Display
- Show items in separate section with quantity tracking
- Display: Date, Item Name, Qty, Unit Price, Total
- Group items by date
- Show verification status badges
- Edit and delete buttons on each item
- Status: todo

## Task 11: Backend - Item Validation & Error Handling
- Validate itemTypeId exists when creating deduction
- Validate quantities are positive
- Validate date format
- Handle missing fields gracefully
- Return meaningful error messages in Hindi
- Status: todo

## Task 12: Backend - Multi-tenancy Verification
- Ensure all queries filter by dairyId
- Verify itemTypes belong to correct dairy
- Verify deductions link to customers in same dairy
- Prevent cross-dairy data leakage
- Status: todo

## Task 13: Frontend - Add Delivery Functionality (Move from Deliveries Page)
- Add delivery modal/form in Customer Detail
- Keep existing add delivery logic
- Call POST /api/deliveries
- Refresh ledger on success
- Status: todo

## Task 14: Frontend - Record Payment Functionality
- Add payment recording modal in Customer Detail
- Date, amount, method dropdown, reference fields
- Call POST /api/payments
- Refresh ledger on success
- Status: todo

## Task 15: Frontend - Export Ledger to CSV
- Create CSV export button in Customer Detail
- Format ledger data for Excel/Google Sheets
- Include all transactions (deliveries, items, payments)
- Include summary section
- Download file: `{CustomerName}_Ledger_{DateRange}.csv`
- Status: todo

## Task 16: Testing & Verification
- Test ItemType creation flow
- Test item issuance with quantities
- Test deduction calculation with multiple items
- Test balance calculation formula
- Test verification workflow
- Test ledger with 1-month, 2-month, custom date ranges
- Test CSV export
- Verify multi-tenancy (dairyId filtering)
- Status: todo

## Task 17: Remove Deliveries Page (If User Confirms Option B)
- Remove from navigation menu
- Remove route from frontend
- Keep route for 404 handling
- Confirm all functionality moved to Customer Detail
- Status: awaiting_user_decision

## Task 18: Documentation & Deployment
- Document new ItemType setup process
- Document deduction verification workflow
- Update API documentation
- Add user guide for item management
- Deploy changes to production
- Verify in production environment
- Status: todo

---

## Task Execution Order
1. **Backend Foundation**: Tasks 1-4 (ItemType + Deduction models + endpoints)
2. **Test Backend**: Create test items and deductions via Postman
3. **Frontend Settings**: Task 5 (Item configuration page)
4. **Customer Detail Redesign**: Tasks 6, 13-14 (Main page layout)
5. **Item Management UI**: Tasks 7-8 (Add/verify items)
6. **Display Logic**: Tasks 9-10 (Balance calculation and display)
7. **Backend Safety**: Tasks 11-12 (Validation and multi-tenancy)
8. **Export**: Task 15 (CSV export)
9. **Testing**: Task 16 (Comprehensive testing)
10. **Cleanup**: Task 17 (Remove Deliveries page - after user decision)
11. **Deploy**: Task 18 (Documentation and production deployment)

---

## Success Criteria Checklist
- [ ] ItemTypes can be configured (add/edit/delete)
- [ ] Items can be issued to customers with quantities
- [ ] Customer ledger shows complete transaction history
- [ ] Running balance calculated correctly
- [ ] Items display with quantity information
- [ ] Deductions tracked with verification status
- [ ] Balance shows in GREEN (we owe) or RED (they owe)
- [ ] Verification workflow prevents errors
- [ ] Ledger can be exported for records
- [ ] All transactions visible in one customer account page
- [ ] No "Deliveries" page (consolidated into Customer Detail)
- [ ] Multi-tenancy verified (no cross-dairy data leakage)
