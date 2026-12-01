import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { after, before, test } from 'node:test'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, RoomSnapshot, ServerEvents } from '../src/store/room'
import type { Action, Game } from '../src/store/view'

type Client = Socket<ServerEvents, ClientEvents>
const clients: Client[] = []
let port: number
const server = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], {
  env: { ...process.env, ROOM_PORT: '0', ROOM_HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'inherit'],
})

before(async () => {
  const lines = createInterface({ input: server.stdout })
  try {
    const [line] = await once(lines, 'line', { signal: AbortSignal.timeout(7000) }) as [string]
    const address = JSON.parse(line.slice(line.indexOf('{'))) as { port: number }
    port = address.port
  } finally {
    lines.close()
  }
})

after(() => {
  clients.forEach(client => client.disconnect())
  server.kill()
})

async function connect() {
  const client: Client = io('http://127.0.0.1:' + port, { forceNew: true, autoConnect: false, reconnection: false, timeout: 5000 })
  clients.push(client)
  let snapshot: RoomSnapshot | undefined
  client.on('snapshot', next => { snapshot = next })
  await new Promise<void>((resolve, reject) => {
    client.once('connect', resolve)
    client.once('connect_error', reject)
    client.connect()
  })
  return { client, snapshot: () => snapshot! }
}

async function pair(game: Game) {
  const first = await connect()
  const second = await connect()
  const created = await first.client.timeout(5000).emitWithAck('create', { game, name: 'Coordenação', hitSoft17: false })
  assert.ok(created.ok)
  const joined = await second.client.timeout(5000).emitWithAck('join', { code: created.data.code, name: 'Operações' })
  assert.ok(joined.ok)
  return { first, second }
}

const send = (member: Awaited<ReturnType<typeof connect>>, action: Action, amount?: number) =>
  member.client.timeout(5000).emitWithAck('command', { action, amount, round: member.snapshot().view.number })

async function waitFor(condition: () => boolean) {
  const end = Date.now() + 5000
  while (!condition()) {
    if (Date.now() > end) throw new Error('A sincronização da pasta expirou.')
    await new Promise(resolve => setTimeout(resolve, 25))
  }
}

test('pasta de fluxo sincroniza dois participantes e protege as cartas de cada pessoa', async () => {
  const { first, second } = await pair('poker')
  assert.equal(second.snapshot().members.length, 2)
  assert.equal((await send(first, 'deal')).ok, true)
  await waitFor(() => second.snapshot().running)
  for (const client of [first, second]) {
    const { view } = client.snapshot()
    assert.equal(view.rows.find(row => row.local)?.cards.length, 2)
    assert.equal(view.rows.find(row => !row.local)?.cards.length, 0)
    assert.equal(view.deadline === null, false)
  }
  assert.equal((await send(second, 'fold')).ok, false)
  await new Promise(resolve => setTimeout(resolve, 110))
  assert.equal((await send(first, 'fold')).ok, true)
  await waitFor(() => !second.snapshot().running)
  assert.equal(first.snapshot().view.balance + second.snapshot().view.balance, 2000)
  first.client.disconnect()
  second.client.disconnect()
})

test('pasta de conciliação usa um dealer comum e processa o resultado para cada cliente', async () => {
  const { first, second } = await pair('blackjack')
  assert.equal((await send(first, 'deal', 50)).ok, true)
  assert.equal(first.snapshot().ready, true)
  assert.equal((await send(second, 'deal', 80)).ok, true)
  await waitFor(() => first.snapshot().running)
  if (first.snapshot().view.phase !== 'Referência') {
    assert.equal(first.snapshot().view.rows[0].hidden, true)
    assert.deepEqual(first.snapshot().view.board, second.snapshot().view.board)
  }
  for (let step = 0; step < 5; step++) {
    await new Promise(resolve => setTimeout(resolve, 110))
    for (const member of [first, second]) {
      const actions = member.snapshot().view.actions
      if (actions.includes('decline')) assert.equal((await send(member, 'decline')).ok, true)
      else if (actions.includes('stand')) assert.equal((await send(member, 'stand')).ok, true)
    }
  }
  await waitFor(() => !first.snapshot().running && !second.snapshot().running)
  assert.equal(first.snapshot().view.rows[0].hidden, false)
  assert.deepEqual(first.snapshot().view.board, second.snapshot().view.board)
  assert.ok(first.snapshot().view.result)
  assert.ok(second.snapshot().view.result)
  first.client.disconnect()
  second.client.disconnect()
})
