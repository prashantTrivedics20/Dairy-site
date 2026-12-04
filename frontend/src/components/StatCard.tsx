interface Props {
  label: string
  value: string | number
  sub?: string
  color?: 'green' | 'amber' | 'indigo' | 'slate' | 'rose'
  icon?: string
}

const colors = {
  green:  { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', val: 'text-emerald-400', sub: 'text-emerald-300/60' },
  amber:  { bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   val: 'text-amber-400',   sub: 'text-amber-300/60' },
  indigo: { bg: 'bg-indigo-500/10',  border: 'border-indigo-500/20',  val: 'text-indigo-400',  sub: 'text-indigo-300/60' },
  slate:  { bg: 'bg-slate-700/30',   border: 'border-slate-600/30',   val: 'text-slate-200',   sub: 'text-slate-500' },
  rose:   { bg: 'bg-rose-500/10',    border: 'border-rose-500/20',    val: 'text-rose-400',    sub: 'text-rose-300/60' },
}

export default function StatCard({ label, value, sub, color = 'slate', icon }: Props) {
  const c = colors[color]
  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-3.5 text-center`}>
      {icon && <div className="text-xl mb-1">{icon}</div>}
      <div className={`text-2xl font-black ${c.val} leading-none`}>{value}</div>
      <div className={`text-xs font-semibold mt-1 ${c.sub}`}>{label}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
    </div>
  )
}
