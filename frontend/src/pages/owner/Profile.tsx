import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'
import { useTranslation } from '../../hooks/useTranslation'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { User, LogOut } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'
import { useNavigate } from 'react-router-dom'

export default function OwnerProfile() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.patch('/profile', formData)
      showToast('success', t('profile.updated'))
      setEditMode(false)
    } catch (error) {
      showToast('error', t('profile.update_failed'))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      showToast('error', t('profile.logout_failed'))
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
      />

      <div className="max-w-2xl mx-auto p-6">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="h-32 bg-gradient-to-r from-green-500 to-green-600"></div>

          {/* Content */}
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="flex justify-center -mt-16 mb-6">
              <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                <User className="w-16 h-16 text-white" />
              </div>
            </div>

            {/* Profile Info */}
            {editMode ? (
              <form onSubmit={handleSave} className="space-y-4">
                <Input
                  label={t('profile.name')}
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <Input
                  label={t('profile.email')}
                  type="email"
                  value={formData.email}
                  disabled
                />
                <Input
                  label={t('profile.phone')}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                  >
                    {loading ? t('common.updating') : t('common.save')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                  >
                    {t('common.cancel')}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
                  <p className="text-slate-600 text-sm mt-1">{user?.email}</p>
                  {user?.phone && (
                    <p className="text-slate-600 text-sm">{user.phone}</p>
                  )}
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6 py-4 border-t border-b border-slate-200">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('profile.role')}</p>
                    <p className="text-lg font-medium text-slate-900 mt-1">
                      {user?.role === 'dairy_owner' ? t('profile.role_owner') : t('profile.role_staff')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">{t('profile.account_status')}</p>
                    <p className="text-lg font-medium text-green-600 mt-1">{t('profile.status_active')}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    onClick={() => setEditMode(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                  >
                    {t('profile.edit_btn')}
                  </Button>
                  <Button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 text-white flex-1 flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('profile.logout_btn')}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
          <h3 className="font-semibold text-blue-900 mb-2">क्या आप help की जरूरत है?</h3>
          <p className="text-sm text-blue-800 mb-3">
            अगर आपको कोई समस्या है या सवाल है, तो हमारे support team से संपर्क करें।
          </p>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Support से संपर्क करें
          </Button>
        </div>
      </div>
    </div>
  )
}
