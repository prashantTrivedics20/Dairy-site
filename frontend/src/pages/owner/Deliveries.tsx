import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, CheckCircle, AlertCircle, Calendar, Sun, Moon, Edit2, Trash2 } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function Deliveries() {
  const { t } = useTranslation()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0])
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    morning: { quantity: '', rate: '' },
    evening: { quantity: '', rate: '' },
    notes: '',
  })

  // Fetch deliveries
  const { data: deliveries = [], isLoading } = useQuery({
    queryKey: ['deliveries', filterDate],
    queryFn: async () => {
      const res = await api.get(`/deliveries?date=${filterDate}`)
      return res.data
    },
  })

  // Fetch customers for dropdown (only milk providers/farmers)
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers')
      // Filter to show only milk providers (farmers who deliver milk)
      return res.data.filter((c: any) => c.customerType === 'milk_provider' || c.customerType === 'both')
    },
  })

  // Add delivery mutation
  const mutation = useMutation({
    mutationFn: (data: typeof formData): Promise<any> => {
      if (editingId) {
        return api.patch(`/deliveries/${editingId}`, {
          morning: data.morning.quantity || data.morning.rate ? data.morning : undefined,
          evening: data.evening.quantity || data.evening.rate ? data.evening : undefined,
          notes: data.notes,
        })
      } else {
        return api.post('/deliveries', {
          customerId: data.customerId,
          date: data.date,
          morning: data.morning.quantity || data.morning.rate ? data.morning : undefined,
          evening: data.evening.quantity || data.evening.rate ? data.evening : undefined,
          notes: data.notes,
        })
      }
    },
    onSuccess: () => {
      showToast('success', editingId ? t('delivery.updated') : t('delivery.added'))
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
      resetForm()
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  // Delete delivery mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/deliveries/${id}`),
    onSuccess: () => {
      showToast('success', t('delivery.deleted'))
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
    },
  })

  // Mark as delivered mutation
  const markDeliveredMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/deliveries/${id}`, { status: 'delivered' }),
    onSuccess: () => {
      showToast('success', t('delivery.completed'))
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
    },
  })

  const resetForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      morning: { quantity: '', rate: '' },
      evening: { quantity: '', rate: '' },
      notes: '',
    })
  }

  const handleEdit = (delivery: any) => {
    setFormData({
      customerId: delivery.customerId,
      date: delivery.date,
      morning: delivery.morning || { quantity: '', rate: '' },
      evening: delivery.evening || { quantity: '', rate: '' },
      notes: delivery.notes || '',
    })
    setEditingId(delivery._id)
    setShowForm(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate at least one shift has data
    const morningHasData = formData.morning.quantity && formData.morning.rate
    const eveningHasData = formData.evening.quantity && formData.evening.rate
    
    if (!morningHasData && !eveningHasData) {
      showToast('error', t('validation.at_least_one'))
      return
    }

    if (!editingId && !formData.customerId) {
      showToast('error', t('validation.select_customer'))
      return
    }

    mutation.mutate(formData)
  }

  const getTodayDeliveries = () => deliveries.filter((d: any) => d.status === 'pending')
  const getCompletedDeliveries = () => deliveries.filter((d: any) => d.status === 'delivered')

  // Calculate total amount for a delivery
  const calculateTotal = (delivery: any) => {
    let total = 0
    if (delivery.morning?.quantity && delivery.morning?.rate) {
      total += parseFloat(delivery.morning.quantity) * parseFloat(delivery.morning.rate)
    }
    if (delivery.evening?.quantity && delivery.evening?.rate) {
      total += parseFloat(delivery.evening.quantity) * parseFloat(delivery.evening.rate)
    }
    return total
  }

  const getCustomerName = (customerId: string) => {
    const customer = customers.find((c: any) => c._id === customerId)
    return customer?.name || customerId
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <PageHeader
        title={t('delivery.title')}
        subtitle={t('delivery.subtitle')}
      />

      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 md:py-8">
        {/* Header with Add Button */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">{t('delivery.list')}</h2>
            <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 px-3 py-2 w-full sm:w-auto">
              <Calendar className="w-5 h-5 text-slate-600 flex-shrink-0" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="border-0 focus:outline-none text-sm w-full"
              />
            </div>
          </div>
          <Button
            onClick={() => { setEditingId(null); setShowForm(true); }}
            className="bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            {t('delivery.add')}
          </Button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 border border-slate-200">
            <h3 className="text-base md:text-lg font-semibold mb-4">{editingId ? t('delivery.edit') : t('delivery.add_new')}</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!editingId && (
                  <div className="form-group">
                    <label className="form-label">{t('delivery.customer')}</label>
                    <select
                      value={formData.customerId}
                      onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                      className="input w-full"
                      required={!editingId}
                    >
                      <option value="">चुनें...</option>
                      {customers.map((c: any) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <Input
                  label={t('common.date')}
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  disabled={!!editingId}
                />
              </div>

              {/* Morning Shift */}
              <div className="border-l-4 border-orange-400 pl-4 py-2 bg-orange-50 rounded-r-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Sun className="w-5 h-5 text-orange-500" />
                  <h4 className="font-semibold text-slate-900">{t('delivery.morning')}</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={t('delivery.quantity_liter')}
                    type="number"
                    step="0.1"
                    placeholder={t('delivery.quantity_ph')}
                    value={formData.morning.quantity}
                    onChange={(e) => setFormData({
                      ...formData,
                      morning: { ...formData.morning, quantity: e.target.value }
                    })}
                  />
                  <Input
                    label={t('delivery.rate')}
                    type="number"
                    step="0.1"
                    placeholder={t('delivery.rate_ph')}
                    value={formData.morning.rate}
                    onChange={(e) => setFormData({
                      ...formData,
                      morning: { ...formData.morning, rate: e.target.value }
                    })}
                  />
                </div>
                {formData.morning.quantity && formData.morning.rate && (
                  <p className="text-sm text-orange-600 mt-2 font-semibold">
                    {t('common.total')}: ₹{(parseFloat(formData.morning.quantity) * parseFloat(formData.morning.rate)).toFixed(2)}
                  </p>
                )}
              </div>

              {/* Evening Shift */}
              <div className="border-l-4 border-indigo-400 pl-4 py-2 bg-indigo-50 rounded-r-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Moon className="w-5 h-5 text-indigo-500" />
                  <h4 className="font-semibold text-slate-900">{t('delivery.evening')}</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={t('delivery.quantity_liter')}
                    type="number"
                    step="0.1"
                    placeholder={t('delivery.quantity_ph')}
                    value={formData.evening.quantity}
                    onChange={(e) => setFormData({
                      ...formData,
                      evening: { ...formData.evening, quantity: e.target.value }
                    })}
                  />
                  <Input
                    label={t('delivery.rate')}
                    type="number"
                    step="0.1"
                    placeholder={t('delivery.rate_ph')}
                    value={formData.evening.rate}
                    onChange={(e) => setFormData({
                      ...formData,
                      evening: { ...formData.evening, rate: e.target.value }
                    })}
                  />
                </div>
                {formData.evening.quantity && formData.evening.rate && (
                  <p className="text-sm text-indigo-600 mt-2 font-semibold">
                    {t('common.total')}: ₹{(parseFloat(formData.evening.quantity) * parseFloat(formData.evening.rate)).toFixed(2)}
                  </p>
                )}
              </div>

              <Input
                label={t('common.note')}
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder={t('delivery.notes_ph')}
              />

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? t('common.creating') : editingId ? t('common.edit') : t('common.add')}
                </Button>
                <Button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-lg shadow-sm border border-amber-200 p-4 md:p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{t('delivery.pending')}</p>
                <p className="text-3xl md:text-4xl font-bold text-amber-600">{getTodayDeliveries().length}</p>
              </div>
              <AlertCircle className="w-10 h-10 md:w-12 md:h-12 text-amber-500 opacity-20" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg shadow-sm border border-green-200 p-4 md:p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{t('delivery.completed')}</p>
                <p className="text-3xl md:text-4xl font-bold text-green-600">{getCompletedDeliveries().length}</p>
              </div>
              <CheckCircle className="w-10 h-10 md:w-12 md:h-12 text-green-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Deliveries List */}
        <div className="grid gap-4">
          {isLoading ? (
            <div className="text-center py-12 text-slate-500">
              <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-2"></div>
              <p>{t('common.loading')}</p>
            </div>
          ) : deliveries.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center text-slate-500 border border-slate-200">
              <p className="mb-3">{t('common.no_records')}</p>
              <button onClick={() => { setEditingId(null); setShowForm(true); }} className="text-blue-600 hover:underline font-medium">
                {t('delivery.add')}
              </button>
            </div>
          ) : (
            deliveries.map((delivery: any) => (
              <div
                key={delivery._id}
                className={`bg-white rounded-lg shadow-sm border border-slate-200 p-4 md:p-5 hover:shadow-md transition-all ${
                  delivery.status === 'delivered' ? 'opacity-75 bg-slate-50' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-4 border-b border-slate-200">
                  <div>
                    <p className="font-semibold text-slate-900 text-base md:text-lg">{getCustomerName(delivery.customerId)}</p>
                    <p className="text-sm text-slate-600 mt-1">
                      📅 {new Date(delivery.date).toLocaleDateString('hi-IN')}
                    </p>
                  </div>
                  <span
                    className={`inline-block px-3 py-1.5 rounded-full text-sm font-semibold flex-shrink-0 ${
                      delivery.status === 'delivered'
                        ? 'bg-green-100 text-green-700'
                        : delivery.status === 'paid'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {delivery.status === 'delivered' ? t('status.delivered') : delivery.status === 'paid' ? t('status.paid') : t('status.pending')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {delivery.morning?.quantity && (
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-200 hover:border-orange-300 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <Sun className="w-4 h-4 text-orange-500" />
                        <p className="text-sm font-semibold text-slate-700">{t('delivery.morning')}</p>
                      </div>
                      <p className="text-sm text-slate-600">
                        {delivery.morning.quantity}L <span className="text-slate-400">×</span> ₹{delivery.morning.rate} 
                        <span className="ml-2 font-bold text-orange-600">= ₹{(delivery.morning.quantity * delivery.morning.rate).toFixed(2)}</span>
                      </p>
                    </div>
                  )}
                  {delivery.evening?.quantity && (
                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200 hover:border-indigo-300 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <Moon className="w-4 h-4 text-indigo-500" />
                        <p className="text-sm font-semibold text-slate-700">{t('delivery.evening')}</p>
                      </div>
                      <p className="text-sm text-slate-600">
                        {delivery.evening.quantity}L <span className="text-slate-400">×</span> ₹{delivery.evening.rate}
                        <span className="ml-2 font-bold text-indigo-600">= ₹{(delivery.evening.quantity * delivery.evening.rate).toFixed(2)}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t border-slate-200">
                  <div className="text-lg font-bold text-slate-900">
                    {t('common.total')}: <span className="text-green-600">₹{calculateTotal(delivery).toFixed(2)}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {delivery.status === 'pending' && (
                      <>
                        <Button
                          onClick={() => markDeliveredMutation.mutate(delivery._id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs md:text-sm py-2 px-3"
                        >
                          ✓ {t('delivery.mark_complete')}
                        </Button>
                        <Button
                          onClick={() => handleEdit(delivery)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm py-2 px-3 flex items-center gap-1"
                        >
                          <Edit2 className="w-4 h-4" />
                          {t('common.edit')}
                        </Button>
                      </>
                    )}
                    <Button
                      onClick={() => {
                        if (window.confirm(t('customer.delete_confirm'))) {
                          deleteMutation.mutate(delivery._id)
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs md:text-sm py-2 px-3 flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('common.delete')}
                    </Button>
                  </div>
                </div>

                {delivery.notes && (
                  <p className="text-sm text-slate-600 mt-3 pt-3 border-t border-slate-200 bg-slate-50 p-2 rounded">
                    <span className="font-semibold">📝 {t('common.note')}:</span> {delivery.notes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

