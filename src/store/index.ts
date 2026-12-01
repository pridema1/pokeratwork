import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { io, type Socket } from 'socket.io-client'
import { botMove, playPoker, pokerOptions, startPoker, TURN_MS, type PokerAction, type PokerState } from '../engines/poker'
import { dealerStep, playBlackjack, startBlackjack, validBet, type BlackjackAction, type BlackjackState } from '../engines/blackjack'
import type { CardMode } from '../engines/cards'
import { appendEvents, blackjackView, pokerView, type Command, type Game, type GameEvent } from './view'
import type { ClientEvents, RoomSnapshot, ServerEvents, Session } from './room'
import type { Language } from '../i18n'

export type Theme = 'sheet' | 'editor' | 'chat' | 'document' | 'mail'
export const themes: Theme[] = ['sheet', 'editor', 'chat', 'document', 'mail']
export const DEFAULT_APP_NAME = 'pokeratwork'
export const APP_NAME_LIMIT = 80
export const MAX_TOP_UP = 100_000
const modes: CardMode[] = ['readable', 'discreet', 'corporate']
const YOU = 'you'
const storageKey = 'ledger.preferences'
const bots = [
  { id: 'finance', name: 'Financeiro', stack: 1000 },
  { id: 'operations', name: 'Operações', stack: 1000 },
  { id: 'commercial', name: 'Comercial', stack: 1000 },
  { id: 'planning', name: 'Planejamento', stack: 1000 },
]

const normalizeAppName = (name: string) => name.trim().slice(0, APP_NAME_LIMIT) || DEFAULT_APP_NAME

function preferences() {
  let saved: Partial<Pick<Workspace, 'theme' | 'cardMode' | 'hitSoft17' | 'appName' | 'darkMode' | 'language'>> = {}
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {}
  } catch { /* Storage may be unavailable. */ }
  return {
    theme: saved.theme && themes.includes(saved.theme) ? saved.theme : 'sheet' as const,
    cardMode: saved.cardMode && modes.includes(saved.cardMode) ? saved.cardMode : 'discreet' as const,
    hitSoft17: saved.hitSoft17 === true,
    appName: typeof saved.appName === 'string' ? normalizeAppName(saved.appName) : DEFAULT_APP_NAME,
    darkMode: saved.darkMode === true,
    language: saved.language === 'pt' ? 'pt' as const : 'en' as const,
  }
}

type Workspace = {
  activeGame: Game; theme: Theme; cardMode: CardMode; hitSoft17: boolean; privacy: boolean; help: boolean;
  appName: string; darkMode: boolean; language: Language;
  roomDialog: boolean; room: RoomSnapshot | null; roomError: string; roomBusy: boolean; connected: boolean;
  cash: number; poker: PokerState; blackjack?: BlackjackState; history: Record<Game, GameEvent[]>;
  pokerDue: number | null; blackjackDue: number | null; lastBet: number; notice: string;
  selectGame: (game: Game) => void; selectTheme: (theme: Theme) => void; setCardMode: (mode: CardMode) => void;
  setAppName: (name: string) => void; toggleDarkMode: () => void; setLanguage: (language: Language) => void;
  addFunds: (amount: number) => boolean;
  togglePrivacy: () => void; toggleHelp: () => void; showRooms: (open: boolean) => void; toggleSoft17: () => void;
  send: (command: Command) => void; tick: () => void;
  openRoom: (name: string, code?: string) => void; leaveRoom: () => void;
}

const buyIn = (cash: number) => Math.min(400, Math.floor(cash))
const initialPoker = startPoker([...bots, { id: YOU, name: 'Minha unidade', stack: buyIn(1000) }])
const clockForPoker = (state: PokerState) => {
  if (state.turn < 0) return null
  return Date.now() + (state.seats[state.turn].id === YOU ? TURN_MS : 950)
}
let socket: Socket<ServerEvents, ClientEvents> | undefined
let roomSession: Session | undefined
let pausedAt = 0
const inactiveSince: Record<Game, number> = { poker: 0, blackjack: Date.now() }

export const useWorkspace = create<Workspace>()(subscribeWithSelector((set, get) => ({
  ...preferences(),
  activeGame: 'poker', privacy: false, help: false, roomDialog: false, room: null, roomError: '', roomBusy: false, connected: false,
  cash: 1000 - buyIn(1000), poker: initialPoker, history: { poker: appendEvents([], initialPoker.events), blackjack: [] },
  pokerDue: clockForPoker(initialPoker), blackjackDue: null, lastBet: 50, notice: '',
  selectGame: activeGame => {
    const state = get()
    if (state.activeGame === activeGame) return
    const now = state.privacy ? pausedAt : Date.now()
    inactiveSince[state.activeGame] = now
    const elapsed = Math.max(0, now - inactiveSince[activeGame])
    set({
      activeGame, notice: '',
      pokerDue: activeGame === 'poker' && state.pokerDue ? state.pokerDue + elapsed : state.pokerDue,
      blackjackDue: activeGame === 'blackjack' && state.blackjackDue ? state.blackjackDue + elapsed : state.blackjackDue,
    })
  },
  selectTheme: theme => set({ theme }),
  setCardMode: cardMode => set({ cardMode }),
  setAppName: name => set({ appName: normalizeAppName(name) }),
  toggleDarkMode: () => set(state => ({ darkMode: !state.darkMode })),
  setLanguage: language => set({ language }),
  addFunds: amount => {
    const { cash, privacy } = get()
    if (privacy || !Number.isSafeInteger(amount) || amount < 1 || amount > MAX_TOP_UP ||
      !Number.isSafeInteger(Math.ceil(cash + amount))) return false
    set({ cash: cash + amount })
    return true
  },
  toggleSoft17: () => set(state => ({ hitSoft17: !state.hitSoft17 })),
  toggleHelp: () => { if (!get().privacy) set(state => ({ help: !state.help, roomDialog: false })) },
  showRooms: roomDialog => set({ roomDialog, help: false, roomError: '' }),
  togglePrivacy: () => {
    const state = get()
    if (!state.privacy) {
      pausedAt = Date.now()
      set({ privacy: true, help: false, roomDialog: false })
      return
    }
    const elapsed = Date.now() - pausedAt
    set({
      privacy: false,
      pokerDue: state.activeGame === 'poker' && state.pokerDue ? state.pokerDue + elapsed : state.pokerDue,
      blackjackDue: state.activeGame === 'blackjack' && state.blackjackDue ? state.blackjackDue + elapsed : state.blackjackDue,
    })
  },
  send: command => {
    const state = get()
    if (state.privacy) return
    if (state.room?.game === state.activeGame) {
      if (!socket?.connected || !state.connected) { set({ notice: 'Conexão indisponível. Aguarde a sincronização.' }); return }
      socket.timeout(5000).emit('command', { ...command, round: state.room.view.number }, (error, result) => {
        set({ notice: error ? 'A sincronização demorou demais.' : result.ok ? '' : result.error })
      })
      return
    }
    const view = selectView(state)
    if (!view.actions.includes(command.action)) return
    if (state.activeGame === 'poker') {
      if (command.action === 'deal') {
        const stack = buyIn(state.cash)
        if (!stack) { set({ notice: 'Saldo insuficiente para abrir um novo ciclo.' }); return }
        const seats = bots.map(bot => ({ ...bot, stack: state.poker.seats.find(seat => seat.id === bot.id)?.stack || bot.stack }))
        const poker = startPoker([...seats, { id: YOU, name: 'Minha unidade', stack }], state.poker)
        set({ poker, pokerDue: clockForPoker(poker), cash: state.cash - stack, history: {
          ...state.history, poker: appendEvents(state.history.poker, poker.events),
        }, notice: '' })
      } else actPoker(command.action as PokerAction, command.amount)
      return
    }
    if (command.action === 'deal' || command.action === 'repeat' || command.action === 'twice') {
      const bet = command.action === 'repeat' ? state.lastBet : command.action === 'twice' ? state.lastBet * 2 : command.amount ?? state.lastBet
      if (!validBet(bet, state.cash)) { set({ notice: 'Confira o valor e o saldo disponível.' }); return }
      const blackjack = startBlackjack([{ id: YOU, name: 'Minha unidade', balance: state.cash, bet }], state.hitSoft17, state.blackjack)
      set({ blackjack, cash: blackjack.players[0].balance, lastBet: bet, blackjackDue: blackjack.phase === 'dealer' ? Date.now() + 700 : null,
        history: { ...state.history, blackjack: appendEvents(state.history.blackjack, blackjack.events) }, notice: '' })
      return
    }
    if (!state.blackjack) return
    const blackjack = structuredClone(state.blackjack)
    blackjack.players[0].balance = state.cash
    if (!playBlackjack(blackjack, YOU, command.action as BlackjackAction)) return
    set({ blackjack, cash: blackjack.players[0].balance, blackjackDue: blackjack.phase === 'dealer' ? Date.now() + 700 : null,
      history: { ...state.history, blackjack: appendEvents(state.history.blackjack, blackjack.events, state.blackjack.events.length) }, notice: '' })
  },
  tick: () => {
    const state = get()
    if (state.privacy) return
    const now = Date.now()
    if (state.activeGame === 'poker' && state.room?.game !== 'poker' && state.pokerDue && state.pokerDue <= now) {
      const poker = state.poker
      const seat = poker.seats[poker.turn]
      const move = seat.id === YOU ? { action: pokerOptions(poker).actions.includes('check') ? 'check' as const : 'fold' as const } : botMove(poker)
      actPoker(move.action, move.amount)
    }
    const fresh = get()
    if (fresh.activeGame === 'blackjack' && fresh.room?.game !== 'blackjack' && fresh.blackjack && fresh.blackjackDue && fresh.blackjackDue <= now) {
      const blackjack = structuredClone(fresh.blackjack)
      blackjack.players[0].balance = fresh.cash
      dealerStep(blackjack)
      set({ blackjack, cash: blackjack.players[0].balance, blackjackDue: blackjack.phase === 'dealer' ? now + 700 : null,
        history: { ...fresh.history, blackjack: appendEvents(fresh.history.blackjack, blackjack.events, fresh.blackjack.events.length) } })
    }
  },
  openRoom: (name, code) => {
    if (get().roomBusy) return
    set({ roomBusy: true, roomError: '' })
    const connection = socket ??= io(import.meta.env.VITE_ROOM_URL || undefined, { autoConnect: false, timeout: 3500 })
    connection.off('snapshot').on('snapshot', room => set({ room, connected: true }))
    connection.off('disconnect').on('disconnect', () => set({ connected: false }))
    connection.off('connect').on('connect', () => {
      if (!roomSession) return
      connection.emit('resume', roomSession, result => {
        if (!result.ok) { roomSession = undefined; set({ room: null, roomError: result.error }) }
      })
    })
    connection.connect()
    const callback = (error: Error | null, result?: { ok: true; data: Session } | { ok: false; error: string }) => {
      if (error || !result?.ok) {
        set({ roomBusy: false, roomError: !error && result && !result.ok ? result.error : 'Servidor de salas indisponível. Inicie o serviço de colaboração.' })
        if (!roomSession) connection.disconnect()
        return
      }
      roomSession = result.data
      const room = get().room
      if (room) get().selectGame(room.game)
      set({ roomBusy: false, roomDialog: false, notice: '' })
    }
    if (code) connection.timeout(5000).emit('join', { code, name }, callback)
    else connection.timeout(5000).emit('create', { game: get().activeGame, name, hitSoft17: get().hitSoft17 }, callback)
  },
  leaveRoom: () => {
    const state = get()
    socket?.emit('leave')
    socket?.disconnect()
    roomSession = undefined
    set({
      room: null, connected: false, notice: '', roomError: '',
      pokerDue: state.room?.game === 'poker' && state.activeGame === 'poker' ? clockForPoker(state.poker) : state.pokerDue,
      blackjackDue: state.room?.game === 'blackjack' && state.activeGame === 'blackjack' && state.blackjackDue ? Date.now() + 700 : state.blackjackDue,
    })
  },
})))

function actPoker(action: PokerAction, amount?: number) {
  const state = useWorkspace.getState()
  const poker = structuredClone(state.poker)
  const seat = poker.seats[poker.turn]
  if (!seat || !playPoker(poker, seat.id, action, amount)) {
    useWorkspace.setState({ notice: 'Informe um valor dentro dos limites disponíveis.' })
    return
  }
  const payout = poker.phase === 'showdown' ? poker.seats.find(player => player.id === YOU)?.stack ?? 0 : 0
  useWorkspace.setState({
    poker, cash: state.cash + payout, pokerDue: clockForPoker(poker), notice: '',
    history: { ...state.history, poker: appendEvents(state.history.poker, poker.events, state.poker.events.length) },
  })
}

export function selectView(state: Workspace) {
  if (state.room?.game === state.activeGame) return state.room.view
  if (state.activeGame === 'poker') {
    const deadline = state.poker.seats[state.poker.turn]?.id === YOU ? state.pokerDue : null
    return pokerView(state.poker, YOU, state.cash, state.history.poker, deadline)
  }
  const blackjack = state.blackjack ? {
    ...state.blackjack, players: state.blackjack.players.map(player => ({ ...player, balance: state.cash })),
  } : undefined
  const view = blackjackView(blackjack, YOU, state.cash, state.history.blackjack, state.lastBet, null)
  if (state.poker.phase !== 'showdown') view.balance += state.poker.seats.find(seat => seat.id === YOU)?.stack ?? 0
  return view
}

useWorkspace.subscribe(
  state => [state.theme, state.cardMode, state.hitSoft17, state.appName, state.darkMode, state.language] as const,
  ([theme, cardMode, hitSoft17, appName, darkMode, language]) => {
    try { localStorage.setItem(storageKey, JSON.stringify({ theme, cardMode, hitSoft17, appName, darkMode, language })) } catch { /* Storage may be unavailable. */ }
  },
  { equalityFn: (left, right) => left.every((value, index) => value === right[index]) },
)
