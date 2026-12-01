import { useState, type FormEvent } from 'react'
import { ChevronDown, Code2, Files, GitBranch, TerminalSquare, X } from 'lucide-react'
import { cardLabel } from '../../engines/cards'
import { games, type Action, type GameView } from '../../store/view'
import { actionLabel } from '../actions'
import { ActionList, gameOrder, Refs, Timer, type SkinProps } from '../shared'
import { useLocale } from '../../useLocale'

const stages = {
  preflop: 'Pré-flop', flop: 'Flop', turn: 'Turn', river: 'River', showdown: 'Mão concluída',
  insurance: 'Seguro disponível', player: 'Sua vez', dealer: 'Vez da banca', settled: 'Mão concluída',
}
const terminalCommands: Record<Action, string> = {
  deal: 'npm run init', check: 'npm test', call: 'git commit', fold: 'git reset', raise: 'npm run build',
  allIn: 'npm run deploy', hit: 'npm i', stand: 'npm run stop', double: 'npm run scale --2x', split: 'git branch split',
  insurance: 'npm run coverage', decline: 'npm run skip', repeat: 'npm run replay', twice: 'npm run replay --2x',
}

export function terminalAction(input: string, view: Pick<GameView, 'actions' | 'min' | 'max'>, label: (action: Action) => string) {
  const command = input.trim().replace(/\s+/g, ' ').toLowerCase()
  const raise = command.match(/^npm run build -- (\d+)$/)
  if (raise) {
    const amount = Number(raise[1])
    return view.actions.includes('raise') && Number.isSafeInteger(amount) && amount >= view.min && amount <= view.max ?
      { action: 'raise' as const, amount } : undefined
  }
  const action = view.actions.find(option => terminalCommands[option] === command || label(option).toLowerCase() === command)
  return action ? { action, amount: undefined } : undefined
}

function highlight(line: string) {
  const parts = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|export|return|type|true|false|null|number|string|async|new)\b|\b\d+(?:\.\d+)?\b)/g)
  return parts.map((part, index) => <span key={index} className={index % 2 ? /^['"]/.test(part) ? (parts[index + 1]?.startsWith(':') ? 'syntax-key' : 'syntax-string') : /^\d/.test(part) ? 'syntax-number' : 'syntax-keyword' : ''}>{part}</span>)
}

export function Editor({ view, selectGame, mode, privacy, act, notice, workspaceName }: SkinProps) {
  const { t, quantity } = useLocale()
  const [terminal, setTerminal] = useState(false)
  const [command, setCommand] = useState('')
  const [terminalOutput, setOutput] = useState<{ action: Action; amount?: number } | 'unavailable' | null>(null)
  const isPoker = view.game === 'poker'
  const context = isPoker ? 'cash-flow' : 'reconciliation'
  const ownHands = view.rows.filter(row => row.local)
  const dealer = isPoker ? undefined : view.rows[0]
  const waiting = view.phase.startsWith(t('Aguardando'))
  let stage = view.phase
  if (mode === 'readable' && !waiting) {
    stage = view.stage ? t(stages[view.stage]) : t('Escolha a aposta')
    if (view.stage === 'player' && !view.actions.length) stage = t('Aguardando sua vez')
  }
  const cards = (row: typeof view.rows[number]) => [
    ...row.cards.map(card => cardLabel(card, mode)), ...(row.hidden ? ['[REDACTED]'] : []),
  ]
  const document = privacy ? {
    period: '2026-Q4',
    method: 'GET',
    endpoint: '/api/v1/finance/' + context,
    status: 200,
    data: view.rows.map(row => ({ department: row.label, budget: row.balance, actual: row.bet })),
  } : isPoker ? {
    revision: view.number,
    phase: view.phase,
    allocated: view.pot,
    balance: view.balance,
    references: view.board.map(card => cardLabel(card, mode)),
    participants: view.rows.map(row => ({ unit: row.label, balance: row.balance, allocated: row.bet, refs: cards(row), status: row.status })),
  } : {
    reconciliation: view.number,
    phase: view.phase,
    balance: view.balance,
    dealerHand: view.rows[0] ? {
      codes: view.rows[0].cards.map(card => cardLabel(card, mode)), hiddenCard: view.rows[0].hidden ? '[REDACTED]' : undefined, score: view.rows[0].score,
    } : null,
    playerHand: view.rows.slice(1).map(row => ({ name: row.label, codes: cards(row), score: row.score, bet: row.bet, status: row.status })),
  }
  const json = JSON.stringify(document, null, 2)
  const [firstLine, ...rest] = json.split('\n')
  const lines = ['// ' + t('Gestão financeira') + ' · ' + context + '.ts', 'export const ' + (isPoker ? 'cashFlow' : 'reconciliation') + ' = ' + firstLine, ...rest]
  if (privacy) lines.push('', 'export const createResponse = () => new Response(', '  JSON.stringify(' + (isPoker ? 'cashFlow' : 'reconciliation') + '),', '  { status: 200, headers: { "Content-Type": "application/json" } }', ')')
  const names = !privacy && mode === 'readable' ? ['poker-service', 'blackjack-engine'] : ['cash-flow-api', 'expenses-api']
  const label = (action: Action) => actionLabel(t, mode, 'editor', action, view.game)
  let output = t('Digite um comando ou use os botões acima.')
  if (terminalOutput === 'unavailable') output = t('Comando indisponível na revisão atual.')
  else if (terminalOutput) {
    output = '$ ' + label(terminalOutput.action)
    if (terminalOutput.amount !== undefined) output += ' · ' + quantity(terminalOutput.amount)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!command.trim()) return
    const entry = terminalAction(command, view, label)
    if (!entry) { setOutput('unavailable'); return }
    act(entry.action, entry.amount)
    setOutput(entry)
    setCommand('')
  }

  return <section className="editor-skin alt-skin">
    <div className="editor-toolbar"><Code2 size={19} /><span>{games[view.game].code} · {workspaceName}</span><button className="icon-btn" aria-label={t('Alternar terminal')} aria-pressed={terminal} onClick={() => setTerminal(value => !value)}><TerminalSquare size={18} /></button></div>
    <div className="editor-body">
      <aside className="editor-explorer"><h2><Files size={16} /> {t('Explorador').toUpperCase()}</h2><div className="editor-project"><ChevronDown size={14} /> <span>{workspaceName}</span></div>
        {gameOrder.map((game, index) => <div className="editor-folder" key={game}>
          <div className="editor-folder-name"><ChevronDown size={13} /> {names[index]}/</div>
          <button className={'editor-file ' + (view.game === game ? 'selected' : '')} aria-pressed={view.game === game} onClick={() => selectGame(game)}><b>TS</b> {games[game].code}</button>
        </div>)}
      </aside>
      <div className="editor-main">
        <div className="editor-file-tabs">{gameOrder.map(game => <button type="button" key={game} className={view.game === game ? 'selected' : ''} aria-pressed={view.game === game} onClick={() => selectGame(game)}><b>TS</b>{games[game].code}</button>)}</div>
        <div className="editor-breadcrumb">workspace <span>›</span> {names[Number(!isPoker)]} <span>›</span> {games[view.game].code}</div>
        {!privacy && <section className="editor-play" aria-label={t(mode === 'readable' ? 'Jogo' : 'Controle do ciclo')}>
          <div className="editor-play-head">
            <span>{stage}</span>
            <dl className="editor-totals"><div><dt>{t('Saldo')}</dt><dd>{quantity(view.balance)}</dd></div>
              <div><dt>{t(mode === 'readable' ? isPoker ? 'Pote' : 'Aposta' : 'Total alocado')}</dt><dd>{quantity(view.pot)}</dd></div></dl>
          </div>
          <div className="editor-hands">
            {ownHands.length ? ownHands.map((hand, index) => <div key={hand.id} className={hand.kind === 'active' ? 'current-hand' : ''}>
              <span>{mode === 'readable' ? ownHands.length > 1 ? t('Mão {number}', { number: index + 1 }) : t('Suas cartas') : hand.label}</span>
              <Refs cards={hand.cards} mode={mode} />{hand.score && <strong>{hand.score}</strong>}
            </div>) : <div><span>{t(mode === 'readable' ? 'Suas cartas' : 'Minha unidade')}</span><Refs cards={[]} mode={mode} /></div>}
            <div><span>{t(mode === 'readable' ? isPoker ? 'Cartas da mesa' : 'Banca' : isPoker ? 'Referências do ciclo' : 'Meta / Referência')}</span><Refs cards={view.board} mode={mode} hidden={dealer?.hidden ? '[REDACTED]' : undefined} />
              {dealer?.score && !dealer.hidden && <strong>{dealer.score}</strong>}</div>
          </div>
          <div className="editor-turn game-toolbar">
            {view.actions.length > 0 && <ActionList theme="editor" mode={mode} view={view} act={act} />}
            {!waiting && isPoker && view.stage !== 'showdown' && !view.actions.length &&
              <span>{t(mode === 'readable' ? 'Aguardando sua vez' : 'Sincronizando registros')}</span>}
          </div>
          {view.result && <p className="reaction" role="status">{view.result}</p>}
          {notice && <p className="notice" role="status">{notice}</p>}
        </section>}
        <div className="code-scroll" tabIndex={0} aria-label={t('Código do arquivo')}><pre>{lines.map((line, index) => <code className={line.startsWith('//') ? 'comment' : ''} key={index}><span className="line-number">{index + 1}</span>{highlight(line)}</code>)}</pre></div>
        {terminal && <div className="editor-terminal"><div className="terminal-title"><span>TERMINAL</span><button className="icon-btn" aria-label={t('Fechar terminal')} onClick={() => setTerminal(false)}><X size={15} /></button></div>
          {privacy ? <pre>✓ {t('exportação verificada')} · finance-api</pre> : <><pre>{output}</pre>
            <form onSubmit={submit}><label htmlFor="terminal-command">workspace $</label><input id="terminal-command" aria-label={t('Comando do terminal')} autoFocus autoComplete="off" spellCheck={false} value={command} onChange={event => setCommand(event.target.value)} /></form></>}
        </div>}
      </div>
    </div>
    <footer className="editor-footer"><span><GitBranch size={14} /> main</span><span>UTF-8</span><span>TypeScript</span>{!privacy && <Timer deadline={view.deadline} />}</footer>
  </section>
}
