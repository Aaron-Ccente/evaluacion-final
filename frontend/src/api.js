const CLAVE = 'uncp.sesion'

export function leerSesion() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE))
    if (datos?.token && datos?.correo) return datos
  } catch {
    localStorage.removeItem(CLAVE)
  }
  return null
}

export function guardarSesion(sesion) {
  if (sesion) localStorage.setItem(CLAVE, JSON.stringify(sesion))
  else localStorage.removeItem(CLAVE)
}

export async function solicitar(ruta, { metodo = 'GET', datos, signal } = {}) {
  const sesion = leerSesion()
  const headers = { Accept: 'application/json' }
  if (datos) headers['Content-Type'] = 'application/json'
  const protegida = ruta.startsWith('/students')
  if (protegida && sesion) headers.Authorization = 'Bearer ' + sesion.token

  let respuesta
  try {
    respuesta = await fetch('/api' + ruta, {
      method: metodo, headers, signal,
      body: datos ? JSON.stringify(datos) : undefined,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No se pudo conectar con el servidor. Vuelve a intentarlo.')
  }
  if (respuesta.status === 204) return null
  const contenido = await respuesta.json().catch(() => null)
  if (protegida && respuesta.status === 401) {
    window.dispatchEvent(new Event('sesion-vencida'))
    throw new Error('Tu sesión venció.')
  }
  if (!respuesta.ok || contenido === null) {
    throw new Error(contenido?.mensaje || 'No se pudo completar la solicitud. Vuelve a intentarlo.')
  }
  return contenido
}
