import React, { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'

interface Toast {
  id: string
  type: ToastType
  message: string
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(7)
    setToasts((prev) => [...prev, { id, type, message }])
    setTimeout(() => {
      removeToast(id)
    }, 4000)
  }, [removeToast])

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      case 'info':
        return <Info className="w-5 h-5 text-blue-600" />
    }
  }

  const getStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 text-green-800 border border-green-200'
      case 'error':
        return 'bg-red-50 text-red-800 border border-red-200'
      case 'info':
        return 'bg-blue-50 text-blue-800 border border-blue-200'
    }
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 md:top-6 md:right-6 z-50 flex flex-col gap-3 max-w-sm mx-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast flex items-center gap-3 p-3 md:p-4 rounded-lg shadow-lg animate-in fade-in slide-in-from-right-5 transition-all ${getStyles(toast.type)}`}
            role="status"
            aria-live="polite"
          >
            {getIcon(toast.type)}
            <span className="flex-1 text-sm md:text-base font-medium">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 text-current hover:opacity-70 active:scale-95 touch-none flex-shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
