import React from 'react'

const VARIANTS = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-500 border border-indigo-500/50',
  secondary: 'bg-[#1a2234] text-slate-200 hover:bg-slate-800 hover:text-white border border-slate-700/70',
  ghost: 'bg-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 border border-rose-500/50',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-xs rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
  icon: 'h-10 w-10 rounded-lg justify-center',
}

/**
 * Standardized tactical button primitive with accessible focus-visible rings.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090d16] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
