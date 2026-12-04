import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useToast } from '../../components/ui/Toast'
import { Confirm } from '../../components/ui/Confirm'
import type { Announcement } from '../../types'

export default function Announcements() {
  const lang = getCurrentLang()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [targetAll, setTargetAll] = useState(true)
  const [expiresAt, setExpiresAt] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ['admin-announcements'],
    queryFn: async () => {
      const res = await api.get('/admin/announcements')
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Announcement>) => {
      const res = await api.post('/admin/announcements', data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] })
      showToast('success', 'Announcement भेज दिया')
      setTitle('')
      setMessage('')
      setExpiresAt('')
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/announcements/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] })
      showToast('success', 'Announcement delete ho गया')
      setDeleteId(null)
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) {
      showToast('error', 'Title aur message zaroori hain')
      return
    }
    createMutation.mutate({
      title,
      message,
      targetAll,
      expiresAt: expiresAt || undefined,
    })
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const isExpired = (announcement: Announcement) => {
    if (!announcement.expiresAt) return false
    return new Date(announcement.expiresAt) < new Date()
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('nav.announcements', lang)}</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Create form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">📢 नई Announcement बनाएं</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Announcement का title"
            />

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input resize-none"
                rows={4}
                required
                placeholder="अपना message लिखें..."
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="targetAll"
                checked={targetAll}
                onChange={(e) => setTargetAll(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="targetAll" className="text-sm text-gray-700">
                सभी dairies को भेजें (Target All)
              </label>
            </div>

            <Input
              label="Expires On (Optional)"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              hint="खाली छोड़ने पर कभी expire नहीं होगा"
            />

            <Button type="submit" loading={createMutation.isPending} fullWidth>
              भेजें
            </Button>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">सभी Announcements</h2>
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-8 text-gray-500">कोई announcement नहीं</div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {announcements.map((ann) => {
                const expired = isExpired(ann)
                return (
                  <div
                    key={ann._id}
                    className={`border rounded-lg p-4 ${expired ? 'bg-gray-50 border-gray-200' : 'border-brand-200 bg-brand-50'}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="font-semibold text-gray-900">{ann.title}</div>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          expired ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {expired ? 'Expired' : 'Live'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{ann.message}</p>
                    <div className="text-xs text-gray-500 flex items-center justify-between">
                      <span>
                        {formatDate(ann.createdAt)}
                        {ann.expiresAt && ` · Expires: ${formatDate(ann.expiresAt)}`}
                      </span>
                      <button
                        onClick={() => setDeleteId(ann._id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <Confirm
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Announcement Delete करें?"
        message="यह permanently delete हो जाएगा।"
        danger
      />
    </AdminLayout>
  )
}
