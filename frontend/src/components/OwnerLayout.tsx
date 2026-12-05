import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../contexts/LanguageContext'
import { useTranslation } from '../hooks/useTranslation'
import { Menu, X, LayoutDashboard, Users, User, LogOut } from 'lucide-react'

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { logout } = useAuth()
  const { language, setLanguage } = useLanguage()
  const { t } = useTranslation()
  const [, forceUpdate] = useState({})

  // Force re-render when language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      forceUpdate({})
    }

    window.addEventListener('languageChange', handleLanguageChange)
    return () => window.removeEventListener('languageChange', handleLanguageChange)
  }, [])

  const navItems = [
    { label: t('nav.dashboard'), href: '/dashboard', icon: LayoutDashboard },
    { label: t('nav.customers'), href: '/dashboard/customers', icon: Users },
    { label: t('nav.retail_customers'), href: '/dashboard/retail-customers', icon: Users },
    { label: t('nav.suppliers'), href: '/dashboard/suppliers', icon: Users },
    { label: t('nav.profile'), href: '/dashboard/profile', icon: User },
  ]

  const isActive = (href: string) => location.pathname === href

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-green-700 to-green-800 text-white transition-transform duration-300 ease-in-out overflow-y-auto shadow-lg`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-green-600/50">
          <h1 className="text-2xl font-bold text-white">
            {t('app.brand')}
          </h1>
          <p className="text-sm text-green-100 mt-1">{t('app.tagline')}</p>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive(item.href)
                    ? 'bg-white/20 text-white font-semibold shadow-sm'
                    : 'text-green-100 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout & Language Toggle */}
        <div className="absolute bottom-6 left-4 right-4 space-y-3">
          {/* Language Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setLanguage('hi')
              }}
              className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                language === 'hi'
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              हिंदी
            </button>
            <button
              onClick={() => {
                setLanguage('en')
              }}
              className={`flex-1 px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                language === 'en'
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              English
            </button>
          </div>

          {/* Logout */}
          <button
            onClick={async () => {
              await logout()
              setSidebarOpen(false)
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <h1 className="text-xl font-bold text-slate-900">{t('app.title')}</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            {sidebarOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Content */}
        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
