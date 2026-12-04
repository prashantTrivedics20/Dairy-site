import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const lang = getCurrentLang()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getPasswordStrength = (pwd: string): { label: string; color: string } => {
    if (pwd.length < 6) return { label: 'Weak', color: 'text-red-600' }
    if (pwd.length < 8 || !/\d/.test(pwd)) return { label: 'Medium', color: 'text-yellow-600' }
    return { label: 'Strong', color: 'text-green-600' }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!token) {
      setError('Invalid reset link')
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/reset-password', { token, password })
      navigate('/login')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const strength = getPasswordStrength(password)

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">{t('reset.title', lang)}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('reset.new_password', lang)}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />

          {password && (
            <div className="text-sm">
              <span className="text-gray-600">{t('reset.strength', lang)}: </span>
              <span className={strength.color}>{strength.label}</span>
            </div>
          )}

          <Input
            label={t('reset.confirm', lang)}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" loading={loading} fullWidth>
            {t('reset.submit', lang)}
          </Button>
        </form>
      </div>
    </div>
  )
}
