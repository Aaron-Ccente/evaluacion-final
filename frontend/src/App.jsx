import { useEffect, useState } from 'react'
import { guardarSesion, leerSesion } from './api'
import Acceso from './Acceso'
import Directorio from './Directorio'
import '@fontsource-variable/manrope'
import './estilos.css'
import './directorio.css'
import './modal.css'
import './movil.css'

export default function App() {
  const [sesion, setSesion] = useState(leerSesion)
  const [aviso, setAviso] = useState('')

  function cambiarSesion(datos, mensaje = '') {
    guardarSesion(datos)
    setAviso(mensaje)
    setSesion(datos)
  }

  useEffect(() => {
    const expirar = () => cambiarSesion(null, 'Tu sesión venció. Inicia sesión de nuevo.')
    const sincronizar = () => setSesion(leerSesion())
    window.addEventListener('sesion-vencida', expirar)
    window.addEventListener('storage', sincronizar)
    return () => {
      window.removeEventListener('sesion-vencida', expirar)
      window.removeEventListener('storage', sincronizar)
    }
  }, [])

  if (!sesion) return <Acceso alEntrar={cambiarSesion} aviso={aviso} />
  return <Directorio key={sesion.correo} correo={sesion.correo} salir={() => cambiarSesion(null)} />
}
