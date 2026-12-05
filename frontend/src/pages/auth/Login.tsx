import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getCurrentLang, setLang, type Lang } from '../../lib/i18n'
import { getErrorMessage } from '../../lib/api'
import { Milk, ArrowRight, Mail, Lock, LogIn } from 'lucide-react'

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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 flex flex-col overflow-hidden relative">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Noise Texture Overlay */}
      <div className="fixed inset-0 opacity-5 pointer-events-none" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%270 0 400 400%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27noiseFilter%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%274%27 seed=%271%27/%3E%3C/filter%3E%3Crect width=%27400%27 height=%27400%27 fill=%27%23fff%27 filter=%27url(%23noiseFilter)%27/%3E%3C/svg%3E")'
      }} />

      {/* Top Nav */}
      <nav className="relative z-20 backdrop-blur-xl bg-slate-900/40 border-b border-slate-700/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2.5 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl group-hover:shadow-lg group-hover:shadow-green-500/50 transition-all">
              <Milk className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-2xl font-bold text-white">Dairy Hisaab</h1>
              <p className="text-xs text-green-300/60">Dairy Management Platform</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-slate-300 hover:text-white transition-colors">
              {lang === 'hi' ? 'होम' : 'Home'}
            </Link>
            
            {/* Language Toggle */}
            <div className="flex gap-1 ml-4 pl-4 border-l border-slate-700/50">
              <button
                onClick={toggleLang}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  lang === 'hi'
                    ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={toggleLang}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  lang === 'en'
                    ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content - Full Screen */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="backdrop-blur-xl bg-slate-800/50 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="relative overflow-hidden px-8 pt-8 pb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 opacity-50" />
              <div className="relative">
                <h2 className="text-3xl font-bold text-white mb-2">
                  {lang === 'hi' ? 'स्वागत है' : 'Welcome Back'}
                </h2>
                <p className="text-slate-300 text-sm">
                  {lang === 'hi' ? 'अपनी डेयरी को मैनेज करें' : 'Manage your dairy'}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2.5">
                  {lang === 'hi' ? 'ईमेल पता' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'hi' ? 'आपका ईमेल...' : 'your@email.com'}
                    required
                    autoFocus
                    className="w-full pl-11 pr-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-sm font-semibold text-slate-200">
                    {lang === 'hi' ? 'पासवर्ड' : 'Password'}
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-green-400 hover:text-green-300 transition-colors"
                  >
                    {lang === 'hi' ? 'भूल गए?' : 'Forgot?'}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={lang === 'hi' ? 'पासवर्ड दर्ज करें' : 'Enter password'}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-200 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg shadow-green-500/30 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{lang === 'hi' ? 'लॉगिन हो रहा है...' : 'Signing in...'}</span>
                  </>
                ) : (
                  <>
                    <span>{lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}</span>
                    <LogIn className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="px-8 py-6 bg-slate-700/20 border-t border-slate-700/30">
              <p className="text-center text-slate-400 text-sm">
                {lang === 'hi' ? '📞 सहायता के लिए एडमिन से संपर्क करें' : '📞 Contact admin for assistance'}
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <span>🔒</span>
              <span>{lang === 'hi' ? 'सुरक्षित' : 'Secure'}</span>
            </div>
            <div className="w-px h-4 bg-slate-700/50" />
            <div className="flex items-center gap-1.5">
              <span>✓</span>
              <span>{lang === 'hi' ? 'एनक्रिप्ट' : 'Encrypted'}</span>
            </div>
            <div className="w-px h-4 bg-slate-700/50" />
            <div className="flex items-center gap-1.5">
              <span>⚡</span>
              <span>{lang === 'hi' ? 'तेज़' : 'Fast'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
