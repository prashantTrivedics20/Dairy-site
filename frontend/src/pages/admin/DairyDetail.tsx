import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Confirm } from '../../components/ui/Confirm'
import { FullPageLoader } from '../../components/ui/Loading'
import { useToast } from '../../components/ui/Toast'
import type { DairyDetailResponse } from '../../types'

export default function DairyDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const lang = getCurrentLang()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [activeTab, setActiveTab] = useState<'overview' | 'subscription' | 'users' | 'activity'>('overview')
  const [showSuspendConfirm, setShowSuspendConfirm] = useState(false)
  const [showResetPasswordConfirm, setShowResetPasswordConfirm] = useState(false)

  const { data, isLoading, error } = useQuery<DairyDetailResponse>({
    queryKey: ['admin-dairy', id],
    queryFn: async () => {
      const res = await api.get(`/admin/dairies/${id}`)
      return res.data
    },
  })

  const statusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: string; reason?: string }) => {
      const res = await api.patch(`/admin/dairies/${id}/status`, { status, reason })
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-dairy', id] })
      queryClient.invalidateQueries({ queryKey: ['admin-dairies'] })
      showToast('success', 'Status update ho gaya')
      setShowSuspendConfirm(false)
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  const resetPasswordMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/admin/dairies/${id}/reset-password`)
      return res.data
    },
    onSuccess: (data) => {
      showToast('success', `Password reset ho gaya: ${data.tempPassword}`)
      setShowResetPasswordConfirm(false)
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  const impersonateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/admin/impersonate/${id}`)
      return res.data
    },
    onSuccess: (data) => {
      showToast('info', `Logging in as ${data.owner.name}...`)
      // Store impersonate token and navigate to owner dashboard
      localStorage.setItem('impersonateToken', data.impersonateToken)
      window.location.href = '/dashboard'
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  if (isLoading) return <FullPageLoader />

  if (error || !data) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{t('common.error', lang)}</p>
          <Button onClick={() => navigate('/admin/dairies')}>वापस जाएं</Button>
        </div>
      </AdminLayout>
    )
  }

  const { dairy, counts, staff, activity } = data

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    })
  }

  const isActive = dairy.status === 'active' || dairy.status === 'trial'

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'subscription', label: 'Subscription' },
    { key: 'users', label: 'Users' },
    { key: 'activity', label: 'Activity' },
  ]

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <button onClick={() => navigate('/admin/dairies')} className="hover:underline">
            Dairies
          </button>
          <span>/</span>
          <span className="text-gray-900">{dairy.name}</span>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{dairy.name}</h1>
              <Badge status={dairy.status}>{dairy.status}</Badge>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {dairy.village && `${dairy.village} · `}
              {dairy.district && `${dairy.district}`}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => navigate(`/admin/dairies/${id}/edit`)}
            >
              {t('admin.edit', lang)}
            </Button>
            <Button
              variant={isActive ? 'danger' : 'primary'}
              onClick={() => setShowSuspendConfirm(true)}
            >
              {isActive ? t('admin.suspend', lang) : t('admin.activate', lang)}
            </Button>
            <Button
              variant="secondary"
              onClick={() => impersonateMutation.mutate()}
              loading={impersonateMutation.isPending}
            >
              {t('admin.login_as', lang)}
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dairy Info</h3>
            <dl className="space-y-3">
              <InfoRow label="नाम" value={dairy.name} />
              <InfoRow label="Phone" value={dairy.phone || '-'} />
              <InfoRow label="Village" value={dairy.village || '-'} />
              <InfoRow label="District" value={dairy.district || '-'} />
              <InfoRow label="State" value={dairy.state || '-'} />
              <InfoRow label="Address" value={dairy.address || '-'} />
              <InfoRow label="Created" value={formatDate(dairy.createdAt)} />
            </dl>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Counts</h3>
            <dl className="space-y-3">
              <InfoRow label="Customers" value={String(counts.customers)} />
              <InfoRow label="Staff" value={String(counts.staff)} />
              <InfoRow label="Status" value={dairy.status} />
            </dl>
          </div>
        </div>
      )}

      {activeTab === 'subscription' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription Details</h3>
          <dl className="space-y-3 max-w-md">
            <InfoRow label="Plan" value={dairy.plan?.name || 'Trial'} />
            <InfoRow label="Start Date" value={formatDate(dairy.planStartDate)} />
            <InfoRow label="Expiry Date" value={formatDate(dairy.planExpiryDate)} />
            <InfoRow label="Status" value={dairy.status} />
          </dl>

          <div className="mt-6 flex gap-2">
            <Button variant="secondary" onClick={() => navigate(`/admin/dairies/${id}/edit`)}>
              Plan Update करें
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowResetPasswordConfirm(true)}
            >
              Password Reset करें
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Staff & Owner</h3>

          {/* Owner */}
          {dairy.owner && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">Owner</h4>
              <div className="bg-brand-50 rounded-lg p-4">
                <div className="font-medium text-gray-900">{dairy.owner.name}</div>
                <div className="text-sm text-gray-600">{dairy.owner.email}</div>
                {dairy.owner.phone && <div className="text-sm text-gray-600">{dairy.owner.phone}</div>}
              </div>
            </div>
          )}

          {/* Staff */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">Staff ({staff.length})</h4>
            {staff.length > 0 ? (
              <div className="space-y-2">
                {staff.map((s, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3">
                    <div className="font-medium text-gray-900">{s.name}</div>
                    <div className="text-sm text-gray-600">{s.email}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No staff members yet.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {activity.length > 0 ? (
            <div className="space-y-3">
              {activity.map((log, i) => (
                <div key={i} className="border-l-4 border-brand-200 pl-4 py-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{log.action} · {log.entityType}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(log.createdAt || '').toLocaleString('en-IN')}
                    </span>
                  </div>
                  {log.description && (
                    <p className="text-sm text-gray-600 mt-1">{log.description}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No activity yet.</p>
          )}
        </div>
      )}

      {/* Confirm Dialogs */}
      <Confirm
        open={showSuspendConfirm}
        onClose={() => setShowSuspendConfirm(false)}
        onConfirm={() => statusMutation.mutate({ status: isActive ? 'suspended' : 'active' })}
        title={isActive ? 'Dairy Suspend करें?' : 'Dairy Activate करें?'}
        message={isActive ? 'Owner login नहीं कर पाएगा।' : 'Dairy फिर से active हो जाएगी।'}
        danger={isActive}
      />

      <Confirm
        open={showResetPasswordConfirm}
        onClose={() => setShowResetPasswordConfirm(false)}
        onConfirm={() => resetPasswordMutation.mutate()}
        title="Owner का Password Reset करें?"
        message="नया temporary password generate होगा।"
        danger={false}
      />
    </AdminLayout>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <dt className="text-sm text-gray-600">{label}</dt>
      <dd className="text-sm font-medium text-gray-900">{value}</dd>
    </div>
  )
}
