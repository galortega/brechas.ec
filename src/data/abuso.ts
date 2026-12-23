import { claveIp } from './ip'

const periodo = 60_000
const maximos = { aviso: 5, mcp: 30, correo: 30 }

const contadores = new Map<string, { cuenta: number; reinicia: number }>()

function ipDe(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || request.headers.get('x-real-ip') || null
}

/** Si la IP aún puede usar la ruta este minuto. Cada ruta lleva su propia cuenta en memoria. */
export async function permitir(request: Request, ruta: keyof typeof maximos) {
  const ahora = Date.now()
  if (contadores.size > 5000) {
    for (const [k, v] of contadores) if (v.reinicia <= ahora) contadores.delete(k)
  }
  const clave = ruta + ':' + claveIp(ipDe(request))
  const actual = contadores.get(clave)
  if (!actual || actual.reinicia <= ahora) {
    contadores.set(clave, { cuenta: 1, reinicia: ahora + periodo })
    return true
  }
  if (actual.cuenta >= maximos[ruta]) return false
  actual.cuenta++
  return true
}

const guiones =
  /^(?:curl|wget|httpie|python|aiohttp|scrapy|go-http-client|libwww-perl|ruby|java|okhttp|sqlmap|nikto|nuclei|ffuf|gobuster)\b/i

/** Se presenta como herramienta de línea de comandos o de escaneo. Los navegadores nunca lo hacen. */
export const esGuion = (request: Request) => guiones.test(request.headers.get('user-agent') ?? '')

/** Frena peticiones abusivas sin almacenar datos personales. */
export const entretener = () => new Promise<void>((listo) => setTimeout(listo, 15_000))
