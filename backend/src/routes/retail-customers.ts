import { Router, Response } from 'express'
import { RetailCustomer } from '../models/RetailCustomer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/retail-customers - List all retail customers
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customers = await RetailCustomer.find({ dairyId: req.dairyId })
      .sort({ name: 1 })
    res.json(customers)
  } catch (err) {
    console.error('GET /retail-customers error:', err)
    res.status(500).json({ error: 'खुदरा ग्राहक load नहीं हुए।' })
  }
})

// GET /api/retail-customers/:id - Get retail customer details
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await RetailCustomer.findOne({
      _id: req.params.id,
      dairyId: req.dairyId
    })
    if (!customer) {
      res.status(404).json({ error: 'खुदरा ग्राहक नहीं मिला।' })
      return
    }
    res.json(customer)
  } catch (err) {
    console.error('GET /retail-customers/:id error:', err)
    res.status(500).json({ error: 'खुदरा ग्राहक load नहीं हुआ।' })
  }
})

// POST /api/retail-customers - Create retail customer
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      name,
      phone,
      village,
      address,
      openingBalance,
      ratePerLiter,
      autoDelivery,
    } = req.body

    if (!name?.trim()) {
      res.status(400).json({ error: 'नाम जरूरी है।' })
      return
    }

    const customer = await RetailCustomer.create({
      dairyId: req.dairyId,
      name: name.trim(),
      phone: phone || '',
      village: village || '',
      address: address || '',
      openingBalance: openingBalance ? Math.round(openingBalance) : 0,
      ratePerLiter: ratePerLiter ? Math.round(ratePerLiter) : 0,
      autoDelivery: autoDelivery || {
        enabled: false,
        quantity: 0,
        milkType: 'cow',
        daysPerWeek: [],
      },
      active: true,
      createdBy: req.userId,
    })

    res.status(201).json(customer)
  } catch (err) {
    console.error('POST /retail-customers error:', err)
    res.status(500).json({ error: 'खुदरा ग्राहक add नहीं हुआ।' })
  }
})

// PATCH /api/retail-customers/:id - Update retail customer
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      name,
      phone,
      village,
      address,
      openingBalance,
      ratePerLiter,
      autoDelivery,
    } = req.body

    const customer = await RetailCustomer.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(village !== undefined && { village }),
        ...(address !== undefined && { address }),
        ...(openingBalance !== undefined && { openingBalance: Math.round(openingBalance) }),
        ...(ratePerLiter !== undefined && { ratePerLiter: Math.round(ratePerLiter) }),
        ...(autoDelivery && { autoDelivery }),
      },
      { new: true }
    )

    if (!customer) {
      res.status(404).json({ error: 'खुदरा ग्राहक नहीं मिला।' })
      return
    }

    res.json(customer)
  } catch (err) {
    console.error('PATCH /retail-customers/:id error:', err)
    res.status(500).json({ error: 'खुदरा ग्राहक update नहीं हुआ।' })
  }
})

// DELETE /api/retail-customers/:id - Delete retail customer
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const RetailSale = require('../models/RetailSale').RetailSale
    const RetailPayment = require('../models/RetailPayment').RetailPayment

    const customerId = req.params.id

    // Delete all sales for this customer
    await RetailSale.deleteMany({ retailCustomerId: customerId, dairyId: req.dairyId })

    // Delete all payments for this customer
    await RetailPayment.deleteMany({ retailCustomerId: customerId, dairyId: req.dairyId })

    // Delete the customer
    const customer = await RetailCustomer.findOneAndDelete({
      _id: customerId,
      dairyId: req.dairyId
    })

    if (!customer) {
      res.status(404).json({ error: 'खुदरा ग्राहक नहीं मिला।' })
      return
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /retail-customers/:id error:', err)
    res.status(500).json({ error: 'खुदरा ग्राहक delete नहीं हुआ।' })
  }
})

export default router
