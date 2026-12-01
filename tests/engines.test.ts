import assert from 'node:assert/strict'
import { test } from 'node:test'
import { shuffle, type Card, type Suit } from '../src/engines/cards'
import { evaluate } from '../src/engines/poker/evaluate'
import { botMove, playPoker, pokerOptions, startPoker } from '../src/engines/poker'
import { blackjackOptions, dealerStep, playBlackjack, score, startBlackjack } from '../src/engines/blackjack'
import { blackjackView, pokerView } from '../src/store/view'

const card = (rank: number, suit: Suit = 'S'): Card => ({ rank, suit })
const cards = (...ranks: number[]) => ranks.map((rank, index) => card(rank, (['S', 'H', 'D', 'C'] as const)[index % 4]))
const seats = (...stacks: number[]) => stacks.map((stack, index) => ({ id: String(index), name: 'Unidade ' + index, stack }))

function round(deck: Card[], hitSoft17 = false, bet = 50) {
  const shoe = [...shuffle(6).slice(0, 168), ...deck.toReversed()]
  const previous = startBlackjack([{ id: 'a', name: 'Unidade A', balance: 1000, bet }], false)
  previous.shoe = shoe
  return startBlackjack([{ id: 'a', name: 'Unidade A', balance: 1000, bet }], hitSoft17, previous)
}

test('reconhece royal, wheel, full house e critérios de desempate', () => {
  const royal = evaluate([10, 11, 12, 13, 14].map(rank => card(rank)))
  const wheel = evaluate(cards(14, 2, 3, 4, 5, 9, 11))
  assert.equal(royal.name, 'Royal flush')
  assert.equal(wheel.name, 'Sequência')
  assert.ok(wheel.score < evaluate(cards(2, 3, 4, 5, 6)).score)
  assert.equal(evaluate(cards(12, 12, 12, 10, 10, 10, 14)).name, 'Full house')
  assert.ok(evaluate(cards(14, 14, 13, 9, 4)).score > evaluate(cards(14, 14, 12, 11, 10)).score)
})

test('heads-up usa a ordem correta, dá opção ao big blind e gira a coordenação', () => {
  const state = startPoker(seats(100, 100))
  assert.equal(state.button, 0)
  assert.equal(state.turn, 0)
  assert.equal(playPoker(state, '1', 'check'), false)
  assert.equal(playPoker(state, '0', 'call'), true)
  assert.equal(state.turn, 1)
  assert.ok(pokerOptions(state).actions.includes('check'))
  assert.equal(playPoker(state, '1', 'check'), true)
  assert.equal(state.phase, 'flop')
  assert.equal(state.board.length, 3)
  assert.equal(state.turn, 1)
  assert.equal(playPoker(state, '1', 'fold'), true)
  assert.equal(state.phase, 'showdown')
  assert.equal(startPoker(seats(100, 100), state).button, 1)
})

test('all-in curto não reabre aumento para quem já agiu', () => {
  const state = startPoker(seats(100, 100, 17, 100))
  assert.equal(playPoker(state, '3', 'call'), true)
  assert.equal(playPoker(state, '0', 'call'), true)
  assert.equal(playPoker(state, '1', 'call'), true)
  assert.equal(playPoker(state, '2', 'allIn'), true)
  assert.equal(state.turn, 3)
  assert.deepEqual(pokerOptions(state).actions, ['fold', 'call'])
  assert.equal(playPoker(state, '3', 'raise', 27), false)
})

test('distribui potes paralelos e devolve aposta não igualada', () => {
  const state = startPoker(seats(50, 100, 150))
  state.seats[0].cards = [card(14, 'H'), card(14, 'D')]
  state.seats[1].cards = [card(13, 'H'), card(13, 'D')]
  state.seats[2].cards = [card(12, 'H'), card(12, 'D')]
  state.deck = [card(9, 'D'), card(8, 'C'), card(7, 'C'), card(6, 'C'), card(5, 'S'), card(3, 'D'), card(2, 'H'), card(10, 'D')]
  assert.equal(playPoker(state, '0', 'allIn'), true)
  assert.equal(playPoker(state, '1', 'allIn'), true)
  assert.equal(playPoker(state, '2', 'call'), true)
  assert.equal(state.phase, 'showdown')
  assert.deepEqual(state.payouts, { '0': 150, '1': 100 })
  assert.deepEqual(state.seats.map(seat => seat.stack), [150, 100, 50])
})

test('empate divide o pote com sobra à esquerda do botão', () => {
  const state = startPoker(seats(100, 100, 100))
  state.deck = [card(14), card(3), card(13), card(3, 'H'), card(12), card(11), card(10), card(3, 'D')]
  assert.equal(playPoker(state, '0', 'raise', 15), false)
  assert.equal(playPoker(state, '0', 'raise', 25), true)
  assert.equal(playPoker(state, '1', 'fold'), true)
  assert.equal(playPoker(state, '2', 'call'), true)
  while (state.phase !== 'showdown') assert.equal(playPoker(state, state.seats[state.turn].id, 'check'), true)
  assert.deepEqual(state.payouts, { '0': 27, '2': 28 })
})

test('bots só fazem ações válidas e preservam o total de fichas', () => {
  const state = startPoker(seats(80, 100, 110, 200, 350))
  for (let steps = 0; state.phase !== 'showdown'; steps++) {
    assert.ok(steps < 100)
    const { action, amount } = botMove(state)
    assert.equal(playPoker(state, state.seats[state.turn].id, action, amount), true)
  }
  assert.equal(state.seats.reduce((total, seat) => total + seat.stack, 0), 840)
})

test('avalia ases e paga natural em 3:2, inclusive valores ímpares', () => {
  assert.deepEqual(score(cards(14, 14, 5)), { hard: 7, soft: true, total: 17, text: '7 / 17' })
  assert.equal(score(cards(14, 14, 10, 10)).total, 22)
  const state = round(cards(14, 10, 11, 8), false, 51)
  assert.equal(state.phase, 'dealer')
  dealerStep(state)
  assert.equal(state.players[0].hands[0].payout, 127.5)
  assert.equal(state.players[0].balance, 1076.5)
})

test('seguro só é oferecido contra Ás e paga 2:1 quando a banca tem natural', () => {
  const state = round(cards(10, 14, 9, 10))
  assert.equal(state.phase, 'insurance')
  assert.deepEqual(blackjackOptions(state, 'a'), ['insurance', 'decline'])
  const view = blackjackView(state, 'a', 1000, [], 50, null)
  assert.equal(view.board.length, 1)
  assert.equal(view.rows[0].hidden, true)
  assert.equal(playBlackjack(state, 'a', 'insurance'), true)
  assert.equal(state.phase, 'dealer')
  dealerStep(state)
  assert.equal(state.players[0].insurancePayout, 75)
  assert.equal(state.players[0].hands[0].status, 'loss')
  assert.equal(state.players[0].balance, 1000)
})

test('split cria mãos independentes, e double consome exatamente uma carta', () => {
  const state = round(cards(8, 6, 8, 10, 3, 9, 10, 14))
  assert.equal(playBlackjack(state, 'a', 'split'), true)
  assert.equal(state.players[0].hands.length, 2)
  assert.equal(playBlackjack(state, 'a', 'double'), true)
  assert.equal(state.players[0].hands[0].cards.length, 3)
  assert.equal(state.players[0].hands[0].bet, 100)
  assert.equal(state.hand, 1)
  assert.equal(playBlackjack(state, 'a', 'stand'), true)
  while (state.phase === 'dealer') dealerStep(state)
  assert.deepEqual(state.players[0].hands.map(hand => hand.payout), [200, 50])
  assert.equal(state.players[0].balance, 1100)
})

test('configuração do 17 suave muda a decisão do dealer', () => {
  for (const hitSoft17 of [false, true]) {
    const state = round(cards(10, 14, 8, 6, 3), hitSoft17)
    assert.equal(playBlackjack(state, 'a', 'decline'), true)
    assert.equal(playBlackjack(state, 'a', 'stand'), true)
    while (state.phase === 'dealer') dealerStep(state)
    assert.equal(state.dealer.length, hitSoft17 ? 3 : 2)
    assert.equal(state.players[0].hands[0].status, hitSoft17 ? 'loss' : 'win')
  }
})

test('contrato de visualização nunca contém o baralho nem cartas privadas de terceiros', () => {
  const state = startPoker(seats(100, 100, 100))
  const view = pokerView(state, '0', 0, [], null)
  assert.equal(view.rows[0].cards.length, 2)
  assert.equal(view.rows[1].cards.length, 0)
  assert.equal(view.rows[1].hidden, true)
  assert.equal(Object.hasOwn(view, 'deck'), false)
})
