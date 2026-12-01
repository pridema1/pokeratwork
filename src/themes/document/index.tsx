import {
  AlignLeft, Bold, Check, CheckSquare, ChevronDown,
  FileText, Highlighter, Image, IndentDecrease, IndentIncrease, Italic, Link, List,
  ListOrdered, LockKeyhole, MessageSquare, Printer, Redo2, Search,
  Underline, Undo2, Video,
} from 'lucide-react'
import { ActionList, Refs, Timer, gameOrder, type SkinProps } from '../shared'
import { games } from '../../store/view'
import { useLocale } from '../../useLocale'

const menuItems = ['Arquivos', 'Editar', 'Ver', 'Inserir', 'Formatar', 'Ferramentas', 'Extensões', 'Ajuda']

export function Document({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money } = useLocale()
  const title = t(view.game === 'poker' ? 'Relatório Trimestral' : privacy ? 'Despesas Consolidadas' : 'Ata de Conciliação')
  return <section className="docs-app" aria-label={t('Documento')}>
    <header className="docs-titlebar" inert>
      <div className="docs-file">
        <span className="docs-logo"><FileText size={19} /></span>
        <span className="docs-title">{title}</span>
        <button className="docs-icon-btn" aria-label="Adicionar estrela"><span className="docs-star">☆</span></button>
      </div>
      <div className="docs-head-actions">
        <button className="docs-icon-btn" aria-label="Comentários"><MessageSquare size={21} /></button>
        <button className="docs-icon-btn" aria-label="Videochamada"><Video size={21} /><ChevronDown size={13} /></button>
        <button className="docs-share"><LockKeyhole size={15} />{t('Compartilhar')}<ChevronDown size={14} /></button>
        <button className="docs-avatar" aria-label="Perfil">J</button>
      </div>
    </header>
    <nav className="docs-menu-row" inert>
      {menuItems.map(item => <button key={item}>{t(item)}</button>)}
    </nav>
    <div className="docs-toolbar" inert>
      <button className="docs-tool-search"><Search size={17} />{t('Menus')}</button>
      <button aria-label="Desfazer"><Undo2 /></button><button aria-label="Refazer"><Redo2 /></button><button aria-label="Imprimir"><Printer /></button>
      <button aria-label="Verificar ortografia"><Check size={17} /></button><button aria-label="Pincel de formatação">▤</button>
      <span className="docs-divider" />
      <button className="docs-select docs-zoom">100%<ChevronDown /></button>
      <span className="docs-divider" />
      <button className="docs-select docs-style">{t('Texto normal')}<ChevronDown /></button>
      <span className="docs-divider" />
      <button className="docs-select docs-font">Arial<ChevronDown /></button>
      <button className="docs-small-icon" aria-label="Diminuir tamanho">−</button><button className="docs-size">11</button><button className="docs-small-icon" aria-label="Aumentar tamanho">＋</button>
      <span className="docs-divider" />
      <button aria-label="Negrito"><Bold /></button><button aria-label="Itálico"><Italic /></button><button aria-label="Sublinhado"><Underline /></button>
      <button className="docs-text-color" aria-label="Cor do texto">A</button><button aria-label="Realçar texto"><Highlighter /></button>
      <span className="docs-divider" />
      <button aria-label="Inserir link"><Link /></button><button aria-label="Adicionar comentário"><MessageSquare size={17} /></button><button aria-label="Inserir imagem"><Image /></button>
      <span className="docs-divider" />
      <button aria-label="Alinhar à esquerda"><AlignLeft /></button><button aria-label="Espaçamento entre linhas">↕</button>
      <button aria-label="Lista de verificação"><CheckSquare /></button><button aria-label="Lista com marcadores"><List /></button><button aria-label="Lista numerada"><ListOrdered /></button>
      <button aria-label="Diminuir recuo"><IndentDecrease /></button><button aria-label="Aumentar recuo"><IndentIncrease /></button>
      <button className="docs-edit-mode">✎ <span>{t('Edição')}</span><ChevronDown /></button>
      <button className="docs-collapse" aria-label="Recolher barra"><ChevronDown /></button>
    </div>
    <div className="docs-workspace">
      <nav className="docs-outline" aria-label={t('Guias no documento')}>
        <div className="docs-outline-title">{t('Guias no documento')}</div>
        {gameOrder.map((game, index) => <button
          type="button"
          key={game}
          className="docs-outline-item"
          aria-pressed={view.game === game}
          onClick={() => selectGame(game)}
        ><span><FileText size={16} />{t(privacy ? (index ? 'Despesas Consolidadas' : 'Relatório Trimestral') : games[game].short)}</span></button>)}
      </nav>
      <div className="docs-editor">
        <div className="docs-ruler-horizontal" aria-hidden="true">
          <span>3</span><span>2</span><span>1</span><i /><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span><span>15</span><span>16</span><span>17</span><span>18</span>
        </div>
        <div className="docs-stage">
          <article className="docs-page">
            {privacy ? <div className="docs-live-content docs-report">
              <div className="docs-report-kicker">{t('Diretoria financeira · Controle interno')}</div>
              <h1>{title}</h1>
              <p className="docs-report-date">{t('Novembro de 2026 · Fechamento mensal')}</p>
              <h2>{t('Execução orçamentária')}</h2>
              <p>{t('O fechamento de novembro registra {total} em despesas de um orçamento previsto de {balance}.', { total: money(view.pot), balance: money(view.balance) })}</p>
              <table aria-label={t('Indicadores por centro de custo')}>
                <thead><tr><th scope="col">{t('Centro de custo')}</th><th scope="col">{t('Orçado')}</th><th scope="col">{t('Executado')}</th></tr></thead>
                <tbody>{view.rows.map(row => <tr key={row.id}><th scope="row">{row.label}</th><td>{money(row.balance ?? 0)}</td><td>{money(row.bet)}</td></tr>)}</tbody>
                <tfoot><tr><th scope="row">{t('Total')}</th><td>{money(view.balance)}</td><td>{money(view.pot)}</td></tr></tfoot>
              </table>
              <h2>{t('Próximas etapas')}</h2>
              <p>{t('A Controladoria deve concluir a validação dos contratos de Comercial antes de enviar o fechamento para aprovação.')}</p>
            </div> : <div className="docs-live-content">
              <h1>{title}</h1>
              <p>{view.phase} · {t('Saldo')} {money(view.balance)} · {t('Total alocado')} {money(view.pot)}</p>
              {!!view.board.length && <div className="docs-row-refs">
                <strong>{t('Referências do ciclo')}</strong><Refs cards={view.board} mode={mode} />
              </div>}
              <ul>{view.rows.map(row => <li key={row.id}>
                <span>{row.label} · {money(row.bet)} · {row.status}</span>
                {(row.cards.length > 0 || row.hidden) && <div className="docs-row-refs">
                  <Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} />
                  {!row.hidden && row.score && <strong>{row.score}</strong>}
                </div>}
              </li>)}</ul>
              <div className="docs-game-actions">
                <div className="game-toolbar">
                  <Timer deadline={view.deadline} />
                  <ActionList theme="document" mode={mode} view={view} act={act} />
                </div>
                {(notice || view.result) && <p className="notice" role="status">{notice || view.result}</p>}
              </div>
            </div>}
          </article>
        </div>
      </div>
    </div>
  </section>
}
