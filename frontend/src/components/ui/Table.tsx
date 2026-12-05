import React from 'react'

interface Column<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
  sortable?: boolean
  className?: string
  mobileHidden?: boolean
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  onRowClick?: (row: T) => void
  loading?: boolean
  emptyMessage?: string
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  onRowClick,
  loading,
  emptyMessage = 'कोई data नहीं',
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 md:p-8 text-center text-gray-500 text-sm md:text-base">लोड हो रहा है...</div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 md:p-8 text-center text-gray-500 text-sm md:text-base">{emptyMessage}</div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="w-full text-sm md:text-base">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {columns.map((col) => (
              !col.mobileHidden && (
                <th
                  key={col.key}
                  className={`px-3 py-2 md:px-4 md:py-3 text-left text-xs md:text-sm font-semibold text-gray-700 ${col.className || ''}`}
                >
                  {col.label}
                </th>
              )
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.map((row, idx) => (
            <tr
              key={idx}
              className={`${onRowClick ? 'cursor-pointer hover:bg-gray-50 active:bg-gray-100' : ''} touch-none`}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                !col.mobileHidden && (
                  <td key={col.key} className={`px-3 py-2 md:px-4 md:py-3 text-xs md:text-sm ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                )
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
