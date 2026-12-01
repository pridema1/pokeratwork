import { useState } from 'react'
import { Activity as ActivityIcon, AlignLeft, Bold, ChevronDown, Clipboard, Database, FileSpreadsheet, Grid2X2, Italic, ListFilter, MoreHorizontal, Plus, Redo2, Table2, Underline, Undo2, Wallet, X } from 'lucide-react'
import { games } from '../../store/view'
import { projectNames } from '../../components/stealth/cover'
import { ActionList, Activity, Avatar, Badge, counter, EmptyRecord, GameTabs, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

export function Sheet({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money, language } = useLocale()
  const [cell, setCell] = useState('')
  const [activityFilter, setActivityFilter] = useState(false)
  const [showTools, setShowTools] = useState(false)
  const blackjack = view.game === 'blackjack' && !privacy
  const rowNumber = Math.max(0, view.rows.findIndex(row => row.local)) + 2
  const referenceColumn = blackjack ? 'H' : 'D'
  const activeCell = cell || (view.rows.length ? referenceColumn + rowNumber : 'A1')
  const selectedRow = view.rows[Number(activeCell.slice(1)) - 2]
  const selectedColumn = activeCell[0]
  const selectedNumber = activeCell.slice(1)
  let formula = selectedRow?.label ?? (blackjack ? '=SOMA(B2:B6)' : '=SOMA(C2:C6)')
  if (selectedRow && selectedColumn === referenceColumn) {
    formula = blackjack ? selectedRow.hidden ? '#OCULTO' : '=SOMA(C' + selectedNumber + ':G' + selectedNumber + ')' : '=CONCAT(REF_' + selectedNumber + ')'
  } else if (selectedRow && selectedColumn === 'B') {
    formula = blackjack ? '=ALOCADO(' + selectedNumber + ')' : '=SALDO(' + selectedNumber + ')'
  } else if (selectedRow && !blackjack && selectedColumn === 'C') {
    formula = '=SOMA(C2:C' + selectedNumber + ')'
  }
  const displayFormula = t(formula).replace(/^=([A-Z]+)\(/, (_, keyword: string) => '=' + t(keyword) + '(')
  const labels = blackjack ? ['Registro', 'Alocado', 'Ref. 1', 'Ref. 2', 'Ref. 3', 'Ref. 4', 'Ref. 5+', 'Índice', 'Status'] :
    ['Centro de custo', privacy ? 'Orçado' : 'Saldo', privacy ? 'Executado' : 'Alocado', 'Referências', 'Status']
  const selectedTools = showTools ? 'Dados' : 'Página inicial'
  const portfolio = privacy ? projectNames[view.game] : games[view.game].short
  const localHands = blackjack ? view.rows.filter(row => row.local) : []

  return <div className="sheet-page">
    <div className="metrics">
      {[
        { icon: Wallet, tone: 'blue', name: privacy ? 'Orçamento previsto' : 'Saldo da unidade', value: money(view.balance), meta: privacy ? 'Orçamento trimestral' : 'Créditos compartilhados' },
        { icon: Database, tone: 'teal', name: privacy ? 'Despesas registradas' : 'Total alocado', value: money(view.pot), meta: privacy ? 'Despesas acumuladas' : 'No ciclo atual' },
        { icon: LayersMetric, tone: 'purple', name: 'Fase do processo', value: view.phase, meta: view.number ? t('Ciclo {number}', { number: counter(view.number) }) : t('Novo ciclo') },
      ].map(item => <div className="metric-card" key={item.name}>
        <div className={'metric-icon ' + item.tone}><item.icon size={20} strokeWidth={1.8} /></div>
        <div className="metric-copy"><p>{t(item.name)}</p><strong>{item.value}</strong><small>{t(item.meta)}</small></div>
      </div>)}
    </div>

    <div className="sheet-layout">
      <section className="sheet-window" aria-label={t(portfolio)}>
        <div className="sheet-caption">
          <div className="caption-icon"><FileSpreadsheet size={17} /></div>
          <div><h2>{t(view.game === 'blackjack' ? 'Despesas_Q4.xlsx' : 'Orçamento_Q4.xlsx')}</h2><p>{t('Pasta de trabalho')}</p></div>
          <button className="icon-btn caption-more" type="button" aria-label={t('Alternar ferramentas da pasta')} onClick={() => setShowTools(value => !value)}><MoreHorizontal size={20} /></button>
        </div>
        <div className="ribbon-tabs"><button className={selectedTools === 'Página inicial' ? 'selected' : ''} onClick={() => setShowTools(false)}>{t('Página inicial')}</button><button className={showTools ? 'selected' : ''} onClick={() => setShowTools(true)}>{t('Dados')}</button></div>
        <div className="ribbon">
          {showTools ? <><button title={t('Controle de centros de custo')} onClick={() => setCell('A1')}><Table2 size={16} /></button><button title={t('Filtrar atividade')} onClick={() => setActivityFilter(value => !value)}><ListFilter size={17} /></button>
            {!privacy && <ActionList theme="sheet" mode={mode} view={view} act={act} className="ribbon-actions" />}</> :
            <><div><button title={t('Selecionar primeira célula')} onClick={() => setCell('A1')}><Undo2 size={16} /></button><button title={t('Selecionar referência')} onClick={() => setCell(referenceColumn + rowNumber)}><Redo2 size={16} /></button></div>
            <div><button title={t('Selecionar fórmula')} onClick={() => setCell('C' + rowNumber)}><Clipboard size={16} /></button></div>
            <div><span className="font-control">Inter <ChevronDown size={12} /></span><span className="font-size">11</span></div>
            <div><button title={t('Selecionar centro de custo')} onClick={() => setCell('A' + rowNumber)}><Bold size={15} /></button><button title={t('Selecionar saldo ou alocação')} onClick={() => setCell('B' + rowNumber)}><Italic size={15} /></button><button title={t('Selecionar valor ou índice')} onClick={() => setCell((blackjack ? 'H' : 'C') + rowNumber)}><Underline size={15} /></button></div>
            <div><button title={t('Selecionar coluna de status')} onClick={() => setCell((blackjack ? 'I' : 'E') + rowNumber)}><AlignLeft size={16} /></button><button title={t('Alternar dados')} onClick={() => setShowTools(true)}><Grid2X2 size={15} /></button></div></>}
        </div>
        <div className="formula"><span className="cell-name">{activeCell}<ChevronDown size={11} /></span><span className="fx">ƒx</span><code>{displayFormula}</code>{cell && <button className="icon-btn" aria-label={t('Limpar seleção')} onClick={() => setCell('')}><X size={14} /></button>}</div>
        <div className="spreadsheet-scroll">
          <table className={'work-grid' + (blackjack ? ' blackjack-grid' : '')}>
            <colgroup><col className="col-gutter" /><col className="col-name" /><col className="col-num" />
              {blackjack ? <><col className="col-single-ref" span={5} /><col className="col-score" /></> : <><col className="col-num" /><col className="col-ref" /></>}
              <col /></colgroup>
            <thead><tr className="col-letters"><th><span className="corner" /></th>{labels.map((_, index) => {
              const letter = String.fromCharCode(65 + index)
              return <th key={letter} className={activeCell.startsWith(letter) ? 'selected-axis' : ''}>{letter}</th>
            })}</tr>
              <tr className="field-head"><th className="rownum">1</th>{labels.map(label => <th key={label} scope="col">{t(label)}</th>)}</tr>
            </thead>
            <tbody>
              {view.rows.map((row, index) => {
                const number = index + 2
                const name = <div className="row-name"><Avatar row={row} /><span><strong>{row.label}</strong><small>{row.detail}</small></span></div>
                const bet = row.bet ? money(row.bet) : '—'
                const status = <Badge label={row.status} kind={row.kind} />
                const contents = blackjack ? [
                  name, bet, ...Array.from({ length: 5 }, (_, slot) =>
                    <Refs cards={row.cards.slice(slot, slot === 4 ? undefined : slot + 1)} mode={mode} hidden={row.hidden && slot === 1 ? t('#OCULTO') : undefined} />),
                  row.score ?? '—', status,
                ] : [
                  name,
                  row.balance === null ? '—' : money(row.balance),
                  bet,
                  privacy ? 'LAN-' + String(2401 + index) : <Refs cards={row.cards} mode={mode} hidden={row.hidden ? '•••' : undefined} />,
                  status,
                ]
                return <tr key={row.id} className={row.local ? 'local-row' : ''}><th scope="row" className={'rownum ' + (Number(activeCell.slice(1)) === number ? 'selected-axis' : '')}>{number}</th>
                  {contents.map((content, column) => {
                    const address = String.fromCharCode(65 + column) + number
                    return <td key={address} className={activeCell === address ? 'selected-cell' : ''}><button className="cell-content" type="button" aria-label={address + ' · ' + t(labels[column]) + ' · ' + row.label} onClick={() => setCell(address)}>{content}</button></td>
                  })}
                </tr>
              })}
              {!view.rows.length && <tr><th className="rownum">2</th><td colSpan={labels.length}><EmptyRecord>{!view.actions.length ? view.phase : t('Abra um ciclo para iniciar os registros.')}</EmptyRecord></td></tr>}
              {Array.from({ length: view.rows.length ? 2 : 3 }, (_, index) => <tr className="blank-row" key={index}><th className="rownum">{view.rows.length + index + 2 + Number(!view.rows.length)}</th>{labels.map(label => <td key={label} />)}</tr>)}
            </tbody>
          </table>
        </div>
        <footer className="sheet-foot"><button className="icon-btn" aria-label={t('Alternar aba')} onClick={() => selectGame(view.game === 'poker' ? 'blackjack' : 'poker')}><Plus size={17} /></button>
          <GameTabs view={view} selectGame={selectGame} privacy={privacy} /><span className="sheet-zoom">100%</span>
        </footer>
      </section>

      <aside className="sheet-side">
        <section className="side-card cycle-card">
          <div className="side-head"><div className="side-icon"><Table2 size={17} /></div><h2>{t('Controle do ciclo')}</h2><span className="cycle-num">{counter(view.number)}</span></div>
          <div className="cycle-body">
            <div className="context-label">{t(privacy ? 'Período de referência' : blackjack ? 'Referência publicada' : 'Referências do ciclo')}</div>
            {privacy ? <code className="context-box">{language === 'pt' ? '01/11/2026 – 30/11/2026' : 'Nov 1–30, 2026'}</code> : <div className="context-box">
              {view.board.length ? <Refs cards={view.board} mode={mode} hidden={blackjack && view.rows[0]?.hidden ? t('#OCULTO') : undefined} /> : <span className="muted">{t('Aguardando publicação')}</span>}
            </div>}
            {!!localHands.length && <dl className="hand-summary">{localHands.map(row => <div key={row.id}><dt>{row.label}</dt><dd>{row.score}</dd></div>)}</dl>}
            {view.result && <p className="reaction" role="status">{view.result}</p>}
            {!privacy && <>
              <Timer deadline={view.deadline} />
              <ActionList theme="sheet" mode={mode} view={view} act={act} />
              {!view.actions.length && <span className="pending"><span /> {view.phase.startsWith(t('Aguardando')) ? view.phase : t('Sincronizando registros')}</span>}
              {notice && <p className="notice" role="status">{notice}</p>}
            </>}
          </div>
        </section>
        <section className="side-card">
          <div className="side-head"><div className="side-icon"><ActivityIcon size={17} /></div><h2>{t('Atividade recente')}</h2>
            <button className={'icon-btn side-more ' + (activityFilter ? 'active-filter' : '')} aria-label={t('Alternar quantidade de eventos')} aria-pressed={activityFilter} onClick={() => setActivityFilter(value => !value)}><ListFilter size={17} /></button></div>
          <Activity events={view.events} limit={activityFilter ? 8 : 3} />
        </section>
      </aside>
    </div>
  </div>
}

function LayersMetric({ size, strokeWidth }: { size: number; strokeWidth: number }) {
  return <Table2 size={size} strokeWidth={strokeWidth} />
}
