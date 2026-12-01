import { shuffle, type Card, type Random } from '../cards'

export type BlackjackAction = 'hit' | 'stand' | 'double' | 'split' | 'insurance' | 'decline'
type HandStatus = 'playing' | 'stand' | 'bust' | 'win' | 'loss' | 'push' | 'natural'
export type Hand = { cards: Card[]; bet: number; status: HandStatus; split: boolean; payout: number }
export type BlackjackPlayer = { id: string; name: string; balance: number; hands: Hand[]; insurance: number | null; insurancePayout: number }
export type BlackjackState = {
  number: number; shoe: Card[]; dealer: Card[]; players: BlackjackPlayer[]; phase: 'insurance' | 'player' | 'dealer' | 'settled'
  player: number; hand: number; hitSoft17: boolean; events: string[]
}

export function score(cards: Card[]) {
  const hard = cards.reduce((sum, card) => sum + (card.rank === 14 ? 1 : Math.min(card.rank, 10)), 0)
  const soft = cards.some(card => card.rank === 14) && hard + 10 <= 21
  return { hard, soft, total: hard + (soft ? 10 : 0), text: soft ? hard + ' / ' + (hard + 10) : String(hard) }
}

function natural(hand: Hand) {
  return !hand.split && hand.cards.length === 2 && score(hand.cards).total === 21
}

function draw(state: BlackjackState) {
  return state.shoe.pop()!
}

export const MAX_BLACKJACK_BET = 100_000

export function validBet(bet: number, balance: number) {
  return Number.isSafeInteger(bet) && bet >= 1 && bet <= Math.min(balance, MAX_BLACKJACK_BET)
}

export function startBlackjack(
  players: { id: string; name: string; balance: number; bet: number }[],
  hitSoft17: boolean, previous?: BlackjackState, random?: Random,
): BlackjackState {
  if (!players.length || players.length > 5 || players.some(player => !validBet(player.bet, player.balance))) {
    throw new Error('Valor de alocação indisponível.')
  }
  // Even the 168 lowest cards in six decks exceed the combined hard totals of 21 hands.
  const newShoe = !previous || previous.shoe.length < 168
  const state: BlackjackState = {
    number: (previous?.number ?? 0) + 1, shoe: newShoe ? shuffle(6, random) : [...previous.shoe], dealer: [],
    players: players.map(({ id, name, balance, bet }) => ({
      id, name, balance: balance - bet, hands: [{ cards: [], bet, status: 'playing', split: false, payout: 0 }],
      insurance: null, insurancePayout: 0,
    })),
    phase: 'player', player: 0, hand: 0, hitSoft17,
    events: newShoe ? ['Sincronização de cache concluída'] : [],
  }
  for (let deal = 0; deal < 2; deal++) {
    for (const player of state.players) player.hands[0].cards.push(draw(state))
    state.dealer.push(draw(state))
  }
  state.events.push('Nova conciliação aberta')
  if (state.dealer[0].rank === 14) state.phase = 'insurance'
  else continueAfterInsurance(state)
  return state
}

function continueAfterInsurance(state: BlackjackState) {
  if (score(state.dealer).total === 21) {
    state.phase = 'dealer'
    return
  }
  for (const player of state.players) {
    if (natural(player.hands[0])) player.hands[0].status = 'natural'
  }
  state.phase = 'player'
  advanceHand(state)
}

function advanceHand(state: BlackjackState) {
  for (let index = state.player; index < state.players.length; index++) {
    const hand = state.players[index].hands.findIndex(item => item.status === 'playing')
    if (hand >= 0) {
      state.player = index
      state.hand = hand
      return
    }
  }
  state.phase = 'dealer'
  state.events.push('A referência foi liberada para revisão')
}

export function blackjackOptions(state: BlackjackState, id: string): BlackjackAction[] {
  if (state.phase === 'insurance') {
    const player = state.players.find(entry => entry.id === id)
    if (!player || player.insurance !== null) return []
    return player.balance >= player.hands[0].bet / 2 ? ['insurance', 'decline'] : ['decline']
  }
  const player = state.players[state.player]
  if (state.phase !== 'player' || player?.id !== id) return []
  const hand = player.hands[state.hand]
  const actions: BlackjackAction[] = ['hit', 'stand']
  if (hand.cards.length === 2 && player.balance >= hand.bet) {
    actions.push('double')
    if (player.hands.length < 4 && hand.cards[0].rank === hand.cards[1].rank) actions.push('split')
  }
  return actions
}

export function playBlackjack(state: BlackjackState, id: string, action: BlackjackAction): boolean {
  if (!blackjackOptions(state, id).includes(action)) return false
  const player = state.players.find(entry => entry.id === id)!
  if (action === 'insurance' || action === 'decline') {
    player.insurance = action === 'insurance' ? player.hands[0].bet / 2 : 0
    player.balance -= player.insurance
    state.events.push(player.name + (action === 'insurance' ? ' registrou cobertura' : ' seguiu sem cobertura'))
    if (state.players.every(entry => entry.insurance !== null)) continueAfterInsurance(state)
    return true
  }
  const hand = player.hands[state.hand]
  const labels = { hit: 'inseriu uma referência', stand: 'consolidou o registro', double: 'duplicou a alocação', split: 'dividiu o registro' }
  state.events.push(player.name + ' ' + labels[action])
  if (action === 'split') {
    const first = hand.cards[0]
    const second = hand.cards[1]
    player.balance -= hand.bet
    const hands = [first, second].map((card): Hand => {
      const cards = [card, draw(state)]
      return { cards, bet: hand.bet, status: first.rank === 14 || score(cards).total === 21 ? 'stand' : 'playing', split: true, payout: 0 }
    })
    player.hands.splice(state.hand, 1, ...hands)
  } else {
    if (action === 'double') {
      player.balance -= hand.bet
      hand.bet *= 2
    }
    if (action !== 'stand') hand.cards.push(draw(state))
    const total = score(hand.cards).total
    if (total > 21) hand.status = 'bust'
    else if (action !== 'hit' || total === 21) hand.status = 'stand'
  }
  advanceHand(state)
  return true
}

export function dealerStep(state: BlackjackState): boolean {
  if (state.phase !== 'dealer') return false
  const dealerNatural = state.dealer.length === 2 && score(state.dealer).total === 21
  const dealer = score(state.dealer)
  const needsComparison = state.players.some(player => player.hands.some(hand => hand.status === 'stand'))
  if (needsComparison && (dealer.total < 17 || (dealer.total === 17 && dealer.soft && state.hitSoft17))) {
    state.dealer.push(draw(state))
    state.events.push('Controladoria adicionou uma referência')
    return true
  }
  for (const player of state.players) {
    if (dealerNatural && player.insurance) {
      player.insurancePayout = player.insurance * 3
      player.balance += player.insurancePayout
    }
    for (const hand of player.hands) {
      const total = score(hand.cards).total
      if (total > 21) hand.status = 'bust'
      else if (dealerNatural) hand.status = natural(hand) ? 'push' : 'loss'
      else if (natural(hand)) hand.status = 'natural'
      else if (dealer.total > 21 || total > dealer.total) hand.status = 'win'
      else hand.status = total === dealer.total ? 'push' : 'loss'
      const multiplier = { natural: 2.5, win: 2, push: 1, bust: 0, loss: 0 }
      hand.payout = hand.bet * multiplier[hand.status]
      player.balance += hand.payout
    }
  }
  state.phase = 'settled'
  state.events.push('Conciliação encerrada · índice de referência ' + dealer.total)
  return true
}
