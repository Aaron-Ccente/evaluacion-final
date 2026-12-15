import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({ titulo, cerrar, ocupado, children }) {
  const dialogo = useRef(null)
  useEffect(() => {
    const elemento = dialogo.current
    elemento.showModal()
    return () => elemento.close()
  }, [])

  return (
    <dialog ref={dialogo} aria-labelledby="titulo-modal"
      onCancel={evento => { evento.preventDefault(); if (!ocupado) cerrar() }}>
      <div className="titulo-modal">
        <h2 id="titulo-modal">{titulo}</h2>
        <button className="icono" type="button" disabled={ocupado} onClick={cerrar} aria-label="Cerrar">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
