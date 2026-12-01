import { useState } from 'react'
import { Archive, Flag, Inbox, Mail as MailIcon, Search } from 'lucide-react'
import { ActionList, Badge, counter, gameOrder, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

export function Mail({ view, selectGame, mode, privacy, act, notice }: SkinProps) {
  const { t, money, time } = useLocale()
  const [selection, setSelection] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const index = view.game === 'poker' ? 0 : 1
  const folders = [t('Caixa de entrada'), t(privacy ? 'Fechamento mensal' : 'Aprovações')]
  const subject = t(privacy ? 'Fechamento de novembro · revisão de lançamentos' : index ? 'Revisão de referências · {number}' :
    'Resumo financeiro · ciclo {number}', { number: counter(view.number) })
  const sender = t(index ? 'Controladoria' : 'Operações Financeiras')
  const emails = [{ text: subject, at: 0 }, ...view.events.slice().reverse()]
  const selected = emails[selection ?? 0] ?? emails[0]
  return <section className="mail-skin alt-skin">
    <header className="mail-top"><div><MailIcon size={21} /> {t('Correio')}</div><label><Search size={16} /><input placeholder={t('Pesquisar mensagens')} aria-label={t('Pesquisar mensagens')} value={query} onChange={event => setQuery(event.target.value)} /></label></header>
    <div className="mail-layout">
      <aside className="mail-nav"><h2>{t('Pastas')}</h2>{gameOrder.map((game, item) => {
        const Icon = item ? Flag : Inbox
        return <button className={'alt-item ' + (index === item ? 'selected' : '')} key={game} aria-pressed={index === item} onClick={() => { selectGame(game); setSelection(null); setQuery('') }}><Icon size={17} /> {folders[item]}</button>
      })}<p className="mail-archive"><Archive size={16} /> {t('Arquivo')}</p></aside>
      <div className="mail-list"><h2>{folders[index]}</h2>
        {emails.map((message, item) => ({ message, item })).filter(({ message }) => message.text.toLowerCase().includes(query.toLowerCase())).map(({ message, item }) =>
          <button key={item} className={(selection ?? 0) === item ? 'selected' : ''} onClick={() => setSelection(item)}>
            <strong>{sender}</strong><span>{message.text}</span><time>{message.at ? time(message.at) : t('Atualizado agora')}</time>
          </button>)}
        {query && !emails.some(email => email.text.toLowerCase().includes(query.toLowerCase())) && <p className="mail-empty">{t('Nenhuma mensagem encontrada.')}</p>}
      </div>
      <article className="mail-reading">
        <h2>{selected.text}</h2>
        <div className="sender"><div className="avatar blue">CF</div><div><strong>{sender}</strong><small>{t('Para Minha unidade')}</small></div></div>
        {!privacy && <><ActionList theme="mail" mode={mode} view={view} act={act} /><Timer deadline={view.deadline} />{notice && <p className="notice" role="status">{notice}</p>}</>}
        <div className="mail-content"><p>{t('Olá, equipe.')}</p>
        <p>{t(privacy ? 'Segue o fechamento de novembro para revisão antes da reunião mensal. Comercial permanece em validação. Favor confirmar os valores até as 15h.' :
          'Segue a atualização consolidada. Fase atual: {phase}. Total registrado: {total}. Saldo disponível: {balance}.',
          { phase: view.phase, total: money(view.pot), balance: money(view.balance) })}</p>
        {!privacy && !!view.board.length && <p><strong>{t('Protocolos publicados:')}</strong> <Refs cards={view.board} mode={mode} /></p>}
        <dl>{view.rows.map((row, rowIndex) => <div key={row.id}><dt>{row.label}<Badge label={row.status} kind={row.kind} /></dt>
          <dd>{privacy ? 'LAN-' + (2401 + rowIndex) + ' · ' + money(row.bet) : <><Refs cards={row.cards} mode={mode} hidden={row.hidden ? t('#OCULTO') : undefined} /> {row.score} {row.bet ? ' · ' + money(row.bet) : ''}</>}</dd></div>)}</dl>
        {view.result && <p className="reaction" role="status">{view.result}</p>}
        <p>{t('Obrigada,')}<br />{sender}</p></div>
      </article>
    </div>
  </section>
}
