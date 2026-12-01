import { useRef, useState, type FormEvent } from 'react'
import { ArrowUp, ChevronRight, MessageSquareText } from 'lucide-react'
import { ActionList, Refs, gameOrder, sortedActions, Timer, type SkinProps } from '../shared'
import { actionLabel } from '../actions'
import type { Action } from '../../store/view'
import { useLocale } from '../../useLocale'

export function Chat({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money } = useLocale()
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [lastAction, setLastAction] = useState<Action | null>(null)
  const [coverQuestion, setCoverQuestion] = useState<number | null>(null)
  const thread = useRef<HTMLDivElement>(null)
  const names = (privacy ? ['Relatório de Liquidez', 'Revisão de Despesas'] : ['Análise de Mercado', 'Auditoria de Métricas']).map(name => t(name))
  const index = view.game === 'poker' ? 0 : 1
  const label = (action: Action) => actionLabel(t, mode, 'chat', action, view.game)
  const coverQuestions = ['Quais áreas ainda estão em revisão?', 'Quanto resta do orçamento?'].map(question => t(question))
  const coverAnswers = [
    t('Comercial segue em revisão. Administrativo está agendado para o próximo ciclo e os demais centros foram conciliados.'),
    t('Restam {amount} do orçamento previsto de {balance}.', { amount: money(view.balance - view.pot), balance: money(view.balance) }),
  ]
  const prompt = t(privacy ? index ? 'Revise o consolidado de novembro e destaque os departamentos em validação.' :
    'Resuma a execução do orçamento antes da reunião de fechamento.' :
    index ? 'Compare os registros realizados com a referência da controladoria.' : 'Revise as alocações por centro de custo e organize as referências do ciclo.')

  function showCoverAnswer(question: number) {
    setCoverQuestion(question)
    setInput('')
    setFeedback('')
    thread.current?.scrollTo({ top: 0 })
  }

  function sendAction(action: Action) {
    setLastAction(action)
    setInput('')
    setFeedback('')
    act(action)
    thread.current?.scrollTo({ top: 0 })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const command = input.trim().replace(/\s+/g, ' ').toLowerCase()
    if (!command) return
    if (privacy) {
      const question = coverQuestions.findIndex(value => value.toLowerCase().replace(/\?$/, '') === command.replace(/\?$/, ''))
      if (question >= 0) showCoverAnswer(question)
      else setFeedback('Escolha uma das perguntas sugeridas para consultar o relatório.')
      return
    }
    const match = sortedActions(view).find(action => label(action).toLowerCase() === command)
    if (match) sendAction(match)
    else setFeedback('Selecione uma sugestão disponível para atualizar a análise.')
  }

  return <section className="claude-app" aria-label="Claude">
    <aside className="claude-sidebar">
      <div className="claude-brand-row"><MessageSquareText size={21} /><strong>Claude</strong></div>
      <nav className="claude-nav" aria-label={t('Conversas')}>
        {gameOrder.map((game, item) => <button
          type="button"
          key={game}
          aria-pressed={view.game === game}
          onClick={() => selectGame(game)}
        ><span>{names[item]}</span><ChevronRight size={14} /></button>)}
      </nav>
    </aside>
    <div className="claude-main">
      <header className="claude-header">
        <h1 className="claude-title">{names[index]}</h1>
      </header>
      <div className="claude-scroll" ref={thread}>
        <div className="claude-thread">
          <p className="claude-user-message">{coverQuestion !== null ? coverQuestions[coverQuestion] : lastAction ? label(lastAction) : prompt}</p>
          <article className="claude-answer">
            <h2>Claude</h2>
            <p>{privacy ? coverQuestion === null ? t('O consolidado soma {total} em despesas executadas. Comercial segue em revisão e Administrativo aguarda o próximo lançamento.', { total: money(view.pot) }) : coverAnswers[coverQuestion] :
              t(view.number ? 'A fase atual é {phase}. O total registrado é {total} e o saldo disponível é {balance}.' :
                'Aguardando o primeiro registro da análise.', { phase: view.phase.toLowerCase(), total: money(view.pot), balance: money(view.balance) })}</p>
            {!privacy && !!view.board.length && <div className="claude-row-refs">
              <strong>{t('Referências do ciclo')}</strong><Refs cards={view.board} mode={mode} />
            </div>}
            {!!view.rows.length && <details className="claude-entries" open>
              <summary>{t('Dados da análise')}</summary>
              <ul>{view.rows.map(row => <li className="claude-live-row" key={row.id}>
                <strong>{row.label}</strong><span>{money(row.bet)} · {row.status}</span>
                {!privacy && (row.cards.length > 0 || row.hidden) && <div className="claude-row-refs">
                  <Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} />
                  {!row.hidden && row.score && <strong>{row.score}</strong>}
                </div>}
              </li>)}</ul>
            </details>}
            {view.result && <p className="reaction" role="status">{view.result}</p>}
          </article>
        </div>
      </div>
      <footer className="claude-footer">
        {privacy ? <div className="claude-game-actions action-list game-toolbar">
          {coverQuestions.map((question, item) => <button type="button" className="quiet-btn" key={question} onClick={() => showCoverAnswer(item)}>{question}</button>)}
        </div> : <div className="claude-game-actions game-toolbar">
          <Timer deadline={view.deadline} />
          <ActionList theme="chat" mode={mode} view={view} act={sendAction} />
        </div>}
        {(notice || feedback) && <p className="claude-feedback" role="status">{notice || t(feedback)}</p>}
        <form className="claude-composer" onSubmit={submit}>
          <input className="claude-placeholder" aria-label={t('Instrução da análise')} value={input}
            onChange={event => { setInput(event.target.value); setFeedback('') }}
            placeholder={t(privacy ? 'Pergunte sobre o relatório…' : 'Selecione ou digite uma sugestão…')} autoComplete="off" />
          <button type="submit" className="claude-send" disabled={!input.trim()} aria-label={t('Enviar instrução')}><ArrowUp size={18} /></button>
        </form>
      </footer>
    </div>
  </section>
}
