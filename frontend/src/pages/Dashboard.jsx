import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ChartBar,
  ArrowRight,
  Stack,
  Database,
  Cpu,
} from '@phosphor-icons/react'
import { CrownEmblemIcon, DeckHandIcon, CrossedSwordsIcon, ElixirDropIcon } from '../components/icons/RoyaleIcons'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { Panel, SectionHeader } from '../components/ui/Panel'
import { Badge } from '../components/ui/Badge'
import { CardImage } from '../components/CardImage'
import { formatPercent, getCardRarity, getMetaTier } from '../utils/constants'

export function Dashboard() {
  const { data: health } = useApi(() => api.health())
  const { data: metaData } = useApi(() => api.getAllData(5))
  const { data: cardStatsData } = useApi(() => api.getCardStats())

  const totalCards = useMemo(
    () => (metaData?.card_elixir ? Object.keys(metaData.card_elixir).length : null),
    [metaData]
  )

  const topDecks = useMemo(
    () => (metaData?.leaderboard || []).slice(0, 3),
    [metaData]
  )

  const topDeckOne = topDecks[0] || null
  const topDeckOneCards = useMemo(
    () => (topDeckOne?.deck ? topDeckOne.deck.split(',').slice(0, 4) : []),
    [topDeckOne]
  )

  const cardExtremes = useMemo(() => {
    const stats = cardStatsData?.card_stats || []
    if (stats.length === 0) return { best: null, worst: null }
    const sorted = [...stats].sort((a, b) => b.win_rate_diff - a.win_rate_diff)
    return { best: sorted[0], worst: sorted[sorted.length - 1] }
  }, [cardStatsData])

  const topUnderrated = useMemo(() => {
    const stats = cardStatsData?.card_stats || []
    return [...stats]
      .filter((c) => c.status === 'Underrated')
      .sort((a, b) => b.win_rate_diff - a.win_rate_diff)
      .slice(0, 4)
  }, [cardStatsData])

  return (
    <div className="space-y-6">
      {/* Header & Live Telemetry Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Meta &amp; Synergy Command Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
            Competitive 1v1 ladder analytics powered by Wilson confidence scoring and level-adjusted ML matchup models.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <Panel className="px-3.5 py-2.5">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Database weight="duotone" className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
              Meta Decks
            </span>
            <span className="block text-base font-bold font-mono text-white tabular-nums mt-0.5">
              {metaData?.leaderboard ? metaData.leaderboard.length : '—'}
            </span>
          </Panel>

          <Panel className="px-3.5 py-2.5">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Stack weight="duotone" className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Cards
            </span>
            <span className="block text-base font-bold font-mono text-white tabular-nums mt-0.5">
              {totalCards ?? '—'}
            </span>
          </Panel>

          <Panel className="px-3.5 py-2.5">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Cpu weight="duotone" className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Model
            </span>
            <span className="block text-xs font-semibold text-white mt-1">
              {health ? (health.model_loaded ? 'Loaded' : 'Missing') : 'Checking'}
            </span>
          </Panel>
        </div>
      </div>

      {/* Asymmetric Tactical Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* 1. Deck Leaderboard (Hero 7 cols) */}
        <Link
          to="/leaderboard"
          className="lg:col-span-7 group rounded-xl border border-slate-800/90 border-t-2 border-t-amber-500/70 bg-[#111827] hover:bg-[#151e30] hover:border-amber-500/40 p-5 flex flex-col justify-between gap-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-md">
              <div className="inline-flex items-center gap-2 text-amber-400">
                <CrownEmblemIcon className="w-4 h-4" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Ladder Rankings</span>
              </div>
              <h3 className="text-base font-bold text-white">Deck Leaderboard</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Wilson-score historical rankings and ML-simulated round-robin meta tiers.
              </p>
            </div>
            <ArrowRight weight="bold" className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="rounded-lg bg-[#0d1320] border border-slate-800/80 p-3 flex flex-wrap items-center justify-between gap-3">
            {topDeckOne ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-amber-400 tabular-nums">#1</span>
                  <div className="flex -space-x-1.5">
                    {topDeckOneCards.map((card) => (
                      <CardImage
                        key={card}
                        name={card}
                        rarity={getCardRarity(card)}
                        className="h-9 w-6"
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="text-emerald-400 font-semibold">{formatPercent(topDeckOne.win_rate)} WR</span>
                  <span className="text-slate-400">{topDeckOne.matches_played} games</span>
                </div>
              </>
            ) : (
              <span className="text-xs text-slate-400">Explore Wilson &amp; ML-predicted deck rankings</span>
            )}
          </div>
        </Link>

        {/* 2. Card Analytics (5 cols) */}
        <Link
          to="/cards"
          className="lg:col-span-5 group rounded-xl border border-slate-800/90 border-t-2 border-t-emerald-500/70 bg-[#111827] hover:bg-[#151e30] hover:border-emerald-500/40 p-5 flex flex-col justify-between gap-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-emerald-400">
                <ChartBar weight="duotone" className="w-4 h-4" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Meta Margins</span>
              </div>
              <h3 className="text-base font-bold text-white">Card Analytics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Usage vs. win-rate margin analysis across underrated, meta, and overrated cards.
              </p>
            </div>
            <ArrowRight weight="bold" className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="rounded-lg bg-[#0d1320] border border-slate-800/80 p-3 space-y-2 tabular-nums">
            {cardExtremes.best && cardExtremes.worst ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 truncate">{cardExtremes.best.card}</span>
                  <span className="font-mono font-semibold text-emerald-400">
                    +{formatPercent(cardExtremes.best.win_rate_diff)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 truncate">{cardExtremes.worst.card}</span>
                  <span className="font-mono font-semibold text-rose-400">
                    {formatPercent(cardExtremes.worst.win_rate_diff)}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-xs text-slate-400">Inspect win-rate margins across all cards</span>
            )}
          </div>
        </Link>

        {/* 3. Deck Evaluator (5 cols) */}
        <Link
          to="/evaluator"
          className="lg:col-span-5 group rounded-xl border border-slate-800/90 border-t-2 border-t-indigo-500/70 bg-[#111827] hover:bg-[#151e30] hover:border-indigo-500/40 p-5 flex flex-col justify-between gap-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-indigo-400">
                <DeckHandIcon className="w-4 h-4" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Deck Optimizer</span>
              </div>
              <h3 className="text-base font-bold text-white">Deck Evaluator</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Test any 8-card deck with custom card levels and Leave-One-Out swap suggestions.
              </p>
            </div>
            <ArrowRight weight="bold" className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="rounded-lg bg-[#0d1320] border border-slate-800/80 p-3 flex items-center justify-between gap-4">
            <div className="grid grid-cols-4 gap-1 w-20 flex-shrink-0" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-3.5 rounded-[2px] border ${
                    idx === 6
                      ? 'border-amber-400/60 bg-amber-500/15'
                      : 'border-indigo-500/30 bg-indigo-500/10'
                  }`}
                />
              ))}
            </div>
            <div className="text-right text-[11px] text-slate-400 font-mono">
              <span className="inline-flex items-center gap-1 text-slate-200 font-semibold">
                <ElixirDropIcon className="w-3 h-3 text-fuchsia-400" />
                8-Card Hand
              </span>
              <span className="block">LOO Swap Engine</span>
            </div>
          </div>
        </Link>

        {/* 4. Matchup Predictor (7 cols) */}
        <Link
          to="/matchup"
          className="lg:col-span-7 group rounded-xl border border-slate-800/90 border-t-2 border-t-rose-500/70 bg-[#111827] hover:bg-[#151e30] hover:border-rose-500/40 p-5 flex flex-col justify-between gap-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-md">
              <div className="inline-flex items-center gap-2 text-rose-400">
                <CrossedSwordsIcon className="w-4 h-4" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Head-to-Head Arena</span>
              </div>
              <h3 className="text-base font-bold text-white">Matchup Predictor</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Simulate head-to-head win probability, key advantages, and card threats.
              </p>
            </div>
            <ArrowRight weight="bold" className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="rounded-lg bg-[#0d1320] border border-slate-800/80 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-indigo-400">Blue Corner</span>
              <span className="text-slate-400 font-mono">VS</span>
              <span className="text-rose-400">Red Corner</span>
            </div>
            <div className="h-2 w-full rounded-full bg-rose-500/60 overflow-hidden flex" aria-hidden="true">
              <div className="w-1/2 h-full bg-indigo-500/80" />
            </div>
          </div>
        </Link>
      </div>

      {/* Live Meta Snapshots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel className="p-5 space-y-4">
          <SectionHeader
            icon={CrownEmblemIcon}
            title="Top Meta Decks"
            subtitle="Highest Wilson-score decks in current ladder data"
            action={
              <Link
                to="/leaderboard"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {topDecks.length > 0 ? (
            <div className="space-y-3">
              {topDecks.map((deckRow) => {
                const cards = deckRow.deck ? deckRow.deck.split(',') : []
                const tier = getMetaTier(deckRow.Rank)
                return (
                  <div
                    key={deckRow.deck}
                    className="p-3 rounded-lg bg-[#1a2234] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-indigo-400 tabular-nums w-7">
                        #{deckRow.Rank}
                      </span>
                      <div className="flex -space-x-1.5">
                        {cards.slice(0, 4).map((card) => (
                          <CardImage
                            key={card}
                            name={card}
                            rarity={getCardRarity(card)}
                            className="h-10 w-7"
                          />
                        ))}
                      </div>
                      <Badge variant={tier.variant}>{tier.name}</Badge>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
                      <div className="text-right">
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {formatPercent(deckRow.win_rate)}
                        </span>
                        <span className="block text-[11px] text-slate-400 tabular-nums">
                          {deckRow.matches_played} games
                        </span>
                      </div>
                      <Link
                        to={`/evaluator?deck=${encodeURIComponent(deckRow.deck)}`}
                        className="px-2.5 py-1.5 rounded-md bg-[#111827] border border-slate-700 text-xs font-medium text-slate-200 hover:text-white hover:border-indigo-500/50 transition-colors"
                      >
                        Evaluate
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              Connect the API server to view live top meta decks.
            </p>
          )}
        </Panel>

        <Panel className="p-5 space-y-4">
          <SectionHeader
            icon={(props) => <ChartBar weight="duotone" {...props} />}
            title="Top Underrated Cards"
            subtitle="High win-rate margin with lower ladder usage"
            action={
              <Link
                to="/cards"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
              >
                Explore cards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {topUnderrated.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topUnderrated.map((card) => (
                <div
                  key={card.card}
                  className="p-3 rounded-lg bg-[#1a2234] border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardImage
                      name={card.card}
                      rarity={getCardRarity(card.card)}
                      className="h-11 w-8 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{card.card}</p>
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {formatPercent(card.popularity)} usage
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-400 tabular-nums flex-shrink-0">
                    +{formatPercent(card.win_rate_diff)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              Connect the API server to view live card performance.
            </p>
          )}
        </Panel>
      </div>
    </div>
  )
}

export default Dashboard
