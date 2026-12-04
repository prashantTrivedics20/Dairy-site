import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ArrowLeft } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function RetailCustomerDetail() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [dateRange, setDateRange] = useState('1month')
  const [showAddSale, setShowAddSale] = useState(false)
  const [showRecordPayment, setShowRecordPayment] = useState(false)

  const [newSale, setNewSale] = useState({
    date: new Date().toISOString().split('T')[0],
    quantity: '',
    ratePerLiter: '',
    milkType: 'cow',
    notes: '',
  })

  const [newPayment, setNewPayment] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    method: 'cash',
  })

  // Fetch customer details
  const { data: customer, isLoading } = useQuery({
    queryKey: ['retail-customer', id],
    queryFn: async () => {
      const res = await api.get(`/retail-customers/${id}`)
      return res.data
    },
  })

  // Fetch sales with date range
  const { data: sales = [] } = useQuery({
    queryKey: ['retail-sales', id, dateRange],
    queryFn: async () => {
      const to = new Date()
      const from = new Date()
      
      if (dateRange === '1month') from.setDate(from.getDate() - 30)
      else if (dateRange === '2months') from.setDate(from.getDate() - 60)
      else from.setDate(from.getDate() - 30)
      
      const range = {
        from: from.toISOString().split('T')[0],
        to: to.toISOString().split('T')[0],
      }

      const res = await api.get(`/retail-sales?retailCustomerId=${id}&startDate=${range.from}&endDate=${range.to}`)
      return res.data
    },
  })

  // Fetch payments with date range
  const { data: payments = [] } = useQuery({
    queryKey: ['retail-payments', id, dateRange],
    queryFn: async () => {
      const to = new Date()
      const from = new Date()
      
      if (dateRange === '1month') from.setDate(from.getDate() - 30)
      else if (dateRange === '2months') from.setDate(from.getDate() - 60)
      else from.setDate(from.getDate() - 30)
      
      const range = {
        from: from.toISOString().split('T')[0],
        to: to.toISOString().split('T')[0],
      }

      const res = await api.get(`/retail-payments?retailCustomerId=${id}&startDate=${range.from}&endDate=${range.to}`)
      return res.data
    },
  })

  // Add sale mutation
  const addSaleMutation = useMutation({
    mutationFn: (data: any) =>
      api.post('/retail-sales', {
        retailCustomerId: id,
        date: data.date,
        quantity: parseFloat(data.quantity),
        ratePerLiter: parseFloat(data.ratePerLiter),
        milkType: data.milkType,
        notes: data.notes,
      }),
    onSuccess: () => {
      showToast('success', t('retail.sale_recorded'))
      queryClient.invalidateQueries({ queryKey: ['retail-sales', id, dateRange] })
      setShowAddSale(false)
      setNewSale({
        date: new Date().toISOString().split('T')[0],
        quantity: '',
        ratePerLiter: '',
        milkType: 'cow',
        notes: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  // Record payment mutation
  const recordPaymentMutation = useMutation({
    mutationFn: (data: any) => {
      const [year, month, day] = data.date.split('-')
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
      return api.post('/retail-payments', {
        retailCustomerId: id,
        date: date,
        amount: parseFloat(data.amount),
        method: data.method,
      })
    },
    onSuccess: () => {
      showToast('success', t('payment.recorded'))
      queryClient.invalidateQueries({ queryKey: ['retail-payments', id, dateRange] })
      setShowRecordPayment(false)
      setNewPayment({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        method: 'cash',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  if (isLoading) return <div className="p-8 text-center text-slate-500">{t('common.loading')}</div>
  if (!customer) return <div className="p-8 text-center text-slate-500">{t('msg.no_found')}</div>

  // Calculate balance
  const totalSales = sales.reduce((sum: number, s: any) => sum + (s.amount || 0), 0)
  const totalPayments = payments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
  const balance = customer.openingBalance + totalSales - totalPayments

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader title={customer.name} subtitle={t('retail.detail_header')} />

      <div className="max-w-7xl mx-auto p-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/retail-customers')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          {t('common.back')}
        </button>

        {/* Customer Info */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
          <h2 className="text-3xl font-bold text-slate-900">{customer.name}</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
            <div>
              <p className="text-sm text-slate-600">{t('common.phone')}</p>
              <p className="text-lg font-medium">{customer.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t('common.village')}</p>
              <p className="text-lg font-medium">{customer.village || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t('retail.address')}</p>
              <p className="text-lg font-medium">{customer.address || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t('retail.default_rate')}</p>
              <p className="text-lg font-medium">₹{(customer.ratePerLiter || 0).toFixed(0)}/L</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4">
            <p className="text-sm text-slate-600">{t('retail.total_sales')}</p>
            <p className="text-2xl font-bold text-slate-900 mt-2">₹{(totalSales / 100).toFixed(0)}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4">
            <p className="text-sm text-slate-600">{t('retail.total_payment')}</p>
            <p className="text-2xl font-bold text-slate-900 mt-2">₹{(totalPayments / 100).toFixed(0)}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-sm border border-green-200 p-4">
            <p className="text-sm text-slate-600">{t('retail.outstanding_balance')}</p>
            <p className={`text-2xl font-bold mt-2 ${balance > 0 ? 'text-green-600' : balance < 0 ? 'text-red-600' : 'text-slate-900'}`}>
              ₹{Math.abs(balance / 100).toFixed(0)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg shadow-sm border border-slate-200 p-4">
            <p className="text-sm text-slate-600">{t('retail.opening_balance')}</p>
            <p className="text-2xl font-bold text-slate-900 mt-2">₹{(customer.openingBalance || 0).toFixed(0)}</p>
          </div>
        </div>

        {/* Date Range and Actions */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex gap-2">
            {['1month', '2months'].map((range_opt) => (
              <button
                key={range_opt}
                onClick={() => setDateRange(range_opt)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  dateRange === range_opt
                    ? 'bg-green-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {range_opt === '1month' ? t('customer.1_month') : t('customer.2_months')}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <Button
            onClick={() => setShowAddSale(!showAddSale)}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            + {t('retail.milk_sales')}
          </Button>
          <Button
            onClick={() => setShowRecordPayment(!showRecordPayment)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            + {t('customer.record_payment')}
          </Button>
        </div>

        {/* Add Sale Form */}
        {showAddSale && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('retail.milk_sales')}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                addSaleMutation.mutate(newSale)
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={t('common.date')}
                  type="date"
                  value={newSale.date}
                  onChange={(e) => setNewSale({ ...newSale, date: e.target.value })}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('retail.milk_type')}</label>
                  <select
                    value={newSale.milkType}
                    onChange={(e) => setNewSale({ ...newSale, milkType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="cow">{t('retail.cow_milk')}</option>
                    <option value="buffalo">{t('retail.buffalo_milk')}</option>
                  </select>
                </div>
                <Input
                  label={t('common.quantity')}
                  type="number"
                  step="0.1"
                  value={newSale.quantity}
                  onChange={(e) => setNewSale({ ...newSale, quantity: e.target.value })}
                  required
                />
                <Input
                  label={t('common.rate')}
                  type="number"
                  step="1"
                  value={newSale.ratePerLiter}
                  onChange={(e) => {
                    let val = e.target.value
                    if (val.includes('.')) {
                      val = val.split('.')[0]
                    }
                    setNewSale({ ...newSale, ratePerLiter: val })
                  }}
                  required
                />
              </div>
              <Input
                label={`${t('common.note')} (optional)`}
                type="text"
                value={newSale.notes}
                onChange={(e) => setNewSale({ ...newSale, notes: e.target.value })}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={addSaleMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {addSaleMutation.isPending ? t('common.updating') : t('retail.milk_sales')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddSale(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Record Payment Form */}
        {showRecordPayment && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('payment.record')}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                recordPaymentMutation.mutate(newPayment)
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={t('common.date')}
                  type="date"
                  value={newPayment.date}
                  onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })}
                  required
                />
                <Input
                  label={t('common.amount')}
                  type="number"
                  step="1"
                  value={newPayment.amount}
                  onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('payment.method')}</label>
                <select
                  value={newPayment.method}
                  onChange={(e) => setNewPayment({ ...newPayment, method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="cash">{t('payment.cash')}</option>
                  <option value="upi">{t('payment.upi')}</option>
                  <option value="bank">{t('payment.bank_transfer')}</option>
                  <option value="other">{t('payment.other')}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={recordPaymentMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {recordPaymentMutation.isPending ? t('common.updating') : t('payment.record')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowRecordPayment(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Sales and Payments Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Table */}
          <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold">{t('retail.milk_sales_table')} ({sales.length})</h3>
            </div>
            <div className="overflow-x-auto">
              {sales.length === 0 ? (
                <div className="p-8 text-center text-slate-500">{t('retail.no_sales')}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">{t('common.date')}</th>
                      <th className="px-4 py-3 text-left font-semibold">{t('common.quantity')}</th>
                      <th className="px-4 py-3 text-right font-semibold">{t('common.amount')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale: any, idx: number) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="px-4 py-3">{sale.date}</td>
                        <td className="px-4 py-3">{sale.quantity}L</td>
                        <td className="px-4 py-3 text-right font-semibold">₹{(sale.amount / 100).toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Payments Table */}
          <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold">{t('retail.payments_table')} ({payments.length})</h3>
            </div>
            <div className="overflow-x-auto">
              {payments.length === 0 ? (
                <div className="p-8 text-center text-slate-500">{t('retail.no_payments')}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">{t('common.date')}</th>
                      <th className="px-4 py-3 text-left font-semibold">{t('payment.method')}</th>
                      <th className="px-4 py-3 text-right font-semibold">{t('common.amount')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment: any, idx: number) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="px-4 py-3">{new Date(payment.date).toISOString().split('T')[0]}</td>
                        <td className="px-4 py-3 text-sm">{payment.method}</td>
                        <td className="px-4 py-3 text-right font-semibold">₹{(payment.amount / 100).toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
