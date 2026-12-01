import type { Game, GameView } from './store/view'

export type Language = 'en' | 'pt'

const english: Readonly<Record<string, string>> = {
  'Exibição e preferências': 'View and preferences', Telas: 'Views', Preferências: 'Preferences',
  'Modo escuro': 'Dark mode', Idioma: 'Language', 'Renomear aplicativo': 'Rename app',
  Referências: 'References', 'Codificação das referências': 'Reference format',
  Legível: 'Readable', Discreta: 'Discreet', Corporativa: 'Corporate',
  Sessão: 'Session', Pasta: 'Folder', Compartilhar: 'Share', Atalhos: 'Shortcuts',
  'Área de trabalho': 'Workspace', Planilha: 'Spreadsheet', Editor: 'Code editor',
  Documento: 'Document', 'E-mail': 'Email', 'Legenda de referências': 'Reference key',
  Espadas: 'Spades', Copas: 'Hearts', Ouros: 'Diamonds', Paus: 'Clubs',
  'Nome do aplicativo': 'App name', Salvar: 'Save', Fechar: 'Close', Confirmar: 'Confirm',
  'Atalhos do workspace': 'Workspace shortcuts', 'Trocar visualização': 'Switch views',
  'Alternar registros': 'Switch games', 'Alternar conteúdo de proteção': 'Toggle privacy view',
  'Exibir legenda de referências': 'Show reference key', 'Segurar Alt': 'Hold Alt', Ajuda: 'Help', Tecla: 'Key',
  'A banca pede carta no 17 suave': 'Dealer hits on soft 17',
  'A configuração vale para novas conciliações solo e salas que você criar.': 'Applies to new solo rounds and rooms you create.',
  'Intervalo disponível {min}–{max}': 'Available range {min}–{max}',
  'Saldo insuficiente para registrar um valor.': 'Insufficient balance to enter an amount.',
  'Total na etapa atual': 'Total for this stage', 'Valor de alocação': 'Allocation amount',
  'Adicionar saldo': 'Add balance', 'Saldo solo': 'Solo balance', 'Créditos fictícios compartilhados entre os jogos no modo solo.': 'Play credits shared by Poker and Blackjack in solo mode.',
  'Valor em créditos': 'Amount in credits', Adicionar: 'Add',
  '{amount} créditos adicionados': '{amount} credits added',
  'Exibir exemplo de trabalho': 'Show sample workspace', 'Retomar sessão': 'Resume session',
  'Células da planilha': 'Worksheet cells', Descrição: 'Description', Total: 'Total', 'Saldo disponível': 'Available balance',
  'Comando do terminal': 'Terminal command', 'Mensagem atual': 'Current message', 'Voltar à mensagem atual': 'Back to current message',
  'Limpe a busca para voltar à caixa de entrada.': 'Clear your search to return to the inbox.',
  'Extrato bancário de novembro': 'November bank statement',
  'O extrato de novembro foi importado e conciliado com o razão. As diferenças de data foram classificadas no fechamento do mês.': 'The November statement was imported and reconciled against the ledger. Timing differences were recorded during the month-end close.',
  'Lançamentos pendentes de validação': 'Entries pending validation',
  'O centro de custo Comercial segue em revisão. A conferência depende dos comprovantes do último lote de contratos.': 'The Sales cost center is still under review. Finance is waiting for the supporting documents for the latest batch of contracts.',
  'Previsão de despesas operacionais': 'Operating expense forecast',
  'A previsão de dezembro já inclui os contratos de infraestrutura e as compras recorrentes. Os valores revisados constam no consolidado.': 'The December forecast includes infrastructure contracts and recurring purchases. The revised amounts are in the consolidated report.',
  'Próximas etapas': 'Next steps',
  'A Controladoria deve concluir a validação dos contratos de Comercial antes de enviar o fechamento para aprovação.': 'Financial Control will validate the Sales contracts before submitting the close for approval.',
  'Resuma a execução do orçamento antes da reunião de fechamento.': 'Summarize budget performance before the closing meeting.',
  'Quais áreas ainda estão em revisão?': 'Which departments are still under review?',
  'Quanto resta do orçamento?': 'How much is left in the budget?',
  'Comercial segue em revisão. Administrativo está agendado para o próximo ciclo e os demais centros foram conciliados.': 'Sales is still under review. Administration is scheduled for the next cycle, and the other cost centers have reconciled.',
  'Restam {amount} do orçamento previsto de {balance}.': '{amount} remains from the original budget of {balance}.',
  'Escolha uma das perguntas sugeridas para consultar o relatório.': 'Choose a suggested question to look up details in the report.',
  'Pergunte sobre o relatório…': 'Ask about the report…',

  'Abrir ciclo': 'Open cycle', Validar: 'Validate', 'Confirmar valor': 'Confirm amount',
  'Ampliar verba': 'Expand budget', Arquivar: 'Archive', 'Alocar saldo': 'Allocate balance',
  'Inserir linha': 'Insert row', Consolidar: 'Consolidate', Duplicar: 'Duplicate', 'Dividir célula': 'Split cell',
  'Registrar cobertura': 'Add coverage', 'Seguir sem cobertura': 'Continue without coverage',
  'Repetir valor': 'Repeat amount', 'Valor em dobro': 'Double amount', 'Abrir conciliação': 'Open reconciliation',
  'Abrir registro': 'Open entry', 'Validar linha': 'Validate row', 'Conciliar valor': 'Reconcile amount', 'Arquivar linha': 'Archive row',
  'Inserir lançamento': 'Insert entry', 'Fechar registro': 'Close entry', 'Repetir lançamento': 'Repeat entry',
  'Alocar saldo integral': 'Allocate full balance', 'Iniciar processo': 'Start process',
  'Validar alterações': 'Validate changes', 'Confirmar alteração': 'Confirm change', 'Expandir escopo': 'Expand scope',
  'Descartar alterações': 'Discard changes', 'Adicionar item': 'Add item', 'Finalizar revisão': 'Finish review',
  'Duplicar alocação': 'Duplicate allocation', 'Criar branch': 'Create branch', Reexecutar: 'Run again', 'Reexecutar em dobro': 'Run twice',
  'Iniciar análise': 'Start analysis', Continuar: 'Continue', 'Aumentar escopo': 'Expand scope', Descartar: 'Discard',
  'Usar orçamento integral': 'Use entire budget', 'Gerar mais um item': 'Generate another item', 'Aprovar versão': 'Approve version',
  'Dobrar amostra': 'Double sample', 'Separar em 2 análises': 'Split into two analyses', 'Repetir análise': 'Repeat analysis',
  'Nova revisão': 'New revision', 'Validar revisão': 'Validate review', 'Confirmar revisão': 'Confirm review',
  'Arquivar revisão': 'Archive review', 'Inserir item': 'Insert item', 'Concluir revisão': 'Complete review',
  'Dividir seção': 'Split section', 'Repetir revisão': 'Repeat revision',
  'Nova mensagem': 'New message', Concluir: 'Complete', Responder: 'Reply', 'Responder a todos': 'Reply all',
  'Prioridade alta': 'High priority', Sinalizar: 'Flag', Encaminhar: 'Forward', 'Dividir conversa': 'Split conversation',
  Reenviar: 'Resend', 'Reenviar em dobro': 'Resend twice',
  'Janela de edição': 'Editing window', 'Tempo restante da janela de edição': 'Time remaining in the editing window',
  'Nenhuma alteração registrada.': 'No changes recorded.', 'Abas do arquivo': 'Workbook tabs',

  'Saldo da unidade': 'Unit balance', 'Créditos compartilhados': 'Shared credits', 'Fase do processo': 'Process stage',
  'No ciclo atual': 'In this cycle', 'Total alocado': 'Total allocated', 'Orçamento previsto': 'Budget forecast',
  'Orçamento trimestral': 'Quarterly budget', 'Despesas registradas': 'Recorded expenses', 'Despesas acumuladas': 'Cumulative expenses',
  'Novo ciclo': 'New cycle', 'Ciclo {number}': 'Cycle {number}',
  'Orçamento_Q4.xlsx': 'Budget_Q4.xlsx', 'Despesas_Q4.xlsx': 'Expenses_Q4.xlsx',
  'Fluxo_Caixa_Q4': 'Cash_Flow_Q4', Conciliacao_21: 'Reconciliation_21', Despesas_Consolidadas: 'Consolidated_Expenses',
  'Fluxo de Caixa': 'Cash Flow', 'Despesas Consolidadas': 'Consolidated Expenses', 'Pasta de trabalho': 'Workbook',
  'Alternar ferramentas da pasta': 'Switch workbook tools', 'Página inicial': 'Home', Dados: 'Data',
  'Controle de centros de custo': 'Cost center controls', 'Filtrar atividade': 'Filter activity',
  'Selecionar primeira célula': 'Select first cell', 'Selecionar referência': 'Select reference',
  'Selecionar fórmula': 'Select formula', 'Selecionar centro de custo': 'Select cost center',
  'Selecionar saldo ou alocação': 'Select balance or allocation', 'Selecionar valor ou índice': 'Select amount or score',
  'Selecionar coluna de status': 'Select status column', 'Alternar dados': 'Switch data tools',
  'Limpar seleção': 'Clear selection', 'Alternar aba': 'Switch sheet', 'Centro de custo': 'Cost center',
  Registro: 'Entry', Alocado: 'Allocated', Índice: 'Score', Orçado: 'Budgeted', Saldo: 'Balance', Executado: 'Actual',
  'Abra um ciclo para iniciar os registros.': 'Open a cycle to add entries.',
  'Controle do ciclo': 'Cycle controls', 'Período de referência': 'Reporting period', 'Referência publicada': 'Published reference',
  Arquivos: 'Files', Editar: 'Edit', Ver: 'View', Inserir: 'Insert', Formatar: 'Format', Ferramentas: 'Tools',
  Extensões: 'Extensions', 'Padrão…': 'Default…', 'Texto normal': 'Normal text', Edição: 'Editing',
  'Guias no documento': 'Document tabs',
  'Referências do ciclo': 'Cycle references', 'Aguardando publicação': 'Awaiting publication', 'Sincronizando registros': 'Syncing entries',
  'Atividade recente': 'Recent activity', 'Alternar quantidade de eventos': 'Change the number of events shown',
  '#OCULTO': '#HIDDEN', SOMA: 'SUM', ALOCADO: 'ALLOCATED', SALDO: 'BALANCE',

  'Análise de Mercado': 'Market Analysis', 'Auditoria de Métricas': 'Metrics Audit',
  'Relatório de Liquidez': 'Liquidity Report', 'Revisão de Despesas': 'Expense Review',
  'Revise o consolidado de novembro e destaque os departamentos em validação.': 'Review the November summary and flag departments still under review.',
  'Compare os registros realizados com a referência da controladoria.': 'Compare actuals with the controller’s reference.',
  'Revise as alocações por centro de custo e organize as referências do ciclo.': 'Review cost center allocations and organize the cycle references.',
  'Selecione uma sugestão disponível para atualizar a análise.': 'Select an available suggestion to update the analysis.',
  Conversas: 'Conversations', Simulação: 'Simulation', Você: 'You', 'Dados da análise': 'Analysis data',
  'Aguardando o primeiro registro da análise.': 'Waiting for the first entry.',
  'O consolidado soma {total} em despesas executadas. Comercial segue em revisão e Administrativo aguarda o próximo lançamento.':
    'Actual expenses total {total}. Sales is still under review and Administration is waiting for the next entry.',
  'A fase atual é {phase}. O total registrado é {total} e o saldo disponível é {balance}.':
    'The current stage is {phase}. The recorded total is {total} and the available balance is {balance}.',
  'Referência da controladoria': 'Controller’s reference', 'Índice / Referências': 'Score / References',
  'A análise ainda não possui registros.': 'This analysis has no entries yet.',
  'Instrução da análise': 'Analysis instruction', 'Prévia da conversa': 'Conversation preview',
  'Selecione ou digite uma sugestão…': 'Select or type a suggestion…', 'Enviar instrução': 'Send instruction',

  'Relatório Trimestral': 'Quarterly Report', 'Ata de Conciliação': 'Reconciliation Minutes',
  'Controle financeiro · Q4': 'Financial controls · Q4', 'Diretoria financeira': 'Finance department',
  'Novembro de 2026 · Fechamento mensal': 'November 2026 · Month-end close',
  'Execução orçamentária': 'Budget performance', 'Projeção e execução': 'Forecast and actuals',
  'Indicadores por centro de custo': 'Metrics by cost center',
  'O fechamento de novembro registra {total} em despesas de um orçamento previsto de {balance}.':
    'November closed with {total} in expenses against a budget of {balance}.',
  'Alocação consolidada de {total} e saldo disponível de {balance}.': 'Total allocation of {total} and an available balance of {balance}.',
  'Códigos de referência': 'Reference codes', Alocação: 'Allocation', 'Índice de aderência': 'Performance score',
  Projeção: 'Forecast', Execução: 'Actuals', 'Diretoria financeira · Controle interno': 'Finance department · Internal controls',

  'Caixa de entrada': 'Inbox', 'Fechamento mensal': 'Month-end close', Aprovações: 'Approvals',
  'Fechamento de novembro · revisão de lançamentos': 'November close · Review of entries',
  'Revisão de referências · {number}': 'Reference review · {number}', 'Resumo financeiro · ciclo {number}': 'Financial summary · cycle {number}',
  Controladoria: 'Financial control', 'Operações Financeiras': 'Finance Operations', Correio: 'Mail',
  'Pesquisar mensagens': 'Search mail', Pastas: 'Folders', Arquivo: 'Archive', 'Atualizado agora': 'Updated just now',
  'Nenhuma mensagem encontrada.': 'No messages found.', 'Para Minha unidade': 'To My unit',
  'Olá, equipe.': 'Hi team.', 'Protocolos publicados:': 'Published references:', 'Obrigada,': 'Thank you,',
  'Segue o fechamento de novembro para revisão antes da reunião mensal. Comercial permanece em validação. Favor confirmar os valores até as 15h.':
    'Please review the November close before the monthly meeting. Sales is still under review. Confirm the figures by 3 PM.',
  'Segue a atualização consolidada. Fase atual: {phase}. Total registrado: {total}. Saldo disponível: {balance}.':
    'Here is the consolidated update. Current stage: {phase}. Recorded total: {total}. Available balance: {balance}.',

  'Relatório Trimestral · Documentos': 'Quarterly Report · Documents', 'Ata de Conciliação · Documentos': 'Reconciliation Minutes · Documents',
  'Caixa de Entrada · Correio': 'Inbox · Mail', 'Aprovações · Correio': 'Approvals · Mail',
  'Despesas Consolidadas · Documentos': 'Consolidated Expenses · Documents', 'Fechamento Mensal · Correio': 'Month-end close · Mail',

  'Explorador': 'Explorer', 'Gestão financeira': 'Financial management',
  'Comando indisponível na revisão atual.': 'Command unavailable in the current stage.',
  'Alternar terminal': 'Toggle terminal', 'Código do arquivo': 'File source', 'Fechar terminal': 'Close terminal',
  'exportação verificada': 'export verified', 'Digite um comando ou use os botões acima.': 'Type a command or use the buttons above.',
  Jogo: 'Game', Pote: 'Pot', Aposta: 'Bet', 'Suas cartas': 'Your cards', 'Cartas da mesa': 'Community cards',
  Banca: 'Dealer', 'Mão {number}': 'Hand {number}', 'Aguardando sua vez': 'Waiting for your turn',
  'Pré-flop': 'Pre-flop',
  'Mão concluída': 'Hand complete', 'Escolha a aposta': 'Choose your bet', 'Seguro disponível': 'Insurance available',
  'Sua vez': 'Your turn', 'Vez da banca': 'Dealer’s turn',
  'Nova mão': 'New hand', 'Pagar': 'Call', 'Passar': 'Check', 'Aumentar': 'Raise', 'Desistir': 'Fold',
  Apostar: 'Place bet', 'Pedir carta': 'Hit', Parar: 'Stand', 'Dobrar aposta': 'Double down',
  'Dividir mão': 'Split', 'Aceitar seguro': 'Take insurance', 'Recusar seguro': 'Decline insurance',
  'Repetir aposta': 'Repeat bet', 'Dobrar última aposta': 'Double last bet', 'Aumentar para': 'Raise to', 'Valor da aposta': 'Bet amount',

  'Pasta compartilhada': 'Shared folder', 'Sincronização ativa': 'Sync active', Reconectando: 'Reconnecting',
  'Código copiado.': 'Code copied.', 'Selecione o código para copiar.': 'Select the code to copy it.',
  'Copiar código': 'Copy code', Participantes: 'Participants', '(você)': '(you)',
  Pronto: 'Ready', Conectado: 'Connected', Ausente: 'Away',
  'A coordenação abre o ciclo quando houver dois participantes disponíveis.': 'The host opens the cycle when at least two participants are available.',
  'Abra a conciliação para registrar seu valor. A sessão começa quando todos os participantes conectados estiverem prontos.':
    'Open reconciliation to enter your amount. The session starts when every connected participant is ready.',
  'Sair da pasta': 'Leave folder', 'Abra uma sessão privada de {game} ou entre com um código de acesso.':
    'Start a private {game} session or join one using an access code.',
  'Criar pasta': 'Create folder', 'Usar código': 'Use code', 'Nome de exibição': 'Display name',
  'Código de acesso': 'Access code', 'Sincronizando…': 'Syncing…', 'Abrir pasta': 'Open folder',
  'Não foi possível abrir a pasta compartilhada.': 'Could not open the shared folder.',
  'Código indisponível ou pasta cheia.': 'The code is unavailable or the folder is full.',
  'A sessão compartilhada expirou.': 'The shared session has expired.',
  'A ação não está disponível para este registro.': 'This action is unavailable for this entry.',
  'O ciclo mudou. Atualize o registro.': 'The cycle has changed. Refresh the entry.',
  'Aguarde a coordenação e mais um participante.': 'Wait for the host and another participant.',
  'Confira o valor e o saldo disponível.': 'Check the amount and your available balance.',
  'Conexão indisponível. Aguarde a sincronização.': 'Connection unavailable. Wait for sync to complete.',
  'A sincronização demorou demais.': 'Sync timed out.',
  'Saldo insuficiente para abrir um novo ciclo.': 'Insufficient balance to open a new cycle.',
  'Servidor de salas indisponível. Inicie o serviço de colaboração.': 'Room server unavailable. Start the collaboration service.',
  'Informe um valor dentro dos limites disponíveis.': 'Enter an amount within the available range.',

  Abertura: 'Opening', 'Amostra inicial': 'Initial sample', Revisão: 'Review', Conferência: 'Verification',
  Consolidação: 'Consolidation', Aguardando: 'Waiting', 'Coordenação do ciclo': 'Cycle coordinator',
  'Seu centro de custo': 'Your cost center', Arquivado: 'Archived', Creditado: 'Credited', Consolidado: 'Consolidated',
  'Saldo alocado': 'Balance allocated', 'Em análise': 'In progress', Validado: 'Validated', 'Em revisão': 'Under review',
  'Acima do limite': 'Over limit', Favorável: 'Favorable', Divergência: 'Variance', Equivalente: 'Matched', 'Índice integral': 'Full score',
  Validação: 'Validation', Referência: 'Reference', Conciliação: 'Reconciliation',
  Realizado: 'Actual', 'Seu registro de execução': 'Your actuals entry', 'Meta / Referência': 'Target / Reference',
  Restrito: 'Restricted', Publicado: 'Published',
  'Aguardando participantes': 'Waiting for participants', 'Aguardando a coordenação': 'Waiting for the host',
  'Aguardando registros': 'Waiting for entries',
  Financeiro: 'Finance', Operações: 'Operations', Comercial: 'Sales', Planejamento: 'Planning', 'Minha unidade': 'My unit',
  Finanças: 'Finance', Administrativo: 'Administration', 'Contas a pagar': 'Accounts payable',
  'Compras e infraestrutura': 'Purchasing and infrastructure', 'Contratos e receita': 'Contracts and revenue',
  'Orçamento e projeções': 'Budget and forecasts', 'Serviços corporativos': 'Corporate services',
  Conciliado: 'Reconciled', Agendado: 'Scheduled', 'Revisão mensal': 'Monthly review',
  'Financeiro concluiu a importação do extrato': 'Finance finished importing the statement',
  'Controladoria revisou os lançamentos de novembro': 'Financial control reviewed the November entries',
  'Operações atualizou a previsão de despesas': 'Operations updated the expense forecast',
  'Sincronização de cache concluída': 'Cache sync complete',
  'Novo ciclo aberto · limites 5 / 10': 'New cycle opened · limits 5 / 10',
  'Amostra inicial publicada': 'Initial sample published', 'Revisão intermediária publicada': 'Mid-cycle review published',
  'Revisão final publicada': 'Final review published', 'Ciclo consolidado': 'Cycle consolidated',
  'Nova conciliação aberta': 'New reconciliation opened', 'A referência foi liberada para revisão': 'Reference released for review',
  'Controladoria adicionou uma referência': 'Financial control added a reference',
  'Conciliação encerrada · índice de referência': 'Reconciliation closed · reference score', 'Pasta compartilhada criada': 'Shared folder created',
  'arquivou a linha': 'archived the row', validou: 'validated', 'confirmou o valor': 'confirmed the amount',
  'ampliou a verba': 'expanded the budget', 'alocou todo o saldo': 'allocated the full balance',
  'registrou cobertura': 'added coverage', 'seguiu sem cobertura': 'continued without coverage',
  'inseriu uma referência': 'added a reference', 'consolidou o registro': 'consolidated the entry',
  'duplicou a alocação': 'doubled the allocation', 'dividiu o registro': 'split the entry',
  'Carta alta': 'High card', 'Um par': 'One pair', 'Dois pares': 'Two pair',
  Trinca: 'Three of a kind', Sequência: 'Straight', Quadra: 'Four of a kind', crédito: 'credit', cobertura: 'coverage',
}

type Values = Record<string, string | number>
export type Translate = (key: string, values?: Values) => string

function localeFor(language: Language) {
  const locale = language === 'pt' ? 'pt-BR' : 'en-US'
  const money = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 })
  const quantity = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
  const t: Translate = (key, values) => {
    const text = language === 'en' && Object.hasOwn(english, key) ? english[key] : key
    return values ? text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match)) : text
  }
  return { t, money: money.format, quantity: quantity.format, time: time.format, language }
}

export const locales = { en: localeFor('en'), pt: localeFor('pt') }

const playerEvent = /^(.*) (arquivou a linha|validou|confirmou o valor|ampliou a verba|alocou todo o saldo|registrou cobertura|seguiu sem cobertura|inseriu uma referência|consolidou o registro|duplicou a alocação|dividiu o registro)( · \d+)?$/
const dealerDone = 'Conciliação encerrada · índice de referência'
const cycleDone = 'Ciclo consolidado · '

// The room protocol still sends Portuguese display strings. Translate only known message formats.
export function localizeView(view: GameView, language: Language, shared = false): GameView {
  if (language === 'pt') return view
  const { t } = locales.en
  const unit = (name: string) => shared ? name : t(name)
  function result(text: string, game: Game) {
    if (game === 'poker') {
      return text.split(' · ').map(part => part.replace(/^(.*)( \+\d+)(?: \(([^()]*)\))?$/,
        (_, name: string, amount: string, hand?: string) => unit(name) + amount + (hand ? ' (' + t(hand) + ')' : ''))).join(' · ')
    }
    return text.split(/( · | \/ )/).map(part => t(part).replace(/^(crédito|cobertura)(?= [\d+])/, label => t(label))).join('')
  }
  function event(text: string) {
    const direct = t(text)
    if (direct !== text) return direct
    if (text.startsWith(cycleDone)) return t('Ciclo consolidado') + ' · ' + result(text.slice(cycleDone.length), 'poker')
    if (text.startsWith(dealerDone + ' ')) return t(dealerDone) + text.slice(dealerDone.length)
    return text.replace(playerEvent, (_, name: string, action: string, amount?: string) => unit(name) + ' ' + t(action) + (amount ?? ''))
  }
  return {
    ...view,
    phase: t(view.phase),
    rows: view.rows.map(row => {
      const systemRow = !shared || row.id === 'reference' || view.game === 'blackjack' && row.local
      return {
        ...row,
        label: systemRow ? t(row.label).replace(/^Realizado(?=_[B-D]$)/, t('Realizado')) : row.label,
        detail: shared && view.game === 'blackjack' && !systemRow ? row.detail : t(row.detail).replace(/^Centro de custo(?= \d+$)/, t('Centro de custo')),
        status: t(row.status),
        score: row.score === 'Restrito' ? t(row.score) : row.score,
      }
    }),
    events: view.events.map(entry => ({ ...entry, text: event(entry.text) })),
    result: result(view.result, view.game),
  }
}
