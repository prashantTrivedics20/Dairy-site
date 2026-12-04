import type { ReactNode } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import Button from './Button'

interface ModalProps {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md' | 'lg'
}

const W = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

export default function Modal({ title, subtitle, onClose, children, footer, width = 'md' }: ModalProps) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-4 anim-fade"
      style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
    >
      <div className={`w-full ${W[width]} anim-slide sm:anim-scale`}>
        <div className="card rounded-t-2xl sm:rounded-2xl max-h-[94dvh] flex flex-col shadow-xl">
          {/* Handle */}
          <div className="sm:hidden flex justify-center pt-3">
            <div className="w-8 h-1 bg-slate-200 rounded-full" />
          </div>
          {/* Header */}
          <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100 shrink-0">
            <div className="flex-1 min-w-0 mr-4">
              <h2 className="font-bold text-slate-900 text-base">{title}</h2>
              {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
            </div>
            <button onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-all shrink-0">
              <X size={15} />
            </button>
          </div>
          {/* Body */}
          <div className="px-5 py-5 overflow-y-auto flex-1">{children}</div>
          {/* Footer */}
          {footer && (
            <div className="px-5 pb-5 pt-4 border-t border-slate-100 flex gap-3 shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface ConfirmProps {
  title?: string; message: string; confirmLabel?: string
  variant?: 'danger' | 'primary'; onConfirm: () => void; onCancel: () => void
}
export function ConfirmDialog({ title='Confirm karo', message, confirmLabel='Haan, karo', variant='danger', onConfirm, onCancel }: ConfirmProps) {
  return (
    <Modal title={title} onClose={onCancel} width="sm"
      footer={<><Button variant="ghost" fullWidth onClick={onCancel}>Nahi</Button><Button variant={variant} fullWidth onClick={onConfirm}>{confirmLabel}</Button></>}>
      <div className="flex gap-3">
        <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
          <AlertTriangle size={18} className="text-red-500" />
        </div>
        <p className="text-slate-600 text-sm leading-relaxed pt-1">{message}</p>
      </div>
    </Modal>
  )
}
