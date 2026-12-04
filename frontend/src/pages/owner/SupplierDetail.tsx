import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ArrowLeft, TrendingDown, IndianRupee } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function SupplierDetail() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [dateRange, setDateRange] = useState('1month')
  const [showAddProcurement, setShowAddProcurement] = useState(false)
  const [showRecordPayment, setShowRecordPayment] = useState(false)

  const [newProcurement, setNewProcurement] = useState({
    date: new Date().toISOString().split('T')[0],
    milkType: 'cow',
    quantity: '',
    ratePerLiter: '',
    quality: { fat: '', snf: '', grade: '' },
    notes: '',
  })

  const [newPayment, setNewPayment] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    method: 'cash',
    reference: '',
  })

  // Fetch supplier details
  const { data: supplier, isLoading } = useQuery({
    queryKey: ['supplier', id],
    queryFn: async () => {
      const res = await api.get(`/suppliers/${id}`)
      return res.data
    },
  })

  // Fetch supplier balance
  const { data: balance } = useQuery({
    queryKey: ['supplier-balance', id],
    queryFn: async () => {
      const res = await api.get(`/suppliers/${id}/balance`)
      return res.data
    },
  })

  // Fetch supplier ledger with dynamic date range
  const { data: ledger } = useQuery({
    queryKey: ['supplier-ledger', id, dateRange],
    queryFn: async () => {
      // Calculate date range based on selection
      const to = new Date()
      const from = new Date()

      if (dateRange === '1month') from.setDate(from.getDate() - 30)
      else if (dateRange === '2months') from.setDate(from.getDate() - 60)
      else from.setDate(from.getDate() - 30)

      const range = {
        from: from.toISOString().split('T')[0],
        to: to.toISOString().split('T')[0],
      }

      const res = await api.get(`/suppliers/${id}/ledger?startDate=${range.from}&endDate=${range.to}`)
      return res.data
    },
  })

  // Add procurement mutation
  const addProcurementMutation = useMutation({
    mutationFn: (data: any) =>
      api.post('/procurements', {
        supplierId: id,
        ...data,
      }),
    onSuccess: () => {
      showToast('success', t('supplier.procurement_added'))
      queryClient.invalidateQueries({ queryKey: ['supplier-ledger', id, dateRange] })
      queryClient.invalidateQueries({ queryKey: ['supplier-balance', id] })
      setShowAddProcurement(false)
      setNewProcurement({
        date: new Date().toISOString().split('T')[0],
        milkType: 'cow',
        quantity: '',
        ratePerLiter: '',
        quality: { fat: '', snf: '', grade: '' },
        notes: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('msg.operation_failed'))
    },
  })

  // Record payment to supplier mutation
  const recordPaymentMutation = useMutation({
    mutationFn: (data: any) => {
      const [year, month, day] = data.date.split('-')
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 0, 0, 0, 0)
      return api.post('/procurement-payments', {
        supplierId: id,
        date: date,
        amount: parseFloat(data.amount),
        method: data.method,
        reference: data.reference || '',
      })
    },
    onSuccess: () => {
      showToast('success', t('supplier.payment_recorded'))
      queryClient.invalidateQueries({ queryKey: ['supplier-ledger', id, dateRange] })
      queryClient.invalidateQueries({ queryKey: ['supplier-balance', id] })
      setShowRecordPayment(false)
      setNewPayment({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        method: 'cash',
        reference: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('msg.operation_failed'))
    },
  })

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">{t('common.loading')}</div>
  }

  if (!supplier) {
    return <div className="p-8 text-center text-slate-500">{t('common.no_records')}</div>
  }

  const balanceColor = (balance?.balance || 0) > 0 ? 'text-green-600' : (balance?.balance || 0) < 0 ? 'text-red-600' : 'text-slate-600'
  const balanceBg = (balance?.balance || 0) > 0 ? 'from-green-50 to-green-100 border-green-200' : (balance?.balance || 0) < 0 ? 'from-red-50 to-red-100 border-red-200' : 'from-slate-50 to-slate-100 border-slate-200'

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={supplier.name}
        subtitle={t('supplier.detail_header')}
      />

      <div className="max-w-7xl mx-auto p-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/suppliers')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          {t('common.back')}
        </button>

        {/* Supplier Info Card */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">{supplier.name}</h2>
            <p className="text-slate-600 mt-1">{t('customer.code')}: {supplier.code}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <p className="text-sm text-slate-600">{t('common.phone')}</p>
              <p className="text-lg font-medium text-slate-900">{supplier.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t('common.village')}</p>
              <p className="text-lg font-medium text-slate-900">{supplier.village || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">{t('supplier.type')}</p>
              <p className="text-lg font-medium text-slate-900">
                {supplier.customerType === 'milk_buyer' ? t('supplier.buyer') : t('supplier.both')}
              </p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('supplier.total_procured')}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  ₹{((balance?.totalProcured || 0) / 100).toFixed(0)}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('supplier.total_paid')}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  ₹{((balance?.totalPaid || 0) / 100).toFixed(0)}
                </p>
              </div>
              <IndianRupee className="w-8 h-8 text-purple-500 opacity-20" />
            </div>
          </div>

          <div className={`bg-gradient-to-br ${balanceBg} rounded-lg shadow-sm border p-4`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('supplier.balance')}</p>
                <p className={`text-2xl font-bold mt-2 ${balanceColor}`}>
                  ₹{Math.abs(balance?.balance || 0).toFixed(0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">{t('profile.opening_balance')}</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  ₹{(balance?.openingBalance || 0).toFixed(0)}
                </p>
              </div>
            </div>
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
            onClick={() => setShowAddProcurement(!showAddProcurement)}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            + {t('supplier.add_procurement')}
          </Button>
          <Button
            onClick={() => setShowRecordPayment(!showRecordPayment)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            + {t('supplier.record_payment')}
          </Button>
        </div>

        {/* Add Procurement Form */}
        {showAddProcurement && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('supplier.add_procurement')} - {supplier.name}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                addProcurementMutation.mutate({
                  date: newProcurement.date,
                  milkType: newProcurement.milkType,
                  quantity: parseFloat(newProcurement.quantity),
                  ratePerLiter: parseFloat(newProcurement.ratePerLiter),
                  quality:
                    newProcurement.quality.fat || newProcurement.quality.snf || newProcurement.quality.grade
                      ? newProcurement.quality
                      : undefined,
                  notes: newProcurement.notes,
                })
              }}
              className="space-y-4"
            >
              <Input
                label={t('common.date')}
                type="date"
                value={newProcurement.date}
                onChange={(e) => setNewProcurement({ ...newProcurement, date: e.target.value })}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('supplier.milk_type')}</label>
                  <select
                    value={newProcurement.milkType}
                    onChange={(e) => setNewProcurement({ ...newProcurement, milkType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="cow">{t('supplier.cow_milk')}</option>
                    <option value="buffalo">{t('supplier.buffalo_milk')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('common.quantity')}</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="5.5"
                    value={newProcurement.quantity}
                    onChange={(e) => setNewProcurement({ ...newProcurement, quantity: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('supplier.rate_per_liter')}</label>
                <input
                  type="number"
                  step="1"
                  placeholder="60"
                  value={newProcurement.ratePerLiter}
                  onChange={(e) => setNewProcurement({ ...newProcurement, ratePerLiter: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium text-slate-700 mb-3">{t('supplier.quality')}</p>
                <div className="grid grid-cols-3 gap-4">
                  <Input
                    label={t('supplier.fat_percent')}
                    type="number"
                    step="0.1"
                    placeholder="4.5"
                    value={newProcurement.quality.fat}
                    onChange={(e) => setNewProcurement({
                      ...newProcurement,
                      quality: { ...newProcurement.quality, fat: e.target.value }
                    })}
                  />
                  <Input
                    label={t('supplier.snf_percent')}
                    type="number"
                    step="0.1"
                    placeholder="8.5"
                    value={newProcurement.quality.snf}
                    onChange={(e) => setNewProcurement({
                      ...newProcurement,
                      quality: { ...newProcurement.quality, snf: e.target.value }
                    })}
                  />
                  <Input
                    label={t('supplier.grade')}
                    type="text"
                    placeholder={t('supplier.grade_ph')}
                    value={newProcurement.quality.grade}
                    onChange={(e) => setNewProcurement({
                      ...newProcurement,
                      quality: { ...newProcurement.quality, grade: e.target.value }
                    })}
                  />
                </div>
              </div>

              <Input
                label={t('common.note')}
                type="text"
                value={newProcurement.notes}
                onChange={(e) => setNewProcurement({ ...newProcurement, notes: e.target.value })}
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={addProcurementMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {addProcurementMutation.isPending ? t('common.creating') : t('supplier.add_procurement')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddProcurement(false)}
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
            <h3 className="text-lg font-semibold mb-4">{t('supplier.record_payment')} - {supplier.name}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                recordPaymentMutation.mutate(newPayment)
              }}
              className="space-y-4"
            >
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
                placeholder="1000"
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('payment.method')}</label>
                <select
                  value={newPayment.method}
                  onChange={(e) => setNewPayment({ ...newPayment, method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                placeholder={t('payment.ref_ph')}
                value={newPayment.reference}
                onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={recordPaymentMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {recordPaymentMutation.isPending ? t('common.updating') : t('supplier.record_payment')}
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

        {/* Ledger Table */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">{t('supplier.transaction_details')}</h3>
          </div>

          <div className="overflow-x-auto">
            {!ledger || ledger.ledger.length === 0 ? (
              <div className="p-8 text-center text-slate-500">{t('supplier.no_transactions')}</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('common.date')}</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('common.details')}</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('supplier.table.debit')}</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('supplier.table.credit')}</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('supplier.table.balance')}</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.ledger.map((txn: any, idx: number) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="px-4 py-3 text-slate-900">{txn.date}</td>
                      <td className="px-4 py-3 text-slate-700">{txn.description}</td>
                      <td className="px-4 py-3 text-right text-slate-900">
                        {txn.debit > 0 ? `₹${(txn.debit / 100).toFixed(0)}` : '-'}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-900">
                        {txn.credit > 0 ? `₹${(txn.credit / 100).toFixed(0)}` : '-'}
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold ${
                        txn.balance > 0 ? 'text-green-600' : txn.balance < 0 ? 'text-red-600' : 'text-slate-900'
                      }`}>
                        ₹{(txn.balance / 100).toFixed(0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
