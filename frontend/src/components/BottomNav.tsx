import { NavLink } from 'react-router-dom'
import { Home, Users, BarChart2, Settings } from 'lucide-react'

const tabs = [
  { to: '/app',          label: 'Aaj',     Icon: Home },
  { to: '/app/grahak',   label: 'Grahak',  Icon: Users },
  { to: '/app/history',  label: 'History', Icon: BarChart2 },
  { to: '/app/settings', label: 'Setting', Icon: Settings },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <div className="max-w-lg mx-auto flex">
        {tabs.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/app'} className="flex-1">
            {({ isActive }) => (
              <div className={`flex flex-col items-center justify-center py-2.5 gap-0.5 relative transition-colors ${isActive ? 'text-green-700' : 'text-slate-400 hover:text-slate-600'}`}>
                {isActive && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-[2px] bg-green-600 rounded-full" />}
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                <span className={`text-[10px] font-semibold ${isActive ? 'text-green-700' : ''}`}>{label}</span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
