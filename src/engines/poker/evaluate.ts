import type { Card } from '../cards'

export type HandRank = { score: number; name: string }
const names = ['Carta alta', 'Um par', 'Dois pares', 'Trinca', 'Sequência', 'Flush', 'Full house', 'Quadra', 'Straight flush', 'Royal flush']

function five(cards: Card[]): HandRank {
  const counts = new Map<number, number>()
  for (const card of cards) counts.set(card.rank, (counts.get(card.rank) ?? 0) + 1)
  const values = [...counts.keys()].sort((a, b) => b - a)
  const groups = [...counts.entries()].sort(([ar, ac], [br, bc]) => bc - ac || br - ar)
  const flush = cards.every(card => card.suit === cards[0].suit)
  const wheel = values.join() === '14,5,4,3,2'
  const straight = values.length === 5 && (values[0] - values[4] === 4 || wheel)
  const high = wheel ? 5 : values[0]
  const pattern = groups.map(([, count]) => count).join('')
  let category = 0
  let ranks = groups.map(([rank]) => rank)
  if (straight && flush) category = high === 14 ? 9 : 8
  else if (pattern === '41') category = 7
  else if (pattern === '32') category = 6
  else if (flush) category = 5
  else if (straight) category = 4
  else if (pattern === '311') category = 3
  else if (pattern === '221') category = 2
  else if (pattern === '2111') category = 1
  if (straight) ranks = [high]
  let score = category
  for (let i = 0; i < 5; i++) score = score * 15 + (ranks[i] ?? 0)
  return { score, name: names[category] }
}

export function evaluate(cards: Card[]): HandRank {
  if (cards.length < 5 || cards.length > 7) throw new Error('A avaliação exige de cinco a sete cartas.')
  let best = { score: -1, name: '' }
  for (let a = 0; a < cards.length - 4; a++)
    for (let b = a + 1; b < cards.length - 3; b++)
      for (let c = b + 1; c < cards.length - 2; c++)
        for (let d = c + 1; d < cards.length - 1; d++)
          for (let e = d + 1; e < cards.length; e++) {
            const hand = five([cards[a], cards[b], cards[c], cards[d], cards[e]])
            if (hand.score > best.score) best = hand
          }
  return best
}
