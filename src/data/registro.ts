export const riesgos = ['Muy alto', 'Alto', 'Medio', 'Bajo'] as const
export type Riesgo = (typeof riesgos)[number]

export type Verificacion = 'confirmado' | 'reivindicado'

/** Columnas de la empresa que deciden sus etiquetas. */
export interface Distintivos {
  /** 1 si es una empresa o entidad de gran escala en Ecuador. */
  gran_empresa: number
  /** Empresa pública, organismo público o null si es privada. */
  publica: 'empresa' | 'organismo' | null
  /** Entidad estatal con participación minoritaria, si consta. */
  participacion_publica: string | null
}
export interface Resumen extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  verificacion: Verificacion
  resumen: string
  titulo: string
  datos: string
  /** Día en que hay que volver a mirar el caso, o null si el alcance está claro. */
  revisar: string | null
}
export interface Brecha extends Resumen {
  hechos: string
  respuesta: string
  consejo: string
  revision: string
  fuentes: [string, string][]
}
export interface Sancion {
  empresa: string
  fecha: string
  autoridad: string
  /** Una resolución es un procedimiento cuyo resultado no recoge la ficha. */
  tipo: 'multa' | 'infraccion' | 'apercibimiento' | 'resolucion'
  /** Multa fijada, en dólares (USD), o null si no consta. */
  importe: number | null
  /** Lo que se pagó con reducciones, si consta. */
  pagado: number | null
  nota: string | null
  expediente: string | null
  url: string | null
}
export interface Empresa extends Distintivos {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

/** Casos que destaca la portada: los de mayor riesgo entre los más recientes (últimos 90 días). */
export const graves = { riesgos: ['Muy alto', 'Alto'], dias: 90, cantidad: 4 } as const

export const slug = (b: Pick<Resumen, 'empresa' | 'fecha'>) => b.empresa + '-' + b.fecha
export const original = (id: string) => '/logos/' + id + '.png'
export const miniatura = (id: string) => '/logos/' + id + '.avif'

const formato = (month: 'short' | 'long') =>
  new Intl.DateTimeFormat('es-EC', { timeZone: 'UTC', day: 'numeric', month, year: 'numeric' })
const largo = /* @__PURE__ */ formato('long')
const corto = /* @__PURE__ */ formato('short')
export const fecha = (iso: string, corta = false) => (corta ? corto : largo).format(new Date(iso))
