import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTranslation } from '../../hooks/useTranslation'
import { api } from '../../lib/api'
import PageHeader from '../../components/PageHeader'
import { Users, IndianRupee, ArrowRight, TrendingUp } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function OwnerDashboard() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [customerData, setCustomerData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch customers
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers')
      return res.data
    },
  })

  // Fetch ledger data for each customer with dynamic date range
  useEffect(() => {
    const fetchAllLedgers = async () => {
      if (!customers || customers.length === 0) {
        setCustomerData([])
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        // Calculate date range: last 90 days
        const today = new Date()
        const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
        const fromDate = ninetyDaysAgo.toISOString().split('T')[0]
        const toDate = today.toISOString().split('T')[0]

        const ledgerPromises = customers.map((c: any) => 
          api.get(`/customers/${c._id}/ledger?from=${fromDate}&to=${toDate}`)
            .then(res => ({
              ...c,
              ledger: res.data
            }))
            .catch(err => {
              console.error(`Error fetching ledger for ${c.name}:`, err)
              return { ...c, ledger: null }
            })
        )
        const data = await Promise.all(ledgerPromises)
        setCustomerData(data)
      } catch (err) {
        console.error('Error fetching ledgers:', err)
        setCustomerData([])
      } finally {
        setLoading(false)
      }
    }

    fetchAllLedgers()
  }, [customers])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <PageHeader title={t('dashboard.title')} subtitle={`${t('dashboard.welcome')} ${user?.name}!`} />

      <div className="max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-8 space-y-6">
        {/* Header Stats - 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <StatCard
            icon={Users}
            label={t('dashboard.total_customers')}
            value={customers.length || 0}
            color="blue"
          />
          <StatCard
            icon={IndianRupee}
            label={t('dashboard.total_outstanding')}
            value={`₹${customerData.reduce((sum, c) => sum + (c.ledger?.summary?.outstandingBalance || 0), 0).toFixed(0)}`}
            color="green"
          />
          <StatCard
            icon={TrendingUp}
            label={t('dashboard.total_milk_month')}
            value={`${customerData.reduce((sum, c) => sum + (c.ledger?.summary?.totalMilk || 0), 0).toFixed(1)}L`}
            color="emerald"
          />
        </div>

        {/* Customers List with their Data */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">{t('dashboard.all_customers')}</h2>
            <span className="text-sm text-slate-500">{customers.length} {t('dashboard.total_customers')}</span>
          </div>
          <p className="text-slate-600 text-sm md:text-base">{t('dashboard.click_customer')}</p>
          
          {loading ? (
            <div className="text-center py-12 text-slate-500">
              <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-2"></div>
              <p>{t('common.loading')}</p>
            </div>
          ) : customerData.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('customer.title')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('common.phone')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('customer.total_quantity')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('customer.milk_amount')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('customer.items_issued')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('nav.payments')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">{t('customer.balance')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerData.map((customer: any) => {
                      const ledger = customer.ledger?.summary || {}
                      const balance = ledger.outstandingBalance || 0
                      const balanceColor = balance > 0 ? 'text-green-600' : balance < 0 ? 'text-red-600' : 'text-slate-600'
                      
                      return (
                        <tr key={customer._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 font-medium text-slate-900">{customer.name}</td>
                          <td className="py-3 px-4 text-slate-600">{customer.phone || '-'}</td>
                          <td className="py-3 px-4 font-semibold text-blue-600">{(ledger.totalMilk || 0).toFixed(1)}L</td>
                          <td className="py-3 px-4 font-semibold text-blue-600">₹{(ledger.totalMilkAmount || 0).toFixed(0)}</td>
                          <td className="py-3 px-4 font-semibold text-orange-600">₹{(ledger.totalItemsIssued || 0).toFixed(0)}</td>
                          <td className="py-3 px-4 font-semibold text-green-600">₹{(ledger.totalPayments || 0).toFixed(0)}</td>
                          <td className={`py-3 px-4 font-bold ${balanceColor}`}>₹{Math.abs(balance).toFixed(0)}</td>
                          <td className="py-3 px-4">
                            <Link
                              to={`/dashboard/customers/${customer._id}`}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded"
                            >
                              {t('customer.detail_header')}
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden grid gap-4">
                {customerData.map((customer: any) => {
                  const ledger = customer.ledger?.summary || {}
                  const balance = ledger.outstandingBalance || 0
                  const balanceColor = balance > 0 ? 'text-green-600' : balance < 0 ? 'text-red-600' : 'text-slate-600'
                  
                  return (
                    <div key={customer._id} className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900">{customer.name}</h3>
                          <p className="text-sm text-slate-600">{customer.phone || '-'}</p>
                        </div>
                        <span className={`text-sm font-bold ${balanceColor}`}>
                          ₹{Math.abs(balance).toFixed(0)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded-md p-3 border border-slate-200">
                          <p className="text-xs text-slate-500 font-medium">{t('customer.total_quantity')}</p>
                          <p className="text-lg font-bold text-blue-600">{(ledger.totalMilk || 0).toFixed(1)}L</p>
                        </div>
                        <div className="bg-white rounded-md p-3 border border-slate-200">
                          <p className="text-xs text-slate-500 font-medium">{t('customer.milk_amount')}</p>
                          <p className="text-lg font-bold text-blue-600">₹{(ledger.totalMilkAmount || 0).toFixed(0)}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 border border-slate-200">
                          <p className="text-xs text-slate-500 font-medium">{t('customer.items_issued')}</p>
                          <p className="text-lg font-bold text-orange-600">₹{(ledger.totalItemsIssued || 0).toFixed(0)}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 border border-slate-200">
                          <p className="text-xs text-slate-500 font-medium">{t('nav.payments')}</p>
                          <p className="text-lg font-bold text-green-600">₹{(ledger.totalPayments || 0).toFixed(0)}</p>
                        </div>
                      </div>

                      <Link
                        to={`/dashboard/customers/${customer._id}`}
                        className="w-full inline-flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-md transition-colors"
                      >
                        {t('customer.detail_header')}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <p className="mb-4">{t('common.no_records')}</p>
              <Link to="/dashboard/customers" className="text-blue-600 hover:underline font-medium">
                {t('customer.add_new')}
              </Link>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">{t('dashboard.info_header')}</h3>
          <p className="text-blue-800">
            {t('dashboard.info_desc')}
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }: any) {
  const colorMap: Record<string, string> = {
    blue: 'from-blue-50 to-blue-100 text-blue-600 border-blue-200',
    green: 'from-green-50 to-green-100 text-green-600 border-green-200',
    emerald: 'from-emerald-50 to-emerald-100 text-emerald-600 border-emerald-200',
    purple: 'from-purple-50 to-purple-100 text-purple-600 border-purple-200',
  }

  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} border rounded-lg p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
        </div>
        <Icon className="w-8 h-8 opacity-20" />
      </div>
    </div>
  )
}
