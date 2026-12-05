import type { ReactNode } from 'react'

interface Props {
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
  gradient?: 'green' | 'indigo' | 'amber' | 'purple' | 'rose'
  children?: ReactNode
}

const gradients = {
  green:  'from-green-700 via-green-600 to-emerald-700',
  indigo: 'from-indigo-700 via-indigo-600 to-blue-700',
  amber:  'from-amber-700 via-amber-600 to-orange-700',
  purple: 'from-purple-700 via-purple-600 to-pink-700',
  rose:   'from-rose-700 via-rose-600 to-red-700',
}

const orbs = {
  green:  'bg-emerald-400/20',
  indigo: 'bg-indigo-400/20',
  amber:  'bg-amber-400/20',
  purple: 'bg-purple-400/20',
  rose:   'bg-rose-400/20',
}

export default function PageHeader({ eyebrow, title, subtitle, action, gradient = 'green', children }: Props) {
  return (
    <div className={`bg-gradient-to-r ${gradients[gradient]} px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12 relative overflow-hidden`}>
      {/* Orbs */}
      <div className={`absolute -top-20 -right-20 w-64 h-64 ${orbs[gradient]} rounded-full blur-3xl pointer-events-none`} />
      <div className={`absolute -bottom-10 -left-10 w-40 h-40 ${orbs[gradient]} rounded-full blur-2xl pointer-events-none`} />

      <div className="relative z-10 max-w-7xl mx-auto">
        {eyebrow && (
          <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-2">{eyebrow}</p>
        )}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight break-words">{title}</h1>
            {subtitle && <p className="text-white/80 text-xs sm:text-sm md:text-base mt-2">{subtitle}</p>}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </div>
  )
}
