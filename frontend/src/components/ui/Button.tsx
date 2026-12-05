interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  loading?: boolean
  fullWidth?: boolean
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  size = 'md',
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseClasses = 'btn font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-95 touch-none'
  const variantClasses = {
    primary: 'btn-primary bg-green-600 text-white hover:bg-green-700 active:bg-green-800',
    secondary: 'btn-secondary bg-gray-100 text-gray-800 hover:bg-gray-200 active:bg-gray-300',
    danger: 'btn-danger bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
    ghost: 'btn-ghost hover:bg-gray-100 active:bg-gray-200',
  }
  
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm md:py-1.5',
    md: 'px-4 py-2.5 text-base md:py-2 min-h-10',
    lg: 'px-5 py-3 text-base md:px-6 md:py-3 md:text-lg min-h-12',
  }
  
  const widthClass = fullWidth ? 'w-full' : ''
  const disabledClass = (disabled || loading) ? 'opacity-60 cursor-not-allowed' : ''

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${disabledClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="spinner" style={{ width: '16px', height: '16px' }} />
          {children}
        </div>
      ) : (
        children
      )}
    </button>
  )
}
