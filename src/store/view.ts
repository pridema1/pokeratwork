import type { Card } from '../engines/cards'
import { pokerOptions, type PokerAction, type PokerPhase, type PokerState } from '../engines/poker'
import { blackjackOptions, MAX_BLACKJACK_BET, score, validBet, type BlackjackAction, type BlackjackState } from '../engines/blackjack'

export type Game = 'poker' | 'blackjack'
export type Action = PokerAction | BlackjackAction | 'deal' | 'repeat' | 'twice'
export type GameEvent = { text: string; at: number }
export type Row = {
  id: string; label: string; detail: string; initials: string; tone: string; cards: Card[];
  balance: number | null; bet: number; score?: string; status: string; kind: 'active' | 'waiting' | 'done' | 'muted';
  hidden?: boolean; local?: boolean
}
export type GameView = {
  game: Game; number: number; phase: string; balance: number; pot: number; board: Card[];
  stage?: PokerPhase | BlackjackState['phase'];
  rows: Row[]; events: GameEvent[]; actions: Action[]; min: number; max: number; call: number;
  result: string; deadline: number | null; lastBet?: number
}
export type Command = { action: Action; amount?: number }
export const pokerPhases = ['Abertura', 'Amostra inicial', 'Revisão', 'Conferência', 'Consolidação']
export const blackjackPhases = ['Alocação', 'Validação', 'Execução', 'Referência', 'Conciliação']
export const games: Record<Game, { file: string; short: string; code: string }> = {
  poker: { file: 'Fluxo_Caixa_Q4', short: 'Fluxo de Caixa', code: 'cash-flow.ts' },
  blackjack: { file: 'Conciliacao_21', short: 'Conciliação', code: 'reconciliation.ts' },
}
const colors = ['blue', 'purple', 'teal', 'amber', 'slate']

export function pokerView(state: PokerState | undefined, id: string, balance: number, events: GameEvent[], deadline: number | null): GameView {
  const local = state?.seats.find(seat => seat.id === id)
  const running = state && state.phase !== 'showdown'
  const ownTurn = running && state.seats[state.turn]?.id === id
  const options = ownTurn ? pokerOptions(state) : { actions: [], min: 0, max: 0, call: 0 }
  const phases = { preflop: 0, flop: 1, turn: 2, river: 3, showdown: 4 }
  return {
    game: 'poker', number: state?.number ?? 0, phase: state ? pokerPhases[phases[state.phase]] : 'Aguardando', stage: state?.phase,
    balance: balance + (running ? local?.stack ?? 0 : 0), pot: state?.seats.reduce((sum, player) => sum + player.total, 0) ?? 0,
    board: state?.board ?? [], events, deadline: running ? deadline : null, result: state?.result ?? '',
    min: options.min, max: options.max, call: options.call, actions: running ? options.actions : ['deal'],
    rows: state?.seats.map((seat, index): Row => {
      const own = seat.id === id
      const isTurn = state.turn === index
      const paid = state.payouts[seat.id] ?? 0
      const role = state.button === index ? 'Coordenação do ciclo' : 'Centro de custo ' + String(index + 1).padStart(2, '0')
      return {
        id: seat.id, label: seat.name, detail: own ? 'Seu centro de custo' : role,
        initials: initials(seat.name), tone: colors[index % colors.length], local: own,
        cards: own || state.reveal.includes(seat.id) ? seat.cards : [],
        hidden: !own && !state.reveal.includes(seat.id) && seat.cards.length > 0, balance: seat.stack, bet: seat.total,
        status: seat.folded ? 'Arquivado' : paid ? 'Creditado' : !running ? 'Consolidado' : !seat.stack ? 'Saldo alocado' :
          isTurn ? 'Em análise' : seat.actedAt !== null ? 'Validado' : 'Aguardando',
        kind: seat.folded ? 'muted' : isTurn ? 'active' : seat.actedAt !== null || paid ? 'done' : 'waiting',
      }
    }) ?? [],
  }
}

const handStatus = { playing: 'Em análise', stand: 'Validado', bust: 'Acima do limite', win: 'Favorável', loss: 'Divergência', push: 'Equivalente', natural: 'Índice integral' }
const blackjackStatus = { insurance: 'Validação', player: 'Execução', dealer: 'Referência', settled: 'Conciliação' }

export function blackjackView(
  state: BlackjackState | undefined, id: string, balance: number, events: GameEvent[], lastBet: number, deadline: number | null,
): GameView {
  const visible = state?.phase === 'dealer' || state?.phase === 'settled'
  const dealer = visible ? state.dealer : state?.dealer.slice(0, 1) ?? []
  const player = state?.players.find(entry => entry.id === id)
  const available = player?.balance ?? balance
  const wagerActions: Action[] = ['deal']
  if (validBet(lastBet, available)) wagerActions.push('repeat')
  if (validBet(lastBet * 2, available)) wagerActions.push('twice')
  const hands = state?.players.flatMap((entry, index) => entry.hands.map((hand, handIndex): Row => ({
    id: entry.id + ':' + handIndex,
    label: (entry.id === id ? 'Realizado' : entry.name) + (handIndex ? '_' + String.fromCharCode(65 + handIndex) : ''),
    detail: entry.id === id ? 'Seu registro de execução' : entry.name, initials: initials(entry.name), tone: colors[(index + 1) % colors.length],
    cards: hand.cards, balance: entry.balance, bet: hand.bet, score: score(hand.cards).text, local: entry.id === id,
    status: hand.status === 'playing' && (state.player !== index || state.hand !== handIndex || state.phase !== 'player') ?
      'Aguardando' : handStatus[hand.status],
    kind: state.phase === 'player' && state.player === index && state.hand === handIndex ? 'active' :
      hand.status === 'loss' || hand.status === 'bust' ? 'muted' : hand.status === 'playing' ? 'waiting' : 'done',
  }))) ?? []
  return {
    game: 'blackjack', number: state?.number ?? 0, phase: state ? blackjackStatus[state.phase] : 'Alocação', stage: state?.phase,
    balance: available, pot: hands.reduce((sum, row) => sum + row.bet, 0), board: dealer, events,
    deadline: state?.phase === 'settled' ? null : deadline, min: 1, max: Math.min(MAX_BLACKJACK_BET, Math.floor(available)), call: 0, lastBet,
    actions: !state || state.phase === 'settled' ? wagerActions : blackjackOptions(state, id),
    rows: state ? [{
      id: 'reference', label: 'Meta / Referência', detail: 'Controladoria', initials: 'CT', tone: 'slate',
      cards: dealer, balance: null, bet: 0, score: visible ? score(dealer).text : 'Restrito', status: visible ? 'Publicado' : 'Em revisão',
      kind: visible ? 'done' : 'waiting', hidden: !visible,
    }, ...hands] : [],
    result: state?.phase === 'settled' && player ? player.hands.map(hand => handStatus[hand.status] + ' · ' + score(hand.cards).total +
      (hand.payout ? ' · crédito ' + hand.payout : '')).join(' / ') + (player.insurancePayout ? ' · cobertura +' + player.insurancePayout : '') : '',
  }
}

export function appendEvents(history: GameEvent[], events: string[], from = 0, at = Date.now()): GameEvent[] {
  return [...history, ...events.slice(from).map(text => ({ text, at }))].slice(-80)
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase()
}
