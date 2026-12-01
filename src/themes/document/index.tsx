import { AlignCenter, AlignLeft, AlignRight, Bold, ChevronDown, FileText, Highlighter, Italic, List, ListOrdered, Printer, Redo2, Strikethrough, Underline, Undo2 } from 'lucide-react'
import { ActionList, Badge, counter, gameOrder, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

export function Document({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money } = useLocale()
  const titles = [t('Relatório Trimestral'), t(privacy ? 'Despesas Consolidadas' : 'Ata de Conciliação')]
  const index = view.game === 'poker' ? 0 : 1
  return <section className="document-skin alt-skin">
    <header className="document-top"><div className="document-icon"><FileText size={22} /></div><div><h2>{titles[index]}</h2><p>{t('Controle financeiro · Q4')}</p></div></header>
    <div className="document-tabs">{gameOrder.map((game, item) => <button className={item === index ? 'selected' : ''} key={game} aria-pressed={item === index} onClick={() => selectGame(game)}>{titles[item]}</button>)}</div>
    <div className="document-ribbon" aria-hidden="true">
      <div className="doc-tools"><Undo2 size={16} /><Redo2 size={16} /><Printer size={16} /></div>
      <div className="doc-tools"><span className="font-control">Arial <ChevronDown size={12} /></span><span className="font-size">11</span></div>
      <div className="doc-tools"><Bold size={16} /><Italic size={16} /><Underline size={16} /><Strikethrough size={16} /><Highlighter size={16} /></div>
      <div className="doc-tools"><AlignLeft size={16} /><AlignCenter size={16} /><AlignRight size={16} /></div>
      <div className="doc-tools"><List size={16} /><ListOrdered size={16} /></div>
    </div>
    <div className="document-canvas">
      <article className="paper">
        <div className="paper-overline">{t('Diretoria financeira')}</div>
        <h2>{titles[index]}</h2>
        <p className="paper-subtitle">{privacy ? t('Novembro de 2026 · Fechamento mensal') : t('Ciclo {number}', { number: counter(view.number) }) + ' · ' + view.phase}</p>
        <hr />
        <h3>{t(privacy ? 'Execução orçamentária' : index ? 'Projeção e execução' : 'Indicadores por centro de custo')}</h3>
        <p>{t(privacy ? 'O fechamento de novembro registra {total} em despesas de um orçamento previsto de {balance}.' :
          'Alocação consolidada de {total} e saldo disponível de {balance}.', { total: money(view.pot), balance: money(view.balance) })}</p>
        {!privacy && !!view.board.length && <p><strong>{t('Códigos de referência')}</strong> <Refs cards={view.board} mode={mode} /></p>}
        <div className="alt-table-scroll"><table className="alt-table">
          <thead><tr><th>{t(index ? 'Registro' : 'Centro de custo')}</th><th>{t(privacy ? 'Executado' : 'Alocação')}</th><th>{t(privacy ? 'Orçado' : index ? 'Índice de aderência' : 'Referências')}</th><th>Status</th></tr></thead>
          <tbody>{view.rows.map((row, rowIndex) => <tr key={row.id}>
            <th>{!privacy && index && rowIndex === 0 ? t('Projeção') : !privacy && index && row.local ? row.label.replace(t('Realizado'), t('Execução')) : row.label}</th>
            <td>{money(row.bet)}</td>
            <td>{privacy ? money(row.balance ?? 0) : <>{!row.hidden && row.score && <strong>{row.score.split(' / ').at(-1)} / 21 </strong>}<Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} /></>}</td>
            <td><Badge label={row.status} kind={row.kind} /></td>
          </tr>)}</tbody>
        </table></div>
        {view.result && <p className="reaction" role="status">{view.result}</p>}
        {!privacy && <><Timer deadline={view.deadline} /><ActionList theme="document" mode={mode} view={view} act={act} />{notice && <p className="notice" role="status">{notice}</p>}</>}
        <footer>{t('Diretoria financeira · Controle interno')}</footer>
      </article>
    </div>
  </section>
}
