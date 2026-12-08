import React from 'react'

const VARIANTS = {
  neutral: 'bg-slate-800/80 text-slate-300 border-slate-700/70',
  info: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  danger: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
}

/**
 * Semantic pill badge for meta tiers, status labels, and compact telemetry.
 */
export function Badge({ variant = 'neutral', dot = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide ${VARIANTS[variant] || VARIANTS.neutral} ${className}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  )
}

export default Badge
