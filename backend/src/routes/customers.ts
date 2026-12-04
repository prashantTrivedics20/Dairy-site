import { Router, Response } from 'express'
import { Customer } from '../models/Customer'
import { Dairy } from '../models/Dairy'
import { Delivery } from '../models/Delivery'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/customers/with-milk-data - Get customers with their milk delivered (for dashboard)
router.get('/with-milk-data/list', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairyId = req.dairyId
    
    if (!dairyId) {
      res.status(400).json({ error: 'Dairy ID not found' })
      return
    }

    // Get all active customers
    const customers = await Customer.find({ dairyId, active: true }).lean()

    // For each customer, calculate their total milk delivered (last 30 days)
    const thirtyDaysAgo = new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000)
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0]
    const toDate = new Date().toISOString().split('T')[0]

    const customersWithData = await Promise.all(
      customers.map(async (customer: any) => {
        const deliveries = await Delivery.find({
          customerId: customer._id,
          dairyId,
          date: { $gte: fromDate, $lte: toDate },
        }).lean()

        let totalMilk = 0
        deliveries.forEach((d: any) => {
          if (d.morning?.quantity) totalMilk += d.morning.quantity
          if (d.evening?.quantity) totalMilk += d.evening.quantity
        })

        return {
          _id: customer._id,
          name: customer.name,
          phone: customer.phone,
          code: customer.code,
          village: customer.village,
          totalMilk: parseFloat(totalMilk.toFixed(2)),
          active: customer.active,
        }
      })
    )

    res.json(customersWithData)
  } catch (err) {
    console.error('GET /customers/with-milk-data error:', err)
    res.status(500).json({ error: 'ग्राहक load नहीं हुए।' })
  }
})

// GET /api/customers
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const dairyId = req.dairyId
    
    if (!dairyId) {
      res.status(400).json({ error: 'Dairy ID not found' })
      return
    }
    
    const filter: Record<string, unknown> = { dairyId }
    if (req.query.active !== undefined) filter.active = req.query.active === 'true'
    const list = await Customer.find(filter).sort({ name: 1 })
    
    // Transform: divide money fields by 100 for display
    const transformed = list.map((c: any) => ({
      ...c.toObject(),
      openingBalance: (c.openingBalance || 0) / 100,
    }))
    
    res.json(transformed)
  } catch {
    res.status(500).json({ error: 'ग्राहक load नहीं हुए।' })
  }
})

// GET /api/customers/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const c = await Customer.findOne({ _id: req.params.id, dairyId: req.dairyId })
    if (!c) { res.status(404).json({ error: 'ग्राहक नहीं मिला।' }); return }
    
    // Transform: divide money fields by 100 for display
    const transformed = {
      ...c.toObject(),
      openingBalance: (c.openingBalance || 0) / 100,
    }
    
    res.json(transformed)
  } catch {
    res.status(500).json({ error: 'load नहीं हुआ।' })
  }
})

// POST /api/customers - Add new customer
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { 
      name, 
      code,
      phone, 
      village,
      animalType,
      customerType,
      openingBalance,
      upiId,
      bankName,
      accountNumber,
      ifsc,
    } = req.body
    
    if (!name?.trim()) { 
      res.status(400).json({ error: 'नाम जरूरी है।' }); 
      return 
    }

    const dairy = await Dairy.findById(req.dairyId)
    if (!dairy) { 
      res.status(404).json({ error: 'डेयरी नहीं मिली।' }); 
      return 
    }

    // Use provided code or generate unique code for customer within this dairy
    let finalCode = code
    if (!finalCode || !finalCode.trim()) {
      const count = await Customer.countDocuments({ dairyId: req.dairyId })
      finalCode = `C${String(count + 1).padStart(4, '0')}`
    }

    // Check if code already exists in this dairy
    const existingCode = await Customer.findOne({ dairyId: req.dairyId, code: finalCode })
    if (existingCode) {
      res.status(400).json({ error: 'यह कोड पहले से exists करता है।' })
      return
    }

    const c = await Customer.create({
      dairyId:       req.dairyId,
      name:          name.trim(),
      code:          finalCode,
      phone:         phone || '',
      village:       village || '',
      animalType:    animalType || 'cow',
      customerType:  customerType || 'milk_provider',
      openingBalance: openingBalance ? Math.round(openingBalance) : 0,
      upiId:         upiId || '',
      bankName:      bankName || '',
      accountNumber: accountNumber || '',
      ifsc:          ifsc || '',
      active:        true,
      createdBy:     req.userId,
    })
    res.status(201).json(c)
  } catch (err) {
    console.error('Customer create error:', err)
    res.status(500).json({ error: 'ग्राहक add नहीं हुआ।' })
  }
})

// PATCH /api/customers/:id - Update customer
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { 
      name, 
      phone, 
      village,
      animalType,
      customerType,
      openingBalance,
      upiId,
      bankName,
      accountNumber,
      ifsc,
    } = req.body
    
    const c = await Customer.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      { 
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(village !== undefined && { village }),
        ...(animalType && { animalType }),
        ...(customerType && { customerType }),
        ...(openingBalance !== undefined && { openingBalance: Math.round(openingBalance) }),
        ...(upiId !== undefined && { upiId }),
        ...(bankName !== undefined && { bankName }),
        ...(accountNumber !== undefined && { accountNumber }),
        ...(ifsc !== undefined && { ifsc }),
      },
      { new: true }
    )
    if (!c) { res.status(404).json({ error: 'ग्राहक नहीं मिला।' }); return }
    res.json(c)
  } catch (err) {
    console.error('Customer update error:', err)
    res.status(500).json({ error: 'अपडेट नहीं हुआ।' })
  }
})

// DELETE /api/customers/:id - Hard delete (removes all data including deliveries, payments)
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // First, delete all related data
    const customerId = req.params.id
    
    // Delete all deliveries for this customer
    await Delivery.deleteMany({ customerId, dairyId: req.dairyId })
    
    // Delete all payments for this customer
    const Payment = require('../models/Payment').Payment
    await Payment.deleteMany({ customerId, dairyId: req.dairyId })
    
    // Delete all procurements for this supplier
    const MilkProcurement = require('../models/MilkProcurement').MilkProcurement
    await MilkProcurement.deleteMany({ supplierId: customerId, dairyId: req.dairyId })
    
    // Delete all procurement payments for this supplier
    const ProcurementPayment = require('../models/ProcurementPayment').ProcurementPayment
    await ProcurementPayment.deleteMany({ supplierId: customerId, dairyId: req.dairyId })
    
    // Finally, delete the customer
    const c = await Customer.findOneAndDelete({ _id: customerId, dairyId: req.dairyId })
    if (!c) { res.status(404).json({ error: 'ग्राहक नहीं मिला।' }); return }
    res.json({ ok: true })
  } catch (err) {
    console.error('Customer delete error:', err)
    res.status(500).json({ error: 'Delete नहीं हुआ।' })
  }
})

export default router
