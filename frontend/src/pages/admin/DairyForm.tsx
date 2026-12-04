import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useToast } from '../../components/ui/Toast'
import type { Plan } from '../../types'

export default function DairyForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const lang = getCurrentLang()
  const { showToast } = useToast()

  // Dairy info
  const [dairyName, setDairyName] = useState('')
  const [village, setVillage] = useState('')
  const [district, setDistrict] = useState('')
  const [state, setState] = useState('')
  const [address, setAddress] = useState('')
  const [dairyPhone, setDairyPhone] = useState('')

  // Owner info
  const [ownerName, setOwnerName] = useState('')
  const [ownerEmail, setOwnerEmail] = useState('')
  const [ownerPhone, setOwnerPhone] = useState('')
  const [ownerPassword, setOwnerPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Plan
  const [planId, setPlanId] = useState('')
  const [planExpiryDate, setPlanExpiryDate] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})

  const { data: plans = [] } = useQuery<Plan[]>({
    queryKey: ['admin-plans'],
    queryFn: async () => {
      const res = await api.get('/admin/plans')
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await api.post('/admin/dairies', data)
      return res.data
    },
    onSuccess: (data) => {
      showToast('success', 'Dairy बन गई!')
      navigate(`/admin/dairies/${data.dairy._id}`)
    },
    onError: (err) => {
      showToast('error', getErrorMessage(err))
    },
  })

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
    let pwd = ''
    for (let i = 0; i < 8; i++) pwd += chars[Math.floor(Math.random() * chars.length)]
    pwd += Math.floor(10 + Math.random() * 90) // ensure digits
    setOwnerPassword(pwd)
  }

  const copyPassword = () => {
    navigator.clipboard.writeText(ownerPassword)
    showToast('info', 'Password copy हो गया')
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!dairyName.trim()) errs.dairyName = 'Dairy ka naam zaroori hai'
    if (!ownerName.trim()) errs.ownerName = 'Owner ka naam zaroori hai'
    if (!ownerEmail.trim()) errs.ownerEmail = 'Owner email zaroori hai'
    if (ownerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) {
      errs.ownerEmail = 'Email format galat hai'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    createMutation.mutate({
      dairyName,
      village,
      district,
      state,
      address,
      phone: dairyPhone,
      ownerName,
      ownerEmail,
      ownerPhone,
      ownerPassword: ownerPassword || undefined,
      planId: planId || undefined,
      planExpiryDate: planExpiryDate || undefined,
    })
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Dairy Edit करें' : 'नई Dairy जोड़ें'}
        </h1>
        <Button variant="secondary" onClick={() => navigate('/admin/dairies')}>
          {t('common.cancel', lang)}
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Dairy Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">🏪 Dairy की जानकारी</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Dairy का नाम *"
              value={dairyName}
              onChange={(e) => setDairyName(e.target.value)}
              error={errors.dairyName}
              placeholder="जैसे: शर्मा डेयरी"
            />
            <Input
              label="Phone"
              value={dairyPhone}
              onChange={(e) => setDairyPhone(e.target.value)}
              placeholder="9876543210"
            />
            <Input
              label={t('common.village', lang)}
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="गाँव का नाम"
            />
            <Input
              label="District"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="District"
            />
            <Input
              label="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="State"
            />
            <Input
              label="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="पूरा पता"
            />
          </div>
        </div>

        {/* Section 2: Owner Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">👤 Owner की जानकारी</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Owner का नाम *"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              error={errors.ownerName}
              placeholder="Owner का पूरा नाम"
            />
            <Input
              label="Owner Email *"
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              error={errors.ownerEmail}
              placeholder="owner@example.com"
            />
            <Input
              label="Owner Phone"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="9876543210"
            />
            <div className="form-group">
              <label className="form-label">Password (Optional)</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    className="input pr-10"
                    placeholder="खाली छोड़ें — auto-generate होगा"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <Button type="button" variant="secondary" onClick={generatePassword}>
                  Auto
                </Button>
                {ownerPassword && (
                  <Button type="button" variant="ghost" onClick={copyPassword}>
                    Copy
                  </Button>
                )}
              </div>
              <p className="form-hint">
                खाली छोड़ने पर system auto-generate करेगा। Owner को first login पर change करना होगा।
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Plan */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">💳 Subscription Plan</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Plan</label>
              <select
                value={planId}
                onChange={(e) => setPlanId(e.target.value)}
                className="input"
              >
                <option value="">Trial (Default)</option>
                {plans.map((plan) => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name} — {plan.durationDays} days
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Expiry Date (Optional)"
              type="date"
              value={planExpiryDate}
              onChange={(e) => setPlanExpiryDate(e.target.value)}
              hint="खाली छोड़ने पर plan duration से calculate होगा"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <Button type="submit" loading={createMutation.isPending}>
            {t('common.save', lang)}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/admin/dairies')}
          >
            {t('common.cancel', lang)}
          </Button>
        </div>
      </form>
    </AdminLayout>
  )
}
