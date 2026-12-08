import React from 'react'

/**
 * Solid 3-tier surface container replacing translucent glassmorphism.
 */
export function Panel({ elevated = false, className = '', children, ...props }) {
  const surfaceClass = elevated
    ? 'bg-[#1a2234] border-slate-700/50'
    : 'bg-[#111827] border-slate-800/80'

  return (
    <div
      className={`rounded-xl border ${surfaceClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function SectionHeader({ icon: Icon, title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${className}`}>
      <div className="flex items-start gap-2.5">
        {Icon && <Icon className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" aria-hidden="true" />}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}

export default Panel
