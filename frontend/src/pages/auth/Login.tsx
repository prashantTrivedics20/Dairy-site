import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getCurrentLang, setLang, type Lang } from '../../lib/i18n'
import { getErrorMessage } from '../../lib/api'
import { Milk, TrendingUp, Users, Shield, ArrowRight } from 'lucide-react'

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
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-green-50 to-blue-50">
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="p-2 bg-gradient-to-r from-green-600 to-emerald-700 rounded-lg">
              <Milk className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">
                {lang === 'hi' ? 'दैयरी हिसाब' : 'Dairy Hisaab'}
              </h1>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2 md:gap-4">
            <Link
              to="/"
              className="text-xs md:text-sm px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors active:scale-95 touch-none"
            >
              {lang === 'hi' ? 'होम' : 'Home'}
            </Link>

            {/* Language Toggle */}
            <div className="flex gap-1.5 md:gap-2 ml-2 md:ml-4 border-l border-slate-200 pl-2 md:pl-4">
              <button
                onClick={toggleLang}
                className={`px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm rounded-lg font-medium transition-all active:scale-95 touch-none ${
                  lang === 'hi'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-100 text-slate-700 hover:bg-gray-200'
                }`}
              >
                हि
              </button>
              <button
                onClick={toggleLang}
                className={`px-2.5 py-1.5 md:px-3 md:py-2 text-xs md:text-sm rounded-lg font-medium transition-all active:scale-95 touch-none ${
                  lang === 'en'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-100 text-slate-700 hover:bg-gray-200'
                }`}
              >
                En
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Brand & Benefits (Desktop) */}
        <div className="hidden lg:flex lg:w-55% flex-col justify-between p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-600 via-green-700 to-emerald-800 opacity-95" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
          
          {/* Dairy SVG Background Pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-10" preserveAspectRatio="none">
            <defs>
              <pattern id="dairy-pattern" patternUnits="userSpaceOnUse" width="200" height="200">
                <text x="10" y="50" fontSize="40" fill="white">🐄</text>
                <text x="120" y="150" fontSize="40" fill="white">🥛</text>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dairy-pattern)" />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Milk className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{lang === 'hi' ? 'दैयरी हिसाब' : 'Dairy Hisaab'}</h1>
                <p className="text-green-100 text-sm">{lang === 'hi' ? 'आपकी डेयरी, आपका ड्राइवर' : 'Your Dairy, Your Driver'}</p>
              </div>
            </div>

            <p className="text-xl text-green-100 mb-12 leading-relaxed">
              {lang === 'hi'
                ? 'अपनी डेयरी को डिजिटली मैनेज करें। ग्राहक, डिलीवरी, भुगतान - सब एक जगह।'
                : 'Manage your dairy digitally. Customers, deliveries, payments - all in one place.'}
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-4 text-white hover:translate-x-2 transition-transform">
                <div className="p-2 bg-white/20 rounded-lg">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="font-medium">{lang === 'hi' ? 'रीयल-टाइम ट्रैकिंग' : 'Real-time Tracking'}</span>
              </div>
              <div className="flex items-center gap-4 text-white hover:translate-x-2 transition-transform">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Users className="w-5 h-5" />
                </div>
                <span className="font-medium">{lang === 'hi' ? '1000+ ग्राहक मैनेज करें' : 'Manage 1000+ Customers'}</span>
              </div>
              <div className="flex items-center gap-4 text-white hover:translate-x-2 transition-transform">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="font-medium">{lang === 'hi' ? 'सुरक्षित और एनक्रिप्ट' : 'Secure & Encrypted'}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-4 mt-auto pt-8 border-t border-white/20">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">100+</p>
              <p className="text-green-100 text-sm mt-1">{lang === 'hi' ? 'डेयरी' : 'Dairies'}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">10K+</p>
              <p className="text-green-100 text-sm mt-1">{lang === 'hi' ? 'ग्राहक' : 'Customers'}</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">24/7</p>
              <p className="text-green-100 text-sm mt-1">{lang === 'hi' ? 'Support' : 'Support'}</p>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-full lg:w-45% flex items-center justify-center p-4 md:p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}
            <div className="lg:hidden text-center mb-6 md:mb-8">
              <div className="flex items-center justify-center gap-2 mb-3 md:mb-4">
                <div className="p-2 bg-gradient-to-br from-green-600 to-emerald-700 rounded-lg">
                  <Milk className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">
                  {lang === 'hi' ? 'दैयरी हिसाब' : 'Dairy Hisaab'}
                </h1>
              </div>
              <p className="text-slate-600 text-sm md:text-base">{lang === 'hi' ? 'आपकी डेयरी को मैनेज करें' : 'Manage Your Dairy'}</p>
            </div>

            {/* Login Card */}
            <div className="bg-white rounded-xl md:rounded-2xl shadow-lg md:shadow-xl p-6 md:p-8 lg:p-10">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-900 mb-1 md:mb-2">
                {lang === 'hi' ? 'स्वागत है!' : 'Welcome Back!'}
              </h2>
              <p className="text-slate-600 text-sm md:text-base mb-6 md:mb-8">
                {lang === 'hi' ? 'अपना खाता में लॉगिन करें' : 'Sign in to your account'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                {/* Email Input */}
                <div>
                  <label className="block text-xs md:text-sm font-semibold text-slate-900 mb-2">
                    {lang === 'hi' ? 'ईमेल' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'hi' ? 'आपका ईमेल...' : 'your@email.com'}
                    required
                    autoFocus
                    className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border-2 border-slate-200 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-100 transition-all bg-slate-50 text-slate-900 placeholder-slate-500 touch-none"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs md:text-sm font-semibold text-slate-900">
                      {lang === 'hi' ? 'पासवर्ड' : 'Password'}
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs md:text-sm text-green-600 hover:text-green-700 font-medium transition-colors active:scale-95"
                    >
                      {lang === 'hi' ? 'भूल गए?' : 'Forgot?'}
                    </Link>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={lang === 'hi' ? 'आपका पासवर्ड...' : 'Enter password'}
                    required
                    className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border-2 border-slate-200 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-100 transition-all bg-slate-50 text-slate-900 placeholder-slate-500 touch-none"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 md:p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-xs md:text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 md:py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white text-sm md:text-base rounded-lg font-semibold hover:shadow-lg transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2 touch-none min-h-10 md:min-h-12"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 md:w-5 md:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs md:text-base">{lang === 'hi' ? 'लॉगिन हो रहा है...' : 'Signing in...'}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs md:text-base">{lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}</span>
                      <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6 md:my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs md:text-sm">
                  <span className="px-2 bg-white text-slate-600">{lang === 'hi' ? 'या' : 'OR'}</span>
                </div>
              </div>

              {/* Help Text */}
              <p className="text-center text-slate-600 text-xs md:text-sm">
                {lang === 'hi' ? 'सहायता के लिए admin से संपर्क करें' : 'Contact admin for account access'}
              </p>
            </div>

            {/* Footer Link */}
            <p className="text-center text-slate-600 text-xs md:text-sm mt-4 md:mt-6">
              {lang === 'hi' ? 'पहली बार यहाँ?' : 'New here?'}{' '}
              <span className="text-green-600 font-semibold">{lang === 'hi' ? 'Admin से संपर्क करें' : 'Contact your admin'}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
