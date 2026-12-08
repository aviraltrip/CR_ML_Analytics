import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { m } from 'framer-motion'
import { House, ChartBar } from '@phosphor-icons/react'
import { CrownEmblemIcon, DeckHandIcon, CrossedSwordsIcon } from './icons/RoyaleIcons'

const navItems = [
  { path: '/', label: 'Dashboard', shortLabel: 'Home', icon: (props) => <House weight="duotone" {...props} /> },
  { path: '/leaderboard', label: 'Deck Leaderboard', shortLabel: 'Decks', icon: CrownEmblemIcon },
  { path: '/cards', label: 'Card Analytics', shortLabel: 'Cards', icon: (props) => <ChartBar weight="duotone" {...props} /> },
  { path: '/evaluator', label: 'Deck Evaluator', shortLabel: 'Builder', icon: DeckHandIcon },
  { path: '/matchup', label: 'Matchup Predictor', shortLabel: 'Matchup', icon: CrossedSwordsIcon },
]

export function Layout({ children }) {
  const location = useLocation()
  const activeItem = navItems.find((item) => item.path === location.pathname) || navItems[0]

  return (
    <div className="flex min-h-screen bg-[#090d16] text-slate-100 overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 bg-[#111827] border-r border-slate-800/80 z-30"
      >
        <div>
          <Link
            to="/"
            className="h-16 flex items-center px-5 border-b border-slate-800/80 gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          >
            <img src="/logo.png" alt="Royale Analytics" className="w-8 h-8 object-contain flex-shrink-0" />
            <div className="flex flex-col leading-tight">
              <span className="font-display font-bold text-sm tracking-tight text-white">
                Royale Analytics
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                Meta &amp; Synergy Console
              </span>
            </div>
          </Link>

          <nav className="p-3 space-y-1 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`}
                >
                  {isActive && (
                    <m.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-lg bg-indigo-600/15 border border-indigo-500/30"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 relative z-10 flex-shrink-0 ${
                      isActive ? 'text-indigo-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-slate-800/80 bg-[#090d16]/95 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <Link to="/" className="lg:hidden flex items-center gap-2" aria-label="Royale Analytics Home">
              <img src="/logo.png" alt="Royale Analytics" className="w-7 h-7 object-contain" />
            </Link>
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {activeItem.label}
            </h1>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Single Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#111827] border-t border-slate-800 z-30 flex justify-around py-2 px-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">
                {item.shortLabel}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

export default Layout
