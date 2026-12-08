import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
  SlidersHorizontal,
  ArrowCounterClockwise,
  Play,
} from '@phosphor-icons/react'
import { CrownEmblemIcon, DeckHandIcon, ElixirDropIcon } from '../components/icons/RoyaleIcons'
import { useApi, usePost } from '../hooks/useApi'
import { api } from '../services/api'
import { DeckSelector } from '../components/DeckSelector'
import { WinRateGauge } from '../components/WinRateGauge'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { Panel, SectionHeader } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import {
  AIR_CARDS,
  SPELLS,
  TANKS,
  formatPercent,
  getCardRarity,
} from '../utils/constants'
import { CardImage } from '../components/CardImage'

const DEFAULT_CARDS = [
  'Arrows',
  'Baby Dragon',
  'Bandit',
  'Cannon',
  'Electro Wizard',
  'Ice Golem',
  'Knight',
  'Tombstone',
]

export function DeckEvaluator() {
  const { search } = useLocation()
  const [cards, setCards] = useState(DEFAULT_CARDS)
  const [levels, setLevels] = useState({})

  const { data: allData } = useApi(() => api.getAllData())
  const { data, loading, error, execute } = usePost((payload) => api.evaluateDeck(payload))

  const availableCardsList = useMemo(
    () => (allData?.card_elixir ? Object.keys(allData.card_elixir) : []),
    [allData]
  )

  const cardElixirMap = useMemo(
    () => allData?.card_elixir || {},
    [allData]
  )

  const handleEvaluate = useCallback(async (deckOverride = null) => {
    const targetCards = deckOverride || cards
    if (targetCards.length !== 8) return

    const resolvedLevels = {}
    targetCards.forEach((c) => {
      resolvedLevels[c] = levels[c] !== undefined ? levels[c] : 11
    })

    await execute({ cards: targetCards, levels: resolvedLevels })
  }, [cards, levels, execute])

  useEffect(() => {
    const params = new URLSearchParams(search)
    const deckParam = params.get('deck')
    if (deckParam) {
      const parsed = deckParam.split(',')
      if (parsed.length === 8) {
        setCards(parsed)
      }
    }
  }, [search])

  useEffect(() => {
    const params = new URLSearchParams(search)
    if (params.get('deck') && availableCardsList.length > 0) {
      handleEvaluate()
    }
  }, [search, availableCardsList, handleEvaluate])

  const liveStats = useMemo(() => {
    if (cards.length === 0) return { aec: 0, cycle: 0, air: 0, spells: 0, tanks: 0 }

    const costs = cards.map((c) => cardElixirMap[c] || 3.5)
    const aec = costs.reduce((a, b) => a + b, 0) / cards.length
    const sortedCosts = [...costs].sort((a, b) => a - b)
    const cycleSlice = sortedCosts.slice(0, Math.min(4, sortedCosts.length))
    const cycle = cycleSlice.reduce((a, b) => a + b, 0) / cycleSlice.length

    return {
      aec,
      cycle,
      air: cards.filter((c) => AIR_CARDS.includes(c)).length,
      spells: cards.filter((c) => SPELLS.includes(c)).length,
      tanks: cards.filter((c) => TANKS.includes(c)).length,
    }
  }, [cards, cardElixirMap])

  const handlePerformSwap = (weakestCard, replacementCard) => {
    const nextCards = cards.map((c) => (c === weakestCard ? replacementCard : c))
    setCards(nextCards)
    handleEvaluate(nextCards)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] items-start">
      {/* Left Column: Deck Builder & Level Controls */}
      <div className="space-y-5">
        <Panel className="p-5">
          <DeckSelector
            label="Interactive Deck Builder"
            cards={cards}
            setCards={setCards}
            availableCards={availableCardsList}
            cardElixirMap={cardElixirMap}
            description="Select 8 cards from the database or remove slots to customize your deck."
          />
        </Panel>

        {cards.length > 0 && (
          <Panel className="p-5 space-y-4">
            <SectionHeader
              icon={(props) => <SlidersHorizontal weight="duotone" {...props} />}
              title="Card Levels"
              subtitle="Adjust levels (1–16) to account for ladder level differences."
              action={
                <div className="flex items-center gap-1.5">
                  {[11, 14, 15].map((preset) => (
                    <Button
                      key={preset}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const next = {}
                        cards.forEach((c) => {
                          next[c] = preset
                        })
                        setLevels(next)
                      }}
                    >
                      All L{preset}
                    </Button>
                  ))}
                </div>
              }
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cards.map((card) => (
                <div
                  key={card}
                  className="p-2.5 bg-[#1a2234] rounded-lg border border-slate-800 flex flex-col gap-1.5"
                >
                  <label
                    htmlFor={`level-${card}`}
                    className="text-[11px] font-medium text-slate-300 truncate"
                  >
                    {card}
                  </label>
                  <input
                    id={`level-${card}`}
                    type="number"
                    value={levels[card] ?? 11}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setLevels({
                        ...levels,
                        [card]: Number.isNaN(val) ? 11 : Math.max(1, Math.min(16, val)),
                      })
                    }}
                    className="w-full bg-[#090d16] border border-slate-700/80 rounded-md px-2 py-1 text-xs text-white text-center font-mono font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    min="1"
                    max="16"
                  />
                </div>
              ))}
            </div>
          </Panel>
        )}

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="lg"
            onClick={() => handleEvaluate()}
            disabled={cards.length !== 8 || loading}
            className="flex-1"
          >
            <Play weight="fill" className="w-4 h-4" aria-hidden="true" />
            Evaluate Synergy
          </Button>

          <Button
            variant="secondary"
            size="icon"
            onClick={() => {
              setCards(DEFAULT_CARDS)
              setLevels({})
            }}
            aria-label="Reset deck to default"
            title="Reset Deck"
          >
            <ArrowCounterClockwise weight="bold" className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Right Column: Evaluation Results */}
      <div className="space-y-5">
        {!loading && !data && !error && (
          <EmptyState
            icon={DeckHandIcon}
            title="Ready for Simulation"
            description="Build an 8-card deck and click Evaluate Synergy to run a simulated round-robin against competitive meta decks."
          />
        )}

        {loading && (
          <Panel className="p-8">
            <LoadingSpinner message="Calculating win-rate matrix and card synergy deltas..." />
          </Panel>
        )}

        {error && <ErrorDisplay message={error} onRetry={() => handleEvaluate()} />}

        {!loading && data && (
          <div className="space-y-5">
            {data.found_in_history && (
              <Panel className="p-4 border-amber-500/30 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center flex-shrink-0">
                  <CrownEmblemIcon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    Active Historical Meta Deck
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed tabular-nums">
                    Recorded <strong className="text-amber-300">{data.wins}W – {data.losses}L</strong> ({formatPercent(data.win_rate)}) across{' '}
                    <strong className="text-white">{data.matches_played}</strong> matches. Wilson Score:{' '}
                    <span className="font-mono text-indigo-300">{data.wilson_score}</span>
                  </p>
                </div>
              </Panel>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <WinRateGauge probability={data.predicted_win_rate} />

              <Panel className="p-5 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                    Meta Placement
                  </span>
                  <div className="flex items-baseline gap-4 mt-2.5 tabular-nums">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Simulated</span>
                      <h3 className="text-2xl font-bold font-mono text-white mt-0.5">
                        #{data.estimated_rank}
                      </h3>
                    </div>
                    {data.found_in_history && (
                      <div className="border-l border-slate-800 pl-4">
                        <span className="text-[11px] text-amber-400 block">Historical</span>
                        <h3 className="text-2xl font-bold font-mono text-amber-300 mt-0.5">
                          #{data.rank}
                        </h3>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-4 leading-relaxed">
                  {data.found_in_history
                    ? `Estimated #${data.estimated_rank} in simulated pool; actual ladder history rank is #${data.rank}.`
                    : `Estimated rank out of ${data.total_meta_decks} parsed meta decks in the round-robin pool.`}
                </p>
              </Panel>
            </div>

            <Panel className="p-5 space-y-3">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Deck Composition Breakdown
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3 bg-[#1a2234] rounded-lg border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 inline-flex items-center justify-center gap-1">
                    <ElixirDropIcon className="w-3 h-3 text-fuchsia-400" />
                    Avg Elixir
                  </span>
                  <span className="text-base font-bold text-white font-mono mt-0.5 block">
                    {liveStats.aec.toFixed(1)}
                  </span>
                </div>

                <div className="p-3 bg-[#1a2234] rounded-lg border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">4-Card Cycle</span>
                  <span className="text-base font-bold text-indigo-300 font-mono mt-0.5 block">
                    {liveStats.cycle.toFixed(1)}
                  </span>
                </div>

                <div className="p-3 bg-[#1a2234] rounded-lg border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">Air Defense</span>
                  <span className={`text-base font-bold font-mono mt-0.5 block ${liveStats.air >= 2 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {liveStats.air} / 8
                  </span>
                </div>

                <div className="p-3 bg-[#1a2234] rounded-lg border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 block">Spells / Tanks</span>
                  <span className="text-sm font-bold text-white font-mono mt-1 block">
                    {liveStats.spells}S / {liveStats.tanks}T
                  </span>
                </div>
              </div>
            </Panel>

            {data.top_swaps && data.top_swaps.length > 0 && (
              <Panel className="p-5 space-y-3.5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Synergy Swap Recommendations
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Leave-One-Out analysis identified <strong className="text-white">{data.weakest_card}</strong> as the weakest slot (impact: {data.weakest_impact}). Recommended replacements:
                  </p>
                </div>

                <div className="space-y-2.5">
                  {data.top_swaps.map((swap) => {
                    const isPositive = swap.improvement > 0
                    return (
                      <div
                        key={swap.candidate}
                        className="p-3 rounded-lg border border-slate-800 bg-[#1a2234] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CardImage
                            name={swap.candidate}
                            rarity={getCardRarity(swap.candidate)}
                            elixir={swap.elixir_cost}
                            className="h-12 w-9 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h5 className="font-semibold text-sm text-white truncate">{swap.candidate}</h5>
                            <p className="text-[11px] text-slate-400 tabular-nums">
                              {swap.elixir_cost} Elixir
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right tabular-nums">
                            <span className={`text-xs font-bold font-mono block ${isPositive ? 'text-emerald-400' : 'text-slate-400'}`}>
                              {isPositive ? '+' : ''}{formatPercent(swap.improvement, 1)} WR
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              Estimated delta
                            </span>
                          </div>

                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handlePerformSwap(data.weakest_card, swap.candidate)}
                          >
                            Swap
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Panel>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DeckEvaluator
