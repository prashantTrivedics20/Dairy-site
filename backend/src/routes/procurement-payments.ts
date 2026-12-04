import { Router, Response } from 'express'
import { ProcurementPayment } from '../models/ProcurementPayment'
import { MilkProcurement } from '../models/MilkProcurement'
import { Customer } from '../models/Customer'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/procurement-payments - Get payment history to suppliers
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { supplierId, startDate, endDate } = req.query
    const filter: Record<string, unknown> = { dairyId: req.dairyId }

    if (supplierId) filter.supplierId = supplierId

    // Handle date range
    if (startDate || endDate) {
      filter.date = {}
      if (startDate) (filter.date as any).$gte = new Date(startDate as string)
      if (endDate) (filter.date as any).$lte = new Date(endDate as string)
    }

    const payments = await ProcurementPayment.find(filter)
      .populate('supplierId', 'name code')
      .sort({ date: -1 })

    res.json(payments)
  } catch (err) {
    console.error('GET /procurement-payments error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता भुगतान load नहीं हुए।' })
  }
})

// GET /api/procurement-payments/:id - Get single payment to supplier
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await ProcurementPayment.findOne({ _id: req.params.id, dairyId: req.dairyId })
      .populate('supplierId', 'name code')
      .populate('procurementIds')

    if (!payment) {
      res.status(404).json({ error: 'आपूर्तिकर्ता भुगतान नहीं मिला।' })
      return
    }
    res.json(payment)
  } catch {
    res.status(500).json({ error: 'आपूर्तिकर्ता भुगतान load नहीं हुआ।' })
  }
})

// POST /api/procurement-payments - Record payment to supplier
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { supplierId, amount, date, method, reference, notes, procurementIds } = req.body

    if (!supplierId || !amount) {
      res.status(400).json({ error: 'आपूर्तिकर्ता और राशि जरूरी हैं।' })
      return
    }

    // Verify supplier exists in this dairy
    const supplier = await Customer.findOne({ _id: supplierId, dairyId: req.dairyId })
    if (!supplier) {
      res.status(404).json({ error: 'आपूर्तिकर्ता नहीं मिला।' })
      return
    }

    if (supplier.customerType !== 'milk_buyer' && supplier.customerType !== 'both') {
      res.status(400).json({ error: 'यह ग्राहक दूध विक्रेता नहीं है।' })
      return
    }

    // Create payment record
    const payment = await ProcurementPayment.create({
      ownerId: req.userId,
      dairyId: req.dairyId,
      supplierId,
      date: date ? new Date(date) : new Date(),
      amount: Math.round(parseFloat(amount) * 100), // Convert to paise
      method: method || 'cash',
      reference: reference || '',
      notes: notes || '',
      procurementIds: procurementIds || [],
      status: 'recorded',
    })

    // If procurementIds provided, mark those procurements as paid
    if (procurementIds && procurementIds.length > 0) {
      await MilkProcurement.updateMany(
        { _id: { $in: procurementIds }, dairyId: req.dairyId },
        { status: 'paid' }
      )
    }

    const result = await payment.populate('supplierId', 'name code')
    res.status(201).json(result)
  } catch (err) {
    console.error('POST /procurement-payments error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता भुगतान record नहीं हुआ।' })
  }
})

// PATCH /api/procurement-payments/:id - Update payment to supplier
router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, method, reference, notes, status } = req.body

    const payment = await ProcurementPayment.findOneAndUpdate(
      { _id: req.params.id, dairyId: req.dairyId },
      {
        ...(amount && { amount: Math.round(parseFloat(amount) * 100) }),
        ...(method && { method }),
        ...(reference !== undefined && { reference }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
      },
      { new: true }
    ).populate('supplierId', 'name code')

    if (!payment) {
      res.status(404).json({ error: 'आपूर्तिकर्ता भुगतान नहीं मिला।' })
      return
    }

    res.json(payment)
  } catch (err) {
    console.error('PATCH /procurement-payments error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता भुगतान update नहीं हुआ।' })
  }
})

// DELETE /api/procurement-payments/:id - Delete payment to supplier
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await ProcurementPayment.findOneAndDelete({ _id: req.params.id, dairyId: req.dairyId })

    if (!payment) {
      res.status(404).json({ error: 'आपूर्तिकर्ता भुगतान नहीं मिला।' })
      return
    }

    // Revert procurement status to recorded if they were marked as paid
    if (payment.procurementIds && payment.procurementIds.length > 0) {
      await MilkProcurement.updateMany(
        { _id: { $in: payment.procurementIds } },
        { status: 'recorded' }
      )
    }

    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /procurement-payments error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता भुगतान delete नहीं हुआ।' })
  }
})

export default router
