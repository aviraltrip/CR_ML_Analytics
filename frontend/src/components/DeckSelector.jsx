import React, { useState, useMemo } from 'react'
import { Plus, X, MagnifyingGlass } from '@phosphor-icons/react'
import { DECK_SIZE, getCardRarity, RARITY_ORDER } from '../utils/constants'
import { CardImage } from './CardImage'
import { Panel } from './ui/Panel'
import { Badge } from './ui/Badge'

const DEFAULT_EMPTY_ARRAY = []
const DEFAULT_EMPTY_OBJECT = {}

export function DeckSelector({
  label,
  cards = DEFAULT_EMPTY_ARRAY,
  setCards,
  availableCards = DEFAULT_EMPTY_ARRAY,
  cardElixirMap = DEFAULT_EMPTY_OBJECT,
  maxCards = DECK_SIZE,
  description,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [rarityFilter, setRarityFilter] = useState('all')
  const [elixirFilter, setElixirFilter] = useState('all')

  const removeCard = (cardToRemove) => {
    setCards(cards.filter((card) => card !== cardToRemove))
  }

  const addCard = (cardToAdd) => {
    if (cards.length >= maxCards) return
    if (!cards.includes(cardToAdd)) {
      setCards([...cards, cardToAdd])
    }
  }

  const filteredAvailableCards = useMemo(() => {
    return availableCards
      .filter((card) => {
        if (searchQuery && !card.toLowerCase().includes(searchQuery.toLowerCase())) {
          return false
        }
        if (rarityFilter !== 'all' && getCardRarity(card) !== rarityFilter) {
          return false
        }
        if (elixirFilter !== 'all') {
          const cost = cardElixirMap[card] ?? 3
          if (elixirFilter === '6+' ? cost < 6 : cost !== Number(elixirFilter)) {
            return false
          }
        }
        return true
      })
      .sort((a, b) => a.localeCompare(b))
  }, [availableCards, searchQuery, rarityFilter, elixirFilter, cardElixirMap])

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold text-white tracking-tight">{label}</h2>
          {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
        </div>
        <Badge variant={cards.length === maxCards ? 'success' : 'neutral'} className="font-mono tabular-nums">
          {cards.length} / {maxCards}
        </Badge>
      </div>

      {/* Active 8-card deck slots */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
        {Array.from({ length: maxCards }).map((_, index) => {
          const card = cards[index]
          if (card) {
            const rarity = getCardRarity(card)
            const elixir = cardElixirMap[card] || 3
            return (
              <div key={card} className="relative group aspect-[2/3]">
                <CardImage
                  name={card}
                  rarity={rarity}
                  elixir={elixir}
                  className="w-full h-full"
                />
                <button
                  type="button"
                  onClick={() => removeCard(card)}
                  aria-label={`Remove ${card} from deck`}
                  title={`Remove ${card}`}
                  className="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 rounded-full bg-rose-600 text-white border border-rose-300/70 flex items-center justify-center shadow-sm hover:bg-rose-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            )
          }
          return (
            <div
              key={`empty-${index}`}
              className="aspect-[2/3] rounded-lg border border-dashed border-slate-700 bg-[#0d1320] flex items-center justify-center text-slate-600"
              aria-label={`Empty card slot ${index + 1}`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </div>
          )
        })}
      </div>

      {/* Card database picker */}
      <Panel elevated className="p-3.5 space-y-3">
        <div className="relative">
          <MagnifyingGlass weight="duotone" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search card database"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cards (e.g. Hog Rider, Zap)..."
            className="w-full pl-9 pr-9 py-2 bg-[#090d16] border border-slate-700/80 rounded-lg text-xs text-white placeholder-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear card search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Rarity & Elixir filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Filter by rarity"
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            className="bg-[#090d16] border border-slate-700/80 rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <option value="all">All Rarities</option>
            {RARITY_ORDER.map((r) => (
              <option key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by elixir cost"
            value={elixirFilter}
            onChange={(e) => setElixirFilter(e.target.value)}
            className="bg-[#090d16] border border-slate-700/80 rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <option value="all">All Elixir</option>
            {[1, 2, 3, 4, 5].map((cost) => (
              <option key={cost} value={String(cost)}>
                {cost} Elixir
              </option>
            ))}
            <option value="6+">6+ Elixir</option>
          </select>

          {(rarityFilter !== 'all' || elixirFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setRarityFilter('all')
                setElixirFilter('all')
                setSearchQuery('')
              }}
              className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="h-60 overflow-y-auto tactical-scroll pr-1">
          {filteredAvailableCards.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs font-medium text-slate-400">
              No matching cards found
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {filteredAvailableCards.map((cardName) => {
                const isSelected = cards.includes(cardName)
                const rarity = getCardRarity(cardName)
                const elixir = cardElixirMap[cardName] || 3
                return (
                  <button
                    key={cardName}
                    type="button"
                    onClick={() => (isSelected ? removeCard(cardName) : addCard(cardName))}
                    aria-label={isSelected ? `Remove ${cardName}` : `Add ${cardName}`}
                    aria-pressed={isSelected}
                    className={`relative rounded-lg aspect-[2/3] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isSelected
                        ? 'opacity-35 grayscale'
                        : 'hover:opacity-90'
                    }`}
                    title={cardName}
                  >
                    <CardImage
                      name={cardName}
                      rarity={rarity}
                      elixir={elixir}
                      className="w-full h-full"
                    />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </Panel>
    </div>
  )
}

export default DeckSelector
