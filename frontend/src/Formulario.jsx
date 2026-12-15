import { useState } from 'react'
import { Check } from 'lucide-react'
import Modal from './Modal'
import { solicitar } from './api'

const campos = [
  { name: 'codigo', etiqueta: 'Código', placeholder: '20260001', maxLength: 20,
    pattern: '[A-Za-z0-9\\-]{1,20}', title: 'Utiliza solo letras, números y guiones' },
  { name: 'dni', etiqueta: 'DNI', placeholder: '8 dígitos', maxLength: 8,
    pattern: '[0-9]{8}', inputMode: 'numeric', title: 'Ingresa 8 dígitos' },
  { name: 'nombres', etiqueta: 'Nombres', placeholder: 'Nombres', maxLength: 80 },
  { name: 'apellidos', etiqueta: 'Apellidos', placeholder: 'Apellidos', maxLength: 80 },
  { name: 'correo', etiqueta: 'Correo electrónico', type: 'email',
    placeholder: 'estudiante@uncp.edu.pe', maxLength: 150 },
  { name: 'carreraProfesional', etiqueta: 'Carrera profesional',
    placeholder: 'Ingeniería de Sistemas', maxLength: 120 },
]

export default function Formulario({ estudiante, cerrar, alGuardar }) {
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const edicion = Boolean(estudiante.id)

  async function guardar(evento) {
    evento.preventDefault()
    const formulario = new FormData(evento.currentTarget)
    const datos = Object.fromEntries(campos.map(({ name }) => [name, formulario.get(name).trim()]))
    if (Object.values(datos).some(valor => !valor)) {
      setError('Completa todos los campos.')
      return
    }
    setError('')
    setOcupado(true)
    try {
      const resultado = await solicitar(edicion ? '/students/' + estudiante.id : '/students', {
        metodo: edicion ? 'PUT' : 'POST', datos,
      })
      alGuardar(resultado)
    } catch (e) {
      setError(e.message)
      setOcupado(false)
    }
  }

  return (
    <Modal titulo={edicion ? 'Editar estudiante' : 'Nuevo estudiante'} cerrar={cerrar} ocupado={ocupado}>
      <form onSubmit={guardar}>
        <div className="campos">
          {campos.map(({ etiqueta, ...campo }) =>
            <label key={campo.name}>{etiqueta}
              <span className="entrada">
                <input {...campo} defaultValue={estudiante[campo.name] || ''}
                  autoFocus={campo.name === 'codigo'} required />
              </span>
            </label>)}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="botones">
          <button className="secundario" type="button" onClick={cerrar} disabled={ocupado}>Cancelar</button>
          <button className="primario" disabled={ocupado}>
            <Check size={18} />{ocupado ? 'Guardando…' : edicion ? 'Guardar cambios' : 'Registrar estudiante'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
