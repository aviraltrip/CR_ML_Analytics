import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Lightning,
  Warning,
  ArrowCounterClockwise,
  Crosshair,
  CaretDown,
  CaretUp,
  ArrowsLeftRight,
} from '@phosphor-icons/react'
import { CrossedSwordsIcon } from '../components/icons/RoyaleIcons'
import { usePost, useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { DeckSelector } from '../components/DeckSelector'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { formatPercent, getCardRarity } from '../utils/constants'
import { CardImage } from '../components/CardImage'

const DEFAULT_DECK_1 = [
  'Arrows',
  'Baby Dragon',
  'Bandit',
  'Cannon',
  'Electro Wizard',
  'Ice Golem',
  'Knight',
  'Tombstone',
]

const DEFAULT_DECK_2 = [
  'Goblin Barrel',
  'Princess',
  'Skeleton Army',
  'Inferno Tower',
  'Musketeer',
  'Knight',
  'Ice Spirit',
  'Fireball',
]

export function MatchupPredictor() {
  const { search } = useLocation()
  const [deck1, setDeck1] = useState(DEFAULT_DECK_1)
  const [deck2, setDeck2] = useState(DEFAULT_DECK_2)
  const [deck1Levels, setDeck1Levels] = useState({})
  const [deck2Levels, setDeck2Levels] = useState({})
  const [trophies1, setTrophies1] = useState(11500)
  const [trophies2, setTrophies2] = useState(11500)
  const [showLevels, setShowLevels] = useState(false)

  const { data: allData } = useApi(() => api.getAllData())
  const { data, loading, error, execute } = usePost((payload) => api.predictMatchup(payload))

  const availableCardsList = useMemo(
    () => (allData?.card_elixir ? Object.keys(allData.card_elixir) : []),
    [allData]
  )

  const cardElixirMap = useMemo(
    () => allData?.card_elixir || {},
    [allData]
  )

  const handlePredict = useCallback(async (d1 = deck1, d2 = deck2) => {
    if (d1.length !== 8 || d2.length !== 8) return

    const fillLevels = (deck, lvls) => {
      const resolved = {}
      deck.forEach((c) => {
        resolved[c] = lvls[c] !== undefined ? lvls[c] : 11
      })
      return resolved
    }

    await execute({
      deck1_cards: d1,
      deck1_levels: fillLevels(d1, deck1Levels),
      deck1_trophies: trophies1,
      deck2_cards: d2,
      deck2_levels: fillLevels(d2, deck2Levels),
      deck2_trophies: trophies2,
    })
  }, [deck1, deck2, deck1Levels, deck2Levels, trophies1, trophies2, execute])

  useEffect(() => {
    const params = new URLSearchParams(search)
    const deck1Param = params.get('deck1')
    if (deck1Param) {
      const parsed = deck1Param.split(',')
      if (parsed.length === 8) {
        setDeck1(parsed)
      }
    }
  }, [search])

  useEffect(() => {
    const params = new URLSearchParams(search)
    if (params.get('deck1') && availableCardsList.length > 0) {
      handlePredict()
    }
  }, [search, availableCardsList, handlePredict])

  const handleSwapCorners = () => {
    setDeck1(deck2)
    setDeck2(deck1)
    setDeck1Levels(deck2Levels)
    setDeck2Levels(deck1Levels)
    setTrophies1(trophies2)
    setTrophies2(trophies1)
  }

  const winPercentage = data ? Math.round(data.win_probability * 100) : 50

  return (
    <div className="space-y-6">
      {/* Dual Deck Builders */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto_1fr] gap-5 items-start">
        <Panel className="p-5 border-indigo-500/25 space-y-4">
          <DeckSelector
            label="Blue Corner (Your Deck)"
            cards={deck1}
            setCards={setDeck1}
            availableCards={availableCardsList}
            cardElixirMap={cardElixirMap}
            description="Select 8 cards for your active deck."
          />

          <div className="pt-2 border-t border-slate-800">
            <label htmlFor="deck1-trophies" className="block text-xs font-semibold text-slate-300 mb-2">
              Your Trophies
            </label>
            <div className="flex items-center gap-3">
              <input
                id="deck1-trophies"
                type="range"
                min="1000"
                max="15000"
                step="500"
                value={trophies1}
                onChange={(e) => setTrophies1(Number(e.target.value))}
                className="flex-1 accent-indigo-500 cursor-pointer"
              />
              <span className="text-xs font-mono font-semibold text-white bg-[#090d16] border border-slate-800 px-2.5 py-1 rounded-md w-16 text-center tabular-nums">
                {trophies1}
              </span>
            </div>
          </div>

          {deck1.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowLevels((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                <span>Card Levels (Blue)</span>
                {showLevels ? <CaretUp weight="bold" className="w-4 h-4" aria-hidden="true" /> : <CaretDown weight="bold" className="w-4 h-4" aria-hidden="true" />}
              </button>
              {showLevels && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
                  {deck1.map((card) => (
                    <div key={card} className="p-2 rounded-md bg-[#1a2234] border border-slate-800">
                      <label htmlFor={`d1-lvl-${card}`} className="block text-[10px] text-slate-300 truncate mb-1">
                        {card}
                      </label>
                      <input
                        id={`d1-lvl-${card}`}
                        type="number"
                        min="1"
                        max="16"
                        value={deck1Levels[card] ?? 11}
                        onChange={(e) => {
                          const val = Number(e.target.value)
                          setDeck1Levels({
                            ...deck1Levels,
                            [card]: Number.isNaN(val) ? 11 : Math.max(1, Math.min(16, val)),
                          })
                        }}
                        className="w-full bg-[#090d16] border border-slate-700/80 rounded px-1.5 py-1 text-xs font-mono text-white text-center tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Panel>

        <div className="flex xl:flex-col items-center justify-center gap-2.5 py-2 xl:pt-24">
          <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#1a2234] border border-slate-700">
            <span className="font-display font-bold text-sm text-amber-400">VS</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSwapCorners}
            aria-label="Swap Blue and Red corner decks"
            title="Swap Corners"
          >
            <ArrowsLeftRight weight="bold" className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="xl:hidden">Swap</span>
          </Button>
        </div>

        <Panel className="p-5 border-rose-500/25 space-y-4">
          <DeckSelector
            label="Red Corner (Opponent Deck)"
            cards={deck2}
            setCards={setDeck2}
            availableCards={availableCardsList}
            cardElixirMap={cardElixirMap}
            description="Select 8 cards for the opponent deck."
          />

          <div className="pt-2 border-t border-slate-800">
            <label htmlFor="deck2-trophies" className="block text-xs font-semibold text-slate-300 mb-2">
              Opponent Trophies
            </label>
            <div className="flex items-center gap-3">
              <input
                id="deck2-trophies"
                type="range"
                min="1000"
                max="15000"
                step="500"
                value={trophies2}
                onChange={(e) => setTrophies2(Number(e.target.value))}
                className="flex-1 accent-rose-500 cursor-pointer"
              />
              <span className="text-xs font-mono font-semibold text-white bg-[#090d16] border border-slate-800 px-2.5 py-1 rounded-md w-16 text-center tabular-nums">
                {trophies2}
              </span>
            </div>
          </div>

          {deck2.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowLevels((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                <span>Card Levels (Red)</span>
                {showLevels ? <CaretUp weight="bold" className="w-4 h-4" aria-hidden="true" /> : <CaretDown weight="bold" className="w-4 h-4" aria-hidden="true" />}
              </button>
              {showLevels && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
                  {deck2.map((card) => (
                    <div key={card} className="p-2 rounded-md bg-[#1a2234] border border-slate-800">
                      <label htmlFor={`d2-lvl-${card}`} className="block text-[10px] text-slate-300 truncate mb-1">
                        {card}
                      </label>
                      <input
                        id={`d2-lvl-${card}`}
                        type="number"
                        min="1"
                        max="16"
                        value={deck2Levels[card] ?? 11}
                        onChange={(e) => {
                          const val = Number(e.target.value)
                          setDeck2Levels({
                            ...deck2Levels,
                            [card]: Number.isNaN(val) ? 11 : Math.max(1, Math.min(16, val)),
                          })
                        }}
                        className="w-full bg-[#090d16] border border-slate-700/80 rounded px-1.5 py-1 text-xs font-mono text-white text-center tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>

      {/* Action Bar */}
      <div className="max-w-sm mx-auto flex items-center gap-3">
        <Button
          variant="primary"
          size="lg"
          onClick={() => handlePredict()}
          disabled={deck1.length !== 8 || deck2.length !== 8 || loading}
          className="flex-1"
        >
          <CrossedSwordsIcon className="w-4 h-4" />
          Predict Matchup
        </Button>

        <Button
          variant="secondary"
          size="icon"
          onClick={() => {
            setDeck1(DEFAULT_DECK_1)
            setDeck2(DEFAULT_DECK_2)
            setDeck1Levels({})
            setDeck2Levels({})
          }}
          aria-label="Reset both decks"
          title="Reset Decks"
        >
          <ArrowCounterClockwise weight="bold" className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Prediction Output */}
      <div className="space-y-5">
        {!loading && !data && !error && (
          <EmptyState
            icon={CrossedSwordsIcon}
            title="Ready to Predict Matchup"
            description="Configure 8 cards in both corners, adjust trophies or card levels if needed, and click Predict Matchup."
          />
        )}

        {loading && (
          <Panel className="p-10">
            <LoadingSpinner message="Simulating deck counter-interactions and elixir pacing..." />
          </Panel>
        )}

        {error && <ErrorDisplay message={error} onRetry={() => handlePredict()} />}

        {!loading && data && (
          <div className="space-y-5">
            <Panel className="p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Blue Corner</span>
                <span className="text-slate-200">Win Probability Split</span>
                <span>Red Corner</span>
              </div>

              <div className="h-7 w-full rounded-lg bg-rose-600/85 overflow-hidden flex relative tabular-nums">
                <div
                  style={{ width: `${winPercentage}%` }}
                  className="h-full bg-indigo-600 transition-all duration-500 flex items-center justify-end pr-3 text-xs font-mono font-bold text-white"
                >
                  {winPercentage}%
                </div>
                <div className="flex-1 flex items-center pl-3 text-xs font-mono font-bold text-white">
                  {100 - winPercentage}%
                </div>
                <div className="absolute top-0 bottom-0 w-0.5 bg-white/40 left-1/2 -translate-x-1/2" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Lightning weight="duotone" className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                <span className="text-xs text-slate-300">
                  Matchup Verdict: <strong className="text-white uppercase">{data.verdict}</strong>
                </span>
              </div>
            </Panel>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Panel className="p-5 border-emerald-500/20 space-y-3">
                <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <Crosshair weight="duotone" className="w-4 h-4" aria-hidden="true" />
                  Matchup Advantages
                </h4>

                {data.advantages && data.advantages.length > 0 ? (
                  <div className="space-y-2">
                    {data.advantages.map((adv) => (
                      <div
                        key={adv.card}
                        className="p-2.5 rounded-lg border border-slate-800 bg-[#1a2234] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <CardImage name={adv.card} rarity={getCardRarity(adv.card)} className="h-10 w-8" />
                          <span className="font-semibold text-xs text-white">{adv.card}</span>
                        </div>
                        <span className="text-xs font-mono font-semibold text-emerald-400 tabular-nums">
                          +{formatPercent(adv.impact, 1)} edge
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No notable card advantages identified.</p>
                )}
              </Panel>

              <Panel className="p-5 border-rose-500/20 space-y-3">
                <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <Warning weight="duotone" className="w-4 h-4" aria-hidden="true" />
                  Matchup Threats
                </h4>

                {data.disadvantages && data.disadvantages.length > 0 ? (
                  <div className="space-y-2">
                    {data.disadvantages.map((threat) => (
                      <div
                        key={threat.card}
                        className="p-2.5 rounded-lg border border-slate-800 bg-[#1a2234] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <CardImage name={threat.card} rarity={getCardRarity(threat.card)} className="h-10 w-8" />
                          <span className="font-semibold text-xs text-white">{threat.card}</span>
                        </div>
                        <span className="text-xs font-mono font-semibold text-rose-400 tabular-nums">
                          {formatPercent(threat.impact, 1)} drop
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No critical threat counters identified.</p>
                )}
              </Panel>
            </div>

            {data.contributions && data.contributions.length > 0 && (
              <Panel className="p-5 space-y-3.5">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Full Card Contribution Breakdown
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {data.contributions.map((item, index) => {
                    const isAdvantage = item.impact >= 0
                    return (
                      <div
                        key={`${item.card}-${item.owner}-${index}`}
                        className="p-2.5 rounded-lg border border-slate-800 bg-[#1a2234] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CardImage name={item.card} rarity={getCardRarity(item.card)} className="h-9 w-7 flex-shrink-0" />
                          <div className="min-w-0">
                            <h5 className="font-semibold text-xs text-white truncate">{item.card}</h5>
                            <span className="text-[11px] text-slate-400">{item.owner}</span>
                          </div>
                        </div>
                        <span className={`text-xs font-mono font-semibold tabular-nums ${isAdvantage ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isAdvantage ? '+' : ''}{formatPercent(item.impact, 1)}
                        </span>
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

export default MatchupPredictor
