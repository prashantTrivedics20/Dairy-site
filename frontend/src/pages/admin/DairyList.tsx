import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Table } from '../../components/ui/Table'
import { FullPageLoader } from '../../components/ui/Loading'
import { EmptyState } from '../../components/ui/EmptyState'
import type { DairyListResponse, Dairy } from '../../types'

export default function DairyList() {
  const navigate = useNavigate()
  const lang = getCurrentLang()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error } = useQuery<DairyListResponse>({
    queryKey: ['admin-dairies', search, statusFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (statusFilter) params.append('status', statusFilter)
      params.append('page', page.toString())
      params.append('limit', '20')

      const res = await api.get(`/admin/dairies?${params}`)
      return res.data
    },
  })

  if (isLoading && page === 1) return <FullPageLoader />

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

  const dairies = data?.dairies || []
  const pagination = data?.pagination

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '-'
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const columns = [
    {
      key: 'name',
      label: t('admin.dairies.title', lang),
      render: (dairy: Dairy) => (
        <div>
          <div className="font-medium text-gray-900">{dairy.name}</div>
          <div className="text-xs text-gray-500">{dairy.village || '-'}</div>
        </div>
      ),
    },
    {
      key: 'owner',
      label: t('admin.dairies.owner', lang),
      render: (dairy: Dairy) => (
        <div>
          <div className="text-gray-900">{dairy.owner?.name || '-'}</div>
          <div className="text-xs text-gray-500">{dairy.owner?.email || '-'}</div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: t('common.phone', lang),
      render: (dairy: Dairy) => dairy.phone || '-',
    },
    {
      key: 'plan',
      label: t('admin.dairies.plan', lang),
      render: (dairy: Dairy) => dairy.plan?.name || 'Trial',
    },
    {
      key: 'expiry',
      label: t('admin.dairies.expiry', lang),
      render: (dairy: Dairy) => formatDate(dairy.planExpiryDate),
    },
    {
      key: 'customers',
      label: t('admin.dairies.customers', lang),
      render: (dairy: Dairy) => dairy.customerCount || 0,
    },
    {
      key: 'status',
      label: t('admin.dairies.status', lang),
      render: (dairy: Dairy) => <Badge status={dairy.status}>{dairy.status}</Badge>,
    },
    {
      key: 'actions',
      label: t('admin.dairies.actions', lang),
      render: (dairy: Dairy) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/admin/dairies/${dairy._id}`)
          }}
          className="text-brand-600 hover:underline text-sm"
        >
          {t('admin.view', lang)}
        </button>
      ),
    },
  ]

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">{t('admin.dairies.title', lang)}</h1>
        <Button onClick={() => navigate('/admin/dairies/new')}>
          {t('admin.add_dairy', lang)}
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3 md:gap-4">
        <div className="flex-1">
          <Input
            placeholder={t('admin.dairies.search', lang)}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
          className="input w-full sm:w-48"
        >
          <option value="">{t('common.all', lang)}</option>
          <option value="trial">{t('status.trial', lang)}</option>
          <option value="active">{t('status.active', lang)}</option>
          <option value="expired">{t('status.expired', lang)}</option>
          <option value="suspended">{t('status.suspended', lang)}</option>
        </select>
      </div>

      {/* Table - Desktop */}
      <div className="hidden md:block">
        {dairies.length > 0 ? (
          <Table
            columns={columns}
            data={dairies}
            onRowClick={(dairy) => navigate(`/admin/dairies/${dairy._id}`)}
          />
        ) : (
          <EmptyState
            title={t('common.no_data', lang)}
            message="No dairies found. Try adjusting your filters."
          />
        )}
      </div>

      {/* Cards - Mobile */}
      <div className="md:hidden grid gap-4">
        {dairies.length > 0 ? (
          dairies.map((dairy) => (
            <div
              key={dairy._id}
              onClick={() => navigate(`/admin/dairies/${dairy._id}`)}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 text-sm md:text-base">{dairy.name}</div>
                  <div className="text-xs text-gray-500">{dairy.village || '-'}</div>
                </div>
                <Badge status={dairy.status}>{dairy.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs md:text-sm text-gray-600">
                <div className="bg-gray-50 p-2 rounded">
                  <div className="text-gray-500 font-medium">Owner</div>
                  <div className="font-semibold text-gray-900">{dairy.owner?.name || '-'}</div>
                </div>
                <div className="bg-gray-50 p-2 rounded">
                  <div className="text-gray-500 font-medium">Phone</div>
                  <div className="font-semibold text-gray-900">{dairy.phone || '-'}</div>
                </div>
                <div className="bg-blue-50 p-2 rounded">
                  <div className="text-blue-600 font-medium">Customers</div>
                  <div className="font-bold text-blue-900">{dairy.customerCount || 0}</div>
                </div>
                <div className="bg-orange-50 p-2 rounded">
                  <div className="text-orange-600 font-medium">Expiry</div>
                  <div className="font-semibold text-gray-900 text-xs">{formatDate(dairy.planExpiryDate)}</div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title={t('common.no_data', lang)}
            message="No dairies found. Try adjusting your filters."
          />
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.pages} ({pagination.total} total)
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= pagination.pages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
