import React from 'react'
import { WarningCircle, ArrowClockwise } from '@phosphor-icons/react'
import { Panel } from './ui/Panel'
import { Button } from './ui/Button'

export function ErrorDisplay({ message, onRetry }) {
  return (
    <Panel
      role="alert"
      className="p-6 sm:p-8 text-center max-w-md mx-auto border-rose-500/30 flex flex-col items-center justify-center"
    >
      <div className="w-11 h-11 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center mb-4">
        <WarningCircle weight="duotone" className="w-5 h-5" aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-white">
        Request Failed
      </h3>

      <p className="text-slate-400 mt-1.5 mb-5 text-xs leading-relaxed">
        {message || 'An unexpected error occurred while contacting the API server.'}
      </p>

      {onRetry && (
        <Button variant="danger" size="md" onClick={onRetry}>
          <ArrowClockwise weight="bold" className="w-3.5 h-3.5" aria-hidden="true" />
          Retry Request
        </Button>
      )}
    </Panel>
  )
}

export default ErrorDisplay
