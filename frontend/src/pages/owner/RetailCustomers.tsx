import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, Eye, IndianRupee, Package, TrendingUp } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function RetailCustomers() {
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    village: '',
    address: '',
    openingBalance: '',
    ratePerLiter: '',
  })

  // Fetch retail customers
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['retail-customers'],
    queryFn: async () => {
      const res = await api.get('/retail-customers')
      return res.data
    },
  })

  // Filter customers based on search
  const filteredCustomers = customers.filter((c: any) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.phone && c.phone.includes(searchQuery)) ||
    (c.village && c.village.toLowerCase().includes(searchQuery))
  )

  // Add/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (editId) {
        return api.patch(`/retail-customers/${editId}`, {
          name: data.name,
          phone: data.phone,
          village: data.village,
          address: data.address,
          openingBalance: data.openingBalance ? parseFloat(data.openingBalance) : 0,
          ratePerLiter: data.ratePerLiter ? parseFloat(data.ratePerLiter) : 0,
        })
      } else {
        return api.post('/retail-customers', {
          name: data.name,
          phone: data.phone,
          village: data.village,
          address: data.address,
          openingBalance: data.openingBalance ? parseFloat(data.openingBalance) : 0,
          ratePerLiter: data.ratePerLiter ? parseFloat(data.ratePerLiter) : 0,
        })
      }
    },
    onSuccess: () => {
      showToast('success', editId ? 'खुदरा ग्राहक अपडेट हुआ' : 'खुदरा ग्राहक जोड़ा गया')
      queryClient.invalidateQueries({ queryKey: ['retail-customers'] })
      setShowForm(false)
      setEditId(null)
      setFormData({ name: '', phone: '', village: '', address: '', openingBalance: '', ratePerLiter: '' })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || 'कुछ गड़बड़ हुई')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/retail-customers/${id}`),
    onSuccess: () => {
      showToast('success', 'खुदरा ग्राहक हटा दिया गया')
      queryClient.invalidateQueries({ queryKey: ['retail-customers'] })
    },
  })

  const handleEdit = (customer: any) => {
    setFormData({
      name: customer.name,
      phone: customer.phone || '',
      village: customer.village || '',
      address: customer.address || '',
      openingBalance: customer.openingBalance ? (customer.openingBalance / 100).toString() : '',
      ratePerLiter: customer.ratePerLiter ? (customer.ratePerLiter / 100).toString() : '',
    })
    setEditId(customer._id)
    setShowForm(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      showToast('error', 'नाम जरूरी है')
      return
    }
    mutation.mutate(formData)
  }

  const handleDeleteClick = (customer: any) => {
    if (window.confirm(`⚠️ ${customer.name} को delete करेंगे? सभी sales और payments भी डिलीट हो जाएंगे।\n\nक्या आप सुनिश्चित हैं?`)) {
      deleteMutation.mutate(customer._id)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="खुदरा ग्राहक"
        subtitle="गाँव के लोग जो दूध अपने use के लिए लेते हैं"
      />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">खुदरा ग्राहक सूची</h2>
          <Button
            onClick={() => {
              setShowForm(true)
              setEditId(null)
              setFormData({ name: '', phone: '', village: '', address: '', openingBalance: '', ratePerLiter: '' })
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-5 h-5" />
            नया खुदरा ग्राहक जोड़ें
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <Input
            label="ग्राहक खोजें"
            type="text"
            placeholder="नाम, फोन, या गाँव से खोजें..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? 'खुदरा ग्राहक संपादित करें' : 'नया खुदरा ग्राहक जोड़ें'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="नाम *"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <Input
                  label="फोन नंबर"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10 digits"
                />
                <Input
                  label="गाँव"
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                />
                <Input
                  label="पता"
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street address for delivery"
                />
                <Input
                  label="Opening Balance (₹) - पूरे नंबर में"
                  type="number"
                  step="1"
                  value={formData.openingBalance}
                  onChange={(e) => {
                    let val = e.target.value
                    if (val.includes('.')) {
                      val = val.split('.')[0]
                    }
                    setFormData({ ...formData, openingBalance: val })
                  }}
                  placeholder="0"
                />
                <Input
                  label="Default Rate (₹/लीटर) - पूरे नंबर में"
                  type="number"
                  step="1"
                  value={formData.ratePerLiter}
                  onChange={(e) => {
                    let val = e.target.value
                    if (val.includes('.')) {
                      val = val.split('.')[0]
                    }
                    setFormData({ ...formData, ratePerLiter: val })
                  }}
                  placeholder="60"
                />
              </div>

              <div className="flex gap-2 border-t pt-4">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? 'सहेजा जा रहा है...' : editId ? '✓ अपडेट करें' : '✓ जोड़ें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditId(null)
                    setFormData({ name: '', phone: '', village: '', address: '', openingBalance: '', ratePerLiter: '' })
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Customers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full text-center py-12 text-slate-500">लोड हो रहा है...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500">कोई खुदरा ग्राहक नहीं मिला</div>
          ) : (
            filteredCustomers.map((customer: any) => (
              <div
                key={customer._id}
                className="bg-white rounded-lg shadow-md border border-slate-200 p-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{customer.name}</h3>
                    {customer.phone && <p className="text-sm text-slate-600">📞 {customer.phone}</p>}
                  </div>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                    खुदरा
                  </span>
                </div>

                {customer.village && (
                  <p className="text-sm text-slate-600 mb-3">📍 {customer.village}</p>
                )}

                {/* Info Cards */}
                <div className="space-y-2 mb-4 text-sm bg-slate-50 p-3 rounded">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Opening Balance:</span>
                    <span className="font-semibold">₹{(customer.openingBalance).toFixed(0)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/dashboard/retail-customers/${customer._id}`)}
                    className="flex-1 p-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    विवरण
                  </button>
                  <button
                    onClick={() => handleEdit(customer)}
                    className="flex-1 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClick(customer)}
                    className="flex-1 p-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Stats */}
        {filteredCustomers.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल ग्राहक</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{filteredCustomers.length}</p>
                </div>
                <Package className="w-8 h-8 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-sm border border-green-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल Opening Balance</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    ₹{(filteredCustomers.reduce((sum: number, c: any) => sum + (c.openingBalance || 0), 0)).toFixed(0)}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Average Rate</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    ₹{(filteredCustomers.reduce((sum: number, c: any) => sum + (c.ratePerLiter || 0), 0) / filteredCustomers.length).toFixed(0)}/L
                  </p>
                </div>
                <IndianRupee className="w-8 h-8 text-purple-500 opacity-20" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
