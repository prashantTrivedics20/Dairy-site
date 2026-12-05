import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, Eye, IndianRupee, Package, TrendingUp } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function RetailCustomers() {
  const { t } = useTranslation()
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
      showToast('success', editId ? t('retail.updated') : t('retail.added'))
      queryClient.invalidateQueries({ queryKey: ['retail-customers'] })
      setShowForm(false)
      setEditId(null)
      setFormData({ name: '', phone: '', village: '', address: '', openingBalance: '', ratePerLiter: '' })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/retail-customers/${id}`),
    onSuccess: () => {
      showToast('success', t('retail.deleted'))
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
      showToast('error', t('validation.name_required'))
      return
    }
    mutation.mutate(formData)
  }

  const handleDeleteClick = (customer: any) => {
    if (window.confirm(`⚠️ ${customer.name} ${t('common.close')}? ${t('msg.deleted_permanently')}\n\n${t('customer.delete_confirm')}`)) {
      deleteMutation.mutate(customer._id)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <PageHeader
        title={t('retail.title')}
        subtitle={t('retail.subtitle')}
      />

      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 md:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">{t('retail.list')}</h2>
          <Button
            onClick={() => {
              setShowForm(true)
              setEditId(null)
              setFormData({ name: '', phone: '', village: '', address: '', openingBalance: '', ratePerLiter: '' })
            }}
            className="bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            {t('retail.add')}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <Input
            label={t('retail.search')}
            type="text"
            placeholder={t('retail.search_ph')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 border border-slate-200">
            <h3 className="text-base md:text-lg font-semibold mb-4">
              {editId ? t('retail.edit_form') : t('retail.add_form')}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={`${t('common.name')} *`}
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <Input
                  label={t('common.phone')}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="10 digits"
                />
                <Input
                  label={t('common.village')}
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                />
                <Input
                  label={t('retail.address')}
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder={t('retail.address_ph')}
                />
                <Input
                  label={t('retail.opening_balance_title')}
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
                  label={t('retail.default_rate')}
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

              <div className="flex flex-col sm:flex-row gap-2 border-t pt-4">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? t('common.updating') : editId ? `✓ ${t('common.edit')}` : `✓ ${t('common.add')}`}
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
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Customers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {isLoading ? (
            <div className="col-span-full text-center py-12 text-slate-500">{t('common.loading')}</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500">{t('common.no_records')}</div>
          ) : (
            filteredCustomers.map((customer: any) => (
              <div
                key={customer._id}
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md hover:border-green-300 transition-all group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-base md:text-lg font-semibold text-slate-900">{customer.name}</h3>
                    {customer.phone && <p className="text-sm text-slate-600">📞 {customer.phone}</p>}
                  </div>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded flex-shrink-0">
                    {t('retail.title')}
                  </span>
                </div>

                {customer.village && (
                  <p className="text-sm text-slate-600 mb-3">📍 {customer.village}</p>
                )}

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-2 mb-4 text-sm bg-slate-50 p-3 rounded-lg">
                  <div>
                    <p className="text-slate-600 font-medium">{t('retail.opening_balance')}</p>
                    <p className="font-bold text-slate-900">₹{(customer.openingBalance).toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 font-medium">{t('retail.default_rate')}</p>
                    <p className="font-bold text-slate-900">₹{customer.ratePerLiter || '-'}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => navigate(`/dashboard/retail-customers/${customer._id}`)}
                    className="flex-1 p-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold flex items-center justify-center gap-2 text-sm transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    {t('common.details')}
                  </button>
                  <button
                    onClick={() => handleEdit(customer)}
                    className="flex-1 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-sm transition-colors"
                  >
                    ✏️ {t('common.edit')}
                  </button>
                  <button
                    onClick={() => handleDeleteClick(customer)}
                    className="flex-1 p-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold text-sm transition-colors"
                  >
                    🗑️ {t('common.delete')}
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
                  <p className="text-sm text-slate-600">{t('retail.total_customers')}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{filteredCustomers.length}</p>
                </div>
                <Package className="w-8 h-8 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-sm border border-green-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">{t('retail.opening_balance')}</p>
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
                  <p className="text-sm text-slate-600">{t('retail.average_rate')}</p>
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
