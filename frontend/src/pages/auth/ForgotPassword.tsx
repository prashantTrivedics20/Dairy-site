import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getErrorMessage } from '../../lib/api'
import { t, getCurrentLang } from '../../lib/i18n'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function ForgotPassword() {
  const lang = getCurrentLang()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api.post('/auth/forgot-password', { email })
      setSuccess(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md bg-white rounded-lg shadow p-8 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('forgot.title', lang)}</h2>
          <p className="text-gray-600 mb-6">{t('forgot.sent', lang)}</p>
          <Link to="/login">
            <Button fullWidth>{t('forgot.back', lang)}</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-lg shadow p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">{t('forgot.title', lang)}</h2>
        <p className="text-gray-600 mb-6">{t('forgot.subtitle', lang)}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('login.email', lang)}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" loading={loading} fullWidth>
            {t('forgot.submit', lang)}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <Link to="/login" className="text-sm text-brand-600 hover:underline">
            {t('forgot.back', lang)}
          </Link>
        </div>
      </div>
    </div>
  )
}
