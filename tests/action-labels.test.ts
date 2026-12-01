import assert from 'node:assert/strict'
import { test } from 'node:test'
import { locales } from '../src/i18n'
import { themes } from '../src/store'
import type { Action, Game } from '../src/store/view'
import { actionLabel } from '../src/themes/actions'
import { terminalAction } from '../src/themes/editor'

test('adapta os comandos dos dois jogos aos três modos e às cinco telas', () => {
  const fixture: ReadonlyArray<[Game, Action, string]> = [
    ['poker', 'deal', 'New hand'], ['poker', 'check', 'Check'], ['poker', 'call', 'Call'],
    ['poker', 'fold', 'Fold'], ['poker', 'raise', 'Raise'], ['poker', 'allIn', 'All-in'],
    ['blackjack', 'deal', 'Place bet'], ['blackjack', 'hit', 'Hit'], ['blackjack', 'stand', 'Stand'],
    ['blackjack', 'double', 'Double down'], ['blackjack', 'split', 'Split'],
    ['blackjack', 'insurance', 'Take insurance'], ['blackjack', 'decline', 'Decline insurance'],
    ['blackjack', 'repeat', 'Repeat bet'], ['blackjack', 'twice', 'Double last bet'],
  ]
  const { t } = locales.en
  for (const theme of themes) {
    for (const [game, action, direct] of fixture) {
      assert.equal(actionLabel(t, 'readable', theme, action, game), direct)
      for (const mode of ['discreet', 'corporate'] as const) {
        const label = actionLabel(t, mode, theme, action, game)
        assert.notEqual(label, direct)
        assert.doesNotMatch(label, /\b(call|bet|fold|all-in)\b/i)
      }
    }
  }
  const { t: pt } = locales.pt
  assert.equal(actionLabel(t, 'discreet', 'sheet', 'deal', 'blackjack'), 'Open reconciliation')
  assert.equal(actionLabel(t, 'corporate', 'sheet', 'deal', 'blackjack'), 'Open entry')
  assert.equal(actionLabel(pt, 'discreet', 'editor', 'call', 'poker'), 'Confirmar valor')
  assert.equal(actionLabel(pt, 'corporate', 'editor', 'call', 'poker'), 'Confirmar alteração')
  assert.equal(actionLabel(pt, 'corporate', 'mail', 'call', 'poker'), 'Responder')
  assert.equal(actionLabel(pt, 'corporate', 'document', 'stand', 'blackjack'), 'Concluir revisão')
})

test('terminal aceita comandos e rótulos disponíveis e rejeita valores fora dos limites', () => {
  const { t } = locales.en
  const label = (action: Action) => actionLabel(t, 'corporate', 'editor', action, 'poker')
  const view = { actions: ['raise', 'call'] as Action[], min: 20, max: 400 }
  assert.deepEqual(terminalAction('  NPM RUN BUILD --   120  ', view, label), { action: 'raise', amount: 120 })
  assert.equal(terminalAction('Confirm change', view, label)?.action, 'call')
  assert.equal(terminalAction('git commit', view, label)?.action, 'call')
  assert.equal(terminalAction('git reset', view, label), undefined)
  assert.equal(terminalAction('npm run build -- 10', view, label), undefined)
  assert.equal(terminalAction('npm run build -- 401', view, label), undefined)
  assert.equal(terminalAction('npm run build -- 9007199254740992', view, label), undefined)
})
