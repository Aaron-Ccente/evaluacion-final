import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import Modal from './Modal'
import { solicitar } from './api'

export default function Confirmacion({ estudiante, cerrar, alEliminar }) {
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')

  async function eliminar() {
    setOcupado(true)
    try {
      await solicitar('/students/' + estudiante.id, { metodo: 'DELETE' })
      alEliminar()
    } catch (e) {
      setError(e.message)
      setOcupado(false)
    }
  }

  return (
    <Modal titulo="¿Eliminar estudiante?" cerrar={cerrar} ocupado={ocupado}>
      <p className="advertencia">
        Se eliminará el registro de <strong>{estudiante.nombres} {estudiante.apellidos}</strong>
        {' '}({estudiante.codigo}). Esta acción es permanente.
      </p>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="botones">
        <button className="secundario" autoFocus onClick={cerrar} disabled={ocupado}>Cancelar</button>
        <button className="peligro" onClick={eliminar} disabled={ocupado}>
          <Trash2 size={17} />{ocupado ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  )
}
