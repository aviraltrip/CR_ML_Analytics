import React from 'react'
import { CircleNotch } from '@phosphor-icons/react'

const SIZE_CLASSES = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

export function LoadingSpinner({ message = 'Loading data...', size = 'md' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center py-12 px-4 text-center"
    >
      <CircleNotch
        weight="bold"
        className={`animate-spin text-indigo-400 ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`}
        aria-hidden="true"
      />
      {message && (
        <p className="mt-3 text-xs font-medium text-slate-400">
          {message}
        </p>
      )}
    </div>
  )
}

export default LoadingSpinner
