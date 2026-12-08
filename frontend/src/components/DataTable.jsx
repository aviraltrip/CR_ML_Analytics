import React, { useState, useMemo } from 'react'
import { ArrowsDownUp, CaretUp, CaretDown } from '@phosphor-icons/react'

export function DataTable({ columns, data, rowKey, className = '' }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'desc' })

  const sortedData = useMemo(() => {
    if (!data || !sortConfig.key) return data || []
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key]
      const bVal = b[sortConfig.key]
      if (aVal === bVal) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1
      const cmp = typeof aVal === 'number' && typeof bVal === 'number'
        ? aVal - bVal
        : String(aVal).localeCompare(String(bVal))
      return sortConfig.direction === 'asc' ? cmp : -cmp
    })
  }, [data, sortConfig])

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'desc' ? 'asc' : 'desc' }
      }
      return { key, direction: 'desc' }
    })
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 font-medium text-xs">
        No records available
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-auto tactical-scroll rounded-xl border border-slate-800/80 bg-[#111827]">
      <table className={`w-full border-collapse text-sm text-left ${className}`}>
        <thead className="bg-[#1a2234] text-[11px] uppercase font-semibold tracking-wider text-slate-400 border-b border-slate-800">
          <tr>
            {columns.map((col) => {
              const isSorted = sortConfig.key === col.key
              const alignClass = col.align === 'right'
                ? 'text-right'
                : col.align === 'center'
                ? 'text-center'
                : 'text-left'

              return (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 font-semibold ${alignClass}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1.5 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortConfig.direction === 'asc' ? (
                          <CaretUp weight="bold" className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                        ) : (
                          <CaretDown weight="bold" className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowsDownUp weight="regular" className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {sortedData.map((row, rowIndex) => {
            const key = rowKey ? rowKey(row, rowIndex) : row.card || row.deck || rowIndex
            return (
              <tr
                key={key}
                className="hover:bg-slate-800/40 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-slate-200 ${
                      col.align === 'right'
                        ? 'text-right font-mono tabular-nums'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    }`}
                  >
                    {col.render
                      ? col.render(row[col.key], row, rowIndex)
                      : row[col.key]}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
