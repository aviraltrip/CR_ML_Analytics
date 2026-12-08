import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  BarChart3,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Layers,
  Database,
  BrainCircuit,
} from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { Panel, SectionHeader } from '../components/ui/Panel'
import { Badge } from '../components/ui/Badge'
import { CardImage } from '../components/CardImage'
import { formatPercent, getCardRarity, getMetaTier } from '../utils/constants'

const TOOLS = [
  {
    to: '/leaderboard',
    title: 'Deck Leaderboard',
    icon: Trophy,
    description: 'Wilson-score historical rankings and ML-simulated round-robin meta tiers.',
  },
  {
    to: '/cards',
    title: 'Card Analytics',
    icon: BarChart3,
    description: 'Usage vs. win-rate margin analysis across underrated, meta, and overrated cards.',
  },
  {
    to: '/evaluator',
    title: 'Deck Evaluator',
    icon: Sparkles,
    description: 'Test any 8-card deck with custom card levels and Leave-One-Out swap suggestions.',
  },
  {
    to: '/matchup',
    title: 'Matchup Predictor',
    icon: ShieldCheck,
    description: 'Simulate head-to-head win probability, key advantages, and card threats.',
  },
]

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
              <Database className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
              Meta Decks
            </span>
            <span className="block text-base font-bold font-mono text-white tabular-nums mt-0.5">
              {metaData?.leaderboard ? metaData.leaderboard.length : '—'}
            </span>
          </Panel>

          <Panel className="px-3.5 py-2.5">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Cards
            </span>
            <span className="block text-base font-bold font-mono text-white tabular-nums mt-0.5">
              {totalCards ?? '—'}
            </span>
          </Panel>

          <Panel className="px-3.5 py-2.5">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <BrainCircuit className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Model
            </span>
            <span className="block text-xs font-semibold text-white mt-1">
              {health ? (health.model_loaded ? 'Loaded' : 'Missing') : 'Checking'}
            </span>
          </Panel>
        </div>
      </div>

      {/* Tool Launchpad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TOOLS.map((tool) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.to}
              to={tool.to}
              className="group rounded-xl border border-slate-800/80 bg-[#111827] hover:border-indigo-500/40 hover:bg-[#151e30] p-4 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#1a2234] border border-slate-700/70 flex items-center justify-center text-indigo-400">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-white">{tool.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Live Meta Snapshots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel className="p-5 space-y-4">
          <SectionHeader
            icon={Trophy}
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
            icon={BarChart3}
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
