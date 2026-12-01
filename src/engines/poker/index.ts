import { shuffle, type Card, type Random } from '../cards'
import { evaluate } from './evaluate'

export type PokerPhase = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown'
export type PokerAction = 'fold' | 'check' | 'call' | 'raise' | 'allIn'
export type PokerSeat = { id: string; name: string; stack: number; street: number; total: number; cards: Card[]; folded: boolean; actedAt: number | null }
export type PokerState = {
  number: number; phase: PokerPhase; seats: PokerSeat[]; deck: Card[]; board: Card[]; button: number
  smallBlind: number; bigBlind: number; target: number; minRaise: number; turn: number
  events: string[]; payouts: Record<string, number>; result: string; reveal: string[]
}

export const TURN_MS = 30_000

function next(seats: PokerSeat[], after: number, predicate: (seat: PokerSeat) => boolean): number {
  for (let step = 1; step <= seats.length; step++) {
    const index = (after + step + seats.length) % seats.length
    if (predicate(seats[index])) return index
  }
  return -1
}

function put(seat: PokerSeat, amount: number) {
  seat.stack -= amount
  seat.street += amount
  seat.total += amount
}

export function startPoker(
  players: { id: string; name: string; stack: number }[], previous?: PokerState, random?: Random,
): PokerState {
  const seats: PokerSeat[] = players.map(player => ({ ...player, street: 0, total: 0, cards: [], folded: player.stack === 0, actedAt: null }))
  const count = seats.filter(seat => !seat.folded).length
  if (count < 2) throw new Error('A mesa precisa de dois participantes com saldo.')
  const lastButton = previous ? seats.findIndex(seat => seat.id === previous.seats[previous.button].id) : -1
  const button = next(seats, lastButton, seat => !seat.folded)
  const state: PokerState = {
    number: (previous?.number ?? 0) + 1, phase: 'preflop', seats, deck: shuffle(1, random), board: [], button,
    smallBlind: 5, bigBlind: 10, target: 10, minRaise: 10, turn: -1, events: [], payouts: {}, result: '', reveal: [],
  }
  let index = button
  for (let deal = 0; deal < count * 2; deal++) {
    index = next(seats, index, seat => !seat.folded)
    seats[index].cards.push(state.deck.pop()!)
  }
  const small = count === 2 ? button : next(seats, button, seat => !seat.folded)
  const big = next(seats, small, seat => !seat.folded)
  put(seats[small], Math.min(state.smallBlind, seats[small].stack))
  put(seats[big], Math.min(state.bigBlind, seats[big].stack))
  state.events.push('Novo ciclo aberto · limites 5 / 10')
  advance(state, big)
  return state
}

export function pokerOptions(state: PokerState) {
  const seat = state.seats[state.turn]
  if (!seat) return { actions: [] as PokerAction[], call: 0, min: 0, max: 0 }
  const call = Math.max(0, state.target - seat.street)
  const max = seat.street + seat.stack
  const min = state.target + state.minRaise
  const actions: PokerAction[] = ['fold', call ? 'call' : 'check']
  const opposition = state.seats.some(other => other !== seat && !other.folded && other.stack > 0)
  const reopened = seat.actedAt === null || state.target - seat.actedAt >= state.minRaise
  if (opposition && reopened && max >= min) actions.push('raise')
  if (max <= state.target || (opposition && reopened)) actions.push('allIn')
  return { actions, call: Math.min(call, seat.stack), min, max }
}

export function playPoker(state: PokerState, id: string, action: PokerAction, amount?: number): boolean {
  const seat = state.seats[state.turn]
  const options = pokerOptions(state)
  if (seat?.id !== id || !options.actions.includes(action)) return false
  if (action === 'raise' && (!Number.isSafeInteger(amount) || amount! < options.min || amount! > options.max)) return false
  const index = state.turn
  if (action === 'fold') seat.folded = true
  if (action === 'call') put(seat, options.call)
  if (action === 'raise' || action === 'allIn') {
    const total = action === 'allIn' ? options.max : amount!
    put(seat, total - seat.street)
    if (total > state.target) {
      const increment = total - state.target
      if (increment >= state.minRaise) state.minRaise = increment
      state.target = total
    }
  }
  seat.actedAt = state.target
  const labels = { fold: 'arquivou a linha', check: 'validou', call: 'confirmou o valor', raise: 'ampliou a verba', allIn: 'alocou todo o saldo' }
  state.events.push(seat.name + ' ' + labels[action] + (['raise', 'allIn', 'call'].includes(action) ? ' · ' + seat.street : ''))
  advance(state, index)
  return true
}

const nextStreet = { preflop: 'flop', flop: 'turn', turn: 'river' } as const
const streetLabels = { flop: 'Amostra inicial', turn: 'Revisão intermediária', river: 'Revisão final' }

function advance(state: PokerState, after: number) {
  const live = state.seats.filter(seat => !seat.folded)
  if (live.length === 1) {
    settle(state, live)
    return
  }
  const funded = live.filter(seat => seat.stack > 0)
  if (funded.length <= 1) {
    // A lone funded seat only owes what a live opponent has actually posted.
    const posted = Math.max(...live.filter(seat => seat !== funded[0]).map(seat => seat.street))
    if (funded.length && funded[0].street < posted) {
      state.target = posted
      state.turn = state.seats.indexOf(funded[0])
      return
    }
    while (state.phase !== 'river') openStreet(state)
    settle(state, live)
    return
  }
  const actor = next(state.seats, after, seat => !seat.folded && seat.stack > 0 &&
    (seat.actedAt === null || seat.street < state.target))
  if (actor >= 0) {
    state.turn = actor
    return
  }
  if (state.phase === 'river') {
    settle(state, live)
    return
  }
  openStreet(state)
  state.turn = next(state.seats, state.button, seat => !seat.folded && seat.stack > 0)
}

function openStreet(state: PokerState) {
  if (state.phase === 'river' || state.phase === 'showdown') return
  state.phase = nextStreet[state.phase]
  state.deck.pop()
  state.board.push(...state.deck.splice(-(state.phase === 'flop' ? 3 : 1)).reverse())
  for (const seat of state.seats) {
    seat.street = 0
    seat.actedAt = null
  }
  state.target = 0
  state.minRaise = state.bigBlind
  state.events.push(streetLabels[state.phase] + ' publicada')
}

function settle(state: PokerState, live: PokerSeat[]) {
  const contributions = state.seats.map(seat => seat.total).sort((a, b) => b - a)
  if (contributions[0] > contributions[1]) {
    const seat = state.seats.find(entry => entry.total === contributions[0])!
    const excess = contributions[0] - contributions[1]
    seat.stack += excess
    seat.total -= excess
    seat.street = Math.max(0, seat.street - excess)
  }
  const amounts = [...new Set(state.seats.map(seat => seat.total))].filter(Boolean).sort((a, b) => a - b)
  const scores = new Map(live.map(seat => [seat.id, live.length > 1 ? evaluate([...seat.cards, ...state.board]) : null]))
  let previous = 0
  for (const amount of amounts) {
    const pot = (amount - previous) * state.seats.filter(seat => seat.total >= amount).length
    previous = amount
    const eligible = live.filter(seat => seat.total >= amount)
    const best = Math.max(...eligible.map(seat => scores.get(seat.id)?.score ?? 0))
    const winners = eligible.filter(seat => (scores.get(seat.id)?.score ?? 0) === best)
    winners.sort((a, b) => {
      const distance = (seat: PokerSeat) => (state.seats.indexOf(seat) - state.button - 1 + state.seats.length) % state.seats.length
      return distance(a) - distance(b)
    })
    winners.forEach((winner, index) => {
      const share = Math.floor(pot / winners.length) + Number(index < pot % winners.length)
      winner.stack += share
      state.payouts[winner.id] = (state.payouts[winner.id] ?? 0) + share
    })
  }
  state.reveal = live.length > 1 ? live.map(seat => seat.id) : []
  state.phase = 'showdown'
  state.turn = -1
  state.result = Object.entries(state.payouts).map(([id, value]) => {
    const name = state.seats.find(seat => seat.id === id)?.name
    const rank = scores.get(id)?.name
    return name + ' +' + value + (rank ? ' (' + rank + ')' : '')
  }).join(' · ')
  state.events.push('Ciclo consolidado · ' + state.result)
}

export function botMove(state: PokerState, random: Random = Math.random): { action: PokerAction; amount?: number } {
  const seat = state.seats[state.turn]
  const { actions, min, max, call } = pokerOptions(state)
  const pot = state.seats.reduce((sum, player) => sum + player.total, 0)
  const opponents = state.seats.filter(player => player !== seat && !player.folded).length
  const unseen = shuffle(1, random).filter(card => ![...seat.cards, ...state.board].some(known => known.rank === card.rank && known.suit === card.suit))
  let equity = 0
  for (let trial = 0; trial < 45; trial++) {
    const needed = 5 - state.board.length + opponents * 2
    for (let i = 0; i < needed; i++) {
      const j = i + Math.floor(random() * (unseen.length - i))
      ;[unseen[i], unseen[j]] = [unseen[j], unseen[i]]
    }
    const missing = 5 - state.board.length
    const board = [...state.board, ...unseen.slice(0, missing)]
    const own = evaluate([...seat.cards, ...board]).score
    let ties = 1
    for (let index = missing; index < needed; index += 2) {
      const other = evaluate([unseen[index], unseen[index + 1], ...board]).score
      if (other > own) { ties = 0; break }
      if (other === own) ties++
    }
    if (ties) equity += 1 / ties
  }
  equity /= 45
  const pressure = call / Math.max(1, pot + call)
  const noise = (random() - 0.5) * 0.2
  const strong = equity + noise > 1 / (opponents + 1) + 0.24
  if (actions.includes('raise') && (strong || (!call && random() < 0.045))) {
    return { action: 'raise', amount: Math.min(max, Math.max(min, state.target + Math.floor(pot * 0.65))) }
  }
  if (actions.includes('allIn') && max > state.target && strong) return { action: 'allIn' }
  if (!call) return { action: 'check' }
  return { action: equity + noise >= pressure + Math.min(0.12, (call / seat.stack) * 0.12) ? 'call' : 'fold' }
}
