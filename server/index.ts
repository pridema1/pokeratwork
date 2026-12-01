import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { Server, type Socket } from 'socket.io'
import { playPoker, pokerOptions, startPoker, TURN_MS, type PokerAction, type PokerState } from '../src/engines/poker'
import { dealerStep, playBlackjack, startBlackjack, validBet, type BlackjackAction, type BlackjackState } from '../src/engines/blackjack'
import { appendEvents, blackjackView, pokerView, type Game, type GameEvent } from '../src/store/view'
import type { ClientEvents, ServerEvents } from '../src/store/room'

type Peer = Socket<ClientEvents, ServerEvents>
type Member = {
  id: string; name: string; token: string; socket?: Peer; balance: number; lastBet: number; pending?: number; departed?: boolean
}
type Room = {
  code: string; game: Game; members: Member[]; host: string; poker?: PokerState; blackjack?: BlackjackState;
  hitSoft17: boolean; events: GameEvent[]; due: number | null; touched: number
}

const http = createServer((request, response) => {
  const healthy = request.method === 'GET' && request.url === '/health'
  response.writeHead(healthy ? 200 : 404, { 'content-type': 'text/plain; charset=utf-8' }).end(healthy ? 'OK' : 'Not found')
})
const browserOrigins = (process.env.ROOM_ORIGINS ??
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173').split(',').map(value => value.trim())
const io = new Server<ClientEvents, ServerEvents>(http, {
  cors: { origin: browserOrigins }, maxHttpBufferSize: 4096,
  allowRequest: (request, callback) => callback(null, !request.headers.origin || browserOrigins.includes(request.headers.origin)),
})
const rooms = new Map<string, Room>()
const memberships = new Map<string, { room: Room; member: Member }>()
const running = (room: Room) => room.poker ? room.poker.phase !== 'showdown' : !!room.blackjack && room.blackjack.phase !== 'settled'
const roomRandom = () => randomInt(2 ** 32) / 2 ** 32

function publish(room: Room) {
  room.touched = Date.now()
  const members = room.members.filter(member => !member.departed).map(member => ({
    id: member.id, name: member.name, online: !!member.socket, ready: member.pending !== undefined,
  }))
  for (const member of room.members) {
    if (!member.socket) continue
    const seated = running(room) && room.poker?.seats.some(seat => seat.id === member.id)
    const view = room.game === 'poker' ? pokerView(room.poker, member.id, seated ? 0 : member.balance, room.events, room.due) :
      blackjackView(room.blackjack, member.id, member.balance, room.events, member.lastBet, room.due)
    if (room.game === 'poker' && !running(room)) {
      const count = room.members.filter(entry => entry.socket && entry.balance > 0).length
      if (member.id !== room.host || count < 2) {
        view.actions = []
        view.phase = count < 2 ? 'Aguardando participantes' : 'Aguardando a coordenação'
      }
    }
    if (room.game === 'blackjack' && !running(room) && member.pending !== undefined) {
      view.actions = []
      view.phase = 'Aguardando registros'
    }
    member.socket.emit('snapshot', {
      code: room.code, game: room.game, host: room.host, self: member.id, members, running: running(room),
      ready: member.pending !== undefined, view,
    })
  }
}

function attach(socket: Peer, room: Room, member: Member) {
  member.socket = socket
  memberships.set(socket.id, { room, member })
  if (!room.members.some(entry => entry.id === room.host && entry.socket)) room.host = member.id
  publish(room)
}

function detach(socket: Peer, departed: boolean) {
  const membership = memberships.get(socket.id)
  if (!membership) return
  const { room, member } = membership
  memberships.delete(socket.id)
  member.socket = undefined
  member.pending = undefined
  member.departed = departed
  if (room.host === member.id) room.host = room.members.find(entry => entry.socket)?.id ?? member.id
  if (departed && !running(room)) room.members = room.members.filter(entry => entry !== member)
  if (room.game === 'blackjack' && !running(room)) beginBlackjack(room)
  publish(room)
}

function memberFor(name: string): Member {
  return { id: randomUUID(), name, token: randomBytes(24).toString('hex'), balance: 1000, lastBet: 50 }
}

function cleanName(input: unknown) {
  return typeof input === 'string' ? input.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 32) : ''
}

function pokerUpdate(room: Room, from: number) {
  const state = room.poker!
  if (state.phase === 'showdown') {
    for (const seat of state.seats) {
      const member = room.members.find(entry => entry.id === seat.id)
      if (member) member.balance = seat.stack
    }
  }
  room.events = appendEvents(room.events, state.events, from)
  room.due = state.turn < 0 ? null : Date.now() + TURN_MS
  if (!running(room)) room.members = room.members.filter(member => !member.departed)
}

function blackjackUpdate(room: Room, from: number) {
  const state = room.blackjack!
  for (const player of state.players) {
    const member = room.members.find(entry => entry.id === player.id)
    if (member) member.balance = player.balance
  }
  room.events = appendEvents(room.events, state.events, from)
  room.due = state.phase === 'settled' ? null : Date.now() + (state.phase === 'dealer' ? 850 : TURN_MS)
  if (!running(room)) room.members = room.members.filter(member => !member.departed)
}

function beginBlackjack(room: Room) {
  const eligible = room.members.filter(entry => entry.socket && entry.balance >= 1)
  if (!eligible.length || eligible.some(entry => entry.pending === undefined)) return
  room.blackjack = startBlackjack(eligible.map(entry => ({
    id: entry.id, name: entry.name, balance: entry.balance, bet: entry.pending!,
  })), room.hitSoft17, room.blackjack, roomRandom)
  for (const entry of eligible) entry.pending = undefined
  blackjackUpdate(room, 0)
}

io.on('connection', socket => {
  let lastCommand = 0
  socket.on('create', (input, ack) => {
    if (typeof ack !== 'function') return
    const name = cleanName(input?.name)
    if (!name || (input?.game !== 'poker' && input?.game !== 'blackjack') || memberships.has(socket.id) || rooms.size >= 1000) {
      ack({ ok: false, error: 'Não foi possível abrir a pasta compartilhada.' })
      return
    }
    let code: string
    do { code = randomBytes(4).toString('hex').toUpperCase() } while (rooms.has(code))
    const member = memberFor(name)
    const room: Room = { code, game: input.game, members: [member], host: member.id, hitSoft17: input.hitSoft17 === true,
      events: appendEvents([], ['Pasta compartilhada criada']), due: null, touched: Date.now() }
    rooms.set(code, room)
    attach(socket, room, member)
    ack({ ok: true, data: { code, token: member.token } })
  })

  socket.on('join', (input, ack) => {
    if (typeof ack !== 'function') return
    const name = cleanName(input?.name)
    const code = typeof input?.code === 'string' ? input.code.trim().toUpperCase() : ''
    const room = rooms.get(code)
    if (!room || !name || room.members.length >= 5 || memberships.has(socket.id)) {
      ack({ ok: false, error: 'Código indisponível ou pasta cheia.' })
      return
    }
    const member = memberFor(name)
    room.members.push(member)
    attach(socket, room, member)
    ack({ ok: true, data: { code, token: member.token } })
  })

  socket.on('resume', (input, ack) => {
    if (typeof ack !== 'function') return
    const room = typeof input?.code === 'string' ? rooms.get(input.code) : undefined
    const member = room?.members.find(entry => entry.token === input.token && !entry.socket && !entry.departed)
    if (!room || !member || memberships.has(socket.id)) { ack({ ok: false, error: 'A sessão compartilhada expirou.' }); return }
    attach(socket, room, member)
    ack({ ok: true, data: undefined })
  })

  socket.on('command', (command, ack) => {
    if (typeof ack !== 'function') return
    const membership = memberships.get(socket.id)
    const fail = (error = 'A ação não está disponível para este registro.') => ack({ ok: false, error })
    if (!membership || typeof command?.action !== 'string' || Date.now() - lastCommand < 100) { fail(); return }
    const { room, member } = membership
    lastCommand = Date.now()
    const state = room.poker ?? room.blackjack
    if (command.round !== (state?.number ?? 0)) { fail('O ciclo mudou. Atualize o registro.'); return }
    if (room.game === 'poker') {
      if (command.action === 'deal' && !running(room)) {
        const players = room.members.filter(entry => entry.socket && entry.balance > 0)
        if (member.id !== room.host || players.length < 2) { fail('Aguarde a coordenação e mais um participante.'); return }
        room.poker = startPoker(players.map(entry => ({ id: entry.id, name: entry.name, stack: entry.balance })), room.poker, roomRandom)
        pokerUpdate(room, 0)
      } else {
        const poker = room.poker
        const from = poker?.events.length ?? 0
        if (!poker || !playPoker(poker, member.id, command.action as PokerAction, command.amount)) { fail(); return }
        pokerUpdate(room, from)
      }
    } else if (!running(room)) {
      const bet = command.action === 'repeat' ? member.lastBet : command.action === 'twice' ? member.lastBet * 2 :
        command.action === 'deal' ? command.amount ?? member.lastBet : 0
      if (member.pending !== undefined || !validBet(bet, member.balance)) { fail('Confira o valor e o saldo disponível.'); return }
      member.pending = bet
      member.lastBet = bet
      beginBlackjack(room)
    } else {
      const blackjack = room.blackjack!
      const from = blackjack.events.length
      if (!playBlackjack(blackjack, member.id, command.action as BlackjackAction)) { fail(); return }
      blackjackUpdate(room, from)
    }
    publish(room)
    ack({ ok: true, data: undefined })
  })
  socket.on('leave', () => detach(socket, true))
  socket.on('disconnect', () => detach(socket, false))
})

setInterval(() => {
  const now = Date.now()
  for (const [code, room] of rooms) {
    if (now - room.touched > 15 * 60_000 && !room.members.some(member => member.socket)) { rooms.delete(code); continue }
    if (!room.due || room.due > now) continue
    if (room.poker) {
      const state = room.poker
      const seat = state.seats[state.turn]
      if (!seat) continue
      const from = state.events.length
      playPoker(state, seat.id, pokerOptions(state).actions.includes('check') ? 'check' : 'fold')
      pokerUpdate(room, from)
    } else if (room.blackjack) {
      const state = room.blackjack
      const from = state.events.length
      if (state.phase === 'dealer') dealerStep(state)
      if (state.phase === 'insurance') {
        for (const player of state.players) {
          if (player.insurance === null) playBlackjack(state, player.id, 'decline')
        }
      } else if (state.phase === 'player') playBlackjack(state, state.players[state.player].id, 'stand')
      blackjackUpdate(room, from)
    }
    publish(room)
  }
}, 250).unref()

http.listen(Number(process.env.ROOM_PORT ?? 3201), process.env.ROOM_HOST ?? '127.0.0.1', () => {
  console.log('Serviço de colaboração ativo em ' + JSON.stringify(http.address()))
})
