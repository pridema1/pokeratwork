import type { Game, GameView, Row } from '../../store/view'

const costCenters = [
  ['Finanças', 'Contas a pagar', 'FN', 'blue', 84200, 72850, 'Conciliado'],
  ['Operações', 'Compras e infraestrutura', 'OP', 'teal', 65450, 58910, 'Conciliado'],
  ['Comercial', 'Contratos e receita', 'CO', 'purple', 48300, 42180, 'Em revisão'],
  ['Planejamento', 'Orçamento e projeções', 'PL', 'amber', 38900, 34400, 'Conciliado'],
  ['Administrativo', 'Serviços corporativos', 'AD', 'slate', 27400, 20130, 'Agendado'],
] as const

export function coverView(game: Game): GameView {
  const rows: Row[] = costCenters.map(([name, detail, initials, tone, budget, actual, status], index) => ({
    id: name, label: name, detail, initials, tone, cards: [], balance: budget, bet: actual,
    status, kind: index === 2 ? 'active' : index === 4 ? 'waiting' : 'done',
  }))
  return {
    game, number: 4, phase: 'Revisão mensal', rows, board: [], balance: 264250, pot: 228470, min: 0, max: 0, call: 0,
    actions: [], result: '', deadline: null,
    events: [
      { text: 'Financeiro concluiu a importação do extrato', at: new Date(2026, 10, 30, 14, 18).getTime() },
      { text: 'Controladoria revisou os lançamentos de novembro', at: new Date(2026, 10, 30, 15, 40).getTime() },
      { text: 'Operações atualizou a previsão de despesas', at: new Date(2026, 10, 30, 16, 25).getTime() },
    ],
  }
}
export const projectNames = { poker: 'Fluxo de Caixa', blackjack: 'Despesas Consolidadas' } as const
