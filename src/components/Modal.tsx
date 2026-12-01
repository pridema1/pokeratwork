import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useLocale } from '../useLocale'

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const { t } = useLocale()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} className="modal" aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
    }}>
    <header><h2 id="dialog-title">{title}</h2><button type="button" className="icon-btn" aria-label={t('Fechar')} onClick={close}><X size={20} /></button></header>
    {children}
  </dialog>
}
