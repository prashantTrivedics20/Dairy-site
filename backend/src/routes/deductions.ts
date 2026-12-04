import { Router, Response } from 'express'
import { Deduction } from '../models/Deduction'
import { ItemType } from '../models/ItemType'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/deductions?customerId=...&from=...&to=...
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, from, to } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (customerId) filter.customerId = customerId
    if (from || to) {
      filter.date = {}
      if (from) (filter.date as any).$gte = from
      if (to) (filter.date as any).$lte = to
    }

    const list = await Deduction.find(filter).sort({ date: -1 }).populate('itemTypeId')
    res.json(list)
  } catch (err) {
    console.error('GET /deductions error:', err)
    res.status(500).json({ error: 'कटौती load नहीं हुई।' })
  }
})

// GET /api/deductions/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deduction = await Deduction.findOne({
      _id: req.params.id,
      dairyId: req.dairyId,
    }).populate('itemTypeId')

    if (!deduction) {
      res.status(404).json({ error: 'कटौती नहीं मिली।' })
      return
    }
    res.json(deduction)
  } catch {
    res.status(500).json({ error: 'कटौती load नहीं हुई।' })
  }
})

// POST /api/deductions - Add new deduction (item or cash)
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, date, deductionType, itemTypeId, quantity, unitPrice, amount, notes } =
      req.body

    // Validation
    if (!customerId || !date || !deductionType) {
      res.status(400).json({ error: 'ग्राहक, तारीख और प्रकार जरूरी हैं।' })
      return
    }

    if (!['itemIssue', 'cashDeduction'].includes(deductionType)) {
      res.status(400).json({ error: 'अमान्य कटौती प्रकार।' })
      return
    }

    // Verify customer exists in this dairy
    const customer = await Customer.findOne({ _id: customerId, dairyId: req.dairyId })
    if (!customer) {
      res.status(404).json({ error: 'ग्राहक नहीं मिला।' })
      return
    }

    // Handle item issue
    if (deductionType === 'itemIssue') {
      if (!itemTypeId || !quantity || !unitPrice) {
        res.status(400).json({ error: 'वस्तु, मात्रा और दर जरूरी हैं।' })
        return
      }

      if (quantity <= 0 || unitPrice <= 0) {
        res.status(400).json({ error: 'मात्रा और दर सकारात्मक होनी चाहिए।' })
        return
      }

      // Verify item type exists in this dairy
      const itemType = await ItemType.findOne({ _id: itemTypeId, dairyId: req.dairyId })
      if (!itemType) {
        res.status(404).json({ error: 'वस्तु प्रकार नहीं मिला।' })
        return
      }

      // Create deduction
      const deduction = await Deduction.create({
        dairyId: req.dairyId,
        customerId,
        date,
        deductionType: 'itemIssue',
        itemTypeId,
        quantity: parseFloat(quantity),
        unitPrice: parseFloat(unitPrice),
        totalAmount: parseFloat(quantity) * parseFloat(unitPrice),
        notes: notes || '',
        verified: false,
      })

      res.status(201).json(deduction)
      return
    }

    // Handle cash deduction
    if (deductionType === 'cashDeduction') {
      if (!amount || amount <= 0) {
        res.status(400).json({ error: 'राशि सकारात्मक होनी चाहिए।' })
        return
      }

      const deduction = await Deduction.create({
        dairyId: req.dairyId,
        customerId,
        date,
        deductionType: 'cashDeduction',
        amount: parseFloat(amount),
        notes: notes || '',
        verified: false,
      })

      res.status(201).json(deduction)
      return
    }
  } catch (err) {
    console.error('POST /deductions error:', err)
    res.status(500).json({ error: 'कटौती add नहीं हुई।' })
  }
})

// PATCH /api/deductions/:id - Update deduction
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { quantity, unitPrice, amount, notes } = req.body

    // Validation
    if (quantity !== undefined && quantity <= 0) {
      res.status(400).json({ error: 'मात्रा सकारात्मक होनी चाहिए।' })
      return
    }

    if (unitPrice !== undefined && unitPrice <= 0) {
      res.status(400).json({ error: 'दर सकारात्मक होनी चाहिए।' })
      return
    }

    if (amount !== undefined && amount <= 0) {
      res.status(400).json({ error: 'राशि सकारात्मक होनी चाहिए।' })
      return
    }

    // Find existing deduction
    const existing = await Deduction.findOne({ _id: req.params.id, dairyId: req.dairyId })
    if (!existing) {
      res.status(404).json({ error: 'कटौती नहीं मिली।' })
      return
    }

    // Update fields
    const updates: any = {}
    if (quantity !== undefined) updates.quantity = parseFloat(quantity)
    if (unitPrice !== undefined) updates.unitPrice = parseFloat(unitPrice)
    if (amount !== undefined) updates.amount = parseFloat(amount)
    if (notes !== undefined) updates.notes = notes

    // Recalculate totalAmount for item issues
    if (existing.deductionType === 'itemIssue' && (quantity !== undefined || unitPrice !== undefined)) {
      const qty = quantity !== undefined ? parseFloat(quantity) : (existing.quantity || 0)
      const price = unitPrice !== undefined ? parseFloat(unitPrice) : (existing.unitPrice || 0)
      updates.totalAmount = qty * price
    }

    updates.updatedAt = new Date()

    const deduction = await Deduction.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      updates,
      { new: true }
    )

    res.json(deduction)
  } catch (err) {
    console.error('PATCH /deductions error:', err)
    res.status(500).json({ error: 'अपडेट नहीं हुआ।' })
  }
})

// PATCH /api/deductions/:id/verify - Verify deduction
router.patch('/:id/verify', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deduction = await Deduction.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        verified: true,
        verifiedBy: req.userId,
        verifiedAt: new Date(),
        updatedAt: new Date(),
      },
      { new: true }
    )

    if (!deduction) {
      res.status(404).json({ error: 'कटौती नहीं मिली।' })
      return
    }

    res.json(deduction)
  } catch (err) {
    console.error('PATCH /deductions/:id/verify error:', err)
    res.status(500).json({ error: 'सत्यापन नहीं हुआ।' })
  }
})

// DELETE /api/deductions/:id
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deduction = await Deduction.findOneAndDelete({
      _id: req.params.id,
      dairyId: req.dairyId,
    })

    if (!deduction) {
      res.status(404).json({ error: 'कटौती नहीं मिली।' })
      return
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /deductions error:', err)
    res.status(500).json({ error: 'Delete नहीं हुआ।' })
  }
})

export default router
