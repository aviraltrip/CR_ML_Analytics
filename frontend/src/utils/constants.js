export const STATUS_COLORS = {
  Underrated: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/25',
    dot: 'bg-emerald-400',
  },
  'Strong/Meta': {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    border: 'border-indigo-500/25',
    dot: 'bg-indigo-400',
  },
  'Weak/Niche': {
    bg: 'bg-slate-500/10',
    text: 'text-slate-300',
    border: 'border-slate-500/25',
    dot: 'bg-slate-400',
  },
  Overrated: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/25',
    dot: 'bg-rose-400',
  },
}

export const DECK_SIZE = 8

export const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'champion']

export const AIR_CARDS = [
  'Archers', 'Baby Dragon', 'Bats', 'Dart Goblin', 'Electro Dragon', 'Electro Wizard',
  'Executioner', 'Firecracker', 'Flying Machine', 'Hunter', 'Ice Wizard', 'Inferno Dragon',
  'Magic Archer', 'Minions', 'Minion Horde', 'Musketeer', 'Phoenix', 'Princess',
  'Spear Goblins', 'Three Musketeers', 'Witch', 'Wizard', 'Tesla', 'Inferno Tower',
  'Archer Queen', 'Little Prince', 'Electro Spirit', 'Ice Spirit', 'Void', 'Arrows',
  'Fireball', 'Rocket', 'Zap', 'Lightning', 'Poison', 'Giant Snowball', 'Tornado',
]

export const SPELLS = [
  'Arrows', 'Earthquake', 'Fireball', 'Freeze', 'Lightning', 'Poison', 'Rage',
  'Rocket', 'The Log', 'Tornado', 'Zap', 'Giant Snowball', 'Void', 'Goblin Curse',
  'Clone', 'Mirror',
]

export const TANKS = [
  'Giant', 'Golem', 'Lava Hound', 'P.E.K.K.A', 'Mega Knight', 'Giant Skeleton',
  'Royal Giant', 'Electro Giant', 'Goblin Giant', 'Rune Giant', 'Mighty Miner',
]

export function getCardRarity(cardName) {
  const champions = ['Archer Queen', 'Golden Knight', 'Mighty Miner', 'Monk', 'Little Prince', 'Berserker', 'Goblinstein']
  const legendaries = ['Bandit', 'Electro Wizard', 'Fisherman', 'Ice Wizard', 'Inferno Dragon', 'Lumberjack', 'Magic Archer', 'Mega Knight', 'Miner', 'Mother Witch', 'Night Witch', 'Phoenix', 'Princess', 'Ram Rider', 'Royal Ghost', 'Sparky', 'The Log', 'Lava Hound', 'Graveyard']
  const epics = ['Baby Dragon', 'Balloon', 'Bowler', 'Clone', 'Dark Prince', 'Executioner', 'Freeze', 'Giant Skeleton', 'Goblin Barrel', 'Goblin Drill', 'Guards', 'Hunter', 'Mirror', 'P.E.K.K.A', 'Poison', 'Prince', 'Rage', 'Tornado', 'Witch', 'X-Bow', 'Skeleton Army', 'Electro Dragon']
  const rares = ['Battle Healer', 'Bomb Tower', 'Dart Goblin', 'Elixir Collector', 'Elixir Golem', 'Flying Machine', 'Furnace', 'Giant', 'Goblin Cage', 'Goblin Hut', 'Hog Rider', 'Ice Golem', 'Inferno Tower', 'Mini P.E.K.K.A', 'Musketeer', 'Royal Hogs', 'Three Musketeers', 'Tombstone', 'Valkyrie', 'Wizard', 'Heal Spirit', 'Battle Ram', 'Earthquake']

  if (champions.includes(cardName)) return 'champion'
  if (legendaries.includes(cardName)) return 'legendary'
  if (epics.includes(cardName)) return 'epic'
  if (rares.includes(cardName)) return 'rare'
  return 'common'
}

export function getDeckArchetype(avgElixir) {
  const elixir = parseFloat(avgElixir) || 3.5
  if (elixir < 3.0) return { archetype: 'Fast Cycle', difficulty: 'Hard', color: 'text-cyan-400' }
  if (elixir < 3.5) return { archetype: 'Fast Control', difficulty: 'Medium', color: 'text-indigo-400' }
  if (elixir < 4.0) return { archetype: 'Midrange Control', difficulty: 'Medium', color: 'text-amber-400' }
  return { archetype: 'Heavy Beatdown', difficulty: 'Easy', color: 'text-rose-400' }
}

export function getMetaTier(rank) {
  const r = parseInt(rank, 10) || 20
  if (r <= 5) return { name: 'S-TIER', variant: 'danger' }
  if (r <= 12) return { name: 'A-TIER', variant: 'warning' }
  return { name: 'B-TIER', variant: 'info' }
}

export function formatPercent(val, decimals = 1) {
  return `${(Number(val || 0) * 100).toFixed(decimals)}%`
}
