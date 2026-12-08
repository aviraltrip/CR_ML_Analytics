import React from 'react'
import { Panel } from './Panel'

/**
 * Reusable, actionable empty state container.
 */
export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <Panel className={`p-8 sm:p-10 text-center flex flex-col items-center justify-center ${className}`}>
      {Icon && (
        <div className="w-11 h-11 rounded-lg bg-[#1a2234] border border-slate-700/60 flex items-center justify-center text-slate-400 mb-4">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {description && (
        <p className="text-xs text-slate-400 mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </Panel>
  )
}

export default EmptyState
