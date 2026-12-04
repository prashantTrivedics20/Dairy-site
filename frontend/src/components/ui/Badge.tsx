import React from 'react'

interface BadgeProps {
  status: 'trial' | 'active' | 'expired' | 'suspended' | 'draft' | 'finalized' | 'partial' | 'paid'
  children?: React.ReactNode
}

export function Badge({ status, children }: BadgeProps) {
  const statusClasses = {
    trial:     'badge-warning',
    active:    'badge-success',
    expired:   'badge-error',
    suspended: 'badge-error',
    draft:     'badge-neutral',
    finalized: 'badge-info',
    partial:   'badge-warning',
    paid:      'badge-success',
  }

  return (
    <span className={`badge ${statusClasses[status]}`}>
      {children || status}
    </span>
  )
}
