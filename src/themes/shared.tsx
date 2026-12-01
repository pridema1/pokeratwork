import { useEffect, useState, type ReactNode } from 'react'
import { ArrowDownLeft, ArrowUpRight, Check, ChevronDown, CircleHelp, Clock3, Copy, Layers, Plus, RefreshCw, Shield, Split, X } from 'lucide-react'
import { cardLabel, type Card, type CardMode } from '../engines/cards'
import { type Theme } from '../store'
import { games, type Action, type Game, type GameEvent, type GameView, type Row } from '../store/view'
import { useLocale } from '../useLocale'
import { actionLabel } from './actions'

export type SkinProps = {
  view: GameView; mode: CardMode; privacy: boolean; notice: string; workspaceName: string;
  selectGame: (game: Game) => void; act: (action: Action, amount?: number) => void
}

export const gameOrder: Game[] = ['poker', 'blackjack']
export const counter = (value: number) => String(value).padStart(3, '0')

export const actionIcons = {
  deal: Plus, check: Check, call: Check, raise: ArrowUpRight, fold: X, allIn: Layers, hit: Plus, stand: Check,
  double: Copy, split: Split, insurance: Shield, decline: ArrowDownLeft, repeat: RefreshCw, twice: Copy,
}

const order: Action[] = ['deal', 'check', 'call', 'hit', 'stand', 'insurance', 'decline', 'raise', 'double', 'split', 'fold', 'allIn', 'repeat', 'twice']
export const sortedActions = (view: GameView) => order.filter(action => view.actions.includes(action))

export function Refs({ cards, mode, hidden, placeholder = '—' }: { cards: Card[]; mode: CardMode; hidden?: string; placeholder?: string }) {
  if (!cards.length && !hidden) return <span className="muted">{placeholder}</span>
  return <span className="refs">{cards.map((card, index) => <span className="ref" key={index}>{cardLabel(card, mode)}</span>)}
    {hidden && <span className="ref ref-hidden">{hidden}</span>}</span>
}

export function Badge({ label, kind }: { label: string; kind: Row['kind'] }) {
  return <span className={'badge ' + kind}><i />{label}</span>
}
export function Avatar({ row }: { row: Pick<Row, 'initials' | 'tone'> }) {
  return <span className={'avatar ' + row.tone}>{row.initials}</span>
}
export function Timer({ deadline, className = '' }: { deadline: number | null; className?: string }) {
  const { t } = useLocale()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!deadline) return
    const interval = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(interval)
  }, [deadline])
  if (!deadline) return null
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000))
  return <div className={'timer ' + className}>
    <div><span><Clock3 size={14} /> {t('Janela de edição')}</span><strong>{seconds}s</strong></div>
    <progress value={Math.min(30, seconds)} max={30} aria-label={t('Tempo restante da janela de edição')} />
  </div>
}

export function Activity({ events, limit = 4 }: { events: GameEvent[]; limit?: number }) {
  const { t, time } = useLocale()
  return <ol className="activity-list">
    {events.slice(-limit).reverse().map((event, index) => <li key={event.at + ':' + index}>
      <span className="activity-dot"><span /></span><div><p>{event.text}</p><time dateTime={new Date(event.at).toISOString()}>
        {time(event.at)}
      </time></div>
    </li>)}
    {!events.length && <li className="muted">{t('Nenhuma alteração registrada.')}</li>}
  </ol>
}

export function ActionList({ theme, mode, view, act, className = '', size }: Pick<SkinProps, 'view' | 'act' | 'mode'> & { theme: Theme; className?: string; size?: number }) {
  const { t, quantity } = useLocale()
  const actions = sortedActions(view)
  return <div className={'action-list ' + className}>{actions.map((action, index) => {
    const Icon = actionIcons[action]
    const label = actionLabel(t, mode, theme, action, view.game)
    const value = (theme === 'sheet' || theme === 'editor') && action === 'call' ? view.call :
      theme === 'editor' && view.lastBet ? action === 'repeat' ? view.lastBet : action === 'twice' ? view.lastBet * 2 : null : null
    return <button className={index === 0 ? 'primary-btn' : 'quiet-btn'} type="button" key={action} onClick={() => act(action)} title={label}>
      <Icon size={size ?? 15} /> <span>{label}</span>{value !== null && <span className="action-value">{quantity(value)}</span>}
    </button>
  })}</div>
}

export function EmptyRecord({ children }: { children: ReactNode }) {
  return <div className="record-empty"><span><CircleHelp size={23} /></span>{children}</div>
}

export function GameTabs({ view, selectGame, privacy }: Pick<SkinProps, 'view' | 'selectGame' | 'privacy'>) {
  const { t } = useLocale()
  const labels = privacy ? ['Fluxo_Caixa_Q4', 'Despesas_Consolidadas'] : gameOrder.map(game => games[game].file)
  return <div className="file-tabs" role="tablist" aria-label={t('Abas do arquivo')}>{gameOrder.map((game, index) =>
    <button role="tab" aria-selected={view.game === game} key={game} onClick={() => selectGame(game)}>
      {t(labels[index])}{view.game === game && <ChevronDown size={12} aria-hidden="true" />}
    </button>
  )}</div>
}

