import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { t, getCurrentLang, setLang, type Lang } from '../../lib/i18n'

interface NavItem {
  path: string
  labelKey: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { path: '/admin', labelKey: 'nav.dashboard', icon: '📊' },
  { path: '/admin/dairies', labelKey: 'nav.dairies', icon: '🏪' },
  { path: '/admin/plans', labelKey: 'nav.plans', icon: '💳' },
  { path: '/admin/announcements', labelKey: 'nav.announcements', icon: '📢' },
  { path: '/admin/audit', labelKey: 'nav.audit', icon: '📋' },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [lang, setLangState] = useState<Lang>(getCurrentLang())
  const [menuOpen, setMenuOpen] = useState(false)

  const toggleLang = () => {
    const newLang = lang === 'hi' ? 'en' : 'hi'
    setLang(newLang)
    setLangState(newLang)
    window.location.reload() // Reload to apply language change
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-30">
        <button onClick={() => setMenuOpen(!menuOpen)} className="text-2xl">
          ☰
        </button>
        <div className="font-bold text-brand-600">{t('login.brand', lang)}</div>
        <button onClick={toggleLang} className="text-sm text-gray-600">
          {lang === 'hi' ? 'EN' : 'हिं'}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-60 bg-white border-r border-gray-200 z-50 transition-transform lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 flex items-center justify-center border-b border-gray-200">
          <h1 className="text-xl font-bold text-brand-600">{t('login.brand', lang)}</h1>
        </div>

        <nav className="p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{t(item.labelKey as any, lang)}</span>
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-semibold">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">{user?.name}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-sm text-red-600 hover:bg-red-50 py-2 rounded-lg transition"
          >
            {t('nav.logout', lang)}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-60 pt-14 lg:pt-0">
        <div className="p-4 lg:p-6">
          {/* Top bar - desktop only */}
          <div className="hidden lg:flex items-center justify-between mb-6">
            <div />
            <button
              onClick={toggleLang}
              className="text-sm px-3 py-1 border border-gray-300 rounded hover:bg-gray-50"
            >
              {lang === 'hi' ? 'English' : 'हिन्दी'}
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
