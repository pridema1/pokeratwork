import { useState, type FormEvent } from 'react'
import { ArrowUp, ChevronRight, MessageSquareText, Plus } from 'lucide-react'
import { ActionList, Badge, EmptyRecord, gameOrder, Refs, sortedActions, Timer, type SkinProps } from '../shared'
import { actionLabel } from '../actions'
import { useLocale } from '../../useLocale'
import type { Action } from '../../store/view'

const chatNames = ['Análise de Mercado', 'Auditoria de Métricas']
const coverNames = ['Relatório de Liquidez', 'Revisão de Despesas']

export function Chat({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money } = useLocale()
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [lastAction, setLastAction] = useState<Action | null>(null)
  const names = (privacy ? coverNames : chatNames).map(name => t(name))
  const index = view.game === 'poker' ? 0 : 1
  const prompt = t(privacy ? 'Revise o consolidado de novembro e destaque os departamentos em validação.' :
    index ? 'Compare os registros realizados com a referência da controladoria.' : 'Revise as alocações por centro de custo e organize as referências do ciclo.')
  const values = { phase: view.phase.toLowerCase(), total: money(view.pot), balance: money(view.balance) }
  const label = (action: Action) => actionLabel(t, mode, 'chat', action, view.game)

  function sendAction(action: Action) {
    setLastAction(action)
    setInput('')
    setFeedback('')
    act(action)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const command = input.trim().replace(/\s+/g, ' ').toLowerCase()
    const match = sortedActions(view).find(action => label(action).toLowerCase() === command)
    if (match) sendAction(match)
    else setFeedback('Selecione uma sugestão disponível para atualizar a análise.')
  }

  return <section className="chat-skin alt-skin">
    <aside className="chat-nav">
      <div className="chat-brand"><span className="chat-mark"><MessageSquareText size={18} /></span><span>Claude</span></div>
      {!privacy && view.actions.includes('deal') && <button type="button" className="chat-new" onClick={() => sendAction('deal')}><Plus size={16} /> {label('deal')}</button>}
      <nav aria-label={t('Conversas')}>
        <h2>{t('Conversas')}</h2>
        {gameOrder.map((game, item) =>
          <button type="button" key={game} aria-pressed={index === item} onClick={() => selectGame(game)}>
            <span>{names[item]}</span><ChevronRight size={13} />
          </button>)}
      </nav>
    </aside>
    <div className="chat-main">
      <header className="chat-heading">
        <h1>{names[index]}</h1>
        <span className="chat-local">{t('Simulação')}</span>
      </header>
      <div className="chat-scroll">
        <div className="chat-thread">
          <div className="chat-user"><span>{t('Você')}</span><p>{!privacy && lastAction ? label(lastAction) : prompt}</p></div>
          <article className="chat-reply">
            <h2><span className="chat-mark"><MessageSquareText size={16} /></span> Claude</h2>
            <p>{t(privacy ? 'O consolidado soma {total} em despesas executadas. Comercial segue em revisão e Administrativo aguarda o próximo lançamento.' :
              view.number ? 'A fase atual é {phase}. O total registrado é {total} e o saldo disponível é {balance}.' :
              'Aguardando o primeiro registro da análise.', values)}</p>
            {!privacy && view.board.length > 0 && <div className="chat-board">
              <strong>{t('Referência da controladoria')}</strong>
              <Refs cards={view.board} mode={mode} hidden={index && view.rows[0]?.hidden ? t('#OCULTO') : undefined} />
            </div>}
            {view.rows.length ? <details className="chat-entries" open>
              <summary><ChevronRight size={15} />{t('Dados da análise')}</summary>
              <div className="alt-table-scroll"><table className="alt-table">
                <thead><tr><th>{t('Registro')}</th><th>{t(privacy ? 'Executado' : 'Alocado')}</th><th>{t(privacy ? 'Orçado' : 'Índice / Referências')}</th><th>Status</th></tr></thead>
                <tbody>{view.rows.map(row => <tr key={row.id}>
                  <th>{row.label}</th>
                  <td>{money(row.bet)}</td>
                  <td>{privacy ? money(row.balance ?? 0) : <><Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} /> {row.score}</>}</td>
                  <td><Badge label={row.status} kind={row.kind} /></td>
                </tr>)}</tbody>
              </table></div>
            </details> : <EmptyRecord>{t('A análise ainda não possui registros.')}</EmptyRecord>}
            {view.result && <p className="reaction" role="status">{view.result}</p>}
          </article>
        </div>
      </div>
      <footer className="chat-composer">
        {!privacy && <><Timer deadline={view.deadline} /><ActionList theme="chat" mode={mode} view={view} act={sendAction} />
          {(notice || feedback) && <p className="notice" role="status">{notice || t(feedback)}</p>}</>}
        <form onSubmit={submit}><input aria-label={t('Instrução da análise')} readOnly={privacy} value={privacy ? '' : input} onChange={event => setInput(event.target.value)} placeholder={t(privacy ? 'Prévia da conversa' : 'Selecione ou digite uma sugestão…')} autoComplete="off" />
          <button type="submit" className="chat-send" disabled={privacy || !input.trim()} aria-label={t('Enviar instrução')}><ArrowUp size={19} /></button>
        </form>
      </footer>
    </div>
  </section>
}
