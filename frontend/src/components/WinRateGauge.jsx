import React from 'react'
import { m } from 'framer-motion'
import { Panel } from './ui/Panel'
import { Badge } from './ui/Badge'

export function WinRateGauge({ probability }) {
  const percentage = Math.round(probability * 100)

  const isFavored = probability >= 0.55
  const isUnderdog = probability <= 0.45

  let strokeColor = '#f59e0b'
  let badgeVariant = 'warning'
  let labelText = 'Even'

  if (isFavored) {
    strokeColor = '#10b981'
    badgeVariant = 'success'
    labelText = 'Favored'
  } else if (isUnderdog) {
    strokeColor = '#f43f5e'
    badgeVariant = 'danger'
    labelText = 'Underdog'
  }

  const radius = 48
  const strokeWidth = 8
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <Panel className="p-5 flex flex-col items-center justify-center text-center">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
        Win Probability
      </span>

      <div className="relative w-32 h-32 flex items-center justify-center mb-3">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
          />
          <m.circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-bold font-mono text-white tabular-nums">
            {percentage}%
          </span>
          <Badge variant={badgeVariant} className="mt-1">
            {labelText}
          </Badge>
        </div>
      </div>

      <p className="text-xs text-slate-400 max-w-[210px] leading-relaxed">
        Level-adjusted ML estimate across competitive meta matchups.
      </p>
    </Panel>
  )
}

export default WinRateGauge
