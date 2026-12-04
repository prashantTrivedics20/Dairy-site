import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Table } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { FullPageLoader } from '../../components/ui/Loading'
import type { AuditLogResponse, AuditLog } from '../../types'

export default function AuditLogPage() {
  const lang = getCurrentLang()

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [action, setAction] = useState('')
  const [page, setPage] = useState(1)
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  const { data, isLoading } = useQuery<AuditLogResponse>({
    queryKey: ['admin-audit', startDate, endDate, action, page],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      if (action) params.append('action', action)
      params.append('page', page.toString())
      params.append('limit', '50')

      const res = await api.get(`/admin/audit?${params}`)
      return res.data
    },
  })

  if (isLoading && page === 1) return <FullPageLoader />

  const logs = data?.logs || []
  const pagination = data?.pagination

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const columns = [
    {
      key: 'createdAt',
      label: 'Time',
      render: (log: AuditLog) => formatDate(log.createdAt),
      className: 'w-32',
    },
    {
      key: 'userEmail',
      label: 'User',
      render: (log: AuditLog) => (
        <div>
          <div className="text-sm text-gray-900">{log.userEmail}</div>
          <div className="text-xs text-gray-500">{log.userRole}</div>
        </div>
      ),
    },
    {
      key: 'dairy',
      label: 'Dairy',
      render: (log: AuditLog) => log.dairy?.name || '-',
    },
    {
      key: 'action',
      label: 'Action',
      render: (log: AuditLog) => (
        <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-brand-100 text-brand-700">
          {log.action}
        </span>
      ),
    },
    {
      key: 'entityType',
      label: 'Entity',
      render: (log: AuditLog) => log.entityType || '-',
    },
    {
      key: 'description',
      label: 'Description',
      render: (log: AuditLog) => (
        <div className="max-w-md truncate">{log.description || '-'}</div>
      ),
    },
  ]

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('nav.audit', lang)}</h1>
        <Button variant="secondary">Export CSV</Button>
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white rounded-lg shadow p-4">
        <div className="grid md:grid-cols-4 gap-4">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value)
              setPage(1)
            }}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value)
              setPage(1)
            }}
          />
          <div className="form-group">
            <label className="form-label">Action</label>
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value)
                setPage(1)
              }}
              className="input"
            >
              <option value="">All Actions</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="impersonate">Impersonate</option>
              <option value="reset_password">Reset Password</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                setStartDate('')
                setEndDate('')
                setAction('')
                setPage(1)
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={logs}
        onRowClick={(log) => setSelectedLog(log)}
        loading={isLoading}
        emptyMessage="No audit logs found"
      />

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

      {/* Detail Modal */}
      {selectedLog && (
        <Modal
          open
          onClose={() => setSelectedLog(null)}
          title="Audit Log Details"
          size="lg"
        >
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <InfoRow label="Time" value={formatDate(selectedLog.createdAt)} />
              <InfoRow label="Action" value={selectedLog.action} />
              <InfoRow label="User" value={selectedLog.userEmail} />
              <InfoRow label="Role" value={selectedLog.userRole} />
              <InfoRow label="Dairy" value={selectedLog.dairy?.name || '-'} />
              <InfoRow label="Entity Type" value={selectedLog.entityType || '-'} />
              <InfoRow label="Entity ID" value={selectedLog.entityId || '-'} />
            </div>

            {selectedLog.description && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Description</div>
                <div className="text-sm text-gray-900">{selectedLog.description}</div>
              </div>
            )}

            {selectedLog.beforeData ? (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Before</div>
                <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
                  {JSON.stringify(selectedLog.beforeData as Record<string, unknown>, null, 2)}
                </pre>
              </div>
            ) : null}

            {selectedLog.afterData ? (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">After</div>
                <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
                  {JSON.stringify(selectedLog.afterData as Record<string, unknown>, null, 2)}
                </pre>
              </div>
            ) : null}
          </div>
        </Modal>
      )}
    </AdminLayout>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-sm font-medium text-gray-900">{value}</div>
    </div>
  )
}
