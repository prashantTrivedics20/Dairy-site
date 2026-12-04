# Component-by-Component Upgrade Guide

## 1. Button.tsx - Complete Refactor

### Current Implementation
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  loading?: boolean
  fullWidth?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseClasses = 'btn'
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost: 'btn-ghost',
  }
  const widthClass = fullWidth ? 'w-full' : ''
  const disabledClass = (disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${widthClass} ${disabledClass} ${className}`}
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
```

### Issues to Address
- ❌ No size variants
- ❌ No icon support
- ❌ Limited visual feedback
- ❌ No ripple effect for touch
- ❌ Disabled state not polished
- ❌ No outline variant
- ❌ Hover effects are basic

### Proposed Refactor
```typescript
import React, { useState } from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  icon,
  iconPosition = 'left',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const [isActive, setIsActive] = useState(false)

  const baseClasses = 'btn'
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost: 'btn-ghost',
    outline: 'btn-outline',
  }
  
  const sizeClasses = {
    sm: 'btn-sm',
    md: 'btn-md',
    lg: 'btn-lg',
  }

  const widthClass = fullWidth ? 'w-full' : ''
  const disabledClass = (disabled || loading) ? 'btn-disabled' : ''
  const activeClass = isActive ? 'btn-active' : ''

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${disabledClass} ${activeClass} ${className}`}
      disabled={disabled || loading}
      onMouseDown={() => setIsActive(true)}
      onMouseUp={() => setIsActive(false)}
      onMouseLeave={() => setIsActive(false)}
      {...props}
    >
      {loading ? (
        <>
          <span className="btn-spinner" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="btn-icon">{icon}</span>}
          <span>{children}</span>
          {icon && iconPosition === 'right' && <span className="btn-icon">{icon}</span>}
        </>
      )}
    </button>
  )
}
```

### CSS Classes for Button
```css
/* Base button */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  border: none;
  outline: none;
  transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 10px;
  position: relative;
  overflow: hidden;
  user-select: none;
  font-size: 14px;
  line-height: 1;
}

/* Ripple effect */
.btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0;
}

.btn:active::before {
  animation: ripple 400ms ease-out;
}

@keyframes ripple {
  to {
    width: 500px;
    height: 500px;
    opacity: 0;
  }
}

/* Sizes */
.btn-sm {
  min-height: 36px;
  padding: 0 12px;
  font-size: 13px;
  border-radius: 8px;
}

.btn-md {
  min-height: 44px;
  padding: 0 18px;
  font-size: 14px;
  border-radius: 9px;
}

.btn-lg {
  min-height: 52px;
  padding: 0 24px;
  font-size: 15px;
  border-radius: 10px;
}

/* Variants */
.btn-primary {
  background: #16a34a;
  color: white;
  box-shadow: 0 2px 4px rgba(21, 128, 61, 0.2);
  font-weight: 700;
}

.btn-primary:hover:not(:disabled) {
  background: #15803d;
  box-shadow: 0 8px 16px rgba(21, 128, 61, 0.25);
  transform: translateY(-2px);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(21, 128, 61, 0.2);
}

.btn-secondary {
  background: white;
  color: #0f172a;
  border: 1.5px solid #e2e8f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.btn-secondary:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
}

.btn-outline {
  background: transparent;
  color: #16a34a;
  border: 1.5px solid #16a34a;
  box-shadow: none;
}

.btn-outline:hover:not(:disabled) {
  background: rgba(22, 163, 74, 0.05);
  border-color: #15803d;
  color: #15803d;
}

.btn-ghost {
  background: transparent;
  color: #64748b;
  box-shadow: none;
}

.btn-ghost:hover:not(:disabled) {
  background: #f1f5f9;
  color: #0f172a;
}

.btn-danger {
  background: #ef4444;
  color: white;
  box-shadow: 0 2px 4px rgba(239, 68, 68, 0.2);
  font-weight: 700;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
  box-shadow: 0 8px 16px rgba(239, 68, 68, 0.25);
  transform: translateY(-2px);
}

/* Disabled state */
.btn-disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.btn-active {
  transform: scale(0.98);
}

/* Icon spacing */
.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1em;
}

/* Spinner */
.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 600ms linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

### Usage Examples
```typescript
// Primary button with icon
<Button variant="primary" size="lg" icon={<Save />}>
  Save Changes
</Button>

// Secondary outline button
<Button variant="outline" size="md">
  Cancel
</Button>

// Loading button
<Button variant="primary" loading>
  Processing...
</Button>

// Full width button
<Button variant="primary" fullWidth>
  Confirm Action
</Button>

// Danger button
<Button variant="danger" size="sm" icon={<Trash2 />} iconPosition="right">
  Delete
</Button>
```

---

## 2. Input.tsx - Enhanced Focus States

### Current Implementation
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, className = '', type = 'text', ...props }: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div className="relative">
        <input
          type={isPassword && showPassword ? 'text' : type}
          className={`input ${error ? 'input-error' : ''} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="form-hint">{hint}</p>}
    </div>
  )
}
```

### Proposed Enhanced Version
```typescript
import { useState, useRef } from 'react'
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: React.ReactNode
  success?: boolean
  size?: 'sm' | 'md' | 'lg'
  required?: boolean
}

export function Input({
  label,
  error,
  hint,
  icon,
  success = false,
  size = 'md',
  required = false,
  className = '',
  type = 'text',
  disabled,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const isPassword = type === 'password'

  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      
      <div className={`input-wrapper input-${size} ${focused ? 'input-focused' : ''} ${error ? 'input-error-state' : ''} ${success ? 'input-success-state' : ''}`}>
        {icon && <span className="input-icon">{icon}</span>}
        
        <input
          ref={inputRef}
          type={isPassword && showPassword ? 'text' : type}
          className={`input input-${size} ${error ? 'input-error' : ''} ${success ? 'input-success' : ''} ${icon ? 'input-with-icon' : ''} ${className}`}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          {...props}
        />
        
        {isPassword && (
          <button
            type="button"
            className="input-action-button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        
        {success && !error && (
          <span className="input-success-icon">
            <CheckCircle size={18} />
          </span>
        )}
        
        {error && (
          <span className="input-error-icon">
            <AlertCircle size={18} />
          </span>
        )}
      </div>
      
      {error && (
        <div className="form-error">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
      {hint && !error && <p className="form-hint">{hint}</p>}
    </div>
  )
}
```

### CSS Classes for Input
```css
.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 6px;
  text-transform: capitalize;
  letter-spacing: 0.3px;
}

.form-required {
  color: #ef4444;
  margin-left: 2px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  transition: all 200ms ease;
}

.input-wrapper.input-focused {
  /* Subtle lift on focus */
  transform: translateY(-1px);
}

.input {
  width: 100%;
  min-height: 44px;
  background: white;
  border: 1.5px solid #e2e8f0;
  color: #0f172a;
  border-radius: 9px;
  padding: 0 14px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: all 200ms ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.input:focus {
  border-color: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.1), 0 1px 3px rgba(0, 0, 0, 0.1);
  background: linear-gradient(to right, rgba(22, 163, 74, 0.01), transparent);
}

.input::placeholder {
  color: #cbd5e1;
  font-weight: 400;
}

.input:disabled {
  background: #f8fafc;
  color: #cbd5e1;
  cursor: not-allowed;
  border-color: #e2e8f0;
  opacity: 0.65;
}

/* Error state */
.input-error-state .input {
  border-color: #ef4444;
}

.input-error-state .input:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
  background: rgba(239, 68, 68, 0.02);
}

.input-error {
  border-color: #ef4444;
}

.input-error:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

/* Success state */
.input-success-state .input {
  border-color: #22c55e;
}

.input-success-state .input:focus {
  border-color: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.1);
}

.input-success {
  border-color: #22c55e;
}

.input-success:focus {
  border-color: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.1);
}

/* With icon */
.input-with-icon {
  padding-left: 40px;
}

.input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.input-action-button,
.input-error-icon,
.input-success-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 200ms ease;
  font-size: 18px;
}

.input-action-button:hover {
  color: #0f172a;
}

.input-error-state .input-error-icon {
  color: #ef4444;
}

.input-success-state .input-success-icon {
  color: #22c55e;
}

/* Sizes */
.input-sm {
  min-height: 36px;
  padding: 0 11px;
  font-size: 13px;
  border-radius: 7px;
}

.input-md {
  min-height: 44px;
  padding: 0 14px;
  font-size: 14px;
  border-radius: 9px;
}

.input-lg {
  min-height: 52px;
  padding: 0 16px;
  font-size: 15px;
  border-radius: 10px;
}

/* Form messages */
.form-error {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
  font-weight: 500;
}

.form-hint {
  display: block;
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

/* Textarea */
textarea.input {
  padding: 12px 14px;
  min-height: 100px;
  resize: vertical;
  font-family: 'Courier New', monospace;
}
```

---

## 3. Modal.tsx - Smooth Animations

### Current Implementation
```typescript
interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-content ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-4 pb-4 border-b">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            >
              ×
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
```

### Proposed Enhanced Version
```typescript
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'
  closeButton?: boolean
  backdrop?: 'dark' | 'blur'
  onBackdropClick?: () => void
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  closeButton = true,
  backdrop = 'blur',
  onBackdropClick,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      // Lock scroll position
      document.body.style.paddingRight = '15px'
    } else {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    }

    if (open) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open, onClose])

  if (!open) return null

  const sizeClasses = {
    sm: 'modal-sm',
    md: 'modal-md',
    lg: 'modal-lg',
    xl: 'modal-xl',
    fullscreen: 'modal-fullscreen',
  }

  return (
    <div
      className={`modal-overlay modal-backdrop-${backdrop}`}
      onClick={() => {
        onBackdropClick?.()
        onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        className={`modal-content ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || closeButton) && (
          <div className="modal-header">
            <div className="modal-title-group">
              <h2 id="modal-title" className="modal-title">{title}</h2>
              {subtitle && <p className="modal-subtitle">{subtitle}</p>}
            </div>
            {closeButton && (
              <button
                onClick={onClose}
                className="modal-close"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
```

### CSS Classes for Modal
```css
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
  animation: fadeInOverlay 200ms ease-out;
}

@keyframes fadeInOverlay {
  from {
    opacity: 0;
    backdrop-filter: blur(0px);
  }
  to {
    opacity: 1;
    backdrop-filter: blur(4px);
  }
}

.modal-backdrop-dark {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: none;
}

.modal-backdrop-blur {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 28px;
  width: 100%;
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation: slideUpIn 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid #e2e8f0;
  position: relative;
}

@keyframes slideUpIn {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Modal header */
.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title-group {
  flex: 1;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  line-height: 1.3;
}

.modal-subtitle {
  font-size: 13px;
  color: #64748b;
  margin: 4px 0 0 0;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  min-width: 36px;
  border-radius: 8px;
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  transition: all 200ms ease;
  flex-shrink: 0;
  padding: 0;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.modal-close:active {
  background: #e2e8f0;
}

/* Modal body */
.modal-body {
  margin-bottom: 0;
}

/* Modal footer */
.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
  margin-top: 20px;
}

/* Sizes */
.modal-sm { max-width: 400px; }
.modal-md { max-width: 600px; }
.modal-lg { max-width: 800px; }
.modal-xl { max-width: 1000px; }

@media (max-width: 768px) {
  .modal-fullscreen { max-width: 100%; }
  .modal-xl { max-width: calc(100vw - 40px); }
  .modal-lg { max-width: calc(100vw - 40px); }
}

.modal-fullscreen {
  max-width: 100%;
  max-height: 100vh;
  border-radius: 0;
}

/* Scrollbar styling */
.modal-content::-webkit-scrollbar {
  width: 6px;
}

.modal-content::-webkit-scrollbar-track {
  background: transparent;
}

.modal-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
```

---

## 4. Table.tsx - Striped Rows & Hover Effects

### Enhanced Implementation
```typescript
import React from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'

interface Column<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
  sortable?: boolean
  width?: string
  align?: 'left' | 'center' | 'right'
  className?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  onRowClick?: (row: T) => void
  loading?: boolean
  emptyMessage?: string
  striped?: boolean
  hoverable?: boolean
  compact?: boolean
  onSort?: (key: string, direction: 'asc' | 'desc') => void
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  onRowClick,
  loading,
  emptyMessage = 'कोई data नहीं',
  striped = true,
  hoverable = true,
  compact = false,
  onSort,
}: TableProps<T>) {
  const [sortConfig, setSortConfig] = React.useState<{ key: string; direction: 'asc' | 'desc' } | null>(null)

  const handleSort = (key: string) => {
    const direction = sortConfig?.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    setSortConfig({ key, direction })
    onSort?.(key, direction)
  }

  if (loading) {
    return (
      <div className="data-table-container">
        <div className="data-table-loading">
          <div className="spinner" />
          <span>लोड हो रहा है...</span>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="data-table-container">
        <div className="data-table-empty">
          <div className="text-4xl mb-3">📋</div>
          <p>{emptyMessage}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`data-table-container ${compact ? 'compact' : ''}`}>
      <table className={`data-table ${striped ? 'striped' : ''} ${hoverable ? 'hoverable' : ''}`}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`data-table-header ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'} ${col.sortable ? 'sortable' : ''}`}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <div className="data-table-header-content">
                  <span>{col.label}</span>
                  {col.sortable && sortConfig?.key === col.key && (
                    <span className="sort-icon">
                      {sortConfig.direction === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              className={`data-table-row ${onRowClick ? 'clickable' : ''}`}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`data-table-cell ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'} ${col.className || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

### CSS Classes for Table
```css
.data-table-container {
  overflow-x: auto;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  background: white;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.data-table thead {
  background: linear-gradient(to bottom, #f8fafc, #f1f5f9);
  border-bottom: 1.5px solid #e2e8f0;
}

.data-table-header {
  padding: 14px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  user-select: none;
  vertical-align: middle;
  position: relative;
}

.data-table-header:first-child {
  padding-left: 20px;
}

.data-table-header:last-child {
  padding-right: 20px;
}

.data-table-header.sortable {
  cursor: pointer;
  transition: all 150ms ease;
}

.data-table-header.sortable:hover {
  color: #0f172a;
  background: #eef2f5;
}

.data-table-header-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-icon {
  display: flex;
  align-items: center;
  opacity: 0.6;
}

/* Table rows */
.data-table tbody tr {
  border-bottom: 1px solid #e2e8f0;
  transition: all 150ms ease;
}

.data-table.striped tbody tr:nth-child(even) {
  background: #f8fafc;
}

.data-table.hoverable tbody tr:hover {
  background: #f1f5f9;
  box-shadow: inset 0 0 0 1px rgba(22, 163, 74, 0.1);
}

.data-table-row.clickable {
  cursor: pointer;
}

.data-table tbody tr:last-child {
  border-bottom: none;
}

/* Table cells */
.data-table-cell {
  padding: 14px 16px;
  font-size: 14px;
  color: #0f172a;
  vertical-align: middle;
}

.data-table-cell:first-child {
  padding-left: 20px;
}

.data-table-cell:last-child {
  padding-right: 20px;
}

/* Compact variant */
.data-table-container.compact .data-table-header {
  padding: 10px 12px;
}

.data-table-container.compact .data-table-cell {
  padding: 10px 12px;
}

/* Loading state */
.data-table-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 20px;
  color: #94a3b8;
  font-size: 14px;
}

/* Empty state */
.data-table-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #94a3b8;
  text-align: center;
  font-size: 14px;
}

/* Scrollbar */
.data-table-container::-webkit-scrollbar {
  height: 6px;
}

.data-table-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.data-table-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
```

---

## 5. StatCard.tsx - Enhanced with Trends

### Proposed Version
```typescript
import { TrendingUp, TrendingDown } from 'lucide-react'

interface Props {
  label: string
  value: string | number
  sub?: string
  color?: 'green' | 'amber' | 'indigo' | 'slate' | 'rose' | 'blue'
  icon?: React.ReactNode
  trend?: { value: number; label: string; positive?: boolean }
  onClick?: () => void
  loading?: boolean
}

export default function StatCard({ label, value, sub, color = 'slate', icon, trend, onClick, loading }: Props) {
  const colorClasses = {
    green: 'stat-card-green',
    amber: 'stat-card-amber',
    indigo: 'stat-card-indigo',
    slate: 'stat-card-slate',
    rose: 'stat-card-rose',
    blue: 'stat-card-blue',
  }

  if (loading) {
    return (
      <div className={`stat-card ${colorClasses[color]} skeleton`}>
        <div className="stat-card-content">
          <div>
            <div className="stat-card-label skeleton-line" />
            <div className="stat-card-value skeleton-line" style={{ width: '60%', marginTop: '12px' }} />
          </div>
          <div className="stat-card-icon" />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`stat-card ${colorClasses[color]} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-content">
        <div>
          <div className="stat-card-label">{label}</div>
          <div className="stat-card-value">{value}</div>
          {sub && <div className="stat-card-sub">{sub}</div>}
          {trend && (
            <div className={`stat-card-trend ${trend.positive ? 'positive' : 'negative'}`}>
              {trend.positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{trend.value}% {trend.label}</span>
            </div>
          )}
        </div>
        {icon && <div className="stat-card-icon">{icon}</div>}
      </div>
    </div>
  )
}
```

### CSS Classes for StatCard
```css
.stat-card {
  position: relative;
  overflow: hidden;
  padding: 24px;
  border-radius: 12px;
  background: white;
  border: 1.5px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
  cursor: default;
}

.stat-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.5) 100%);
  opacity: 0;
  transition: opacity 300ms ease;
  pointer-events: none;
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card.clickable {
  cursor: pointer;
}

.stat-card.clickable:hover {
  border-color: #cbd5e1;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.stat-card-content {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.stat-card-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  margin-bottom: 8px;
  display: block;
}

.stat-card-value {
  font-size: 28px;
  font-weight: 800;
  line-height: 1;
  margin-bottom: 8px;
  display: block;
}

.stat-card-sub {
  font-size: 13px;
  color: #94a3b8;
  display: block;
}

.stat-card-icon {
  font-size: 24px;
  opacity: 0.15;
  flex-shrink: 0;
}

.stat-card-trend {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.stat-card-trend.positive {
  color: #15803d;
}

.stat-card-trend.negative {
  color: #ef4444;
}

/* Color variants */
.stat-card-green {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  border-color: #86efac;
}

.stat-card-green .stat-card-value { color: #15803d; }
.stat-card-green .stat-card-label { color: #16a34a; }
.stat-card-green .stat-card-icon { color: #22c55e; }

.stat-card-amber {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border-color: #fcd34d;
}

.stat-card-amber .stat-card-value { color: #b45309; }
.stat-card-amber .stat-card-label { color: #d97706; }

.stat-card-indigo {
  background: linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%);
  border-color: #a5b4fc;
}

.stat-card-indigo .stat-card-value { color: #4f46e5; }
.stat-card-indigo .stat-card-label { color: #6366f1; }

.stat-card-blue {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-color: #7dd3fc;
}

.stat-card-blue .stat-card-value { color: #0284c7; }
.stat-card-blue .stat-card-label { color: #0369a1; }

.stat-card-slate {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-color: #cbd5e1;
}

.stat-card-slate .stat-card-value { color: #334155; }
.stat-card-slate .stat-card-label { color: #475569; }

.stat-card-rose {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe4e6 100%);
  border-color: #fbcfe8;
}

.stat-card-rose .stat-card-value { color: #be185d; }
.stat-card-rose .stat-card-label { color: #be185d; }

/* Skeleton loading */
.stat-card.skeleton .stat-card-label,
.stat-card.skeleton .stat-card-value {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: 4px;
}

.stat-card.skeleton .stat-card-label {
  height: 12px;
  width: 40%;
}

.stat-card.skeleton .stat-card-value {
  height: 28px;
  width: 60%;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

---

## Usage Examples in Dashboard

```typescript
// Before
<div className="bg-white rounded-lg shadow p-6">
  <h2 className="text-xl font-bold">{title}</h2>
  <Table columns={cols} data={data} />
</div>

// After - Professional styling
<div className="bg-white rounded-12 shadow-sm border border-slate-200 p-6">
  <h2 className="text-h2 text-slate-900 mb-4">{title}</h2>
  <Table 
    columns={cols} 
    data={data}
    striped
    hoverable
    compact={false}
  />
</div>

// Stat cards before
<StatCard label="Total Customers" value={45} color="blue" />

// After with trend
<StatCard 
  label="Total Customers" 
  value={45} 
  color="blue"
  trend={{ value: 12, label: 'vs last month', positive: true }}
  icon={<Users />}
/>

// Input before
<Input label="Email" error="Invalid email" />

// After
<Input 
  label="Email Address"
  type="email"
  error="Invalid email"
  icon={<Mail />}
  hint="We'll never share your email"
  size="lg"
  required
/>
```

This comprehensive guide provides all the code needed to upgrade each component with professional styling, animations, and enhanced user experience. The changes maintain backward compatibility while adding significant visual and functional improvements.
