import { Router, Response } from 'express'
import { Customer } from '../models/Customer'
import { MilkProcurement } from '../models/MilkProcurement'
import { ProcurementPayment } from '../models/ProcurementPayment'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/suppliers - Get all milk buyer/supplier customers
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { active } = req.query
    const filter: Record<string, unknown> = {
      dairyId: req.dairyId,
      $or: [
        { customerType: 'milk_buyer' },
        { customerType: 'both' }
      ]
    }

    if (active !== undefined) {
      filter.active = active === 'true'
    }

    const suppliers = await Customer.find(filter)
      .select('name code phone village procurementSettings active')
      .sort({ name: 1 })

    res.json(suppliers)
  } catch (err) {
    console.error('GET /suppliers error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता list load नहीं हुई।' })
  }
})

// GET /api/suppliers/:id - Get supplier details
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const supplier = await Customer.findOne({
      _id: req.params.id,
      dairyId: req.dairyId,
      $or: [
        { customerType: 'milk_buyer' },
        { customerType: 'both' }
      ]
    })

    if (!supplier) {
      res.status(404).json({ error: 'आपूर्तिकर्ता नहीं मिला।' })
      return
    }

    res.json(supplier)
  } catch (err) {
    console.error('GET /suppliers/:id error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता details load नहीं हुई।' })
  }
})

// GET /api/suppliers/:id/balance - Calculate supplier balance (how much we owe them)
router.get('/:id/balance', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const supplierId = req.params.id

    // Verify supplier exists
    const supplier = await Customer.findOne({
      _id: supplierId,
      dairyId: req.dairyId,
      $or: [
        { customerType: 'milk_buyer' },
        { customerType: 'both' }
      ]
    })

    if (!supplier) {
      res.status(404).json({ error: 'आपूर्तिकर्ता नहीं मिला।' })
      return
    }

    // Get all procurements for this supplier
    const procurements = await MilkProcurement.find({
      supplierId,
      dairyId: req.dairyId
    })

    // Get all payments to this supplier
    const payments = await ProcurementPayment.find({
      supplierId,
      dairyId: req.dairyId
    })

    // Calculate totals in paise
    let totalProcured = 0
    procurements.forEach((p: any) => {
      totalProcured += p.amount
    })

    let totalPaid = 0
    payments.forEach((p: any) => {
      totalPaid += p.amount
    })

    // Balance = opening balance + totalProcured - totalPaid
    // Positive = we owe them (advance/credit)
    // Negative = they owe us (bakaya)
    const balance = supplier.openingBalance + totalProcured - totalPaid

    res.json({
      supplierId,
      name: supplier.name,
      code: supplier.code,
      openingBalance: supplier.openingBalance,
      totalProcured,
      totalPaid,
      balance, // Current balance in paise
      balanceInRupees: (balance / 100).toFixed(2),
    })
  } catch (err) {
    console.error('GET /suppliers/:id/balance error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता balance calculate नहीं हुआ।' })
  }
})

// GET /api/suppliers/:id/ledger - Get supplier ledger (all procurements + payments)
router.get('/:id/ledger', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate } = req.query
    const supplierId = req.params.id

    // Verify supplier exists
    const supplier = await Customer.findOne({
      _id: supplierId,
      dairyId: req.dairyId,
      $or: [
        { customerType: 'milk_buyer' },
        { customerType: 'both' }
      ]
    })

    if (!supplier) {
      res.status(404).json({ error: 'आपूर्तिकर्ता नहीं मिला।' })
      return
    }

    // Build date filter
    const dateFilter: Record<string, any> = {}
    if (startDate) {
      dateFilter.$gte = startDate
    }
    if (endDate) {
      dateFilter.$lte = endDate
    }

    // Get procurements
    const procurementFilter: Record<string, any> = { supplierId, dairyId: req.dairyId }
    if (Object.keys(dateFilter).length > 0) {
      // For string date field, convert filter
      if (startDate || endDate) {
        // This is approximate - ideally would do YYYY-MM-DD comparison
        // For now, fetch all and filter in app
      }
    }

    const procurements = await MilkProcurement.find(procurementFilter)
      .sort({ date: -1 })

    // Get payments
    const paymentFilter: Record<string, any> = { supplierId, dairyId: req.dairyId }
    if (Object.keys(dateFilter).length > 0) {
      paymentFilter.date = dateFilter
    }

    const payments = await ProcurementPayment.find(paymentFilter)
      .sort({ date: -1 })

    // Build ledger combining both
    const ledger = []

    // Add opening balance
    if (supplier.openingBalance !== 0) {
      ledger.push({
        type: 'opening_balance',
        date: null,
        description: 'Opening Balance',
        debit: supplier.openingBalance > 0 ? supplier.openingBalance : 0,
        credit: supplier.openingBalance < 0 ? Math.abs(supplier.openingBalance) : 0,
        balance: supplier.openingBalance,
      })
    }

    // Add transactions
    let runningBalance = supplier.openingBalance
    const transactions: any[] = []

    // Add procurements (we owe them)
    procurements.forEach((p: any) => {
      transactions.push({
        date: p.date,
        type: 'procurement',
        id: p._id,
        description: `${p.quantity}L दूध (${p.milkType === 'cow' ? 'गाय' : 'भैंस'})`,
        debit: p.amount,
        credit: 0,
        item: p,
      })
    })

    // Add payments (reduces what we owe)
    payments.forEach((p: any) => {
      transactions.push({
        date: p.date.toISOString().split('T')[0],
        type: 'payment',
        id: p._id,
        description: `भुगतान (${p.method})`,
        debit: 0,
        credit: p.amount,
        item: p,
      })
    })

    // Sort by date
    transactions.sort((a, b) => {
      if (a.date === b.date) return 0
      return a.date < b.date ? -1 : 1
    })

    // Calculate running balance
    transactions.forEach((t: any) => {
      runningBalance += (t.debit - t.credit)
      ledger.push({
        ...t,
        balance: runningBalance,
      })
    })

    res.json({
      supplier: {
        id: supplier._id,
        name: supplier.name,
        code: supplier.code,
      },
      openingBalance: supplier.openingBalance,
      ledger,
      currentBalance: runningBalance,
    })
  } catch (err) {
    console.error('GET /suppliers/:id/ledger error:', err)
    res.status(500).json({ error: 'आपूर्तिकर्ता ledger load नहीं हुआ।' })
  }
})

export default router
