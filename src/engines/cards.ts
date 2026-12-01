export const suits = ['S', 'H', 'D', 'C'] as const
export type Suit = typeof suits[number]
export type Card = { rank: number; suit: Suit }
export type Random = () => number

export function shuffle(copies = 1, random: Random = Math.random): Card[] {
  const cards = Array.from({ length: copies * 52 }, (_, index): Card => ({
    rank: 2 + index % 13,
    suit: suits[Math.floor(index / 13) % 4],
  }))
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

export type CardMode = 'readable' | 'discreet' | 'corporate'

const suitGlyph = { S: '♠', H: '♥', D: '♦', C: '♣' }
const suitCode = { S: 'A', H: 'B', D: 'D', C: 'C' }

export function cardLabel(card: Card, mode: CardMode): string {
  if (mode === 'corporate') return 'REF-' + card.rank + suitCode[card.suit]
  const rank = ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[card.rank] ?? card.rank
  return mode === 'discreet' ? rank + '-' + card.suit : rank + suitGlyph[card.suit]
}
