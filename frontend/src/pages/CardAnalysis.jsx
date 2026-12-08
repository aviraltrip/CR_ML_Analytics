import React, { useState, useMemo, lazy, Suspense } from 'react'
import { SquaresFour, Rows, ChartBar, TrendUp, TrendDown, MagnifyingGlass, X } from '@phosphor-icons/react'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { DataTable } from '../components/DataTable'
import { CardImage } from '../components/CardImage'
import { Panel, SectionHeader } from '../components/ui/Panel'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { STATUS_COLORS, getCardRarity, formatPercent } from '../utils/constants'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'

const CardPerformanceChart = lazy(() => import('../components/CardPerformanceChart'))

function getCardMetaRating(winRate) {
  const wr = parseFloat(winRate)
  if (wr >= 0.53) return 'S'
  if (wr >= 0.50) return 'A'
  if (wr >= 0.47) return 'B'
  return 'C'
}

const mapCardData = (c) => ({
  name: c.card,
  winRateDiff: +(c.win_rate_diff * 100).toFixed(1),
  popularity: +(c.popularity * 100).toFixed(1),
  winRate: +(c.win_rate * 100).toFixed(1),
  status: c.status,
  matches: c.matches_played,
})

const SORT_OPTIONS = [
  { value: 'win_rate_diff', label: 'Sort: Win Rate Margin' },
  { value: 'win_rate', label: 'Sort: Win Rate' },
  { value: 'popularity', label: 'Sort: Usage' },
  { value: 'matches_played', label: 'Sort: Matches' },
  { value: 'card', label: 'Sort: Name (A–Z)' },
]

export function CardAnalysis() {
  const { data, loading, error, execute } = useApi(() => api.getCardStats())
  const { data: allData } = useApi(() => api.getAllData())
  const cardElixirMap = useMemo(() => allData?.card_elixir || {}, [allData])
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('win_rate_diff')
  const [viewMode, setViewMode] = useState('grid')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  const handleStatusChange = (status) => {
    setStatusFilter(status)
    setCurrentPage(1)
  }

  const cardStats = useMemo(() => data?.card_stats || [], [data])

  const statusCounts = useMemo(() => ({
    All: cardStats.length,
    Underrated: cardStats.filter((c) => c.status === 'Underrated').length,
    'Strong/Meta': cardStats.filter((c) => c.status === 'Strong/Meta').length,
    'Weak/Niche': cardStats.filter((c) => c.status === 'Weak/Niche').length,
    Overrated: cardStats.filter((c) => c.status === 'Overrated').length,
  }), [cardStats])

  const statusTabOptions = useMemo(
    () => Object.entries(statusCounts).map(([status, count]) => ({
      value: status,
      label: `${status} (${count})`,
    })),
    [statusCounts]
  )

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const base = cardStats.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (q && !c.card.toLowerCase().includes(q)) return false
      return true
    })

    return [...base].sort((a, b) => {
      if (sortBy === 'card') return a.card.localeCompare(b.card)
      return (b[sortBy] ?? 0) - (a[sortBy] ?? 0)
    })
  }, [cardStats, statusFilter, searchQuery, sortBy])

  const totalCards = filteredCards.length
  const totalPages = Math.ceil(totalCards / pageSize)
  const paginatedCards = filteredCards.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const sortedByDiff = useMemo(
    () => [...filteredCards].sort((a, b) => b.win_rate_diff - a.win_rate_diff),
    [filteredCards]
  )

  const shouldSplit = filteredCards.length > 20
  const overperformingData = sortedByDiff.slice(0, 15).map(mapCardData)
  const underperformingData = [...sortedByDiff].reverse().slice(0, 15).map(mapCardData)
  const singleChartData = sortedByDiff.map(mapCardData)

  const columns = [
    {
      key: 'card',
      label: 'Card',
      sortable: true,
      render: (val) => (
        <div className="flex items-center gap-3">
          <CardImage name={val} rarity={getCardRarity(val)} className="h-10 w-8 flex-shrink-0" />
          <span className="font-semibold text-white text-xs sm:text-sm">{val}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => {
        const colors = STATUS_COLORS[val] || {}
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} aria-hidden="true" />
            {val}
          </span>
        )
      },
    },
    {
      key: 'popularity',
      label: 'Usage',
      align: 'right',
      sortable: true,
      render: (val) => formatPercent(val, 2),
    },
    {
      key: 'win_rate',
      label: 'Win Rate',
      align: 'right',
      sortable: true,
      render: (val) => formatPercent(val, 1),
    },
    {
      key: 'win_rate_diff',
      label: 'Margin',
      align: 'right',
      sortable: true,
      render: (val) => (
        <span className={`font-mono font-semibold ${val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {val >= 0 ? '+' : ''}
          {formatPercent(val, 1)}
        </span>
      ),
    },
    {
      key: 'matches_played',
      label: 'Matches',
      align: 'right',
      sortable: true,
      render: (val) => val.toLocaleString(),
    },
  ]

  if (loading) {
    return <LoadingSpinner message="Analyzing card usage and win rates..." />
  }

  if (error) {
    return <ErrorDisplay message={error} onRetry={() => execute()} />
  }

  return (
    <div className="space-y-6">
      {/* Filter & View Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <SegmentedControl
          options={statusTabOptions}
          value={statusFilter}
          onChange={handleStatusChange}
          ariaLabel="Filter cards by meta status"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-52">
            <MagnifyingGlass weight="duotone" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search cards"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search card..."
              className="w-full pl-9 pr-8 py-2 bg-[#111827] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setCurrentPage(1)
                }}
                aria-label="Clear card search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort cards"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setCurrentPage(1)
            }}
            className="bg-[#111827] border border-slate-800 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="flex p-1 bg-[#111827] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`p-2 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <SquaresFour weight="duotone" className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              aria-pressed={viewMode === 'table'}
              className={`p-2 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Rows weight="duotone" className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {filteredCards.length > 0 ? (
        <div className="space-y-6">
          {shouldSplit ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <Panel className="p-5 space-y-3">
                <SectionHeader icon={(props) => <TrendUp weight="duotone" {...props} />} title="Top 15 Overperforming Cards" />
                <div className="rounded-lg border border-slate-800 bg-[#090d16] p-2">
                  <Suspense fallback={<div className="h-[380px] flex items-center justify-center text-slate-400 text-xs">Loading chart...</div>}>
                    <CardPerformanceChart chartData={overperformingData} height={380} />
                  </Suspense>
                </div>
              </Panel>

              <Panel className="p-5 space-y-3">
                <SectionHeader icon={(props) => <TrendDown weight="duotone" {...props} />} title="Top 15 Underperforming Cards" />
                <div className="rounded-lg border border-slate-800 bg-[#090d16] p-2">
                  <Suspense fallback={<div className="h-[380px] flex items-center justify-center text-slate-400 text-xs">Loading chart...</div>}>
                    <CardPerformanceChart chartData={underperformingData} height={380} />
                  </Suspense>
                </div>
              </Panel>
            </div>
          ) : (
            <Panel className="p-5 space-y-3">
              <SectionHeader icon={(props) => <ChartBar weight="duotone" {...props} />} title="Win Rate Margin vs 50% Baseline" />
              <div className="max-h-[520px] overflow-y-auto tactical-scroll rounded-lg border border-slate-800 bg-[#090d16] p-2">
                <Suspense fallback={<div className="h-64 flex items-center justify-center text-slate-400 text-xs">Loading chart...</div>}>
                  <CardPerformanceChart chartData={singleChartData} height={Math.max(singleChartData.length * 26, 280)} />
                </Suspense>
              </div>
            </Panel>
          )}

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
              {paginatedCards.map((c) => {
                const colors = STATUS_COLORS[c.status] || {}
                const rarity = getCardRarity(c.card)
                const metaRating = getCardMetaRating(c.win_rate)

                return (
                  <Panel
                    key={c.card}
                    className="p-4 flex flex-col justify-between items-center relative text-center"
                  >
                    <div
                      title={`Meta Rating: ${metaRating}`}
                      className="absolute top-2.5 right-2.5 font-mono font-bold text-xs rounded-md bg-[#1a2234] border border-slate-700 text-indigo-300 w-6 h-6 flex items-center justify-center"
                    >
                      {metaRating}
                    </div>

                    <CardImage
                      name={c.card}
                      rarity={rarity}
                      elixir={cardElixirMap[c.card] ?? null}
                      className="h-24 w-16 mb-2.5"
                    />

                    <h4 className="font-semibold text-sm text-white truncate max-w-full">
                      {c.card}
                    </h4>
                    <span className="text-[11px] text-slate-400 capitalize mt-0.5">
                      {rarity}
                    </span>

                    <span className={`mt-1.5 px-2 py-0.5 rounded text-[10px] font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}>
                      {c.status}
                    </span>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 w-full text-[11px] tabular-nums">
                      <div>
                        <span className="block text-slate-400 text-[10px]">Usage</span>
                        <span className="text-white font-mono font-semibold">
                          {formatPercent(c.popularity, 1)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[10px]">Win Rate</span>
                        <span className="text-white font-mono font-semibold">
                          {formatPercent(c.win_rate, 1)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[10px]">Margin</span>
                        <span className={`font-mono font-semibold ${c.win_rate_diff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {c.win_rate_diff >= 0 ? '+' : ''}
                          {formatPercent(c.win_rate_diff, 1)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[10px]">Matches</span>
                        <span className="text-slate-200 font-mono font-semibold">
                          {c.matches_played.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Panel>
                )
              })}
            </div>
          ) : (
            <DataTable columns={columns} data={filteredCards} rowKey={(row) => row.card} />
          )}

          {viewMode === 'grid' && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-400 tabular-nums">
                Showing <strong className="text-white">{(currentPage - 1) * pageSize + 1}</strong>–
                <strong className="text-white">{Math.min(currentPage * pageSize, totalCards)}</strong> of{' '}
                <strong className="text-white">{totalCards}</strong> cards
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).reduce((acc, p) => {
                  if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
                    const lastPage = acc.lastPage
                    const showEllipsis = lastPage !== undefined && p - lastPage > 1
                    acc.lastPage = p
                    acc.items.push(
                      <React.Fragment key={p}>
                        {showEllipsis && (
                          <span className="px-1.5 text-slate-500 text-xs">...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(p)}
                          aria-current={currentPage === p ? 'page' : undefined}
                          className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            currentPage === p
                              ? 'bg-indigo-600 border-indigo-500 text-white'
                              : 'border-slate-800 bg-[#111827] text-slate-400 hover:text-white'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    )
                  }
                  return acc
                }, { items: [], lastPage: undefined }).items}

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={(props) => <ChartBar weight="duotone" {...props} />}
          title="No Cards Match Criteria"
          description="Try clearing your search query or switching to a different status filter."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStatusFilter('All')
                setSearchQuery('')
                setCurrentPage(1)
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

export default CardAnalysis
