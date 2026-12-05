import React from 'react'

interface Props {
  label: string
  value: string | number
  sub?: string
  color?: 'green' | 'blue' | 'emerald' | 'amber' | 'indigo' | 'slate' | 'rose'
  icon?: React.ReactNode
}

const colors = {
  green:  { bg: 'bg-green-50', border: 'border-green-200', iconBg: 'bg-green-100', val: 'text-green-700', label: 'text-green-600' },
  blue:   { bg: 'bg-blue-50',  border: 'border-blue-200',  iconBg: 'bg-blue-100',  val: 'text-blue-700',  label: 'text-blue-600' },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-100', val: 'text-emerald-700', label: 'text-emerald-600' },
  amber:  { bg: 'bg-amber-50',  border: 'border-amber-200',  iconBg: 'bg-amber-100',  val: 'text-amber-700',  label: 'text-amber-600' },
  indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', iconBg: 'bg-indigo-100', val: 'text-indigo-700', label: 'text-indigo-600' },
  slate:  { bg: 'bg-slate-50',  border: 'border-slate-200',  iconBg: 'bg-slate-100',  val: 'text-slate-700',  label: 'text-slate-600' },
  rose:   { bg: 'bg-rose-50',   border: 'border-rose-200',   iconBg: 'bg-rose-100',   val: 'text-rose-700',   label: 'text-rose-600' },
}

export default function StatCard({ label, value, sub, color = 'slate', icon }: Props) {
  const c = colors[color]
  return (
    <div className={`${c.bg} border-2 ${c.border} rounded-xl p-5 md:p-6 hover:shadow-md transition-all duration-200`}>
      <div className="flex items-start justify-between mb-3">
        {icon && (
          <div className={`${c.iconBg} p-3 rounded-lg flex items-center justify-center`}>
            {React.isValidElement(icon) ? React.cloneElement(icon as any, { className: `w-6 h-6 ${c.val}` }) : icon}
          </div>
        )}
      </div>
      <div className={`text-3xl md:text-4xl font-bold ${c.val} leading-none mb-1`}>{value}</div>
      <div className={`text-xs md:text-sm font-semibold ${c.label}`}>{label}</div>
      {sub && <div className="text-xs text-slate-500 mt-2">{sub}</div>}
    </div>
  )
}
