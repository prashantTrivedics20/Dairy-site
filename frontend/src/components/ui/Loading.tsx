export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeMap = {
    sm: '16px',
    md: '32px',
    lg: '48px',
  }
  return <div className="spinner" style={{ width: sizeMap[size], height: sizeMap[size] }} />
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <Spinner size="lg" />
    </div>
  )
}

export function Skeleton({ className = '', count = 1 }: { className?: string; count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton ${className}`} />
      ))}
    </>
  )
}
