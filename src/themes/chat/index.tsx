import { useState, type FormEvent } from 'react'
import { ArrowUp, Bot, CircleUser, MessageSquare, Plus } from 'lucide-react'
import { ActionList, Badge, EmptyRecord, gameOrder, Refs, sortedActions, Timer, type SkinProps } from '../shared'
import { actionLabel } from '../actions'
import { useLocale } from '../../useLocale'

const chatNames = ['Análise de Mercado', 'Auditoria de Métricas']
const coverNames = ['Relatório de Liquidez', 'Revisão de Despesas']

export function Chat({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money } = useLocale()
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const names = (privacy ? coverNames : chatNames).map(name => t(name))
  const index = view.game === 'poker' ? 0 : 1
  const prompt = t(privacy ? 'Revise o consolidado de novembro e destaque os departamentos em validação.' :
    index ? 'Compare os registros realizados com a referência da controladoria.' : 'Revise as alocações por centro de custo e organize as referências do ciclo.')
  const values = { phase: view.phase.toLowerCase(), total: money(view.pot), balance: money(view.balance) }

  function submit(event: FormEvent) {
    event.preventDefault()
    const match = sortedActions(view).find(action => actionLabel(t, mode, 'chat', action, view.game).toLowerCase() === input.trim().toLowerCase())
    if (match) { act(match); setInput(''); setFeedback('') }
    else setFeedback('Selecione uma sugestão disponível para atualizar a análise.')
  }

  return <section className="chat-skin alt-skin">
    <aside className="chat-nav"><div className="alt-brand"><Bot size={21} /> {t('Assistente')}</div>
      {!privacy && view.actions.includes('deal') && <button className="quiet-btn chat-new" onClick={() => act('deal')}><Plus size={16} /> {actionLabel(t, mode, 'chat', 'deal', view.game)}</button>}
      <p>{t('Conversas')}</p>
      {gameOrder.map((game, item) => <button key={game} className={'alt-item ' + (index === item ? 'selected' : '')} aria-pressed={index === item} onClick={() => { selectGame(game); setInput(''); setFeedback('') }}><MessageSquare size={16} />{names[item]}</button>)}
    </aside>
    <div className="chat-main">
      <div className="chat-heading"><h2>{names[index]}</h2><small>{t('Workspace financeiro')}</small></div>
      <div className="messages">
        <div className="message user-message"><CircleUser size={20} /><p>{prompt}</p></div>
        <div className="message bot-message"><div className="bot-icon"><Bot size={20} /></div><div className="message-body">
          <h3>{t('Assistente de operações')}</h3>
          <p>{t(privacy ? 'O consolidado soma {total} em despesas executadas. Comercial segue em revisão e Administrativo aguarda o próximo lançamento.' :
            view.number ? 'A fase atual é {phase}. O total registrado é {total} e o saldo disponível é {balance}.' :
            'Aguardando o primeiro registro da análise.', values)}</p>
          {!privacy && view.board.length > 0 && <div className="chat-board"><strong>{t('Referência da controladoria')}</strong><Refs cards={view.board} mode={mode} hidden={index && view.rows[0]?.hidden ? t('#OCULTO') : undefined} /></div>}
          <div className="alt-table-scroll">{view.rows.length ? <table className="alt-table">
            <thead><tr><th>{t('Registro')}</th><th>{t(privacy ? 'Executado' : 'Alocado')}</th><th>{t(privacy ? 'Orçado' : 'Índice / Referências')}</th><th>Status</th></tr></thead>
            <tbody>{view.rows.map(row => <tr key={row.id}><th>{row.label}</th><td>{money(row.bet)}</td><td>{privacy ? money(row.balance ?? 0) : <><Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} /> {row.score}</>}</td><td><Badge label={row.status} kind={row.kind} /></td></tr>)}</tbody>
          </table> : <EmptyRecord>{t('A análise ainda não possui registros.')}</EmptyRecord>}</div>
          {view.result && <p className="reaction" role="status">{view.result}</p>}
        </div></div>
      </div>
      <div className="chat-composer">
        {!privacy && <><Timer deadline={view.deadline} /><ActionList theme="chat" mode={mode} view={view} act={act} />
          {(notice || feedback) && <p className="notice" role="status">{notice || t(feedback)}</p>}</>}
        <form onSubmit={submit}><input aria-label={t('Instrução da análise')} readOnly={privacy} value={privacy ? '' : input} onChange={event => setInput(event.target.value)} placeholder={t(privacy ? 'Prévia da conversa' : 'Selecione ou digite uma sugestão…')} />
          <button type="submit" className="chat-send" disabled={privacy || !input.trim()} aria-label={t('Enviar instrução')}><ArrowUp size={19} /></button>
        </form>
      </div>
    </div>
  </section>
}
