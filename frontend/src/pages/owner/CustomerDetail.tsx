import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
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
      showToast('success', 'ग्राहक अपडेट हुआ')
      queryClient.invalidateQueries({ queryKey: ['customer', id] })
      setEditMode(false)
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || 'अपडेट विफल')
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
      showToast('success', 'डिलीवरी जोड़ी गई')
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
      showToast('error', err.response?.data?.error || 'डिलीवरी जोड़ने में विफल')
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
      showToast('success', 'वस्तु जोड़ी गई')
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
      showToast('error', err.response?.data?.error || 'वस्तु जोड़ने में विफल')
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
      showToast('success', 'भुगतान दर्ज किया गया')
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
      showToast('error', err.response?.data?.error || 'भुगतान दर्ज करने में विफल')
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
    onSuccess: () => {
      showToast('success', 'वस्तु प्रकार बनाया गया!')
      queryClient.invalidateQueries({ queryKey: ['itemTypes'] })
      setShowCreateItem(false)
      setNewItemType({ name: '', unitPrice: '', description: '' })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || 'वस्तु प्रकार बनाने में विफल')
    },
  })

  // Verify deduction mutation
  const verifyMutation = useMutation({
    mutationFn: (deductionId: string) => api.patch(`/deductions/${deductionId}/verify`, {}),
    onSuccess: () => {
      showToast('success', 'वस्तु सत्यापित की गई')
      queryClient.invalidateQueries({ queryKey: ['customer-ledger', id, dateRange] })
    },
  })

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">लोड हो रहा है...</div>
  }

  if (!customer) {
    return <div className="p-8 text-center text-slate-500">ग्राहक नहीं मिला</div>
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
        subtitle="ग्राहक के खाते का विवरण"
      />

      <div className="max-w-7xl mx-auto p-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/customers')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          वापस जाएं
        </button>

        {/* Customer Info Card */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">{customer.name}</h2>
              <p className="text-slate-600 mt-1">कोड: {customer.code}</p>
            </div>
            <Button
              onClick={() => setEditMode(!editMode)}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              संपादित करें
            </Button>
          </div>

          {!editMode ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-600">फोन</p>
                <p className="text-lg font-medium text-slate-900">{customer.phone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">गाँव</p>
                <p className="text-lg font-medium text-slate-900">{customer.village || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">स्थिति</p>
                <p className="text-lg font-medium text-green-600">सक्रिय</p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                updateCustomerMutation.mutate({ phone: editForm.phone, village: editForm.village })
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <Input
                label="नाम"
                type="text"
                value={editForm.name}
                disabled
              />
              <Input
                label="फोन"
                type="tel"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
              <Input
                label="गाँव"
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
                  {updateCustomerMutation.isPending ? 'Save हो रहा है...' : 'सहेजें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 w-full"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">कुल मात्रा</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{summary.totalMilk.toFixed(1)}L</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">दूध राशि</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">₹{(summary.totalMilkAmount || 0).toFixed(2)}</p>
              </div>
              <IndianRupee className="w-8 h-8 text-purple-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow-sm border border-orange-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">वस्तु काटी</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">₹{(summary.totalItemsIssued || 0).toFixed(2)}</p>
              </div>
              <Package className="w-8 h-8 text-orange-500 opacity-20" />
            </div>
          </div>

              <div className={`bg-gradient-to-br ${balanceBg} rounded-lg shadow-sm border p-4`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">बकाया बैलेंस</p>
                <p className={`text-2xl font-bold mt-2 ${balanceColor}`}>
                  ₹{Math.abs(summary.outstandingBalance).toFixed(2)}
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
                {range_opt === '1month' ? '1 महीना' : '2 महीने'}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <Button onClick={() => setShowAddDelivery(!showAddDelivery)} className="bg-green-600 hover:bg-green-700 text-white">
            + डिलीवरी जोड़ें
          </Button>
          <Button onClick={() => setShowIssueItem(!showIssueItem)} className="bg-orange-600 hover:bg-orange-700 text-white">
            + वस्तु दें
          </Button>
          <Button onClick={() => setShowRecordPayment(!showRecordPayment)} className="bg-blue-600 hover:bg-blue-700 text-white">
            + भुगतान दर्ज करें
          </Button>
        </div>

        {/* Add Delivery Form */}
        {showAddDelivery && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">नई डिलीवरी जोड़ें - {customer.name}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newDelivery.quantity || !newDelivery.rate) {
                  showToast('error', 'मात्रा और दर दोनों जरूरी हैं')
                  return
                }
                addDeliveryMutation.mutate(newDelivery)
              }}
              className="space-y-4"
            >
              <Input
                label="तारीख"
                type="date"
                value={newDelivery.date}
                onChange={(e) => setNewDelivery({ ...newDelivery, date: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">शिफ्ट (optional)</label>
                <select
                  value={newDelivery.shift}
                  onChange={(e) => setNewDelivery({ ...newDelivery, shift: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="morning">🌅 सुबह</option>
                  <option value="evening">🌙 शाम</option>
                  <option value="other">अन्य</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="मात्रा (लीटर) *"
                  type="number"
                  step="0.1"
                  placeholder="5.5"
                  value={newDelivery.quantity}
                  onChange={(e) => setNewDelivery({ ...newDelivery, quantity: e.target.value })}
                  required
                />
                <Input
                  label="दर (₹/लीटर) * - पूरे नंबर में"
                  type="number"
                  step="1"
                  placeholder="60"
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
                label="नोट्स (optional)"
                type="text"
                value={newDelivery.notes}
                onChange={(e) => setNewDelivery({ ...newDelivery, notes: e.target.value })}
                placeholder="अतिरिक्त जानकारी..."
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={addDeliveryMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {addDeliveryMutation.isPending ? 'जोड़ा जा रहा है...' : 'जोड़ें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddDelivery(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Issue Item Form */}
        {showIssueItem && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">वस्तु दें - {customer.name}</h3>
            
            {itemTypes.length === 0 ? (
              <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 text-center">
                <p className="text-blue-900 font-medium mb-3">⚠️ कोई वस्तु प्रकार नहीं मिल रहा</p>
                <p className="text-sm text-blue-800 mb-4">
                  पहले वस्तु प्रकार setup करने होंगे। जैसे: Choker, Feed, etc.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button
                    type="button"
                    onClick={() => setShowCreateItem(true)}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    + यहीं बनाएं
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowIssueItem(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-slate-900"
                  >
                    बंद करें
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
                  label="तारीख"
                  type="date"
                  value={newItem.date}
                  onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">वस्तु चुनें</label>
                  <select
                    value={newItem.itemTypeId}
                    onChange={(e) => setNewItem({ ...newItem, itemTypeId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">-- वस्तु चुनें --</option>
                    {itemTypes.map((it: any) => (
                      <option key={it._id} value={it._id}>
                        {it.name} (₹{it.unitPrice} प्रति यूनिट)
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="मात्रा"
                  type="number"
                  step="1"
                  placeholder="जैसे: 2"
                  value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                required
              />

              <Input
                label="नोट्स (optional)"
                type="text"
                value={newItem.notes}
                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                placeholder="अतिरिक्त जानकारी..."
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={issueItemMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {issueItemMutation.isPending ? 'दिया जा रहा है...' : 'वस्तु दें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowIssueItem(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
            )}
          </div>
        )}

        {/* Record Payment Form */}
        {showRecordPayment && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">भुगतान दर्ज करें - {customer.name}</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                recordPaymentMutation.mutate(newPayment)
              }}
              className="space-y-4"
            >
              <Input
                label="तारीख"
                type="date"
                value={newPayment.date}
                onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })}
                required
              />

              <Input
                label="राशि (₹)"
                type="number"
                step="1"
                placeholder="1000"
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">भुगतान विधि</label>
                <select
                  value={newPayment.method}
                  onChange={(e) => setNewPayment({ ...newPayment, method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="cash">नकद</option>
                  <option value="upi">UPI</option>
                  <option value="bank">बैंक ट्रांसफर</option>
                  <option value="other">अन्य</option>
                </select>
              </div>

              <Input
                label="संदर्भ (optional)"
                type="text"
                placeholder="UPI ID, चेक नंबर, आदि"
                value={newPayment.reference}
                onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={recordPaymentMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {recordPaymentMutation.isPending ? 'दर्ज किया जा रहा है...' : 'भुगतान दर्ज करें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowRecordPayment(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Create Item Type Form */}
        {showCreateItem && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">✨ नई वस्तु प्रकार बनाएं</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newItemType.name.trim() || !newItemType.unitPrice) {
                  showToast('error', 'नाम और दर दोनों जरूरी हैं')
                  return
                }
                createItemTypeMutation.mutate(newItemType)
              }}
              className="space-y-4"
            >
              <Input
                label="वस्तु का नाम"
                type="text"
                placeholder="जैसे: चोकर, फीड, दलिया"
                value={newItemType.name}
                onChange={(e) => setNewItemType({ ...newItemType, name: e.target.value })}
                required
              />
              <Input
                label="दर (₹ प्रति यूनिट)"
                type="number"
                step="1"
                placeholder="जैसे: 100"
                value={newItemType.unitPrice}
                onChange={(e) => setNewItemType({ ...newItemType, unitPrice: e.target.value })}
                required
              />
              <Input
                label="विवरण (optional)"
                type="text"
                placeholder="अतिरिक्त जानकारी..."
                value={newItemType.description}
                onChange={(e) => setNewItemType({ ...newItemType, description: e.target.value })}
              />

              <div className="bg-blue-50 p-3 rounded border border-blue-200">
                <p className="text-xs text-blue-800">
                  💡 यह वस्तु बन जाने के बाद, आप इसे "वस्तु दें" में use कर सकते हैं।
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createItemTypeMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1"
                >
                  {createItemTypeMutation.isPending ? 'बनाया जा रहा है...' : '✓ बनाएं'}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowCreateItem(false)
                    setShowIssueItem(true) // Show issue item form again
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  बंद करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Detailed Deliveries List */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden mb-6">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">🚚 डिलीवरी का विवरण (सभी)</h3>
            <p className="text-sm text-slate-600 mt-1">हर एक डिलीवरी entry अलग से दिखाई गई है</p>
          </div>

          <div className="overflow-x-auto">
            {!ledger || !ledger.transactions.length ? (
              <div className="p-8 text-center text-slate-500">इस अवधि में कोई डिलीवरी नहीं</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">तारीख</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">शिफ्ट</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">मात्रा (L)</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">दर (₹/L)</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">कुल राशि</th>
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
                              {tx.shift === 'morning' ? '🌅 सुबह' : 
                               tx.shift === 'evening' ? '🌙 शाम' : 
                               'अन्य'}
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
            )}
          </div>
        </div>

        {/* Transactions Summary Table */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden mb-6">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">📋 दैनिक सारांश</h3>
          </div>

          <div className="overflow-x-auto">
            {!ledger || ledger.transactions.length === 0 ? (
              <div className="p-8 text-center text-slate-500">इस अवधि में कोई लेनदेन नहीं</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">तारीख</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">दूध (L)</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">दूध राशि</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">वस्तु/कटौती</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-700">भुगतान</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-700">बैलेंस</th>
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
                                        title="सत्यापित करें"
                                      >
                                        {verifyMutation.isPending ? '...' : 'सत्यापित'}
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
            )}
          </div>
        </div>

        {/* Items Breakdown */}
        {Object.keys(summary.itemsBreakdown).length > 0 && (
          <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">वस्तु विवरण</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(summary.itemsBreakdown).map(([itemName, data]: any) => (
                <div key={itemName} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="font-medium text-slate-900">{itemName}</p>
                  <p className="text-sm text-slate-600 mt-1">मात्रा: {data.quantity}</p>
                  <p className="text-lg font-semibold text-orange-600 mt-2">₹{data.amount.toFixed(0)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Billing Summary - Complete Account Overview */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md border border-blue-200 p-8 mb-6">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">📊 बिलिंग सारांश</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Milk */}
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">कुल दूध</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{summary.totalMilk.toFixed(1)}L</p>
              <p className="text-xs text-slate-500 mt-1">लीटर</p>
            </div>

            {/* Total Milk Amount */}
            <div className="bg-white rounded-lg p-4 border border-purple-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">दूध राशि</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">₹{summary.totalMilkAmount.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">कुल बिक्री</p>
            </div>

            {/* Total Items/Deductions */}
            <div className="bg-white rounded-lg p-4 border border-orange-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">वस्तु/कटौती</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">₹{summary.totalItemsIssued.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">घटाई गई राशि</p>
            </div>

            {/* Total Payments */}
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">भुगतान प्राप्त</p>
              <p className="text-3xl font-bold text-green-600 mt-2">₹{summary.totalPayments.toFixed(0)}</p>
              <p className="text-xs text-slate-500 mt-1">जमा की गई राशि</p>
            </div>
          </div>

          {/* Outstanding Balance - Main Highlight */}
          <div className={`mt-6 p-6 rounded-lg border-2 ${
            summary.outstandingBalance > 0 
              ? 'bg-green-50 border-green-300' 
              : summary.outstandingBalance < 0 
              ? 'bg-orange-50 border-orange-300' 
              : 'bg-slate-50 border-slate-300'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-wider text-slate-600 font-semibold">बकाया बैलेंस (ग्राहक को देना)</p>
                <p className={`text-4xl font-bold mt-2 ${
                  summary.outstandingBalance > 0 
                    ? 'text-green-700' 
                    : summary.outstandingBalance < 0 
                    ? 'text-orange-700' 
                    : 'text-slate-700'
                }`}>
                  ₹{Math.abs(summary.outstandingBalance).toFixed(0)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-600 mb-2">गणना:</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {summary.totalMilkAmount.toFixed(0)} (दूध)<br/>
                  - {summary.totalItemsIssued.toFixed(0)} (वस्तु)<br/>
                  - {summary.totalPayments.toFixed(0)} (भुगतान)<br/>
                  = {Math.abs(summary.outstandingBalance).toFixed(0)}
                </p>
              </div>
            </div>
            
            {summary.outstandingBalance > 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-green-200">
                <p className="text-sm text-green-800">
                  ✅ ग्राहक को <strong>₹{summary.outstandingBalance.toFixed(0)}</strong> देना बाकी है
                </p>
              </div>
            )}
            {summary.outstandingBalance < 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-orange-200">
                <p className="text-sm text-orange-800">
                  ⚠️ ग्राहक ने <strong>₹{Math.abs(summary.outstandingBalance).toFixed(0)}</strong> अतिरिक्त दिया है
                </p>
              </div>
            )}
            {summary.outstandingBalance === 0 && (
              <div className="mt-4 p-3 bg-white rounded border border-slate-200">
                <p className="text-sm text-slate-800">
                  ✅ खाता समायोजित है - कोई बकाया नहीं
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 p-4 bg-white rounded-lg border border-slate-200">
            <p className="text-sm font-semibold text-slate-700 mb-3">⚡ क्विक एक्शन:</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              डिलीवरी जोड़ने, वस्तु देने या भुगतान दर्ज करने के लिए ऊपर दिए गए बटन का उपयोग करें। 
              सभी लेनदेन तुरंत दिखाई देंगे और बैलेंस स्वचालित रूप से अपडेट होगा।
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
