import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, ChevronDown, CircleHelp, Code2, FileSpreadsheet, FileText, Languages, Mail as MailIcon, MessageSquare, Moon, Pencil, Shield, Users, Wallet, PanelsTopLeft } from 'lucide-react'
import { APP_NAME_LIMIT, DEFAULT_APP_NAME, MAX_TOP_UP, selectView, useWorkspace, themes } from './store'
import type { Action } from './store/view'
import type { CardMode } from './engines/cards'
import { Sheet } from './themes/sheet'
import { Editor } from './themes/editor'
import { Chat } from './themes/chat'
import { Document } from './themes/document'
import { Mail } from './themes/mail'
import { actionLabel } from './themes/actions'
import { Modal } from './components/Modal'
import { RoomDialog } from './components/RoomDialog'
import { coverView } from './components/stealth/cover'
import { actionShortcuts, legendFor, skinNames, useShortcuts, useTabIdentity } from './components/stealth/shortcuts'
import { localizeView } from './i18n'
import { useLocale } from './useLocale'

const skins = { sheet: Sheet, editor: Editor, chat: Chat, document: Document, mail: Mail }
const icons = { sheet: FileSpreadsheet, editor: Code2, chat: MessageSquare, document: FileText, mail: MailIcon }
const modeNames: Record<CardMode, string> = { readable: 'Legível', discreet: 'Discreta', corporate: 'Corporativa' }
const modeOptions = Object.entries(modeNames) as [CardMode, string][]

export function App() {
  const state = useWorkspace()
  const { t, money, quantity, language } = useLocale()
  const { theme, activeGame, cardMode, appName, darkMode, privacy, help, room, roomDialog,
    selectGame, selectTheme, setCardMode, setAppName, setLanguage, addFunds, toggleDarkMode, togglePrivacy, toggleHelp, showRooms, tick } = state
  const view = localizeView(privacy ? coverView(activeGame) : selectView(state), language, !privacy && room?.game === activeGame)
  const menu = useRef<HTMLDivElement>(null)
  const [nameDraft, setNameDraft] = useState<string | null>(null)
  const [amountAction, setAmountAction] = useState<'raise' | 'deal' | 'topUp' | null>(null)
  const [amount, setAmount] = useState('')
  const [receipt, setReceipt] = useState(0)
  const closeAmount = useCallback(() => setAmountAction(null), [])
  const closeOverlays = useCallback(() => {
    menu.current?.hidePopover()
    setNameDraft(null)
    setReceipt(0)
    closeAmount()
  }, [closeAmount])
  const act = useCallback((action: Action, exact?: number) => {
    if (!view.actions.includes(action) || privacy) return
    if (exact === undefined && (action === 'raise' || (action === 'deal' && activeGame === 'blackjack'))) {
      setAmountAction(action)
      setAmount(String(action === 'raise' ? view.min : Math.min(view.lastBet ?? 50, view.max)))
      return
    }
    state.send({ action, amount: exact })
  }, [view, privacy, activeGame, state.send])
  const topUp = amountAction === 'topUp'
  const amountOpen = topUp || (amountAction !== null && view.actions.includes(amountAction))
  const minimum = topUp ? 1 : view.min
  const maximum = topUp ? MAX_TOP_UP : view.max
  const legend = useShortcuts(view, act, amountOpen || nameDraft !== null || help || roomDialog, closeOverlays)
  const displayName = privacy || (appName === DEFAULT_APP_NAME && cardMode !== 'readable') ? t('Área de trabalho') : appName
  useTabIdentity(displayName)
  useEffect(() => {
    const interval = window.setInterval(tick, 160)
    return () => window.clearInterval(interval)
  }, [tick])
  useEffect(() => {
    if (amountAction && !amountOpen) closeAmount()
  }, [amountAction, amountOpen, closeAmount])
  useEffect(() => {
    if (!receipt) return
    const timer = window.setTimeout(() => setReceipt(0), 3200)
    return () => window.clearTimeout(timer)
  }, [receipt])
  const Skin = skins[theme]
  function choose(action: () => void) {
    menu.current?.hidePopover()
    action()
  }

  function submitAmount(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount)
    if (!amountAction || !Number.isSafeInteger(value) || value < minimum || value > maximum) return
    if (amountAction === 'topUp') {
      if (!addFunds(value)) return
      setReceipt(value)
    } else act(amountAction, value)
    closeAmount()
  }

  return <div className="workspace" data-color-scheme={darkMode ? 'dark' : 'light'}>
    <header className="topbar">
      <button type="button" className="workspace-trigger" popoverTarget="workspace-menu" title={t('Exibição e preferências')} aria-label={t('Exibição e preferências')}>
        <span>{displayName}</span><ChevronDown size={14} />
      </button>
      <div id="workspace-menu" className="workspace-menu" popover="auto" ref={menu} aria-label={t('Exibição e preferências')}>
        <div className="menu-group" role="group" aria-label={t('Telas')}>{themes.map(skin => {
          const Icon = icons[skin]
          return <button type="button" key={skin} aria-pressed={theme === skin} onClick={() => choose(() => selectTheme(skin))}>
            <Icon size={16} /><span>{t(skinNames[skin])}</span>{theme === skin && <Check size={15} className="menu-check" />}
          </button>
        })}</div>
        <div className="menu-group" role="group" aria-label={t('Preferências')}>
          <button type="button" onClick={() => { closeOverlays(); togglePrivacy() }}>
            <PanelsTopLeft size={16} /><span>{t(privacy ? 'Retomar sessão' : 'Exibir exemplo de trabalho')}</span>
          </button>
          <button type="button" aria-pressed={darkMode} onClick={() => choose(toggleDarkMode)}>
            <Moon size={16} /><span>{t('Modo escuro')}</span>{darkMode && <Check size={15} className="menu-check" />}
          </button>
          <label className="menu-select"><Languages size={16} /><span>{t('Idioma')}</span>
            <select value={language} onChange={event => setLanguage(event.target.value === 'pt' ? 'pt' : 'en')}>
              <option value="en" lang="en">English</option><option value="pt" lang="pt-BR">Português</option>
            </select>
          </label>
          {!privacy && <>
            <button type="button" onClick={() => choose(() => setNameDraft(appName))}><Pencil size={16} /> {t('Renomear aplicativo')}</button>
            <label className="menu-select"><Shield size={16} /><span>{t('Referências')}</span>
              <select aria-label={t('Codificação das referências')} value={cardMode} onChange={event => setCardMode(event.target.value as CardMode)}>
                {modeOptions.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
              </select>
            </label>
          </>}
        </div>
        {!privacy && <div className="menu-group" role="group" aria-label={t('Sessão')}>
          <button type="button" onClick={() => choose(() => { setAmount('500'); setAmountAction('topUp') })}><Wallet size={16} /> {t('Adicionar saldo')}</button>
          <button type="button" onClick={() => choose(() => showRooms(true))}><Users size={16} /> {room ? t('Pasta') + ' ' + room.code : t('Compartilhar')}</button>
          <button type="button" onClick={() => choose(toggleHelp)}><CircleHelp size={16} /> {t('Atalhos')}</button>
        </div>}
      </div>
    </header>
    <main className="workspace-content" aria-label={t(skinNames[theme])}>
      <Skin key={theme + ':' + activeGame + ':' + privacy} view={view} mode={cardMode} privacy={privacy} workspaceName={displayName} notice={privacy ? '' : t(state.notice)} selectGame={selectGame} act={act} />
    </main>
    {!!receipt && !privacy && <p className="balance-toast" role="status"><Check size={16} /> {t('{amount} créditos adicionados', { amount: quantity(receipt) })}</p>}
    {legend && !privacy && <aside className="legend" aria-label={t('Legenda de referências')}><strong>{t('Referências')}</strong>
      {legendFor(cardMode).map(item => <span key={item.name}><code>{item.label}</code> {t(item.name)}</span>)}
    </aside>}
    {nameDraft !== null && !privacy && <Modal title={t('Renomear aplicativo')} close={() => setNameDraft(null)}>
      <form className="modal-form" onSubmit={event => {
        event.preventDefault()
        setAppName(nameDraft)
        setNameDraft(null)
      }}>
        <label>{t('Nome do aplicativo')}<input autoFocus value={nameDraft} maxLength={APP_NAME_LIMIT} placeholder={DEFAULT_APP_NAME} onChange={event => setNameDraft(event.target.value)} /></label>
        <button className="primary-btn" type="submit"><Check size={16} /> {t('Salvar')}</button>
      </form>
    </Modal>}
    {help && !privacy && <Modal title={t('Atalhos do workspace')} close={toggleHelp}>
      <dl className="shortcuts">
        <div><dt>{t('Trocar visualização')}</dt><dd><kbd>Alt + 1–5</kbd></dd></div>
        <div><dt>{t('Alternar registros')}</dt><dd><kbd>Alt + G</kbd></dd></div>
        <div><dt>{t('Alternar conteúdo de proteção')}</dt><dd><kbd>Alt + X</kbd> <kbd>Esc ×2</kbd></dd></div>
        <div><dt>{t('Exibir legenda de referências')}</dt><dd><kbd>{t('Segurar Alt')}</kbd></dd></div>
        <div><dt>{t('Ajuda')}</dt><dd><kbd>Alt + H</kbd></dd></div>
      </dl>
      <div className="shortcut-table"><table className="alt-table"><thead><tr><th>{t('Tecla')}</th><th>Poker</th><th>Blackjack</th></tr></thead><tbody>
        {actionShortcuts.map(({ key, poker, blackjack }) =>
          <tr key={key}><th><kbd>{key.toUpperCase()}</kbd></th><td>{actionLabel(t, cardMode, theme, poker, 'poker')}</td><td>{actionLabel(t, cardMode, theme, blackjack, 'blackjack')}</td></tr>)}
      </tbody></table></div>
      <label className="soft-toggle"><input type="checkbox" checked={state.hitSoft17} onChange={state.toggleSoft17} /> {t('A banca pede carta no 17 suave')}</label>
      <p className="modal-description">{t('A configuração vale para novas conciliações solo e salas que você criar.')}</p>
    </Modal>}
    {roomDialog && !privacy && <RoomDialog />}
    {amountAction && amountOpen && !privacy && <Modal title={amountAction === 'topUp' ? t('Adicionar saldo') : actionLabel(t, cardMode, theme, amountAction, activeGame)} close={closeAmount}>
      {topUp ? <>
        <p className="modal-balance">{t('Saldo solo')} <strong>{money(selectView({ ...state, room: null }).balance)}</strong></p>
        <p className="modal-description">{t('Créditos fictícios compartilhados entre os jogos no modo solo.')}</p>
      </> : <p className="modal-description">{maximum >= minimum ?
        t('Intervalo disponível {min}–{max}', { min: money(minimum), max: money(maximum) }) : t('Saldo insuficiente para registrar um valor.')}</p>}
      <form className="modal-form" onSubmit={submitAmount}>
        <label>{t(topUp ? 'Valor em créditos' : amountAction === 'raise' ? cardMode === 'readable' ? 'Aumentar para' : 'Total na etapa atual' :
          cardMode === 'readable' ? 'Valor da aposta' : 'Valor de alocação')}
          <input autoFocus type="number" min={minimum} max={maximum} step="1" value={amount} onChange={event => setAmount(event.target.value)} required /></label>
        <button className="primary-btn" type="submit" disabled={maximum < minimum}><Check size={16} /> {t(topUp ? 'Adicionar' : 'Confirmar')}</button>
      </form>
    </Modal>}
  </div>
}
