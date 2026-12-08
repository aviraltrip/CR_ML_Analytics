import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Cpu,
  Info,
  WarningOctagon,
  MagnifyingGlass,
  X,
  CopySimple,
  Check,
} from '@phosphor-icons/react'
import { CrownEmblemIcon, DeckHandIcon, CrossedSwordsIcon, ElixirDropIcon } from '../components/icons/RoyaleIcons'
import { CardImage } from '../components/CardImage'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { Panel } from '../components/ui/Panel'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { EmptyState } from '../components/ui/EmptyState'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import {
  formatPercent,
  getCardRarity,
  getDeckArchetype,
  getMetaTier,
} from '../utils/constants'

const TAB_OPTIONS = [
  { value: 'historical', label: 'Historical (Wilson)', icon: CrownEmblemIcon },
  { value: 'ml', label: 'ML-Predicted (Synergy)', icon: (props) => <Cpu weight="duotone" {...props} /> },
]

const ARCHETYPES = ['All', 'Fast Cycle', 'Fast Control', 'Midrange Control', 'Heavy Beatdown']

export function Leaderboard() {
  const navigate = useNavigate()
  const [minGames, setMinGames] = useState(5)
  const [activeTab, setActiveTab] = useState('historical')
  const [searchQuery, setSearchQuery] = useState('')
  const [archetypeFilter, setArchetypeFilter] = useState('All')
  const [copiedDeck, setCopiedDeck] = useState(null)

  const handleCopyDeck = (deckString) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(deckString)
      setCopiedDeck(deckString)
      setTimeout(() => setCopiedDeck((prev) => (prev === deckString ? null : prev)), 1800)
    }
  }

  const { data: allData } = useApi(() => api.getAllData())
  const cardElixirMap = useMemo(() => allData?.card_elixir || {}, [allData])

  const {
    data: histData,
    loading: histLoading,
    error: histError,
    execute: executeHist,
  } = useApi(() => api.getLeaderboard(minGames), false)

  const {
    data: mlData,
    loading: mlLoading,
    error: mlError,
    execute: executeMl,
  } = useApi(() => api.getModelLeaderboard(minGames), false)

  useEffect(() => {
    if (activeTab === 'historical') {
      executeHist()
    } else {
      executeMl()
    }
  }, [activeTab, minGames, executeHist, executeMl])

  const rawRows = useMemo(
    () => (activeTab === 'historical' ? histData?.leaderboard || [] : mlData?.model_leaderboard || []),
    [activeTab, histData, mlData]
  )

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return rawRows.filter((row) => {
      const cardsList = row.deck ? row.deck.split(',') : []
      if (q && !cardsList.some((c) => c.toLowerCase().includes(q))) {
        return false
      }
      if (archetypeFilter !== 'All') {
        const costs = cardsList.map((c) => cardElixirMap[c] || 3.5)
        const avgElixir = costs.reduce((sum, val) => sum + val, 0) / (cardsList.length || 1)
        const { archetype } = getDeckArchetype(avgElixir)
        if (archetype !== archetypeFilter) return false
      }
      return true
    })
  }, [rawRows, searchQuery, archetypeFilter, cardElixirMap])

  const isLoading = activeTab === 'historical' ? histLoading : mlLoading
  const activeError = activeTab === 'historical' ? histError : mlError

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <SegmentedControl
          options={TAB_OPTIONS}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Leaderboard ranking mode"
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <MagnifyingGlass weight="duotone" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              aria-label="Filter decks by card name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by card..."
              className="w-full pl-9 pr-8 py-2 bg-[#111827] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear deck search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by archetype"
            value={archetypeFilter}
            onChange={(e) => setArchetypeFilter(e.target.value)}
            className="bg-[#111827] border border-slate-800 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {ARCHETYPES.map((arc) => (
              <option key={arc} value={arc}>
                {arc === 'All' ? 'All Archetypes' : arc}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2.5 bg-[#111827] border border-slate-800 rounded-lg px-3 py-1.5">
            <label htmlFor="min-games-slider" className="text-xs text-slate-400 whitespace-nowrap">
              Min games:
            </label>
            <input
              id="min-games-slider"
              type="range"
              min="1"
              max="30"
              step="1"
              value={minGames}
              onChange={(e) => setMinGames(Number(e.target.value))}
              className="w-20 accent-indigo-500 cursor-pointer"
            />
            <span className="text-xs font-mono font-semibold text-white tabular-nums w-6 text-right">
              {minGames}
            </span>
          </div>
        </div>
      </div>

      {/* Methodology Note */}
      <Panel className="p-3.5 flex items-start gap-3">
        <Info className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
        <p className="text-xs text-slate-300 leading-relaxed">
          {activeTab === 'historical'
            ? 'Ranked by Wilson Score lower bounds to penalize low-sample flukes and surface statistically reliable ladder decks.'
            : 'Ranked by expected win rate from round-robin ML synergy simulations across all qualifying meta decks.'}
        </p>
      </Panel>

      {isLoading && <LoadingSpinner message="Loading meta deck rankings..." />}

      {!isLoading && activeError && (
        <ErrorDisplay
          message={activeError}
          onRetry={() => (activeTab === 'historical' ? executeHist() : executeMl())}
        />
      )}

      {!isLoading && !activeError && filteredRows.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredRows.map((row) => {
            const cardsList = row.deck?.split(',') || []
            const rankVal = activeTab === 'historical' ? row.Rank : row.Predictive_Rank
            const costs = cardsList.map((c) => cardElixirMap[c] || 3.5)
            const elixirCost = costs.reduce((sum, val) => sum + val, 0) / (cardsList.length || 1)
            const { archetype, difficulty, color: arcColor } = getDeckArchetype(elixirCost)
            const metaTier = getMetaTier(rankVal)

            return (
              <Panel key={`${row.deck}-${rankVal}`} className="p-5 flex flex-col justify-between gap-4">
                <div className="flex justify-between items-start border-b border-slate-800 pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold font-mono text-indigo-400 tabular-nums">
                      #{rankVal}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={metaTier.variant}>{metaTier.name}</Badge>
                        <span className={`text-xs font-semibold ${arcColor}`}>{archetype}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Difficulty: {difficulty}
                      </p>
                    </div>
                  </div>

                  <div className="text-right tabular-nums">
                    {activeTab === 'historical' ? (
                      <>
                        <Badge variant="info" className="font-mono">
                          WR {formatPercent(row.win_rate)}
                        </Badge>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {row.matches_played} matches · Wilson {parseFloat(row.wilson_score).toFixed(3)}
                        </p>
                      </>
                    ) : (
                      <>
                        <Badge variant="success" className="font-mono">
                          Sim {formatPercent(row.simulated_win_rate)}
                        </Badge>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Actual {formatPercent(row.win_rate)} · {row.matches_played} matches
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 max-w-sm">
                  {cardsList.map((card) => (
                    <CardImage
                      key={card}
                      name={card}
                      rarity={getCardRarity(card)}
                      elixir={cardElixirMap[card] ?? null}
                      className="h-16 w-12"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-mono tabular-nums">
                    <ElixirDropIcon className="w-3.5 h-3.5 text-fuchsia-400" />
                    Avg Elixir: <strong className="text-slate-200">{elixirCost.toFixed(1)}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyDeck(row.deck)}
                      aria-label="Copy deck list"
                    >
                      {copiedDeck === row.deck ? (
                        <>
                          <Check weight="bold" className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <CopySimple weight="duotone" className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/evaluator?deck=${encodeURIComponent(row.deck)}`)}
                    >
                      <DeckHandIcon className="w-3.5 h-3.5 text-indigo-400" />
                      Evaluate
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/matchup?deck1=${encodeURIComponent(row.deck)}`)}
                    >
                      <CrossedSwordsIcon className="w-3.5 h-3.5 text-cyan-400" />
                      Compare
                    </Button>
                  </div>
                </div>
              </Panel>
            )
          })}
        </div>
      )}

      {!isLoading && !activeError && filteredRows.length === 0 && (
        <EmptyState
          icon={(props) => <WarningOctagon weight="duotone" {...props} />}
          title="No Decks Match Filters"
          description={`No decks found with at least ${minGames} matches matching your current search and archetype filters.`}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setMinGames(1)
                setSearchQuery('')
                setArchetypeFilter('All')
              }}
            >
              Reset Filters
            </Button>
          }
        />
      )}
    </div>
  )
}

export default Leaderboard
