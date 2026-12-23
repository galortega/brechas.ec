import { fecha, riesgos, type Brecha, type Resumen } from './registro.ts'

export const limites = { titulo: 65, descripcion: 165 }
const marca = ' · brechas.ec'

const elegir = (maximo: number, ...opciones: string[]) =>
  opciones.find((texto) => texto.length <= maximo) ?? opciones.at(-1)!

export const conMarca = (titulo: string) => elegir(limites.titulo, titulo + marca, titulo)

const mesAnio = /* @__PURE__ */ new Intl.DateTimeFormat('es-EC', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})

export function tituloBrecha({ nombre, fecha, resumen }: Pick<Resumen, 'nombre' | 'fecha' | 'resumen'>) {
  const anio = fecha.slice(0, 4)
  const conAnio = `Brecha de ${nombre} (${anio}) · ${resumen}`
  if (conAnio.length <= limites.titulo) return conAnio
  const sinAnio = `Brecha de ${nombre} · ${resumen}`
  if (sinAnio.length <= limites.titulo) return sinAnio
  const mes = mesAnio.format(new Date(fecha))
  return elegir(
    limites.titulo,
    `Brecha de datos de ${nombre} (${mes})`,
    `Brecha de ${nombre} (${mes})`,
    `Brecha de ${nombre} (${anio})`,
    `${nombre} (${anio})`,
  )
}

const regexFrases = new Map<number, RegExp>()
function frases(texto: string, minimo: number) {
  let patron = regexFrases.get(minimo)
  if (!patron) {
    patron = new RegExp(`^.{${minimo},}[.?!»](?= [\\p{Lu}\\d¿¡«])`, 'u')
    regexFrases.set(minimo, patron)
  }
  const inicio = texto.slice(0, limites.descripcion + 2)
  return inicio.match(patron)?.[0]
}

export function descripcionBrecha({ hechos, titulo }: Pick<Brecha, 'hechos' | 'titulo'>) {
  if (hechos.length <= limites.descripcion) return hechos
  return (
    frases(`${titulo}. ${hechos}`, titulo.length + 2) ??
    frases(hechos, 80) ??
    `${titulo}. Consulta los datos afectados, la respuesta de la entidad y qué puedes hacer.`
  )
}

export const tituloEmpresa = (nombre: string) =>
  elegir(
    limites.titulo,
    `Historial de brechas de seguridad de ${nombre}`,
    `Brechas de seguridad de ${nombre}`,
    `${nombre}: brechas`,
  )

const lista = /* @__PURE__ */ new Intl.ListFormat('es')

export const porRiesgo = (casos: Pick<Resumen, 'riesgo'>[]) => {
  const conteo = [0, 0, 0, 0]
  for (const c of casos) conteo[riesgos.indexOf(c.riesgo)]++
  const partes: string[] = []
  for (let i = 0; i < riesgos.length; i++)
    if (conteo[i]) partes.push(`${conteo[i]} de riesgo ${riesgos[i].toLowerCase()}`)
  return lista.format(partes)
}

export function resumirHistorial(nombre: string, casos: Pick<Resumen, 'fecha' | 'riesgo'>[]) {
  const [ultimo] = casos
  const riesgo = ultimo.riesgo.toLowerCase()
  if (casos.length === 1)
    return `${nombre} registra 1 incidencia documentada, con fecha del ${fecha(ultimo.fecha)} y riesgo estimado ${riesgo}.`
  const niveles = casos.every((c) => c.riesgo === ultimo.riesgo)
    ? `${casos.length === 2 ? 'ambas' : 'todas'} de riesgo ${riesgo}`
    : porRiesgo(casos)
  return `${nombre} registra ${casos.length} incidencias documentadas entre el ${fecha(casos.at(-1)!.fecha)} y el ${fecha(ultimo.fecha)}: ${niveles}.`
}

export function descripcionEmpresa(
  nombre: string,
  casos: Pick<Resumen, 'fecha' | 'riesgo'>[],
  historial = resumirHistorial(nombre, casos),
) {
  return elegir(
    limites.descripcion,
    historial + ' Consulta los datos afectados, las medidas y las fuentes.',
    historial + ' Consulta los datos afectados y las fuentes.',
    historial + ' Consulta las fuentes.',
    historial,
    `${nombre} registra ${casos.length} incidencias documentadas, la última del ${fecha(casos[0].fecha)}. Consulta los datos afectados y las fuentes.`,
  )
}
