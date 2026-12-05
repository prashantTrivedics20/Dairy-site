import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Eye, TrendingDown, IndianRupee, Package } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function Suppliers() {
  const { t } = useTranslation()
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { showToast: _ } = useToast() // Suppress unused warning
  const queryClient = useQueryClient() // Suppress unused warning
  _ // Silence linter
  queryClient // Silence linter

  // Fetch suppliers (milk_buyer or both type customers)
  const { data: suppliers = [], isLoading } = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const res = await api.get('/suppliers')
      return res.data
    },
  })

  // Fetch balances for all suppliers
  const { data: balances = {} } = useQuery({
    queryKey: ['supplier-balances', suppliers.map((s: any) => s._id).join(',')],
    queryFn: async () => {
      if (suppliers.length === 0) return {}
      const balanceMap: Record<string, any> = {}
      for (const supplier of suppliers) {
        try {
          const res = await api.get(`/suppliers/${supplier._id}/balance`)
          balanceMap[supplier._id] = res.data
        } catch (err) {
          console.error('Error fetching balance:', err)
        }
      }
      return balanceMap
    },
    enabled: suppliers.length > 0,
  })

  // Filter suppliers based on search
  const filteredSuppliers = suppliers.filter((s: any) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.phone && s.phone.includes(searchQuery))
  )

  const handleViewDetails = (id: string) => {
    navigate(`/dashboard/suppliers/${id}`)
  }

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return 'text-green-600' // We owe them
    if (balance < 0) return 'text-red-600'  // They owe us
    return 'text-slate-600'
  }

  const getBalanceBg = (balance: number) => {
    if (balance > 0) return 'bg-green-50'
    if (balance < 0) return 'bg-red-50'
    return 'bg-slate-50'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <PageHeader
        title={t('supplier.title')}
        subtitle={t('supplier.subtitle')}
      />

      <div className="max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-8">
        {/* Header with Info */}
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">{t('supplier.list')}</h2>
          <p className="text-slate-600 text-sm md:text-base">{t('supplier.desc')}</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <Input
            label={t('supplier.search')}
            type="text"
            placeholder={t('supplier.search_ph')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Suppliers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full text-center py-12 text-slate-500">
              {t('common.loading')}
            </div>
          ) : filteredSuppliers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500">
              {t('common.no_records')}
            </div>
          ) : (
            filteredSuppliers.map((supplier: any) => {
              const balance = balances[supplier._id] || {}
              return (
                <div
                  key={supplier._id}
                  className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md hover:border-blue-300 transition-all group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="text-base md:text-lg font-semibold text-slate-900">{supplier.name}</h3>
                      <p className="text-sm text-slate-600">{t('customer.code')}: {supplier.code}</p>
                    </div>
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded flex-shrink-0">
                      {supplier.customerType === 'milk_buyer' ? t('supplier.buyer') : t('supplier.both')}
                    </span>
                  </div>

                  <div className="space-y-1 mb-4 text-sm">
                    {supplier.phone && (
                      <p className="text-slate-700">📞 {supplier.phone}</p>
                    )}
                    {supplier.village && (
                      <p className="text-slate-700">📍 {supplier.village}</p>
                    )}
                  </div>

                  {/* Balance Card */}
                  <div className={`p-3 rounded-lg ${getBalanceBg(balance.balance || 0)} mb-4 border border-slate-200`}>
                    <p className="text-xs font-medium text-slate-600 mb-1">{t('supplier.balance')}</p>
                    <p className={`text-xl md:text-2xl font-bold ${getBalanceColor(balance.balance || 0)}`}>
                      ₹{Math.abs(balance.balance ? balance.balance / 100 : 0).toFixed(0)}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 font-medium">
                      {balance.balance > 0 ? t('supplier.we_owe') : balance.balance < 0 ? t('supplier.they_owe') : t('supplier.settled')}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-slate-50 p-2 rounded text-center border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium">{t('supplier.procured')}</p>
                      <p className="text-sm font-semibold text-slate-900">
                      </p>
                    </div>
                    <div className="bg-slate-50 p-2 rounded text-center border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium">{t('payment.title')}</p>
                      <p className="text-sm font-semibold text-slate-900">
                        ₹{(balance.totalPaid ? balance.totalPaid / 100 : 0).toFixed(0)}
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleViewDetails(supplier._id)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    {t('common.details')}
                  </Button>
                </div>
              )
            })
          )}
        </div>

        {/* Summary Stats */}
        {filteredSuppliers.length > 0 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm border border-blue-200 p-4 md:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{t('supplier.total')}</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-900 mt-2">{filteredSuppliers.length}</p>
                </div>
                <Package className="w-10 h-10 md:w-12 md:h-12 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-sm border border-green-200 p-4 md:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{t('supplier.total_procured')}</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-900 mt-2">
                    ₹{(
                      Object.values(balances).reduce((sum: number, b: any) => sum + (b.totalProcured || 0), 0) / 100
                    ).toFixed(0)}
                  </p>
                </div>
                <TrendingDown className="w-10 h-10 md:w-12 md:h-12 text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-sm border border-purple-200 p-4 md:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{t('supplier.total_paid')}</p>
                  <p className="text-2xl md:text-3xl font-bold text-slate-900 mt-2">
                    ₹{(
                      Object.values(balances).reduce((sum: number, b: any) => sum + (b.totalPaid || 0), 0) / 100
                    ).toFixed(0)}
                  </p>
                </div>
                <IndianRupee className="w-10 h-10 md:w-12 md:h-12 text-purple-500 opacity-20" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
