import React from 'react'

interface BadgeProps {
  status: 'trial' | 'active' | 'expired' | 'suspended' | 'draft' | 'finalized' | 'partial' | 'paid'
  children?: React.ReactNode
}

export function Badge({ status, children }: BadgeProps) {
  const statusClasses = {
    trial:     'badge-warning bg-yellow-100 text-yellow-800 border border-yellow-300',
    active:    'badge-success bg-green-100 text-green-800 border border-green-300',
    expired:   'badge-error bg-red-100 text-red-800 border border-red-300',
    suspended: 'badge-error bg-red-100 text-red-800 border border-red-300',
    draft:     'badge-neutral bg-gray-100 text-gray-800 border border-gray-300',
    finalized: 'badge-info bg-blue-100 text-blue-800 border border-blue-300',
    partial:   'badge-warning bg-yellow-100 text-yellow-800 border border-yellow-300',
    paid:      'badge-success bg-green-100 text-green-800 border border-green-300',
  }

  return (
    <span className={`badge inline-flex items-center px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap ${statusClasses[status]}`}>
      {children || status}
    </span>
  )
}
