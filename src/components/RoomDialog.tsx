import { useState, type FormEvent } from 'react'
import { Copy, FolderOpen, LogOut, Users } from 'lucide-react'
import { useWorkspace } from '../store'
import { games } from '../store/view'
import { Modal } from './Modal'
import { useLocale } from '../useLocale'

export function RoomDialog() {
  const { t } = useLocale()
  const { room, connected, activeGame, roomBusy, roomError, openRoom, leaveRoom, showRooms } = useWorkspace()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [copied, setCopied] = useState('')
  const close = () => showRooms(false)

  function submit(event: FormEvent) {
    event.preventDefault()
    openRoom(name, joining ? code.trim() : undefined)
  }

  return <Modal title={t('Pasta compartilhada')} close={close}>
    {room ? <>
      <p className="modal-description">{t(games[room.game].short)} · {t(connected ? 'Sincronização ativa' : 'Reconectando')}</p>
      <div className="room-code"><code>{room.code}</code><button className="quiet-btn" onClick={async () => {
        try { await navigator.clipboard.writeText(room.code); setCopied('Código copiado.') }
        catch { setCopied('Selecione o código para copiar.') }
      }}><Copy size={15} /> {t('Copiar código')}</button></div>
      {copied && <p role="status" className="modal-description">{t(copied)}</p>}
      <h3 className="room-members"><Users size={17} /> {t('Participantes')}</h3>
      <ul className="members">{room.members.map(member => <li key={member.id}><span>{member.name}{member.id === room.self ? ' ' + t('(você)') : ''}</span>
        <small>{t(member.ready ? 'Pronto' : member.online ? 'Conectado' : 'Ausente')}</small></li>)}</ul>
      {!room.running && <p className="modal-description">{t(room.game === 'poker' ? 'A coordenação abre o ciclo quando houver dois participantes disponíveis.' :
        'Abra a conciliação para registrar seu valor. A sessão começa quando todos os participantes conectados estiverem prontos.')}</p>}
      <button className="quiet-btn" onClick={() => { leaveRoom(); close() }}><LogOut size={16} /> {t('Sair da pasta')}</button>
    </> : <>
      <p className="modal-description">{t('Abra uma sessão privada de {game} ou entre com um código de acesso.', { game: t(games[activeGame].short).toLowerCase() })}</p>
      <div className="room-toggle"><button className={!joining ? 'selected' : ''} aria-pressed={!joining} onClick={() => setJoining(false)}>{t('Criar pasta')}</button>
        <button className={joining ? 'selected' : ''} aria-pressed={joining} onClick={() => setJoining(true)}>{t('Usar código')}</button></div>
      <form className="modal-form" onSubmit={submit}>
        <label>{t('Nome de exibição')}<input autoComplete="nickname" value={name} onChange={event => setName(event.target.value)} maxLength={32} required /></label>
        {joining && <label>{t('Código de acesso')}<input type="text" autoCapitalize="characters" value={code} onChange={event => setCode(event.target.value.toUpperCase())} maxLength={8} pattern="[A-Fa-f0-9]{8}" required /></label>}
        {roomError && <p className="notice" role="alert">{t(roomError)}</p>}
        <button type="submit" className="primary-btn" disabled={roomBusy || !name.trim()}><FolderOpen size={17} /> {t(roomBusy ? 'Sincronizando…' : joining ? 'Abrir pasta' : 'Criar pasta')}</button>
      </form>
    </>}
  </Modal>
}
