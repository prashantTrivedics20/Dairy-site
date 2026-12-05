import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { FullPageLoader } from '../../components/ui/Loading'
import type { DashboardStats } from '../../types'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function Dashboard() {
  const navigate = useNavigate()
  const lang = getCurrentLang()

  const { data, isLoading, error } = useQuery<DashboardStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await api.get('/admin/stats')
      return res.data
    },
  })

  if (isLoading) return <FullPageLoader />

  if (error) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{t('common.error', lang)}</p>
          <Button onClick={() => window.location.reload()}>{t('common.retry', lang)}</Button>
        </div>
      </AdminLayout>
    )
  }

  const stats = data!.stats

  // Transform monthly data for chart
  const monthlyData = data!.monthlyNewDairies.map((item) => ({
    month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
    count: item.count,
  }))

  // Transform plan distribution for pie chart
  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6b7280']
  const planData = data!.planDistribution.map((item) => ({
    name: item._id,
    value: item.count,
  }))

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('admin.dashboard.title', lang)}</h1>
        <Button onClick={() => navigate('/admin/dairies/new')}>
          {t('admin.add_dairy', lang)}
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatCard title={t('admin.total_dairies', lang)} value={stats.totalDairies} />
        <StatCard title={t('admin.active', lang)} value={stats.activeDairies} variant="success" />
        <StatCard title={t('admin.trial', lang)} value={stats.trialDairies} variant="warning" />
        <StatCard title={t('admin.expired', lang)} value={stats.expiredDairies} variant="error" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
        {/* Bar chart - monthly new dairies */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-4">
            {t('admin.monthly_chart', lang)}
          </h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">{t('common.no_data', lang)}</p>
          )}
        </div>

        {/* Pie chart - plan distribution */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-4">
            {t('admin.plan_dist', lang)}
          </h3>
          {planData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={planData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {planData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">{t('common.no_data', lang)}</p>
          )}
        </div>
      </div>

      {/* Tables row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Expiring dairies */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
            <h3 className="text-base md:text-lg font-semibold text-gray-900">
              {t('admin.expiring_soon', lang)}
            </h3>
          </div>
          <div className="p-4 md:p-6">
            {data!.expiringDairies.length > 0 ? (
              <div className="space-y-3">
                {data!.expiringDairies.map((dairy) => (
                  <div
                    key={dairy._id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 px-3 border border-gray-100 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <div className="mb-2 sm:mb-0">
                      <div className="font-medium text-gray-900">{dairy.name}</div>
                      <div className="text-sm text-gray-500">
                        Expiry: {formatDate(dairy.planExpiryDate)}
                      </div>
                    </div>
                    <Badge status={dairy.status as any}>{dairy.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">{t('common.no_data', lang)}</p>
            )}
          </div>
        </div>

        {/* Recent dairies */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-green-100">
            <h3 className="text-base md:text-lg font-semibold text-gray-900">
              {t('admin.recent_dairies', lang)}
            </h3>
          </div>
          <div className="p-4 md:p-6">
            {data!.recentDairies.length > 0 ? (
              <div className="space-y-3">
                {data!.recentDairies.map((dairy) => (
                  <div
                    key={dairy._id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 px-3 border border-gray-100 rounded-lg cursor-pointer hover:bg-green-50 transition-colors"
                    onClick={() => navigate(`/admin/dairies/${dairy._id}`)}
                  >
                    <div className="mb-2 sm:mb-0">
                      <div className="font-medium text-gray-900">{dairy.name}</div>
                      <div className="text-sm text-gray-500">
                        {dairy.createdAt ? formatDate(dairy.createdAt) : ''}
                      </div>
                    </div>
                    <Badge status={dairy.status}>{dairy.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">{t('common.no_data', lang)}</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

interface StatCardProps {
  title: string
  value: number
  variant?: 'default' | 'success' | 'warning' | 'error'
}

function StatCard({ title, value, variant = 'default' }: StatCardProps) {
  const colors = {
    default: 'from-blue-50 to-blue-100 border-blue-200 text-blue-900',
    success: 'from-green-50 to-green-100 border-green-200 text-green-900',
    warning: 'from-amber-50 to-amber-100 border-amber-200 text-amber-900',
    error: 'from-red-50 to-red-100 border-red-200 text-red-900',
  }

  const valueColors = {
    default: 'text-gray-900',
    success: 'text-green-600',
    warning: 'text-amber-600',
    error: 'text-red-600',
  }

  return (
    <div className={`bg-gradient-to-br ${colors[variant]} border rounded-lg p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="text-xs md:text-sm font-medium text-gray-600 mb-2 md:mb-1">{title}</div>
      <div className={`text-2xl md:text-3xl font-bold ${valueColors[variant]}`}>{value}</div>
    </div>
  )
}
