import { useEffect, useState, useRef } from 'react'
import { themes, useWorkspace, type Theme } from '../../store'
import { cardLabel } from '../../engines/cards'
import type { Action, Game, GameView } from '../../store/view'
import { useLocale } from '../../useLocale'

export const skinNames: Record<Theme, string> = { sheet: 'Planilha', editor: 'Editor', chat: 'Claude', document: 'Documento', mail: 'E-mail' }
export const actionShortcuts: ReadonlyArray<{ key: string } & Record<Game, Action>> = [
  { key: 'h', poker: 'check', blackjack: 'hit' },
  { key: 's', poker: 'fold', blackjack: 'stand' },
  { key: 'd', poker: 'call', blackjack: 'double' },
  { key: 'r', poker: 'raise', blackjack: 'repeat' },
]
const titleFor: Record<Theme, [string, string]> = {
  sheet: ['Orçamento_Q4.xlsx', 'Despesas_Q4.xlsx'],
  editor: ['cash-flow.ts', 'reconciliation.ts'],
  chat: ['Análise de Mercado', 'Auditoria de Métricas'],
  document: ['Relatório Trimestral · Documentos', 'Ata de Conciliação · Documentos'],
  mail: ['Caixa de Entrada · Correio', 'Aprovações · Correio'],
}
const colorFor = { sheet: '#178763', editor: '#427dcc', chat: '#5d5185', document: '#456fcc', mail: '#6260cb' }
const faviconPaths = {
  sheet: 'M6 6h12v12H6z M6 10h12 M10 6v12 M6 14h12',
  editor: 'm9 8-4 4 4 4 m6-8 4 4-4 4',
  chat: 'M5 6h14v10h-8l-4 3v-3H5z M8 10h8 M8 13h5',
  document: 'M7 4h7l4 4v12H7z M10 11h5 M10 14h5 M10 17h4',
  mail: 'M5 7h14v10H5z m0 0 7 6 7-6',
}

export function useTabIdentity(workspaceName: string) {
  const { theme, activeGame, privacy } = useWorkspace()
  const { t, language } = useLocale()
  useEffect(() => {
    const index = activeGame === 'poker' ? 0 : 1
    const coverTitles: Partial<Record<Theme, [string, string]>> = {
      chat: ['Relatório de Liquidez', 'Revisão de Despesas'],
      document: ['Relatório Trimestral · Documentos', 'Despesas Consolidadas · Documentos'],
      mail: ['Caixa de Entrada · Correio', 'Fechamento Mensal · Correio'],
    }
    const title = t(((privacy ? coverTitles[theme] : undefined) ?? titleFor[theme])[index])
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
    document.title = theme === 'editor' ? title + ' · ' + workspaceName : theme === 'chat' ? title + ' · Claude' : title
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.append(link) }
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="' + colorFor[theme] +
      '"/><path d="' + faviconPaths[theme] + '" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    link.href = 'data:image/svg+xml,' + encodeURIComponent(svg)
  }, [theme, activeGame, privacy, workspaceName, t, language])
}

export function useShortcuts(view: GameView, act: (action: Action) => void, modalOpen: boolean, closeOverlays: () => void) {
  const [legend, setLegend] = useState(false)
  const escapeAt = useRef(0)
  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (event.key === 'Alt') { setLegend(true); return }
      if (event.repeat) return
      const state = useWorkspace.getState()
      const key = event.key.toLowerCase()
      if (key === 'escape') {
        const now = performance.now()
        if (escapeAt.current && now - escapeAt.current < 550) {
          event.preventDefault()
          escapeAt.current = 0
          closeOverlays()
          state.togglePrivacy()
        } else escapeAt.current = now
        return
      }
      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const number = /^Digit[1-5]$/.test(event.code) ? Number(event.code.at(-1)) : Number(key)
        if (number >= 1 && number <= 5 && Number.isInteger(number)) {
          event.preventDefault()
          closeOverlays()
          state.selectTheme(themes[number - 1])
        } else if (key === 'g') {
          event.preventDefault(); closeOverlays(); state.selectGame(state.activeGame === 'poker' ? 'blackjack' : 'poker')
        } else if (key === 'x') {
          event.preventDefault(); closeOverlays(); state.togglePrivacy()
        } else if (key === 'h') {
          event.preventDefault(); closeOverlays(); state.toggleHelp()
        }
        return
      }
      if (state.privacy || modalOpen || document.querySelector(':popover-open') || event.ctrlKey || event.metaKey ||
        (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))) return
      const action = actionShortcuts.find(shortcut => shortcut.key === key)?.[state.activeGame]
      if (action && view.actions.includes(action)) { event.preventDefault(); act(action) }
    }
    const up = (event: KeyboardEvent) => { if (event.key === 'Alt') setLegend(false) }
    const blur = () => setLegend(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur)
    }
  }, [view, act, modalOpen, closeOverlays])
  return legend
}

export function legendFor(mode: Parameters<typeof cardLabel>[1]) {
  return (['S', 'H', 'D', 'C'] as const).map((suit, index) => ({
    name: ['Espadas', 'Copas', 'Ouros', 'Paus'][index], label: cardLabel({ rank: 14, suit }, mode),
  }))
}
