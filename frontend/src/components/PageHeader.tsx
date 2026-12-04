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
  green:  'from-slate-900 via-[#0a1a12] to-[#0a1a0f]',
  indigo: 'from-slate-900 via-[#0f0f2a] to-[#0a0a1f]',
  amber:  'from-slate-900 via-[#1a1200] to-[#150f00]',
  purple: 'from-slate-900 via-[#150a2a] to-[#0f0820]',
  rose:   'from-slate-900 via-[#1a0a0f] to-[#150a0a]',
}

const orbs = {
  green:  'bg-emerald-500/15',
  indigo: 'bg-indigo-500/15',
  amber:  'bg-amber-500/15',
  purple: 'bg-purple-500/15',
  rose:   'bg-rose-500/15',
}

export default function PageHeader({ eyebrow, title, subtitle, action, gradient = 'green', children }: Props) {
  return (
    <div className={`bg-gradient-to-b ${gradients[gradient]} px-5 pt-14 pb-5 relative overflow-hidden`}>
      {/* Orb */}
      <div className={`absolute -top-16 -right-16 w-56 h-56 ${orbs[gradient]} rounded-full blur-3xl pointer-events-none`} />
      <div className={`absolute -bottom-8 -left-8 w-32 h-32 ${orbs[gradient]} rounded-full blur-2xl pointer-events-none`} />

      <div className="relative z-10">
        {eyebrow && (
          <p className="text-emerald-400 text-xs font-bold uppercase tracking-[0.15em] mb-1.5">{eyebrow}</p>
        )}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">{title}</h1>
            {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </div>
  )
}
