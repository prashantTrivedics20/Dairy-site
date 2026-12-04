import type { ComponentProps, ReactNode } from 'react'

interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'white' | 'danger' | 'ghost' | 'outline' | 'dark-primary' | 'dark-ghost'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  fullWidth?: boolean
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const V: Record<string, string> = {
  'primary':      'btn-primary',
  'white':        'btn-white',
  'danger':       'btn-danger',
  'ghost':        'btn-ghost',
  'outline':      'btn-outline',
  'dark-primary': 'btn-dark-primary',
  'dark-ghost':   'btn-dark-ghost',
}
const S: Record<string, string> = {
  xs: 'btn-xs', sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg', xl: 'btn-xl',
}

export default function Button({
  variant = 'primary', size = 'md', fullWidth = false,
  loading = false, leftIcon, rightIcon,
  className = '', children, disabled, ...props
}: ButtonProps) {
  return (
    <button
      className={`btn ${V[variant]} ${S[size]} ${fullWidth ? 'btn-full' : ''} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading
        ? <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
        : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
}
