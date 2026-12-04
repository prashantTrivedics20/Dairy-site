import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, CheckCircle, AlertCircle, Calendar, Sun, Moon, Edit2, Trash2 } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function Deliveries() {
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
      showToast('success', editingId ? 'डिलीवरी अपडेट हुई' : 'डिलीवरी जोड़ी गई')
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
      resetForm()
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || 'ऑपरेशन विफल')
    },
  })

  // Delete delivery mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/deliveries/${id}`),
    onSuccess: () => {
      showToast('success', 'डिलीवरी हटाई गई')
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
    },
  })

  // Mark as delivered mutation
  const markDeliveredMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/deliveries/${id}`, { status: 'delivered' }),
    onSuccess: () => {
      showToast('success', 'डिलीवरी चिह्नित की गई')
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
      showToast('error', 'कम से कम एक shift में डेटा दर्ज करें')
      return
    }

    if (!editingId && !formData.customerId) {
      showToast('error', 'ग्राहक चुनें')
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
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="डिलीवरी प्रबंधन"
        subtitle="सुबह और शाम की डिलीवरी ट्रैक करें"
      />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header with Add Button */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-slate-900">डिलीवरी सूची</h2>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-slate-600" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <Button
            onClick={() => { setEditingId(null); setShowForm(true); }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-5 h-5" />
            डिलीवरी जोड़ें
          </Button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">{editingId ? 'डिलीवरी संपादित करें' : 'नई डिलीवरी जोड़ें'}</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!editingId && (
                  <div className="form-group">
                    <label className="form-label">ग्राहक</label>
                    <select
                      value={formData.customerId}
                      onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                      className="input"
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
                  label="तारीख"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  disabled={!!editingId}
                />
              </div>

              {/* Morning Shift */}
              <div className="border-l-4 border-orange-400 pl-4 py-2">
                <div className="flex items-center gap-2 mb-3">
                  <Sun className="w-5 h-5 text-orange-500" />
                  <h4 className="font-semibold text-slate-900">सुबह की डिलीवरी</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="मात्रा (लीटर)"
                    type="number"
                    step="0.1"
                    placeholder="जैसे: 5.5"
                    value={formData.morning.quantity}
                    onChange={(e) => setFormData({
                      ...formData,
                      morning: { ...formData.morning, quantity: e.target.value }
                    })}
                  />
                  <Input
                    label="दर (₹/लीटर)"
                    type="number"
                    step="0.1"
                    placeholder="जैसे: 60"
                    value={formData.morning.rate}
                    onChange={(e) => setFormData({
                      ...formData,
                      morning: { ...formData.morning, rate: e.target.value }
                    })}
                  />
                </div>
                {formData.morning.quantity && formData.morning.rate && (
                  <p className="text-sm text-slate-600 mt-2">
                    कुल: ₹{(parseFloat(formData.morning.quantity) * parseFloat(formData.morning.rate)).toFixed(2)}
                  </p>
                )}
              </div>

              {/* Evening Shift */}
              <div className="border-l-4 border-indigo-400 pl-4 py-2">
                <div className="flex items-center gap-2 mb-3">
                  <Moon className="w-5 h-5 text-indigo-500" />
                  <h4 className="font-semibold text-slate-900">शाम की डिलीवरी</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="मात्रा (लीटर)"
                    type="number"
                    step="0.1"
                    placeholder="जैसे: 4.2"
                    value={formData.evening.quantity}
                    onChange={(e) => setFormData({
                      ...formData,
                      evening: { ...formData.evening, quantity: e.target.value }
                    })}
                  />
                  <Input
                    label="दर (₹/लीटर)"
                    type="number"
                    step="0.1"
                    placeholder="जैसे: 60"
                    value={formData.evening.rate}
                    onChange={(e) => setFormData({
                      ...formData,
                      evening: { ...formData.evening, rate: e.target.value }
                    })}
                  />
                </div>
                {formData.evening.quantity && formData.evening.rate && (
                  <p className="text-sm text-slate-600 mt-2">
                    कुल: ₹{(parseFloat(formData.evening.quantity) * parseFloat(formData.evening.rate)).toFixed(2)}
                  </p>
                )}
              </div>

              <Input
                label="नोट्स (optional)"
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="अतिरिक्त जानकारी..."
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? 'Save हो रहा है...' : editingId ? 'अपडेट करें' : 'जोड़ें'}
                </Button>
                <Button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">बाकी डिलीवरी</p>
                <p className="text-2xl font-bold text-slate-900">{getTodayDeliveries().length}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">पूरी डिलीवरी</p>
                <p className="text-2xl font-bold text-slate-900">{getCompletedDeliveries().length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>

        {/* Deliveries List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-slate-500">लोड हो रहा है...</div>
          ) : deliveries.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center text-slate-500">
              कोई डिलीवरी नहीं।{' '}
              <button onClick={() => { setEditingId(null); setShowForm(true); }} className="text-blue-600 hover:underline font-medium">
                जोड़ें
              </button>
            </div>
          ) : (
            deliveries.map((delivery: any) => (
              <div
                key={delivery._id}
                className={`bg-white rounded-lg shadow-sm border border-slate-200 p-4 ${
                  delivery.status === 'delivered' ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-slate-900">{getCustomerName(delivery.customerId)}</p>
                    <p className="text-sm text-slate-600 mt-1">
                      {new Date(delivery.date).toLocaleDateString('hi-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        delivery.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : delivery.status === 'paid'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {delivery.status === 'delivered' ? 'पूरी' : delivery.status === 'paid' ? 'भुगतान' : 'बाकी'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  {delivery.morning?.quantity && (
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Sun className="w-4 h-4 text-orange-500" />
                        <p className="text-sm font-medium text-slate-700">सुबह</p>
                      </div>
                      <p className="text-sm text-slate-600">
                        {delivery.morning.quantity}L × ₹{delivery.morning.rate} = <strong>₹{(delivery.morning.quantity * delivery.morning.rate).toFixed(2)}</strong>
                      </p>
                    </div>
                  )}
                  {delivery.evening?.quantity && (
                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Moon className="w-4 h-4 text-indigo-500" />
                        <p className="text-sm font-medium text-slate-700">शाम</p>
                      </div>
                      <p className="text-sm text-slate-600">
                        {delivery.evening.quantity}L × ₹{delivery.evening.rate} = <strong>₹{(delivery.evening.quantity * delivery.evening.rate).toFixed(2)}</strong>
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <div className="text-lg font-bold text-slate-900">
                    कुल: ₹{calculateTotal(delivery).toFixed(2)}
                  </div>
                  <div className="flex gap-2">
                    {delivery.status === 'pending' && (
                      <>
                        <Button
                          onClick={() => markDeliveredMutation.mutate(delivery._id)}
                          className="bg-green-600 hover:bg-green-700 text-white text-sm"
                        >
                          पूरा करें
                        </Button>
                        <Button
                          onClick={() => handleEdit(delivery)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-sm flex items-center gap-1"
                        >
                          <Edit2 className="w-4 h-4" />
                          संपादित करें
                        </Button>
                      </>
                    )}
                    <Button
                      onClick={() => {
                        if (window.confirm('क्या आप यह डिलीवरी हटाना चाहते हैं?')) {
                          deleteMutation.mutate(delivery._id)
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-sm flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      हटाएं
                    </Button>
                  </div>
                </div>

                {delivery.notes && (
                  <p className="text-sm text-slate-500 mt-3 pt-3 border-t border-slate-200">
                    नोट: {delivery.notes}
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

