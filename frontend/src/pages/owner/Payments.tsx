import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { CreditCard, TrendingUp, AlertCircle, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '../../components/ui/Toast'

export default function Payments() {
  const { t } = useTranslation()
  const [filterCustomer, setFilterCustomer] = useState('')
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7))
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [paymentForm, setPaymentForm] = useState({
    customerId: '',
    amount: '',
    method: 'cash' as 'cash' | 'upi' | 'bank' | 'other',
    reference: '',
    notes: '',
  })

  // Fetch payment history
  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments', filterMonth],
    queryFn: async () => {
      const res = await api.get(`/payments?month=${filterMonth}`)
      return res.data
    },
  })

  // Fetch summary
  const { data: summary } = useQuery({
    queryKey: ['payments-summary', filterMonth],
    queryFn: async () => {
      const res = await api.get(`/payments/summary?month=${filterMonth}`)
      return res.data
    },
  })

  // Fetch customers
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers')
      return res.data
    },
  })

  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: (data: typeof paymentForm) =>
      api.post('/payments', {
        ...data,
        amount: parseFloat(data.amount),
      }),
    onSuccess: () => {
      showToast('success', t('payment.recorded'))
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['payments-summary'] })
      setShowPaymentForm(false)
      setPaymentForm({
        customerId: '',
        amount: '',
        method: 'cash',
        reference: '',
        notes: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  // Delete payment mutation
  const deletePaymentMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/payments/${id}`),
    onSuccess: () => {
      showToast('success', t('payment.deleted'))
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['payments-summary'] })
    },
  })

  const filteredPayments = filterCustomer
    ? payments.filter((p: any) => p.customerId._id === filterCustomer)
    : payments

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={t('payment.title')}
        subtitle={t('payment.subtitle')}
      />

      <div className="max-w-6xl mx-auto p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('payment.total_due')}</p>
                <p className="text-3xl font-bold text-red-600 mt-2">₹{(summary?.totalDue || 0).toFixed(2)}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('payment.total_collected')}</p>
                <p className="text-3xl font-bold text-green-600 mt-2">₹{(summary?.totalCollected || 0).toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('payment.monthly_earning')}</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">₹{(summary?.monthlyEarnings || 0).toFixed(2)}</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500" />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-6 flex gap-4 justify-between items-end flex-wrap">
          <div className="flex gap-4">
            <select
              value={filterCustomer}
              onChange={(e) => setFilterCustomer(e.target.value)}
              className="input max-w-xs"
            >
              <option value="">{t('payment.filter_customer')}</option>
              {customers.map((c: any) => (
                <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
              ))}
            </select>
            <Input
              label={t('payment.month')}
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
            />
          </div>
          <Button
            onClick={() => setShowPaymentForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {t('payment.add_payment')}
          </Button>
        </div>

        {/* Payment Form */}
        {showPaymentForm && (
          <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">{t('payment.record')}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!paymentForm.customerId || !paymentForm.amount) {
                  showToast('error', t('validation.select_customer'))
                  return
                }
                createPaymentMutation.mutate(paymentForm)
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{t('customer.detail_header')}</label>
                  <select
                    value={paymentForm.customerId}
                    onChange={(e) => setPaymentForm({ ...paymentForm, customerId: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">{t('delivery.customer_ph')}</option>
                    {customers.map((c: any) => (
                      <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                    ))}
                  </select>
                </div>
                <Input
                  label={`${t('common.amount')} (₹)`}
                  type="number"
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  required
                  placeholder={t('payment.amount_ph')}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">{t('payment.method')}</label>
                  <select
                    value={paymentForm.method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value as any })}
                    className="input"
                  >
                    <option value="cash">{t('payment.cash')}</option>
                    <option value="upi">{t('payment.upi')}</option>
                    <option value="bank">{t('payment.bank_transfer')}</option>
                    <option value="other">{t('payment.other')}</option>
                  </select>
                </div>
                <Input
                  label={t('payment.reference')}
                  type="text"
                  value={paymentForm.reference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })}
                  placeholder={t('payment.ref_ph')}
                />
              </div>

              <Input
                label={t('common.note')}
                type="text"
                value={paymentForm.notes}
                onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createPaymentMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {createPaymentMutation.isPending ? t('common.updating') : t('common.save')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowPaymentForm(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Payment History Table */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.customer')}</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.amount')}</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.method')}</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.ref')}</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.date')}</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">{t('payment.table.action')}</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      {t('common.loading')}
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      {t('payment.no_records')}
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment: any) => (
                    <tr key={payment._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {payment.customerId?.name} ({payment.customerId?.code})
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">₹{(payment.amount / 100).toFixed(2)}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {payment.method === 'cash' ? t('payment.cash') : payment.method === 'upi' ? t('payment.upi') : payment.method === 'bank' ? t('payment.bank_transfer') : t('payment.other')}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{payment.reference || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(payment.date).toLocaleDateString('hi-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => deletePaymentMutation.mutate(payment._id)}
                          disabled={deletePaymentMutation.isPending}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
