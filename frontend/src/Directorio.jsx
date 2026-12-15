import { useEffect, useState } from 'react'
import {
  BookOpen, ChevronLeft, ChevronRight, CircleCheck, GraduationCap,
  LogOut, Pencil, Plus, Search, Trash2, Users, X,
} from 'lucide-react'
import { solicitar } from './api'
import Confirmacion from './Confirmacion'
import Formulario from './Formulario'
import './modal.css'

const POR_PAGINA = 8
const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function Directorio({ correo, salir }) {
  const [estudiantes, setEstudiantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  const [carrera, setCarrera] = useState('')
  const [pagina, setPagina] = useState(1)
  const [formulario, setFormulario] = useState(null)
  const [pendiente, setPendiente] = useState(null)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!aviso) return
    const reloj = setTimeout(() => setAviso(null), 3800)
    return () => clearTimeout(reloj)
  }, [aviso])

  useEffect(() => {
    const control = new AbortController()
    setCargando(true)
    setError('')
    solicitar('/students', { signal: control.signal })
      .then(setEstudiantes)
      .catch(e => { if (!control.signal.aborted) setError(e.message) })
      .finally(() => { if (!control.signal.aborted) setCargando(false) })
    return () => control.abort()
  }, [intento])

  const carreras = [...new Set(estudiantes.map(e => e.carreraProfesional))].sort()
  const consulta = normalizar(busqueda.trim())
  const resultados = estudiantes.filter(e => {
    const texto = [e.nombres, e.apellidos, e.codigo, e.dni, e.correo, e.carreraProfesional].join(' ')
    return (!carrera || e.carreraProfesional === carrera) && normalizar(texto).includes(consulta)
  })
  const paginas = Math.max(1, Math.ceil(resultados.length / POR_PAGINA))
  const actual = Math.min(pagina, paginas)
  const inicio = (actual - 1) * POR_PAGINA
  const filas = resultados.slice(inicio, inicio + POR_PAGINA)

  function guardado(estudiante) {
    setAviso({ texto: formulario.id ? 'Cambios guardados' : 'Estudiante registrado' })
    const lista = estudiantes.filter(e => e.id !== estudiante.id)
    lista.push(estudiante)
    lista.sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es') || a.nombres.localeCompare(b.nombres, 'es'))
    setEstudiantes(lista)
    limpiar()
    setPagina(Math.floor(lista.indexOf(estudiante) / POR_PAGINA) + 1)
    setFormulario(null)
  }

  function eliminado() {
    const lista = estudiantes.filter(e => e.id !== pendiente.id)
    setEstudiantes(lista)
    if (!lista.some(e => e.carreraProfesional === carrera)) setCarrera('')
    setPagina(filas.length === 1 ? Math.max(1, actual - 1) : actual)
    setPendiente(null)
    setAviso({ texto: 'Estudiante eliminado' })
  }

  function limpiar() {
    setBusqueda('')
    setCarrera('')
    setPagina(1)
  }

  return (
    <>
      <header className="barra">
        <div className="contenedor">
          <div className="identidad">
            <GraduationCap size={33} />
            <strong>UNCP</strong>
            <span>Registro estudiantil</span>
          </div>
          <div className="cuenta">
            <b className="avatar">{correo[0].toUpperCase()}</b>
            <span title={correo}>{correo}</span>
            <button type="button" className="icono" onClick={salir}
              aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut size={19} /></button>
          </div>
        </div>
      </header>
      <main className="contenedor directorio">
        <div className="cabecera">
          <div>
            <span className="etiqueta">Gestión académica</span>
            <h1>Estudiantes <span>{estudiantes.length}</span></h1>
          </div>
          <button className="primario" disabled={cargando || !!error} onClick={() => setFormulario({})}>
            <Plus size={19} />Nuevo estudiante
          </button>
        </div>
        <section className="tarjeta" aria-label="Directorio de estudiantes">
          <div className="filtros">
            <span className="entrada">
              <Search size={19} />
              <input type="text" value={busqueda} placeholder="Buscar por nombre, código o DNI"
                aria-label="Buscar estudiantes"
                onChange={e => { setBusqueda(e.target.value); setPagina(1) }} />
              {busqueda && <button className="icono" aria-label="Borrar búsqueda"
                onClick={() => { setBusqueda(''); setPagina(1) }}><X size={16} /></button>}
            </span>
            <div className="selector">
              <BookOpen size={18} />
              <select aria-label="Filtrar por carrera" value={carrera}
                onChange={e => { setCarrera(e.target.value); setPagina(1) }}>
                <option value="">Todas las carreras</option>
                {carreras.map(nombre => <option key={nombre}>{nombre}</option>)}
              </select>
            </div>
          </div>
          {cargando ? <p className="vacio" role="status">Cargando estudiantes…</p>
            : error ? <div className="vacio"><p role="alert">{error}</p>
              <button className="secundario" onClick={() => setIntento(intento + 1)}>Reintentar</button></div>
            : !filas.length ? (
              <div className="vacio" role="status">
                <div className="simbolo"><Users size={32} /></div>
                <h2>{estudiantes.length ? 'Sin coincidencias' : 'Aún no hay estudiantes'}</h2>
                {!estudiantes.length && <p>Usa «Nuevo estudiante» para registrar al primero.</p>}
                {estudiantes.length > 0 && <button className="secundario" onClick={limpiar}>Limpiar filtros</button>}
              </div>
            ) : (
              <>
                <div className="tabla">
                  <table>
                    <thead><tr>
                      <th>Estudiante</th><th>Código</th><th>DNI</th>
                      <th>Correo electrónico</th><th>Carrera profesional</th><th>Acciones</th>
                    </tr></thead>
                    <tbody>
                      {filas.map(e => <tr key={e.id}>
                        <td><div className="nombre">
                          <span className="avatar">{e.nombres[0]}{e.apellidos[0]}</span>
                          <strong>{e.nombres} {e.apellidos}</strong>
                        </div></td>
                        <td data-label="Código"><span className="codigo">{e.codigo}</span></td>
                        <td data-label="DNI">{e.dni}</td>
                        <td data-label="Correo">{e.correo}</td>
                        <td data-label="Carrera">{e.carreraProfesional}</td>
                        <td><div className="acciones">
                          <button className="icono" onClick={() => setFormulario(e)}
                            aria-label={'Editar a ' + e.nombres} title="Editar"><Pencil size={17} /></button>
                          <button className="icono borrar" onClick={() => setPendiente(e)}
                            aria-label={'Eliminar a ' + e.nombres} title="Eliminar"><Trash2 size={17} /></button>
                        </div></td>
                      </tr>)}
                    </tbody>
                  </table>
                </div>
                <footer className="paginacion">
                  <span>{inicio + 1}–{inicio + filas.length} de {resultados.length}</span>
                  <div>
                    <button className="icono" disabled={actual === 1} onClick={() => setPagina(actual - 1)}
                      aria-label="Página anterior"><ChevronLeft size={19} /></button>
                    {actual} / {paginas}
                    <button className="icono" disabled={actual === paginas} onClick={() => setPagina(actual + 1)}
                      aria-label="Página siguiente"><ChevronRight size={19} /></button>
                  </div>
                </footer>
              </>
            )}
        </section>
      </main>
      {formulario && <Formulario estudiante={formulario} cerrar={() => setFormulario(null)} alGuardar={guardado} />}
      {pendiente && <Confirmacion estudiante={pendiente} cerrar={() => setPendiente(null)} alEliminar={eliminado} />}
      {aviso && <div className="aviso" role="status">
        <CircleCheck size={19} />{aviso.texto}
        <button aria-label="Cerrar aviso" onClick={() => setAviso(null)}><X size={16} /></button>
      </div>}
    </>
  )
}
