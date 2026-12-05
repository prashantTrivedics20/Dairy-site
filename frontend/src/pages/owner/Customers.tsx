import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, Eye } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function Customers() {
  const { t } = useTranslation()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    phone: '',
    village: '',
    animalType: 'cow',
    customerType: 'milk_provider',
    openingBalance: '',
    upiId: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
  })

  // Fetch customers
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers')
      return res.data
    },
  })

  // Filter customers based on search
  const filteredCustomers = customers.filter((c: any) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.phone && c.phone.includes(searchQuery))
  )

  // Add/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (editId) {
        return api.patch(`/customers/${editId}`, data)
      } else {
        return api.post('/customers', data)
      }
    },
    onSuccess: () => {
      showToast('success', editId ? t('customer.saved') : t('customer.added'))
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      setShowForm(false)
      setEditId(null)
      setFormData({ 
        name: '', 
        code: '',
        phone: '', 
        village: '',
        animalType: 'cow',
        customerType: 'milk_provider',
        openingBalance: '',
        upiId: '',
        bankName: '',
        accountNumber: '',
        ifsc: '',
      })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  // Delete mutation with confirmation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      showToast('success', t('customer.deleted'))
      queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || t('common.error'))
    },
  })

  const handleEdit = (customer: any) => {
    setFormData({
      name: customer.name,
      code: customer.code || '',
      phone: customer.phone || '',
      village: customer.village || '',
      animalType: customer.animalType || 'cow',
      customerType: customer.customerType || 'milk_provider',
      openingBalance: customer.openingBalance ? (customer.openingBalance / 100).toString() : '',
      upiId: customer.upiId || '',
      bankName: customer.bankName || '',
      accountNumber: customer.accountNumber || '',
      ifsc: customer.ifsc || '',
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
    mutation.mutate({
      name: formData.name,
      code: formData.code || `C${Date.now().toString().slice(-4)}`, // Auto-generate if not provided
      phone: formData.phone,
      village: formData.village,
      animalType: formData.animalType,
      customerType: formData.customerType,
      openingBalance: formData.openingBalance ? Math.round(parseFloat(formData.openingBalance) * 100) : 0,
      upiId: formData.upiId,
      bankName: formData.bankName,
      accountNumber: formData.accountNumber,
      ifsc: formData.ifsc,
    } as any)
  }

  const handleDeleteClick = (customer: any) => {
    if (window.confirm(`⚠️ ${customer.name} ${t('customer.delete_confirm')}? ${t('msg.deleted_permanently')} ${t('msg.recovery_not_possible')}`)) {
      deleteMutation.mutate(customer._id)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <PageHeader
        title={t('customer.title')}
        subtitle={t('customer.subtitle')}
      />

      <div className="max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-8">
        {/* Header with Add Button */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">{t('customer.list')}</h2>
          <Button
            onClick={() => {
              setShowForm(true)
              setEditId(null)
              setFormData({ 
                name: '', 
                code: '',
                phone: '', 
                village: '',
                animalType: 'cow',
                customerType: 'milk_provider',
                openingBalance: '',
                upiId: '',
                bankName: '',
                accountNumber: '',
                ifsc: '',
              })
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-5 h-5" />
            {t('customer.add_new')}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <Input
            label={t('customer.search')}
            type="text"
            placeholder={t('customer.search_ph')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? t('customer.edit_form') : t('customer.add_form')}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Type Selection */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <label className="block text-sm font-semibold text-slate-900 mb-3">{t('customer.type')} *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors" style={{borderColor: formData.customerType === 'milk_provider' ? '#16a34a' : '#e2e8f0'}}>
                    <input
                      type="radio"
                      value="milk_provider"
                      checked={formData.customerType === 'milk_provider'}
                      onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium">{t('customer.milk_provider')}</span>
                  </label>
                  <label className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors" style={{borderColor: formData.customerType === 'milk_buyer' ? '#16a34a' : '#e2e8f0'}}>
                    <input
                      type="radio"
                      value="milk_buyer"
                      checked={formData.customerType === 'milk_buyer'}
                      onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium">{t('customer.milk_buyer')}</span>
                  </label>
                  <label className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors" style={{borderColor: formData.customerType === 'both' ? '#16a34a' : '#e2e8f0'}}>
                    <input
                      type="radio"
                      value="both"
                      checked={formData.customerType === 'both'}
                      onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium">{t('customer.both')}</span>
                  </label>
                </div>
              </div>

              {/* Basic Info */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-slate-900 mb-3">{t('customer.info')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label={t('common.name')} 
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                  <Input
                    label={t('customer.code')}
                    type="text"
                    placeholder={t('customer.code_ph')}
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                  <Input
                    label={t('common.phone')}
                    type="tel"
                    placeholder={t('customer.phone_ph')}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  <Input
                    label={t('common.village')}
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  />
                </div>
              </div>

              {/* Animal Type (only for milk providers) */}
              {(formData.customerType === 'milk_provider' || formData.customerType === 'both') && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-slate-900 mb-3">{t('customer.animal_type')}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { value: 'cow', label: '🐄' },
                      { value: 'buffalo', label: '🐃' },
                      { value: 'mixed', label: '🔄' }
                    ].map((type) => (
                      <label key={type.value} className="flex items-center p-3 border-2 rounded-lg cursor-pointer" style={{borderColor: formData.animalType === type.value ? '#3b82f6' : '#e2e8f0'}}>
                        <input
                          type="radio"
                          value={type.value}
                          checked={formData.animalType === type.value}
                          onChange={(e) => setFormData({ ...formData, animalType: e.target.value })}
                          className="mr-2"
                        />
                        <span className="text-sm font-medium">{type.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment Details */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-slate-900 mb-3">{t('customer.payment_details')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label={t('customer.upi_id')}
                    type="text"
                    placeholder={t('customer.upi_ph')}
                    value={formData.upiId}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                  />
                  <Input
                    label={t('customer.bank_name')}
                    type="text"
                    placeholder={t('customer.bank_ph')}
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  />
                  <Input
                    label={t('customer.account_no')}
                    type="text"
                    placeholder={t('common.name')}
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  />
                  <Input
                    label={t('customer.ifsc')}
                    type="text"
                    placeholder={t('customer.ifsc_ph')}
                    value={formData.ifsc}
                    onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })}
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-2 border-t pt-4">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? t('common.updating') : editId ? '✓ ' + t('common.edit') : '✓ ' + t('customer.add_new')}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditId(null)
                    setFormData({ 
                      name: '', 
                      code: '',
                      phone: '', 
                      village: '',
                      animalType: 'cow',
                      customerType: 'milk_provider',
                      openingBalance: '',
                      upiId: '',
                      bankName: '',
                      accountNumber: '',
                      ifsc: '',
                    })
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 px-6"
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Grid View - Better for showing all details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {isLoading ? (
            <div className="col-span-full text-center py-12 text-slate-500">{t('common.loading')}</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500">
              {searchQuery ? t('msg.no_found') : t('common.no_records')}
              {!searchQuery && (
                <button
                  onClick={() => setShowForm(true)}
                  className="text-blue-600 hover:underline font-medium mt-2 block"
                >
                  {t('customer.add_new')}
                </button>
              )}
            </div>
          ) : (
            filteredCustomers.map((customer: any) => (
              <div
                key={customer._id}
                className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md hover:border-green-300 transition-all group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-base md:text-lg font-semibold text-slate-900">{customer.name}</h3>
                    <p className="text-xs text-slate-600">{t('customer.code')}: {customer.code}</p>
                  </div>
                  <span className="inline-block px-2 py-1 rounded text-xs font-semibold flex-shrink-0" style={{
                    backgroundColor: customer.customerType === 'milk_provider' ? '#dbeafe' : customer.customerType === 'milk_buyer' ? '#fef3c7' : '#d1fae5',
                    color: customer.customerType === 'milk_provider' ? '#0369a1' : customer.customerType === 'milk_buyer' ? '#a16207' : '#065f46'
                  }}>
                    {customer.customerType === 'milk_provider' ? '🐄' : customer.customerType === 'milk_buyer' ? '🛒' : '🔄'}
                  </span>
                </div>

                {customer.phone && <p className="text-sm text-slate-600 mb-1">📞 {customer.phone}</p>}
                {customer.village && <p className="text-sm text-slate-600 mb-3">📍 {customer.village}</p>}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <Link
                    to={`/dashboard/customers/${customer._id}`}
                    className="flex-1 p-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold flex items-center justify-center gap-2 text-sm transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    {t('customer.detail_header')}
                  </Link>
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
      </div>
    </div>
  )
}
