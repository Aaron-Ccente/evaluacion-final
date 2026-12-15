import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail } from 'lucide-react'
import { solicitar } from './api'
import Paisaje from './Paisaje'

export default function Acceso({ alEntrar, aviso }) {
  const [registro, cambiarRegistro] = useState(false)
  const [visible, mostrar] = useState(false)
  const [error, setError] = useState(aviso)
  const [ocupado, setOcupado] = useState(false)

  function alternar() {
    cambiarRegistro(!registro)
    mostrar(false)
    setError('')
  }

  async function enviar(evento) {
    evento.preventDefault()
    const datos = Object.fromEntries(new FormData(evento.currentTarget))
    if (registro && datos.password !== datos.confirmacion) {
      setError('Las contraseñas no coinciden.')
      return
    }
    delete datos.confirmacion
    setError('')
    setOcupado(true)
    try {
      const opciones = { metodo: 'POST', datos }
      if (registro) await solicitar('/register', opciones)
      alEntrar(await solicitar('/login', opciones))
    } catch (e) {
      setError(e.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="acceso">
      <section className="portada">
        <div className="marca">
          <GraduationCap size={42} strokeWidth={1.7} />
          <strong>UNCP</strong>
          <span>Universidad Nacional<br />del Centro del Perú</span>
        </div>
        <div className="titulo-portada">
          <h1>Registro<br /><em>estudiantil</em></h1>
          <p>Facultad de Ingeniería de Sistemas</p>
        </div>
        <Paisaje />
      </section>
      <section className="panel">
        <form className="login" onSubmit={enviar}>
          <span className="etiqueta">Portal académico</span>
          <h2>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
          <p>{registro ? 'Registra tus datos para acceder al portal.' : 'Ingresa tus datos para acceder al sistema.'}</p>
          <label>Correo electrónico
            <span className="entrada">
              <Mail size={19} />
              <input name="correo" type="email" placeholder="usuario@uncp.edu.pe"
                autoComplete="username" required maxLength={150} />
            </span>
          </label>
          <label htmlFor="password">Contraseña</label>
          <span className="entrada">
            <LockKeyhole size={19} />
            <input id="password" name="password" type={visible ? 'text' : 'password'}
              placeholder={registro ? 'Mínimo 8 caracteres' : 'Ingresa tu contraseña'}
              autoComplete={registro ? 'new-password' : 'current-password'}
              required minLength={8} maxLength={128} />
            <button className="icono" type="button" onClick={() => mostrar(!visible)}
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </span>
          {registro && <label>Confirmar contraseña
            <span className="entrada">
              <LockKeyhole size={19} />
              <input name="confirmacion" type={visible ? 'text' : 'password'}
                placeholder="Repite la contraseña" autoComplete="new-password"
                required minLength={8} maxLength={128} />
            </span>
          </label>}
          {error && <p role="alert" className="error">{error}</p>}
          <button className="primario" disabled={ocupado}>
            {ocupado ? 'Enviando…' : registro ? 'Crear cuenta' : 'Ingresar'}
            <ArrowRight size={19} />
          </button>
          <div className="alternar">
            {registro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
            <button type="button" onClick={alternar} disabled={ocupado}>
              {registro ? 'Inicia sesión' : 'Regístrate'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
