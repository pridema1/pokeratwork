import { useState, type KeyboardEvent } from 'react'
import {
  AlignCenter, AlignLeft, AlignRight, Bold, ChartNoAxesColumn, ChevronDown,
  Filter, Grid2X2, Italic, Link, LockKeyhole, MessageSquare, Paintbrush,
  Printer, Redo2, Search, Sigma, Star, Strikethrough, Undo2, Video,
} from 'lucide-react'
import { ActionList, GameTabs, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

const columns = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))
const rowCount = 32
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const
const menuItems = ['Arquivos', 'Editar', 'Ver', 'Inserir', 'Formatar', 'Dados', 'Ferramentas', 'Extensões', 'Ajuda']

export function Sheet({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { money, t } = useLocale()
  const [activeCell, setActiveCell] = useState('A1')
  const activeRow = Number(activeCell.slice(1))
  const activeColumn = activeCell[0]
  const lastDataRow = view.rows.length + 1
  const summaryRow = lastDataRow + 2
  const title = t(view.game === 'poker' ? 'Orçamento_Q4.xlsx' : 'Despesas_Q4.xlsx')

  function moveSelection(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || !Object.hasOwn(directions, event.key)) return
    const [columnStep, rowStep] = directions[event.key as keyof typeof directions]
    const columnIndex = Math.max(0, Math.min(columns.length - 1, columns.indexOf(activeColumn) + columnStep))
    const nextRow = Math.max(1, Math.min(rowCount, activeRow + rowStep))
    event.preventDefault()
    const next = event.currentTarget.querySelector<HTMLButtonElement>(`[data-cell="${columns[columnIndex]}${nextRow}"]`)
    next?.focus()
    next?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function cellValue(rowNumber: number, columnNumber: number) {
    const headings = privacy ? ['Centro de custo', 'Orçado', 'Executado', 'Descrição', 'Status'] : view.game === 'poker' ?
      ['Centro de custo', 'Saldo', 'Alocado', 'Referências', 'Status'] :
      ['Registro', 'Alocado', 'Ref. 1', 'Ref. 2', 'Ref. 3', 'Ref. 4', 'Ref. 5+', 'Índice', 'Status']
    if (rowNumber === 1) return headings[columnNumber] && <strong>{t(headings[columnNumber])}</strong>
    if (rowNumber === summaryRow) {
      if (columnNumber === 0) return <strong>{t(privacy ? 'Total' : view.game === 'poker' ? 'Total alocado' : 'Saldo disponível')}</strong>
      if (columnNumber === 1) return money(privacy || view.game === 'blackjack' ? view.balance : view.pot)
      if (privacy && columnNumber === 2) return money(view.pot)
    }
    if (!privacy && view.game === 'poker' && rowNumber === summaryRow + 1) {
      if (columnNumber === 0) return <strong>{t('Referências do ciclo')}</strong>
      if (columnNumber === 1) return <Refs cards={view.board} mode={mode} />
    }
    const row = view.rows[rowNumber - 2]
    if (!row) return null
    if (view.game === 'poker' || privacy) {
      if (columnNumber === 0) return <strong>{row.label}</strong>
      if (columnNumber === 1) return row.balance === null ? '—' : money(row.balance)
      if (columnNumber === 2) return row.bet ? money(row.bet) : '—'
      if (columnNumber === 3) return privacy ? row.detail : <Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} />
      if (columnNumber === 4) return <span className={'gs-status ' + row.kind}>{row.status}</span>
      return null
    }
    if (columnNumber === 0) return <strong>{row.label}</strong>
    if (columnNumber === 1) return row.bet ? money(row.bet) : '—'
    if (columnNumber >= 2 && columnNumber < 7) return <Refs cards={row.cards.slice(columnNumber - 2, columnNumber === 6 ? undefined : columnNumber - 1)} mode={mode} hidden={row.hidden && columnNumber === 3 ? t('#OCULTO') : undefined} />
    if (columnNumber === 7) return row.score ?? '—'
    if (columnNumber === 8) return <span className={'gs-status ' + row.kind}>{row.status}</span>
    return null
  }
  return <section className="gs-app" aria-label={t('Planilha')}>
    <header className="gs-titlebar" inert>
      <div className="gs-file">
        <span className="gs-logo"><Grid2X2 size={18} /></span>
        <span className="gs-title">{title}</span>
        <button className="gs-icon-btn" aria-label="Adicionar estrela"><Star size={18} /></button>
        <button className="gs-icon-btn gs-cloud" aria-label="Status salvo"><span>✓</span></button>
      </div>
      <div className="gs-head-actions">
        <button className="gs-icon-btn" aria-label="Comentários"><MessageSquare size={21} /></button>
        <button className="gs-icon-btn" aria-label="Videochamada"><Video size={21} /><ChevronDown size={13} /></button>
        <button className="gs-share"><LockKeyhole size={16} />{t('Compartilhar')}<ChevronDown size={14} /></button>
        <button className="gs-avatar" aria-label="Perfil">J</button>
      </div>
    </header>
    <nav className="gs-menu-row" inert>
      {menuItems.map(item => <button key={item}>{t(item)}</button>)}
    </nav>
    <div className="gs-toolbar" inert>
      <button className="gs-search"><Search size={17} />{t('Menus')}</button>
      <i />
      <button aria-label="Desfazer"><Undo2 /></button><button aria-label="Refazer"><Redo2 /></button>
      <button aria-label="Imprimir"><Printer /></button><button aria-label="Pincel de formatação"><Paintbrush /></button>
      <i />
      <button className="gs-select">100%<ChevronDown /></button><i />
      <button className="gs-format">R$</button><button>%</button><button className="gs-format">.0<sup>−</sup></button><button className="gs-format">.0<sup>+</sup></button><button className="gs-format">123</button>
      <i />
      <button className="gs-select gs-style">{t('Padrão…')}<ChevronDown /></button><i />
      <button aria-label="Diminuir fonte">−</button><button className="gs-font-size">10</button><button aria-label="Aumentar fonte">＋</button>
      <i />
      <button aria-label="Negrito"><Bold /></button><button aria-label="Itálico"><Italic /></button><button aria-label="Tachado"><Strikethrough /></button>
      <button className="gs-underlined">A</button><button aria-label="Cor de preenchimento">▰</button>
      <i />
      <button aria-label="Bordas"><Grid2X2 /></button><button aria-label="Mesclar células">◫</button>
      <i />
      <button aria-label="Alinhar à esquerda"><AlignLeft /></button><button aria-label="Alinhar ao centro"><AlignCenter /></button><button aria-label="Alinhar à direita"><AlignRight /></button>
      <button aria-label="Inserir link"><Link /></button><button aria-label="Inserir gráfico"><ChartNoAxesColumn /></button><button aria-label="Criar filtro"><Filter /></button>
      <button aria-label="Funções"><Sigma /></button>
      <button className="gs-collapse" aria-label="Recolher barra"><ChevronDown /></button>
    </div>
    <div className="gs-game-actions" hidden={privacy}>
      <div className="game-toolbar">
        <Timer deadline={view.deadline} />
        <ActionList theme="sheet" mode={mode} view={view} act={act} />
        {!view.actions.length && <span className="muted">{view.phase}</span>}
      </div>
      {(notice || view.result) && <p className="notice" role="status">{notice || view.result}</p>}
    </div>
    <div className="gs-formula">
      <span className="gs-name-box">{activeCell}</span>
      <span className="gs-fx">ƒx</span>
      <div className="gs-formula-input">{privacy && activeRow === summaryRow && (activeColumn === 'B' || activeColumn === 'C') ?
        `=${t('SOMA')}(${activeColumn}2:${activeColumn}${lastDataRow})` : cellValue(activeRow, columns.indexOf(activeColumn))}</div>
    </div>
    <div className="gs-sheet-area">
      <div className="gs-grid-scroll">
        <div className="gs-grid" role="grid" aria-label={t('Células da planilha')} onKeyDown={moveSelection}>
          <div className="gs-grid-row" role="row">
            <div className="gs-corner" role="columnheader" />
            {columns.map(column => <div role="columnheader" key={column} className={'gs-column-head' + (column === activeColumn ? ' gs-axis-selected' : '')}>{column}</div>)}
          </div>
          {Array.from({ length: rowCount }, (_, rowIndex) => {
            const row = rowIndex + 1
            return <div className="gs-grid-row" role="row" key={row}>
              <div className={'gs-row-head' + (row === activeRow ? ' gs-axis-selected' : '')} role="rowheader">{row}</div>
              {columns.map((column, columnIndex) => <button
                type="button"
                key={column}
                role="gridcell"
                data-cell={column + row}
                title={column + row}
                tabIndex={activeCell === column + row ? 0 : -1}
                aria-selected={activeCell === column + row}
                onFocus={() => setActiveCell(column + row)}
                className={'gs-cell' + (activeCell === column + row ? ' gs-active-cell' : '')}
              >{cellValue(row, columnIndex)}</button>)}
            </div>
          })}
        </div>
      </div>
    </div>
    <footer className="gs-sheet-tabs">
      <GameTabs view={view} selectGame={selectGame} privacy={privacy} />
    </footer>
  </section>
}
