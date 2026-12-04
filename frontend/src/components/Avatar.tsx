const palettes = [
  'bg-green-100 text-green-700',
  'bg-blue-100 text-blue-700',
  'bg-violet-100 text-violet-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-teal-100 text-teal-700',
  'bg-indigo-100 text-indigo-700',
  'bg-orange-100 text-orange-700',
]

function colorFor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff
  return palettes[h % palettes.length]
}

const sizes = {
  xs:  'w-7 h-7 text-[11px] rounded-lg',
  sm:  'w-8 h-8 text-xs rounded-xl',
  md:  'w-10 h-10 text-sm rounded-xl',
  lg:  'w-12 h-12 text-base rounded-2xl',
  xl:  'w-16 h-16 text-xl rounded-2xl',
}

interface Props { name: string; size?: keyof typeof sizes; className?: string }

export default function Avatar({ name, size = 'md', className = '' }: Props) {
  const initials = name.split(' ').map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase()
  return (
    <div className={`${sizes[size]} ${colorFor(name)} font-bold flex items-center justify-center shrink-0 select-none ${className}`}>
      {initials}
    </div>
  )
}
