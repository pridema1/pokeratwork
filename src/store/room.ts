import type { Command, Game, GameView } from './view'

export type RoomMember = { id: string; name: string; online: boolean; ready: boolean }
export type RoomSnapshot = {
  code: string; game: Game; host: string; self: string; members: RoomMember[]; running: boolean; ready: boolean; view: GameView
}
export type Ack<T = undefined> = (result: { ok: true; data: T } | { ok: false; error: string }) => void
export type Session = { code: string; token: string }
export interface ClientEvents {
  create: (input: { game: Game; name: string; hitSoft17: boolean }, ack: Ack<Session>) => void
  join: (input: { code: string; name: string }, ack: Ack<Session>) => void
  resume: (session: Session, ack: Ack) => void
  command: (command: Command & { round: number }, ack: Ack) => void
  leave: () => void
}
export interface ServerEvents {
  snapshot: (snapshot: RoomSnapshot) => void
}
