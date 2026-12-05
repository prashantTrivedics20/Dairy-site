import { Button } from './Button'

interface EmptyStateProps {
  icon?: string
  title: string
  message?: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ icon = '📭', title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 md:py-12 px-4 text-center min-h-80">
      <div className="text-5xl md:text-6xl mb-3 md:mb-4">{icon}</div>
      <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1 md:mb-2">{title}</h3>
      {message && <p className="text-gray-600 text-sm md:text-base mb-4 md:mb-6 max-w-md">{message}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
