import { useState } from 'react'
import { ArrowLeft, Flag, Inbox, Mail as MailIcon, Search } from 'lucide-react'
import { ActionList, Badge, counter, gameOrder, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

export function Mail({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money, time } = useLocale()
  const [selection, setSelection] = useState('current')
  const [query, setQuery] = useState('')
  const index = view.game === 'poker' ? 0 : 1
  const folders = [t('Caixa de entrada'), t(privacy ? 'Fechamento mensal' : 'Aprovações')]
  const subject = t(privacy ? 'Fechamento de novembro · revisão de lançamentos' : index ? 'Revisão de referências · {number}' :
    'Resumo financeiro · ciclo {number}', { number: counter(view.number) })
  const sender = t(index ? 'Controladoria' : 'Operações Financeiras')
  const current = { id: 'current', text: subject, at: 0, sender, initials: index ? 'CO' : 'OF', body: '' }
  const coverHistory = [
    { sender: 'Financeiro', initials: 'FI', subject: 'Extrato bancário de novembro', body: 'O extrato de novembro foi importado e conciliado com o razão. As diferenças de data foram classificadas no fechamento do mês.' },
    { sender: 'Controladoria', initials: 'CO', subject: 'Lançamentos pendentes de validação', body: 'O centro de custo Comercial segue em revisão. A conferência depende dos comprovantes do último lote de contratos.' },
    { sender: 'Operações', initials: 'OP', subject: 'Previsão de despesas operacionais', body: 'A previsão de dezembro já inclui os contratos de infraestrutura e as compras recorrentes. Os valores revisados constam no consolidado.' },
  ]
  const eventsAt = new Map<number, number>()
  const history = view.events.map((event, item) => {
    const sequence = (eventsAt.get(event.at) ?? 0) + 1
    eventsAt.set(event.at, sequence)
    const example = privacy ? coverHistory[item] : undefined
    return {
      id: `${event.at}:${sequence}`,
      text: example ? t(example.subject) : event.text,
      at: event.at,
      sender: example ? t(example.sender) : sender,
      initials: example?.initials ?? current.initials,
      body: example ? t(example.body) : event.text,
    }
  }).reverse()
  const emails = [current, ...history]
  const search = query.trim().toLocaleLowerCase()
  const visible = emails.filter(message => [message.text, message.sender, message.body].some(value => value.toLocaleLowerCase().includes(search)))
  const selected = visible.find(message => message.id === selection) ?? visible[0]
  const isCurrent = selected?.id === 'current'
  return <section className="mail-skin alt-skin">
    <header className="mail-top"><div><MailIcon size={21} /> {t('Correio')}</div><label><Search size={16} /><input placeholder={t('Pesquisar mensagens')} aria-label={t('Pesquisar mensagens')} value={query} onChange={event => setQuery(event.target.value)} /></label></header>
    <div className="mail-layout">
      <aside className="mail-nav"><h2>{t('Pastas')}</h2>{gameOrder.map((game, item) => {
        const Icon = item ? Flag : Inbox
        return <button className={'alt-item ' + (index === item ? 'selected' : '')} key={game} aria-pressed={index === item} onClick={() => { selectGame(game); setSelection('current'); setQuery('') }}><Icon size={17} /> {folders[item]}</button>
      })}</aside>
      <div className="mail-list"><h2>{folders[index]}</h2>
        {visible.map(message =>
          <button key={message.id} className={selected?.id === message.id ? 'selected' : ''} aria-pressed={selected?.id === message.id} onClick={() => setSelection(message.id)}>
            <strong>{message.sender}</strong><span>{message.text}</span>{message.at ?
              <time dateTime={new Date(message.at).toISOString()}>{time(message.at)}</time> : <small>{t('Mensagem atual')}</small>}
          </button>)}
        {!visible.length && <p className="mail-empty" role="status">{t('Nenhuma mensagem encontrada.')}</p>}
      </div>
      {selected ? <article className="mail-reading" key={selected.id}>
        {!isCurrent && <button type="button" className="mail-back" onClick={() => { setQuery(''); setSelection('current') }}><ArrowLeft size={14} />{t('Voltar à mensagem atual')}</button>}
        <h2>{selected.text}</h2>
        <div className="sender"><div className="avatar blue" aria-hidden="true">{selected.initials}</div><div><strong>{selected.sender}</strong><small>{t('Para Minha unidade')}</small></div>
          {!!selected.at && <time dateTime={new Date(selected.at).toISOString()}>{time(selected.at)}</time>}</div>
        {isCurrent && !privacy && <><div className="game-toolbar"><ActionList theme="mail" mode={mode} view={view} act={act} /><Timer deadline={view.deadline} /></div>{notice && <p className="notice" role="status">{notice}</p>}</>}
        <div className="mail-content"><p>{t('Olá, equipe.')}</p>
        {isCurrent ? <><p>{t(privacy ? 'Segue o fechamento de novembro para revisão antes da reunião mensal. Comercial permanece em validação. Favor confirmar os valores até as 15h.' :
          'Segue a atualização consolidada. Fase atual: {phase}. Total registrado: {total}. Saldo disponível: {balance}.',
          { phase: view.phase, total: money(view.pot), balance: money(view.balance) })}</p>
        {!privacy && !!view.board.length && <p><strong>{t('Protocolos publicados:')}</strong> <Refs cards={view.board} mode={mode} /></p>}
        <dl>{view.rows.map((row, rowIndex) => <div key={row.id}><dt>{row.label}<Badge label={row.status} kind={row.kind} /></dt>
          <dd>{privacy ? 'LAN-' + (2401 + rowIndex) + ' · ' + money(row.bet) : <><Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} /> {row.score} {row.bet ? ' · ' + money(row.bet) : ''}</>}</dd></div>)}</dl>
        {view.result && <p className="reaction" role="status">{view.result}</p>}</> : <p>{selected.body}</p>}
        <p>{t('Obrigada,')}<br />{selected.sender}</p></div>
      </article> : <div className="mail-reading mail-no-selection">{t('Limpe a busca para voltar à caixa de entrada.')}</div>}
    </div>
  </section>
}
