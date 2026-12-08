import React, { useState } from 'react'

function getCardSlug(cardName) {
  if (!cardName) return ''

  const specialCases = {
    'Mini P.E.K.K.A': 'mini-pekka',
    'P.E.K.K.A': 'pekka',
    'X-Bow': 'x-bow',
    'The Log': 'the-log',
  }

  if (specialCases[cardName]) {
    return specialCases[cardName]
  }

  return cardName
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, '-')
    .replace(/'/g, '')
}

function getRarityBorder(rarity) {
  const normalized = (rarity || '').toLowerCase()
  switch (normalized) {
    case 'common':
      return 'border-slate-600/80 bg-[#111827]'
    case 'rare':
      return 'border-amber-500/80 bg-[#1a150b]'
    case 'epic':
      return 'border-purple-500/80 bg-[#181024]'
    case 'legendary':
      return 'border-cyan-400/85 bg-[#0c1d26]'
    case 'champion':
      return 'border-yellow-400/90 bg-[#1f1a0a]'
    default:
      return 'border-slate-700/80 bg-[#111827]'
  }
}

export function CardImage({
  name,
  rarity = '',
  elixir = null,
  level = null,
  className = '',
  imgClassName = '',
  showName = false,
}) {
  const [hasError, setHasError] = useState(false)
  const slug = getCardSlug(name)
  const imageUrl = name === 'Ronin'
    ? '/ronin.png'
    : `https://royaleapi.github.io/cr-api-assets/cards/${slug}.png`

  const borderClass = getRarityBorder(rarity)

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-lg border-2 transition-transform duration-200 group overflow-visible ${borderClass} ${className}`}
    >
      {elixir !== null && (
        <div
          title={`${elixir} Elixir`}
          className="absolute -top-2 -left-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-fuchsia-600 border border-fuchsia-300/80 shadow-sm text-[11px] font-bold text-white tabular-nums"
        >
          {elixir}
        </div>
      )}

      {level !== null && (
        <div className="absolute -bottom-2 right-1 z-10 rounded bg-[#090d16] border border-slate-700 px-1 py-0.5 text-[10px] font-mono font-semibold text-cyan-300 tabular-nums">
          L{level}
        </div>
      )}

      <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-[6px]">
        {hasError || !name ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#090d16] text-center p-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {name ? name.substring(0, 3) : 'CR'}
            </span>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={name}
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover ${imgClassName}`}
            loading="lazy"
          />
        )}
      </div>

      {showName && name && (
        <div className="w-full text-center mt-1 py-0.5 px-1 truncate bg-[#090d16]/80 text-[10px] font-semibold text-slate-200 border-t border-slate-800">
          {name}
        </div>
      )}
    </div>
  )
}

export default CardImage
