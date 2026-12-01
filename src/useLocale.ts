import { locales } from './i18n'
import { useWorkspace } from './store'

export function useLocale() {
  return locales[useWorkspace(state => state.language)]
}
