import type { CardMode } from '../engines/cards'
import type { Translate } from '../i18n'
import type { Theme } from '../store'
import type { Action, Game } from '../store/view'

const gameLabels: Record<Action, string> = {
  deal: 'Nova mão', check: 'Passar', call: 'Pagar', fold: 'Desistir', raise: 'Aumentar', allIn: 'All-in',
  hit: 'Pedir carta', stand: 'Parar', double: 'Dobrar aposta', split: 'Dividir mão',
  insurance: 'Aceitar seguro', decline: 'Recusar seguro', repeat: 'Repetir aposta', twice: 'Dobrar última aposta',
}

const officeLabels: Record<Action, string> = {
  deal: 'Abrir ciclo', check: 'Validar', call: 'Confirmar valor', raise: 'Ampliar verba', fold: 'Arquivar', allIn: 'Alocar saldo',
  hit: 'Inserir linha', stand: 'Consolidar', double: 'Duplicar', split: 'Dividir célula', insurance: 'Registrar cobertura',
  decline: 'Seguir sem cobertura', repeat: 'Repetir valor', twice: 'Valor em dobro',
}

const corporateLabels: Record<Theme, Partial<Record<Action, string>>> = {
  sheet: {
    deal: 'Abrir registro', check: 'Validar linha', call: 'Conciliar valor', fold: 'Arquivar linha', allIn: 'Alocar saldo integral',
    hit: 'Inserir lançamento', stand: 'Fechar registro', repeat: 'Repetir lançamento',
  },
  editor: {
    deal: 'Iniciar processo', check: 'Validar alterações', call: 'Confirmar alteração', raise: 'Expandir escopo',
    fold: 'Descartar alterações', allIn: 'Alocar saldo integral', hit: 'Adicionar item', stand: 'Finalizar revisão',
    double: 'Duplicar alocação', split: 'Criar branch', repeat: 'Reexecutar', twice: 'Reexecutar em dobro',
  },
  chat: {
    deal: 'Iniciar análise', check: 'Continuar', call: 'Continuar', raise: 'Aumentar escopo', fold: 'Descartar',
    allIn: 'Usar orçamento integral', hit: 'Gerar mais um item', stand: 'Aprovar versão',
    double: 'Dobrar amostra', split: 'Separar em 2 análises', repeat: 'Repetir análise',
  },
  document: {
    deal: 'Nova revisão', check: 'Validar revisão', call: 'Confirmar revisão', raise: 'Aumentar escopo', fold: 'Arquivar revisão',
    allIn: 'Alocar saldo integral', hit: 'Inserir item', stand: 'Concluir revisão', double: 'Duplicar alocação',
    split: 'Dividir seção', repeat: 'Repetir revisão',
  },
  mail: {
    deal: 'Nova mensagem', check: 'Concluir', call: 'Responder', fold: 'Arquivar', raise: 'Responder a todos',
    allIn: 'Prioridade alta', hit: 'Responder', stand: 'Sinalizar', double: 'Encaminhar', split: 'Dividir conversa',
    repeat: 'Reenviar', twice: 'Reenviar em dobro',
  },
}

export function actionLabel(t: Translate, mode: CardMode, theme: Theme, action: Action, game: Game) {
  if (mode === 'readable') return t(action === 'deal' && game === 'blackjack' ? 'Apostar' : gameLabels[action])
  const fallback = action === 'deal' && game === 'blackjack' ? 'Abrir conciliação' : officeLabels[action]
  return t(mode === 'corporate' ? corporateLabels[theme][action] ?? fallback : fallback)
}
