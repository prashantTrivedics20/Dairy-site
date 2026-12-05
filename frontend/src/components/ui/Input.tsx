import { useState } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  inputSize?: 'sm' | 'md' | 'lg'
}

export function Input({ label, error, hint, className = '', type = 'text', inputSize = 'md', ...props }: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-base md:py-2',
    lg: 'px-4 py-3 text-base md:px-5 md:py-3',
  }

  return (
    <div className="form-group w-full">
      {label && <label className="form-label block text-sm md:text-base font-medium text-gray-700 mb-2">{label}</label>}
      <div className="relative">
        <input
          type={isPassword && showPassword ? 'text' : type}
          className={`input w-full rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 touch-none ${sizeClasses[inputSize]} ${error ? 'input-error border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-green-600 focus:ring-green-100'} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-lg md:text-xl active:scale-95 touch-none"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        )}
      </div>
      {error && <p className="form-error text-red-500 text-xs md:text-sm mt-1">{error}</p>}
      {hint && !error && <p className="form-hint text-gray-500 text-xs md:text-sm mt-1">{hint}</p>}
    </div>
  )
}
