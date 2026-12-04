import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { t, getCurrentLang, setLang, type Lang } from '../../lib/i18n'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { getErrorMessage } from '../../lib/api'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [lang, setLangState] = useState<Lang>(getCurrentLang())

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggleLang = () => {
    const newLang = lang === 'hi' ? 'en' : 'hi'
    setLang(newLang)
    setLangState(newLang)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { redirectTo } = await login(email, password)
      navigate(redirectTo)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Language toggle - top right */}
      <button
        onClick={toggleLang}
        className="fixed top-4 right-4 z-10 text-sm px-3 py-1 border border-gray-300 rounded bg-white hover:bg-gray-50"
      >
        {lang === 'hi' ? 'EN' : 'हिं'}
      </button>

      {/* Left panel - brand (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-600 text-white p-12 flex-col justify-center">
        <h1 className="text-4xl font-bold mb-4">{t('login.brand', lang)}</h1>
        <p className="text-xl text-brand-100 mb-8">{t('login.tagline', lang)}</p>
        <div className="space-y-3 text-brand-50">
          <p>{t('login.benefits.1', lang)}</p>
          <p>{t('login.benefits.2', lang)}</p>
          <p>{t('login.benefits.3', lang)}</p>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="text-3xl font-bold text-brand-600 mb-2">{t('login.brand', lang)}</h1>
            <p className="text-gray-600">{t('login.tagline', lang)}</p>
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-6">{t('login.title', lang)}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('login.email', lang)}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('login.email_ph', lang)}
              required
              autoFocus
            />

            <Input
              label={t('login.password', lang)}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" loading={loading} fullWidth>
              {t('login.submit', lang)}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Link to="/forgot-password" className="text-sm text-brand-600 hover:underline">
              {t('login.forgot', lang)}
            </Link>
          </div>

          <p className="mt-6 text-xs text-center text-gray-500">
            {t('login.contact_admin', lang)}
          </p>
        </div>
      </div>
    </div>
  )
}
