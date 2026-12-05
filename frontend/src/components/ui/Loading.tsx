export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }
  return <div className={`${sizeMap[size]} border-4 border-gray-200 border-t-green-600 rounded-full animate-spin`} />
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-gray-100 gap-4">
      <Spinner size="lg" />
      <p className="text-gray-600 text-sm md:text-base font-medium">लोड हो रहा है...</p>
    </div>
  )
}

export function Skeleton({ className = '', count = 1 }: { className?: string; count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton bg-gray-200 rounded animate-pulse ${className}`} />
      ))}
    </>
  )
}
