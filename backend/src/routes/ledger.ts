import { Router, Response } from 'express'
import { Customer } from '../models/Customer'
import { Delivery } from '../models/Delivery'
import { Deduction } from '../models/Deduction'
import { Payment } from '../models/Payment'
import { ItemType } from '../models/ItemType'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { tenancyMiddleware } from '../middleware/tenancy'

const router = Router()
router.use(authMiddleware, tenancyMiddleware)

// GET /api/customers/:id/ledger?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/:customerId/ledger', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId } = req.params
    let { from, to } = req.query

    // Validate customer exists in this dairy
    const customer = await Customer.findOne({ _id: customerId, dairyId: req.dairyId })
    if (!customer) {
      res.status(404).json({ error: 'ग्राहक नहीं मिला।' })
      return
    }

    // Default to last 1 month if dates not provided
    let fromDate = from as string
    let toDate = to as string
    
    if (!fromDate || !toDate) {
      const now = new Date()
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      toDate = now.toISOString().split('T')[0]
      fromDate = thirtyDaysAgo.toISOString().split('T')[0]
    }

    // Fetch all transactions for this customer in date range
    const [deliveries, deductions, payments] = await Promise.all([
      Delivery.find({
        customerId: customerId,
        dairyId: req.dairyId,
        date: { $gte: fromDate, $lte: toDate },
      }).sort({ date: 1 }),

      Deduction.find({
        customerId: customerId,
        dairyId: req.dairyId,
        date: { $gte: fromDate, $lte: toDate },
      })
        .populate({
          path: 'itemTypeId',
          select: 'name unitPrice',
        })
        .sort({ date: 1 }),

      Payment.find({
        customerId: customerId,
        dairyId: req.dairyId,
        date: { $gte: new Date(fromDate), $lte: new Date(toDate + 'T23:59:59.999Z') },
      }).sort({ date: 1 }),
    ])

    // Build transaction array grouped by date
    const transactionMap = new Map<string, any>()

    // Add deliveries
    deliveries.forEach((d) => {
      if (!transactionMap.has(d.date)) {
        transactionMap.set(d.date, {
          date: d.date,
          transactions: [],
        })
      }

      // New structure: direct quantity and rate fields
      const amount = (d.quantity || 0) * (d.rate || 0)

      transactionMap.get(d.date)!.transactions.push({
        type: 'delivery',
        deliveryId: (d as any)._id,
        quantity: d.quantity || 0,
        rate: d.rate || 0,
        shift: d.shift || 'other',
        totalAmount: amount,
      })
    })

    // Add deductions
    deductions.forEach((dec) => {
      if (!transactionMap.has(dec.date)) {
        transactionMap.set(dec.date, {
          date: dec.date,
          transactions: [],
        })
      }

      if (dec.deductionType === 'itemIssue') {
        transactionMap.get(dec.date)!.transactions.push({
          type: 'itemIssue',
          deductionId: (dec as any)._id,
          itemName: (dec.itemTypeId as any)?.name || `Unknown Item (${dec.itemTypeId})`,
          quantity: dec.quantity || 0,
          unitPrice: dec.unitPrice || 0,
          totalAmount: dec.totalAmount || ((dec.quantity || 0) * (dec.unitPrice || 0)),
          verified: dec.verified,
          notes: dec.notes,
        })
      } else {
        transactionMap.get(dec.date)!.transactions.push({
          type: 'cashDeduction',
          deductionId: (dec as any)._id,
          amount: dec.amount || 0,
          verified: dec.verified,
          notes: dec.notes,
        })
      }
    })

      payments.forEach((p) => {
        const paymentDate = p.date.toISOString().split('T')[0]
        if (!transactionMap.has(paymentDate)) {
          transactionMap.set(paymentDate, {
            date: paymentDate,
            transactions: [],
          })
        }

        transactionMap.get(paymentDate)!.transactions.push({
          type: 'payment',
          paymentId: p._id,
          amount: p.amount / 100, // Convert from paise to rupees
          method: p.method,
          reference: p.reference,
        })
      })

    // Calculate running balance and summaries
    let runningBalance = customer.openingBalance || 0
    const transactions = Array.from(transactionMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((dayTx) => {
        // Calculate totals for this day
        let dailyDelivery = 0
        let dailyDeductions = 0
        let dailyPayments = 0
        let dailyMilk = 0

        dayTx.transactions.forEach((tx: any) => {
          if (tx.type === 'delivery') {
            dailyDelivery += tx.totalAmount
            dailyMilk += tx.quantity || 0
          } else if (tx.type === 'itemIssue') {
            dailyDeductions += tx.totalAmount
          } else if (tx.type === 'cashDeduction') {
            dailyDeductions += tx.amount
          } else if (tx.type === 'payment') {
            dailyPayments += tx.amount
          }
        })

        runningBalance += dailyDelivery - dailyDeductions - dailyPayments

        return {
          date: dayTx.date,
          transactions: dayTx.transactions,
          dailyDelivery,
          dailyDeductions,
          dailyPayments,
          dailyMilk,
          runningBalance,
        }
      })

    // Calculate summaries
    let totalMilk = 0
    let totalDeliveryAmount = 0
    let totalDeductionsAmount = 0
    let totalPaymentsAmount = 0
    const itemsBreakdown: Record<string, any> = {}

    transactions.forEach((day) => {
      totalMilk += day.dailyMilk
      totalDeliveryAmount += day.dailyDelivery
      totalDeductionsAmount += day.dailyDeductions
      totalPaymentsAmount += day.dailyPayments

      // Build items breakdown
      day.transactions.forEach((tx: any) => {
        if (tx.type === 'itemIssue') {
          if (!itemsBreakdown[tx.itemName]) {
            itemsBreakdown[tx.itemName] = { quantity: 0, amount: 0 }
          }
          itemsBreakdown[tx.itemName].quantity += tx.quantity
          itemsBreakdown[tx.itemName].amount += tx.totalAmount
        }
      })
    })

    const outstandingBalance = totalDeliveryAmount - totalDeductionsAmount - totalPaymentsAmount

    res.json({
      customer: {
        _id: (customer as any)._id,
        name: customer.name,
        code: customer.code,
        phone: customer.phone,
        village: customer.village,
      },
      dateRange: { from: fromDate, to: toDate },
      openingBalance: customer.openingBalance || 0,
      transactions,
      summary: {
        totalMilk: parseFloat(totalMilk.toFixed(2)),
        totalMilkAmount: parseFloat(totalDeliveryAmount.toFixed(2)),
        totalItemsIssued: parseFloat(totalDeductionsAmount.toFixed(2)),
        itemsBreakdown,
        totalPayments: parseFloat(totalPaymentsAmount.toFixed(2)),
        outstandingBalance: parseFloat(outstandingBalance.toFixed(2)),
      },
    })
  } catch (err) {
    console.error('GET /customers/:id/ledger error:', err)
    res.status(500).json({ error: 'खाता load नहीं हुआ।' })
  }
})

export default router
