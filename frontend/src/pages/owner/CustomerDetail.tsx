import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ArrowLeft, Edit2, TrendingUp, IndianRupee, CheckCircle2, Package } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  
  const [editMode, setEditMode] = useState(false)
  const [showAddDelivery, setShowAddDelivery] = useState(false)
  const [showIssueItem, setShowIssueItem] = useState(false)
  const [showRecordPayment, setShowRecordPayment] = useState(false)
  const [showCreateItem, setShowCreateItem] = useState(false)
  const [dateRange, setDateRange] = useState('1month')
  
  const [editForm, setEditForm] = useState({ name: '', phone: '', village: '' })
  const [newDelivery, setNewDelivery] = useState({
    date: new Date().toISOString().split('T')[0],
    quantity: '',
    rate: '',
    shift: 'morning',
    notes: '',
  })
  const [newItem, setNewItem] = useState({
    date: new Date().toISOString().split('T')[0],
    itemTypeId: '',
    quantity: '',
    notes: '',
  })
  const [newPayment, setNewPayment] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    method: 'cash',
    reference: '',
  })
  const [newItemType, setNewItemType] = useState({
    name: '',
    unitPrice: '',
    description: '',
  })

  // Fetch customer details
  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}`)
      setEditForm({ name: res.data.name, phone: res.data.phone || '', village: res.data.village || '' })
      return res.data
    },
  })

  // Fetch customer ledger with dynamic date range
  const { data: ledger } = useQuery({
    queryKey: ['customer-ledger', id, dateRange],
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

      const res = await api.get(`/customers/${id}/ledger?from=${range.from}&to=${range.to}`)
      return res.data
    },
  })

  // Fetch item types for dropdown
  const { data: itemTypes = [] } = useQuery({
    queryKey: ['itemTypes'],
    queryFn: async () => {
      try {
        const res = await api.get('/itemtypes')
        return res.data.filter((it: any) => it.active)
      } catch (err) {
        console.error('Error fetching item types:', err)
        // Return empty array if error, user can create items later
        return []
      }
    },
  })

  // Update customer mutation
  const updateCustomerMutation = useMutation({
    mutationFn: (data: any) => api.patch(`/customers/${id}`, data),
    onSuccess: () => {
      showToast('success', t('customer.updated'))
      queryClient.invalidateQueries({ queryKey: ['customer', id] })
      setEditMode(false)
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('msg.operation_failed'))
    },
  })

  // Add delivery mutation
  const addDeliveryMutation = useMutation({
    mutationFn: (data: any) =>
      api.post('/deliveries', {
        customerId: id,
        date: data.date,
        quantity: parseFloat(data.quantity),
        rate: parseFloat(data.rate),
        shift: data.shift,
        notes: data.notes || '',
      }),
    onSuccess: () => {
      showToast('success', t('delivery.added'))
      queryClient.invalidateQueries({ queryKey: ['customer-ledger', id, dateRange] })
      setShowAddDelivery(false)
      setNewDelivery({
        date: new Date().toISOString().split('T')[0],
        quantity: '',
        rate: '',
        shift: 'morning',
        notes: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('delivery.failed'))
    },
  })

  // Issue item mutation
  const issueItemMutation = useMutation({
    mutationFn: async (data: any) => {
      const selectedItem = itemTypes.find((it: any) => it._id === data.itemTypeId)
      return api.post('/deductions', {
        customerId: id,
        date: data.date,
        deductionType: 'itemIssue',
        itemTypeId: data.itemTypeId,
        quantity: parseFloat(data.quantity),
        unitPrice: selectedItem.unitPrice,
        notes: data.notes,
      })
    },
    onSuccess: () => {
      showToast('success', t('deduction.item_issued'))
      queryClient.invalidateQueries({ queryKey: ['customer-ledger', id, dateRange] })
      setShowIssueItem(false)
      setNewItem({
        date: new Date().toISOString().split('T')[0],
        itemTypeId: '',
        quantity: '',
        notes: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('deduction.failed'))
    },
  })

  // Record payment mutation
  const recordPaymentMutation = useMutation({
    mutationFn: (data: any) => {
      // Convert date string (YYYY-MM-DD) to Date at start of day in local timezone
      const [year, month, day] = data.date.split('-')
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 0, 0, 0, 0)
      return api.post('/payments', {
        customerId: id,
        date: date,
        amount: parseFloat(data.amount), // Send as rupees, backend converts to paise
        method: data.method,
        reference: data.reference || '',
      })
    },
    onSuccess: () => {
      showToast('success', t('payment.recorded'))
      queryClient.invalidateQueries({ queryKey: ['customer-ledger', id, dateRange] })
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

  // Create item type mutation
  const createItemTypeMutation = useMutation({
    mutationFn: (data: any) =>
      api.post('/itemtypes', {
        name: data.name,
        unitPrice: parseFloat(data.unitPrice),
        description: data.description || '',
      }),
    onSuccess: (response: any) => {
      showToast('success', t('itemtype.added'))
      queryClient.invalidateQueries({ queryKey: ['itemTypes'] })
      setShowCreateItem(false)
      setNewItemType({ name: '', unitPrice: '', description: '' })
      // Auto-select the newly created item
      setNewItem({ ...newItem, itemTypeId: response._id })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('msg.operation_failed'))
    },
  })

  // Verify deduction mutation
  const verifyMutation = useMutation({
    mutationFn: (deductionId: string) => api.patch(`/deductions/${deductionId}/verify`, {}),
    onSuccess: () => {
      showToast('success', t('deduction.verified'))
      queryClient.invalidateQueries({ queryKey: ['customer-ledger', id, dateRange] })
    },
  })

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">{t('common.loading')}</div>
  }

  if (!customer) {
    return <div className="p-8 text-center text-slate-500">{t('msg.no_found')}</div>
  }

  const summary = ledger?.summary || {
    totalMilk: 0,
    totalMilkAmount: 0,
    totalItemsIssued: 0,
    totalPayments: 0,
    outstandingBalance: 0,
    itemsBreakdown: {},
  }

  const balanceColor = summary.outstandingBalance > 0 ? 'text-green-600' : summary.outstandingBalance < 0 ? 'text-red-600' : 'text-slate-600'
  const balanceBg = summary.outstandingBalance > 0 ? 'from-green-50 to-green-100 border-green-200' : summary.outstandingBalance < 0 ? 'from-red-50 to-red-100 border-red-200' : 'from-slate-50 to-slate-100 border-slate-200'

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={customer.name}
        subtitle={t('customer.detail_header')}
      />

      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/customers')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium text-sm sm:text-base"
        >
          <ArrowLeft className="w-4 sm:w-5 h-4 sm:h-5 flex-shrink-0" />
          <span>{t('common.back')}</span>
        </button>

        {/* Customer Info Card */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
            <div className="flex-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{customer.name}</h2>
              <p className="text-slate-600 mt-1 text-sm sm:text-base">{t('customer.code')}: {customer.code}</p>
            </div>
            <Button
              onClick={() => setEditMode(!editMode)}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <Edit2 className="w-4 h-4" />
              {t('customer.edit_btn')}
            </Button>
          </div>

          {!editMode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-xs sm:text-sm text-slate-600">{t('common.phone')}</p>
                <p className="text-base sm:text-lg font-medium text-slate-900 mt-1">{customer.phone || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-slate-600">{t('common.village')}</p>
                <p className="text-base sm:text-lg font-medium text-slate-900 mt-1">{customer.village || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-slate-600">{t('profile.account_status')}</p>
                <p className="text-base sm:text-lg font-medium text-green-600 mt-1">{t('status.active')}</p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                updateCustomerMutation.mutate({ phone: editForm.phone, village: editForm.village })
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <Input
                label={t('common.name')}
                type="text"
                value={editForm.name}
                disabled
              />
              <Input
                label={t('common.phone')}
                type="tel"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
              <Input
                label={t('common.village')}
                type="text"
                value={editForm.village}
                onChange={(e) => setEditForm({ ...editForm, village: e.target.value })}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={updateCustomerMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full"
                >
                  {updateCustomerMutation.isPending ? t('common.updating') : t('common.save')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 w-full"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600">{t('customer.total_quantity')}</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">{summary.totalMilk.toFixed(1)}L</p>
              </div>
              <TrendingUp className="w-6 sm:w-8 h-6 sm:h-8 text-blue-500 opacity-20 flex-shrink-0" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600">{t('customer.milk_amount')}</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">₹{(summary.totalMilkAmount || 0).toFixed(2)}</p>
              </div>
              <IndianRupee className="w-6 sm:w-8 h-6 sm:h-8 text-purple-500 opacity-20 flex-shrink-0" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow-sm border border-orange-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600">{t('customer.items_issued')}</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">₹{(summary.totalItemsIssued || 0).toFixed(2)}</p>
              </div>
              <Package className="w-6 sm:w-8 h-6 sm:h-8 text-orange-500 opacity-20 flex-shrink-0" />
            </div>
          </div>

          <div className={`bg-gradient-to-br ${balanceBg} rounded-lg shadow-sm border p-4`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600">{t('customer.balance')}</p>
                <p className={`text-xl sm:text-2xl font-bold mt-2 ${balanceColor}`}>
                  ₹{Math.abs(summary.outstandingBalance).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Date Range and Actions */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mb-6">
          <div className="flex gap-2">
            {['1month', '2months'].map((range_opt) => (
              <button
                key={range_opt}
                onClick={() => setDateRange(range_opt)}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm sm:text-base transition-colors ${
                  dateRange === range_opt
                    ? 'bg-green-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {range_opt === '1month' ? t('customer.1_month') : t('customer.2_months')}
              </button>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button 
              onClick={() => setShowAddDelivery(!showAddDelivery)} 
              className="bg-green-600 hover:bg-green-700 text-white text-sm sm:text-base flex-1 sm:flex-initial"
            >
              {t('customer.add_delivery')}
            </Button>
            <Button 
              onClick={() => setShowIssueItem(!showIssueItem)} 
              className="bg-orange-600 hover:bg-orange-700 text-white text-sm sm:text-base flex-1 sm:flex-initial"
            >
              {t('customer.issue_item')}
            </Button>
            <Button 
              onClick={() => setShowRecordPayment(!showRecordPayment)} 
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base flex-1 sm:flex-initial"
            >
              {t('customer.record_payment')}
            </Button>
          </div>
        </div>

        {/* Add Delivery Form */}
        {showAddDelivery && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('delivery.form_title')}{customer.name}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newDelivery.quantity || !newDelivery.rate) {
                  showToast('error', t('validation.amount_quantity'))
                  return
                }
                addDeliveryMutation.mutate(newDelivery)
              }}
              className="space-y-4"
            >
              <Input
                label={t('common.date')}
                type="date"
                value={newDelivery.date}
                onChange={(e) => setNewDelivery({ ...newDelivery, date: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('delivery.shift')}</label>
                <select
                  value={newDelivery.shift}
                  onChange={(e) => setNewDelivery({ ...newDelivery, shift: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-base"
                >
                  <option value="morning">{t('delivery.morning')}</option>
                  <option value="evening">{t('delivery.evening')}</option>
                  <option value="other">{t('delivery.other')}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={t('delivery.quantity_liter')}
                  type="number"
                  step="0.1"
                  placeholder={t('delivery.quantity_ph')}
                  value={newDelivery.quantity}
                  onChange={(e) => setNewDelivery({ ...newDelivery, quantity: e.target.value })}
                  required
                />
                <Input
                  label={t('delivery.rate')}
                  type="number"
                  step="1"
                  placeholder={t('delivery.rate_ph')}
                  value={newDelivery.rate}
                  onChange={(e) => {
                    let val = e.target.value
                    if (val.includes('.')) {
                      val = val.split('.')[0]
                    }
                    setNewDelivery({ ...newDelivery, rate: val })
                  }}
                  required
                />
              </div>

              <Input
                label={t('customer.add_form')}
                type="text"
                value={newDelivery.notes}
                onChange={(e) => setNewDelivery({ ...newDelivery, notes: e.target.value })}
                placeholder={t('delivery.notes_ph')}
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={addDeliveryMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {addDeliveryMutation.isPending ? t('common.creating') : t('common.add')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddDelivery(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Issue Item Form */}
        {showIssueItem && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('deduction.issue_to')}{customer.name}</h3>
            
            {itemTypes.length === 0 ? (
              <div className="p-4 sm:p-6 bg-blue-50 rounded-lg border border-blue-200 text-center">
                <p className="text-blue-900 font-medium mb-3 text-sm sm:text-base">{t('deduction.no_items_found')}</p>
                <p className="text-xs sm:text-sm text-blue-800 mb-4">
                  {t('deduction.no_items_desc')}
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button
                    type="button"
                    onClick={() => setShowCreateItem(true)}
                    className="bg-green-600 hover:bg-green-700 text-white text-sm sm:text-base"
                  >
                    {t('deduction.create_here')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowIssueItem(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-slate-900 text-sm sm:text-base"
                  >
                    {t('common.close')}
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  issueItemMutation.mutate(newItem)
                }}
                className="space-y-4"
              >
                <Input
                  label={t('common.date')}
                  type="date"
                  value={newItem.date}
                  onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('deduction.select_item')}</label>
                  <select
                    value={newItem.itemTypeId}
                    onChange={(e) => setNewItem({ ...newItem, itemTypeId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                    required
                  >
                    <option value="">{t('deduction.select_item_ph')}</option>
                    {itemTypes.map((it: any) => (
                      <option key={it._id} value={it._id}>
                        {it.name} (₹{it.unitPrice} {t('common.quantity')})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowCreateItem(true)}
                    className="mt-2 text-xs sm:text-sm text-green-600 hover:text-green-700 font-medium hover:underline"
                  >
                    + {t('deduction.create_item_type')}
                  </button>
                </div>

                <Input
                  label={t('common.quantity')}
                  type="number"
                  step="1"
                  placeholder={t('deduction.quantity_ph')}
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                  required
                />

                <Input
                  label={t('common.note')}
                  type="text"
                  value={newItem.notes}
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                  placeholder={t('delivery.notes_ph')}
                />

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={issueItemMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white flex-1 text-sm sm:text-base"
                  >
                    {issueItemMutation.isPending ? t('common.creating') : t('deduction.issue_item')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowIssueItem(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1 text-sm sm:text-base"
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Record Payment Form */}
        {showRecordPayment && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('payment.record')} - {customer.name}</h3>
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
                placeholder={t('payment.amount_ph')}
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('payment.method')}</label>
                <select
                  value={newPayment.method}
                  onChange={(e) => setNewPayment({ ...newPayment, method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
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
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1 text-sm sm:text-base"
                >
                  {recordPaymentMutation.isPending ? t('common.updating') : t('payment.record')}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowRecordPayment(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1 text-sm sm:text-base"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Create Item Type Form */}
        {showCreateItem && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{t('deduction.create_item_type')}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newItemType.name.trim() || !newItemType.unitPrice) {
                  showToast('error', t('validation.name_required'))
                  return
                }
                createItemTypeMutation.mutate(newItemType)
              }}
              className="space-y-4"
            >
              <Input
                label={t('itemtype.name')}
                type="text"
                placeholder={t('itemtype.name_ph')}
                value={newItemType.name}
                onChange={(e) => setNewItemType({ ...newItemType, name: e.target.value })}
                required
              />
              <Input
                label={t('itemtype.unit_price')}
                type="number"
                step="1"
                placeholder={t('itemtype.unit_ph')}
                value={newItemType.unitPrice}
                onChange={(e) => setNewItemType({ ...newItemType, unitPrice: e.target.value })}
                required
              />
              <Input
                label={t('itemtype.description')}
                type="text"
                placeholder={t('itemtype.desc_ph')}
                value={newItemType.description}
                onChange={(e) => setNewItemType({ ...newItemType, description: e.target.value })}
              />

              <div className="bg-blue-50 p-3 rounded border border-blue-200">
                <p className="text-xs text-blue-800">
                  💡 {t('deduction.create_desc')}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createItemTypeMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1 text-sm sm:text-base"
                >
                  {createItemTypeMutation.isPending ? t('common.creating') : '✓ ' + t('common.add')}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowCreateItem(false)
                    setShowIssueItem(true)
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1 text-sm sm:text-base"
                >
                  {t('common.close')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Detailed Deliveries List */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden mb-6">
          <div className="p-4 sm:p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">{t('delivery.details')}</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{t('delivery.detail_desc')}</p>
          </div>

          {!ledger || !ledger.transactions.length ? (
            <div className="p-6 sm:p-8 text-center text-slate-500 text-sm">{t('delivery.no_data')}</div>
          ) : (
            <>
              {/* Desktop View */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('common.date')}</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('delivery.table.shift')}</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('delivery.table.quantity')}</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('delivery.table.rate')}</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('common.total')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ledger.transactions.flatMap((day: any) =>
                      day.transactions
                        .filter((tx: any) => tx.type === 'delivery')
                        .map((tx: any, idx: number) => (
                          <tr key={`${day.date}-${idx}`} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-medium text-slate-900">
                              {new Date(day.date + 'T00:00:00').toLocaleDateString('hi-IN')}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                                tx.shift === 'morning' ? 'bg-orange-100 text-orange-800' :
                                tx.shift === 'evening' ? 'bg-indigo-100 text-indigo-800' :
                                'bg-slate-100 text-slate-800'
                              }`}>
                                {tx.shift === 'morning' ? t('delivery.morning') : 
                                 tx.shift === 'evening' ? t('delivery.evening') : 
                                 t('delivery.other')}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-slate-900">
                              {(tx.quantity || 0).toFixed(1)}
                            </td>
                            <td className="px-4 py-3 text-right text-slate-600">
                              ₹{(tx.rate || 0).toFixed(0)}
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-green-600">
                              ₹{(tx.totalAmount || 0).toFixed(0)}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile View - Card Format */}
              <div className="sm:hidden divide-y divide-slate-200">
                {ledger.transactions.flatMap((day: any) =>
                  day.transactions
                    .filter((tx: any) => tx.type === 'delivery')
                    .map((tx: any, idx: number) => (
                      <div key={`${day.date}-${idx}`} className="p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-slate-900">
                            {new Date(day.date + 'T00:00:00').toLocaleDateString('hi-IN')}
                          </span>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                            tx.shift === 'morning' ? 'bg-orange-100 text-orange-800' :
                            tx.shift === 'evening' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-slate-100 text-slate-800'
                          }`}>
                            {tx.shift === 'morning' ? t('delivery.morning') : 
                             tx.shift === 'evening' ? t('delivery.evening') : 
                             t('delivery.other')}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div>
                            <p className="text-xs text-slate-600">{t('delivery.table.quantity')}</p>
                            <p className="font-medium text-slate-900">{(tx.quantity || 0).toFixed(1)}L</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">{t('delivery.table.rate')}</p>
                            <p className="font-medium text-slate-600">₹{(tx.rate || 0).toFixed(0)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">{t('common.total')}</p>
                            <p className="font-bold text-green-600">₹{(tx.totalAmount || 0).toFixed(0)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Transactions Summary Table */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden mb-6">
          <div className="p-4 sm:p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">📋 {t('common.details')}</h3>
          </div>

          {!ledger || ledger.transactions.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-slate-500 text-sm">{t('supplier.no_transactions')}</div>
          ) : (
            <>
              {/* Desktop View */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('common.date')}</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('delivery.table.quantity')}</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('customer.milk_amount')}</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('customer.items_issued')}</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">{t('payment.table.amount')}</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-700">{t('customer.balance')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ledger.transactions.map((day: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-900">{new Date(day.date + 'T00:00:00').toLocaleDateString('hi-IN')}</td>
                        <td className="px-4 py-3 text-slate-600">{day.dailyMilk.toFixed(1)}</td>
                        <td className="px-4 py-3 text-slate-900 font-medium">₹{day.dailyDelivery.toFixed(0)}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm space-y-1">
                            {day.transactions
                              .filter((tx: any) => tx.type === 'itemIssue' || tx.type === 'cashDeduction')
                              .map((tx: any, tidx: number) => (
                                <div key={tidx} className="flex items-center gap-2">
                                  {tx.type === 'itemIssue' && (
                                    <>
                                      <span className="text-red-600">-₹{tx.totalAmount.toFixed(0)}</span>
                                      <span className="text-xs text-slate-600">({tx.itemName || 'Unknown'} × {tx.quantity})</span>
                                      {!tx.verified && (
                                        <button
                                          onClick={() => verifyMutation.mutate(tx.deductionId)}
                                          disabled={verifyMutation.isPending}
                                          className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 disabled:opacity-50"
                                          title={t('deduction.verify_btn')}
                                        >
                                          {verifyMutation.isPending ? '...' : t('deduction.verify_btn')}
                                        </button>
                                      )}
                                      {tx.verified && (
                                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                                      )}
                                    </>
                                  )}
                                </div>
                              ))}
                            {day.dailyDeductions > 0 && day.transactions.filter((tx: any) => tx.type === 'itemIssue' || tx.type === 'cashDeduction').length === 0 && (
                              <span className="text-red-600">-₹{day.dailyDeductions.toFixed(0)}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {day.dailyPayments > 0 && (
                            <div className="text-sm space-y-1">
                              {day.transactions
                                .filter((tx: any) => tx.type === 'payment')
                                .map((tx: any, tidx: number) => (
                                  <div key={tidx} className="text-green-600 font-medium">
                                    -₹{tx.amount.toFixed(0)}
                                  </div>
                                ))}
                            </div>
                          )}
                        </td>
                        <td className={`px-4 py-3 text-right font-bold ${day.runningBalance > 0 ? 'text-green-600' : day.runningBalance < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                          ₹{day.runningBalance.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile View - Card Format */}
              <div className="sm:hidden divide-y divide-slate-200">
                {ledger.transactions.map((day: any, idx: number) => (
                  <div key={idx} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-medium text-slate-900">{new Date(day.date + 'T00:00:00').toLocaleDateString('hi-IN')}</span>
                      <span className={`font-bold text-lg ${day.runningBalance > 0 ? 'text-green-600' : day.runningBalance < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                        ₹{day.runningBalance.toFixed(0)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                      <div>
                        <p className="text-slate-600">{t('delivery.table.quantity')}</p>
                        <p className="font-medium text-slate-900">{day.dailyMilk.toFixed(1)}L</p>
                      </div>
                      <div>
                        <p className="text-slate-600">{t('customer.milk_amount')}</p>
                        <p className="font-medium text-slate-900">₹{day.dailyDelivery.toFixed(0)}</p>
                      </div>
                    </div>
                    {day.dailyDeductions > 0 && (
                      <div className="text-xs mb-2">
                        <p className="text-slate-600">{t('customer.items_issued')}</p>
                        <p className="font-medium text-red-600">-₹{day.dailyDeductions.toFixed(0)}</p>
                      </div>
                    )}
                    {day.dailyPayments > 0 && (
                      <div className="text-xs">
                        <p className="text-slate-600">{t('payment.table.amount')}</p>
                        <p className="font-medium text-green-600">-₹{day.dailyPayments.toFixed(0)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Items Breakdown */}
        {Object.keys(summary.itemsBreakdown).length > 0 && (
          <div className="bg-white rounded-lg shadow-md border border-slate-200 p-4 sm:p-6 mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">{t('itemtype.table.desc')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(summary.itemsBreakdown).map(([itemName, data]: any) => (
                <div key={itemName} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="font-medium text-slate-900 text-sm sm:text-base">{itemName}</p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">{t('common.quantity')}: {data.quantity}</p>
                  <p className="text-lg sm:text-xl font-semibold text-orange-600 mt-2">₹{data.amount.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Billing Summary - Complete Account Overview */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md border border-blue-200 p-4 sm:p-6 lg:p-8 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">📊 {t('reports.report_type')}</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {/* Total Milk */}
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('customer.total_quantity')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2">{summary.totalMilk.toFixed(1)}L</p>
              <p className="text-xs text-slate-500 mt-1">{t('common.quantity')}</p>
            </div>

            {/* Total Milk Amount */}
            <div className="bg-white rounded-lg p-4 border border-purple-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('customer.milk_amount')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-600 mt-2">₹{summary.totalMilkAmount.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">{t('reports.total_sales')}</p>
            </div>

            {/* Total Items/Deductions */}
            <div className="bg-white rounded-lg p-4 border border-orange-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('customer.items_issued')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-2">₹{summary.totalItemsIssued.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">{t('common.amount')}</p>
            </div>

            {/* Total Payments */}
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('payment.recorded')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">₹{summary.totalPayments.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">{t('common.amount')}</p>
            </div>
          </div>

          {/* Outstanding Balance - Main Highlight */}
          <div className={`p-4 sm:p-6 rounded-lg border-2 ${
            summary.outstandingBalance > 0 
              ? 'bg-green-50 border-green-300' 
              : summary.outstandingBalance < 0 
              ? 'bg-orange-50 border-orange-300' 
              : 'bg-slate-50 border-slate-300'
          }`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('customer.balance')}</p>
                <p className={`text-3xl sm:text-4xl font-bold mt-2 ${
                  summary.outstandingBalance > 0 
                    ? 'text-green-700' 
                    : summary.outstandingBalance < 0 
                    ? 'text-orange-700' 
                    : 'text-slate-700'
                }`}>
                  ₹{Math.abs(summary.outstandingBalance).toFixed(0)}
                </p>
              </div>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white/50 p-3 rounded">
                <p className="font-semibold mb-1">{t('common.note')}:</p>
                <p>₹{summary.totalMilkAmount.toFixed(0)} ({t('customer.milk_amount')})<br/>
                - ₹{summary.totalItemsIssued.toFixed(0)} ({t('customer.items_issued')})<br/>
                - ₹{summary.totalPayments.toFixed(0)} ({t('payment.recorded')})<br/>
                = ₹{Math.abs(summary.outstandingBalance).toFixed(0)}</p>
              </div>
            </div>
            
            {summary.outstandingBalance > 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-green-200">
                <p className="text-xs sm:text-sm text-green-800">
                  ✅ {t('supplier.we_owe')} <strong>₹{summary.outstandingBalance.toFixed(0)}</strong>
                </p>
              </div>
            )}
            {summary.outstandingBalance < 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-orange-200">
                <p className="text-xs sm:text-sm text-orange-800">
                  ⚠️ {t('supplier.they_owe')} <strong>₹{Math.abs(summary.outstandingBalance).toFixed(0)}</strong>
                </p>
              </div>
            )}
            {summary.outstandingBalance === 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-slate-200">
                <p className="text-xs sm:text-sm text-slate-800">
                  ✅ {t('supplier.settled')}
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 p-4 bg-white rounded-lg border border-slate-200">
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mb-3">⚡ {t('common.actions')}:</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('common.note')} डिलीवरी जोड़ने, वस्तु देने या भुगतान दर्ज करने के लिए ऊपर दिए गए बटन का उपयोग करें। 
              सभी लेनदेन तुरंत दिखाई देंगे और बैलेंस स्वचालित रूप से अपडेट होगा।
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
