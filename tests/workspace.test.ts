import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TURN_MS } from '../src/engines/poker'
import { selectView, useWorkspace } from '../src/store'
import { locales, localizeView } from '../src/i18n'

test('skins, troca de jogo e proteção preservam as partidas e o saldo compartilhado', t => {
  const initial = useWorkspace.getState()
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  const poker = initial.poker

  assert.equal(selectView(initial).balance, 1000)
  initial.selectTheme('editor')
  initial.selectGame('blackjack')
  assert.equal(selectView(useWorkspace.getState()).balance, 1000)
  initial.send({ action: 'deal', amount: 50 })
  const active = useWorkspace.getState()
  assert.equal(active.cash, initial.cash - 50)
  assert.equal(selectView(active).balance, 950)
  const blackjack = active.blackjack

  initial.togglePrivacy()
  now += TURN_MS * 2
  initial.send({ action: 'stand' })
  initial.tick()
  assert.equal(useWorkspace.getState().blackjack, blackjack)
  assert.equal(useWorkspace.getState().poker, poker)

  initial.togglePrivacy()
  initial.selectGame('poker')
  initial.selectTheme('sheet')
  assert.equal(useWorkspace.getState().poker, poker)
  assert.equal(selectView(useWorkspace.getState()).balance, 950)
  assert.ok(useWorkspace.getState().pokerDue! > now)

  initial.selectGame('blackjack')
  assert.equal(useWorkspace.getState().blackjack, blackjack)
})

test('nome e modo escuro se aplicam a todas as telas sem reiniciar uma partida', () => {
  const initial = useWorkspace.getState()
  assert.equal(initial.appName, 'pokeratwork')
  assert.equal(initial.darkMode, false)
  initial.setAppName('  Planejamento trimestral  ')
  initial.toggleDarkMode()
  initial.selectTheme('mail')
  const updated = useWorkspace.getState()
  assert.equal(updated.appName, 'Planejamento trimestral')
  assert.equal(updated.darkMode, true)
  assert.equal(updated.blackjack, initial.blackjack)
  assert.equal(updated.poker, initial.poker)
  initial.setAppName('  ')
  assert.equal(useWorkspace.getState().appName, 'pokeratwork')
})

test('adiciona créditos à carteira compartilhada sem alterar as partidas', () => {
  const initial = useWorkspace.getState()
  const initialBalance = selectView(initial).balance
  for (const amount of [0, -1, 0.5, 100_001, NaN, Infinity]) {
    assert.equal(initial.addFunds(amount), false)
  }
  assert.equal(useWorkspace.getState().cash, initial.cash)
  assert.equal(initial.addFunds(500), true)
  const updated = useWorkspace.getState()
  assert.equal(updated.cash, initial.cash + 500)
  assert.equal(updated.poker, initial.poker)
  assert.equal(updated.blackjack, initial.blackjack)
  assert.equal(selectView(updated).balance, initialBalance + 500)
  initial.selectGame('poker')
  assert.equal(selectView(useWorkspace.getState()).balance, initialBalance + 500)
  initial.togglePrivacy()
  assert.equal(initial.addFunds(500), false)
  initial.togglePrivacy()
})

test('localiza o histórico e os valores sem traduzir nomes de participantes da sala', () => {
  const state = useWorkspace.getState()
  assert.equal(state.language, 'en')
  const view = selectView(state)
  const withActivity = {
    ...view,
    phase: 'Abertura',
    events: [{ at: 0, text: 'Financeiro confirmou o valor · 10' }],
  }
  const solo = localizeView(withActivity, 'en')
  assert.equal(solo.phase, 'Opening')
  assert.equal(solo.events[0].text, 'Finance confirmed the amount · 10')
  assert.equal(solo.rows[0].label, 'Finance')
  const room = localizeView(withActivity, 'en', true)
  assert.equal(room.rows[0].label, 'Financeiro')
  assert.equal(room.events[0].text, 'Financeiro confirmed the amount · 10')
  state.setLanguage('pt')
  assert.equal(localizeView(withActivity, 'pt'), withActivity)
  assert.equal(locales.pt.money(1000), '1.000,00')
  assert.equal(locales.en.money(1000), '1,000.00')
  assert.equal(useWorkspace.getState().poker, state.poker)
})
