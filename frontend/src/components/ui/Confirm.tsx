import { Modal } from './Modal'
import { Button } from './Button'
import { t } from '../../lib/i18n'
import { AlertCircle } from 'lucide-react'

interface ConfirmProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  loading?: boolean
}

export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = false,
  loading = false,
}: ConfirmProps) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center space-y-4">
        {danger && (
          <div className="flex justify-center">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        )}
        <h3 className="text-lg md:text-xl font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-600 text-sm md:text-base">{message}</p>
        <div className="flex gap-3 justify-center pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel || t('common.cancel')}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel || t('common.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
