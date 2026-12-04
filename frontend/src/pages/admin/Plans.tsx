import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../components/ui/Toast'
import type { Plan } from '../../types'

export default function Plans() {
  const lang = getCurrentLang()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [showModal, setShowModal] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)

  const { data: plans = [], isLoading } = useQuery<Plan[]>({
    queryKey: ['admin-plans'],
    queryFn: async () => {
      const res = await api.get('/admin/plans')
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Plan>) => {
      const res = editingPlan
        ? await api.put(`/admin/plans/${editingPlan._id}`, data)
        : await api.post('/admin/plans', data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
      showToast('success', 'Plan save ho gaya')
      setShowModal(false)
      setEditingPlan(null)
    },
    onError: (err) => showToast('error', getErrorMessage(err)),
  })

  const openCreateModal = () => {
    setEditingPlan(null)
    setShowModal(true)
  }

  const openEditModal = (plan: Plan) => {
    setEditingPlan(plan)
    setShowModal(true)
  }

  const formatPrice = (paise: number) => {
    return `₹${(paise / 100).toFixed(0)}`
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('nav.plans', lang)}</h1>
        <Button onClick={openCreateModal}>+ नया Plan जोड़ें</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className={`bg-white rounded-lg shadow p-6 relative ${
                !plan.active ? 'opacity-60' : ''
              }`}
            >
              {!plan.active && (
                <div className="absolute top-4 right-4 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                  Inactive
                </div>
              )}
              <div className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</div>
              <div className="text-3xl font-bold text-brand-600 mb-4">{formatPrice(plan.price)}</div>
              <div className="text-sm text-gray-600 space-y-1 mb-4">
                <div>⏱ {plan.durationDays} days</div>
                <div>👥 Max {plan.maxCustomers || 'Unlimited'} customers</div>
                <div>🧑‍💼 Max {plan.maxStaff} staff</div>
              </div>
              {plan.features && plan.features.length > 0 && (
                <ul className="text-sm text-gray-600 space-y-1 mb-4">
                  {plan.features.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              )}
              <Button variant="secondary" fullWidth onClick={() => openEditModal(plan)}>
                Edit
              </Button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <PlanFormModal
          plan={editingPlan}
          onClose={() => {
            setShowModal(false)
            setEditingPlan(null)
          }}
          onSave={(data) => createMutation.mutate(data)}
          loading={createMutation.isPending}
        />
      )}
    </AdminLayout>
  )
}

interface PlanFormModalProps {
  plan: Plan | null
  onClose: () => void
  onSave: (data: Partial<Plan>) => void
  loading: boolean
}

function PlanFormModal({ plan, onClose, onSave, loading }: PlanFormModalProps) {
  const [name, setName] = useState(plan?.name || '')
  const [priceRupees, setPriceRupees] = useState(plan ? String(plan.price / 100) : '')
  const [durationDays, setDurationDays] = useState(String(plan?.durationDays || ''))
  const [maxCustomers, setMaxCustomers] = useState(String(plan?.maxCustomers || '0'))
  const [maxStaff, setMaxStaff] = useState(String(plan?.maxStaff || '1'))
  const [active, setActive] = useState(plan?.active !== false)
  const [description, setDescription] = useState(plan?.description || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name,
      price: parseFloat(priceRupees) * 100, // Convert to paise
      durationDays: parseInt(durationDays),
      maxCustomers: parseInt(maxCustomers),
      maxStaff: parseInt(maxStaff),
      active,
      description,
    })
  }

  return (
    <Modal open onClose={onClose} title={plan ? 'Plan Edit करें' : 'नया Plan बनाएं'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Plan का नाम *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="जैसे: Monthly Plan"
        />

        <Input
          label="Price (₹) *"
          type="number"
          value={priceRupees}
          onChange={(e) => setPriceRupees(e.target.value)}
          required
          placeholder="जैसे: 500"
        />

        <Input
          label="Duration (Days) *"
          type="number"
          value={durationDays}
          onChange={(e) => setDurationDays(e.target.value)}
          required
          placeholder="जैसे: 30"
        />

        <Input
          label="Max Customers (0 = Unlimited)"
          type="number"
          value={maxCustomers}
          onChange={(e) => setMaxCustomers(e.target.value)}
          placeholder="0"
        />

        <Input
          label="Max Staff"
          type="number"
          value={maxStaff}
          onChange={(e) => setMaxStaff(e.target.value)}
          placeholder="1"
        />

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input resize-none"
            rows={3}
            placeholder="Plan के बारे में..."
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="active" className="text-sm text-gray-700">Active (नए dairies के लिए available)</label>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" loading={loading}>सहेजें</Button>
          <Button type="button" variant="secondary" onClick={onClose}>रद्द</Button>
        </div>
      </form>
    </Modal>
  )
}
