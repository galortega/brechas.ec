import { brechas as brechasEstaticas, empresas as empresasEstaticas } from 'virtual:registro-estatico'
import { getAdminFirestore } from './firestore'
import {
  type Brecha,
  type Distintivos,
  type Empresa,
  type Resumen,
  type Riesgo,
  type Verificacion,
} from './registro'

export interface Entidad extends Distintivos {
  id: string
  nombre: string
  sector: string
}

export interface Entrada extends Resumen {
  revision: string
  slug: string
  fechaMs: number
}

export interface Detalle {
  hechos: string
  respuesta: string
  consejo: string
  fuentes: [string, string][]
}

export interface Indice {
  version: string
  brechas: Entrada[]
  entidades: Map<string, Entidad>
  porSlug: Map<string, Entrada>
  porEmpresa: Map<string, Entrada[]>
  totales: { brechas: number; empresas: number; revision: string; confirmadas: number; reivindicadas: number }
  porSector: () => Map<string, Entrada[]>
  porAnio: () => Map<string, Entrada[]>
  reiteradas: () => Set<string>
  empresasOrdenadas: () => Empresa[]
  anios: () => string[]
  sectores: () => string[]
  porRevision: () => Entrada[]
}

export interface Detalles {
  version: string
  porSlug: Map<string, Detalle>
}

const ttlMs = 5 * 60_000
const alfabetico = new Intl.Collator('es').compare

let cache: { expira: number; indice: Indice; detalles: Detalles } | undefined
let cargando: Promise<{ indice: Indice; detalles: Detalles }> | undefined

function construirDesdeListas(
  versionStr: string,
  entidadesLista: Entidad[],
  brechasLista: {
    empresa: string
    fecha: string
    riesgo: Riesgo
    verificacion: Verificacion
    resumen: string
    titulo: string
    datos: string
    revision: string
    revisar: string | null
    hechos: string
    respuesta: string
    consejo: string
    fuentes: [string, string][]
    orden?: number
  }[],
): { indice: Indice; detalles: Detalles } {
  const entidades = new Map<string, Entidad>()
  for (const e of entidadesLista) entidades.set(e.id, e)

  const ordenadas = [...brechasLista].sort((a, b) =>
    a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (a.orden ?? 0) - (b.orden ?? 0),
  )

  const brechas: Entrada[] = []
  const porSlug = new Map<string, Entrada>()
  const porEmpresa = new Map<string, Entrada[]>()
  const detallesPorSlug = new Map<string, Detalle>()
  let ultimaRevision = ''
  let confirmadas = 0
  let reivindicadas = 0

  for (const b of ordenadas) {
    const entidad = entidades.get(b.empresa)
    if (!entidad) continue
    const id = `${b.empresa}-${b.fecha}`
    const verificacion: Verificacion = b.verificacion === 'reivindicado' ? 'reivindicado' : 'confirmado'
    if (verificacion === 'reivindicado') reivindicadas++
    else confirmadas++

    const entrada: Entrada = {
      empresa: b.empresa,
      nombre: entidad.nombre,
      gran_empresa: entidad.gran_empresa,
      publica: entidad.publica,
      participacion_publica: entidad.participacion_publica,
      fecha: b.fecha,
      riesgo: b.riesgo,
      verificacion,
      resumen: b.resumen,
      titulo: b.titulo,
      datos: b.datos,
      revision: b.revision,
      revisar: b.revisar,
      slug: id,
      fechaMs: Date.parse(b.fecha),
    }
    brechas.push(entrada)
    porSlug.set(id, entrada)
    detallesPorSlug.set(id, {
      hechos: b.hechos,
      respuesta: b.respuesta,
      consejo: b.consejo,
      fuentes: b.fuentes,
    })
    if (b.revision > ultimaRevision) ultimaRevision = b.revision

    let listaEmpresa = porEmpresa.get(b.empresa)
    if (!listaEmpresa) porEmpresa.set(b.empresa, (listaEmpresa = []))
    listaEmpresa.push(entrada)
  }

  let cacheSector: Map<string, Entrada[]> | undefined
  let cacheAnio: Map<string, Entrada[]> | undefined
  let cacheReiteradas: Set<string> | undefined
  let cacheEmpresas: Empresa[] | undefined
  let cacheAnios: string[] | undefined
  let cacheSectores: string[] | undefined
  let cacheRevision: Entrada[] | undefined

  const porAnio = () => {
    if (!cacheAnio) {
      cacheAnio = new Map()
      for (const b of brechas) {
        const anio = b.fecha.slice(0, 4)
        let lista = cacheAnio.get(anio)
        if (!lista) cacheAnio.set(anio, (lista = []))
        lista.push(b)
      }
    }
    return cacheAnio
  }

  const indice: Indice = {
    version: versionStr,
    brechas,
    entidades,
    porSlug,
    porEmpresa,
    totales: {
      brechas: brechas.length,
      empresas: porEmpresa.size,
      revision: ultimaRevision,
      confirmadas,
      reivindicadas,
    },
    porSector: () => {
      if (!cacheSector) {
        cacheSector = new Map()
        for (const b of brechas) {
          const sector = entidades.get(b.empresa)!.sector
          let lista = cacheSector.get(sector)
          if (!lista) cacheSector.set(sector, (lista = []))
          lista.push(b)
        }
      }
      return cacheSector
    },
    porAnio,
    reiteradas: () => {
      if (!cacheReiteradas) {
        cacheReiteradas = new Set()
        for (const [id, casos] of porEmpresa) if (casos.length > 1) cacheReiteradas.add(id)
      }
      return cacheReiteradas
    },
    empresasOrdenadas: () => {
      if (!cacheEmpresas) {
        cacheEmpresas = []
        for (const [id, casos] of porEmpresa) {
          const { nombre, gran_empresa, publica, participacion_publica } = entidades.get(id)!
          cacheEmpresas.push({
            id,
            nombre,
            gran_empresa,
            publica,
            participacion_publica,
            brechas: casos.length,
            ultima: casos[0].fecha,
          })
        }
        cacheEmpresas.sort((a, b) => alfabetico(a.nombre, b.nombre))
      }
      return cacheEmpresas
    },
    anios: () => (cacheAnios ??= [...porAnio().keys()]),
    sectores: () =>
      (cacheSectores ??= [
        ...new Set([...porEmpresa.keys()].map((id) => entidades.get(id)!.sector)),
      ].sort(alfabetico)),
    porRevision: () =>
      (cacheRevision ??= brechas.toSorted((a, b) =>
        a.revision < b.revision ? 1 : a.revision > b.revision ? -1 : 0,
      )),
  }

  return { indice, detalles: { version: versionStr, porSlug: detallesPorSlug } }
}

function construirDesdeEstatico() {
  return construirDesdeListas(
    'static-' + import.meta.env.BRECHAS_BUILD,
    empresasEstaticas.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      sector: e.sector,
      gran_empresa: e.gran_empresa,
      publica: e.publica,
      participacion_publica: e.participacion_publica,
    })),
    brechasEstaticas.map((b, i) => ({
      empresa: b.empresa,
      fecha: b.fecha,
      riesgo: b.riesgo,
      verificacion: b.verificacion,
      resumen: b.resumen,
      titulo: b.titulo,
      datos: b.datos,
      revision: b.revision,
      revisar: b.revisar,
      hechos: b.hechos,
      respuesta: b.respuesta,
      consejo: b.consejo,
      fuentes: b.fuentes,
      orden: i,
    })),
  )
}

async function cargar(): Promise<{ indice: Indice; detalles: Detalles }> {
  const ahora = Date.now()
  if (cache && ahora < cache.expira) return cache
  if (!cargando) {
    cargando = (async () => {
      const db = getAdminFirestore()
      if (db) {
        try {
          const [entSnap, breSnap] = await Promise.all([
            db.collection('entidades').get(),
            db.collection('brechas').get(),
          ])
          if (entSnap.empty || breSnap.empty) {
            try {
              const batch = db.batch()
              for (const e of empresasEstaticas) {
                batch.set(db.collection('entidades').doc(e.id), {
                  id: e.id,
                  nombre: e.nombre,
                  sector: e.sector,
                  gran_empresa: e.gran_empresa ?? 0,
                  publica: e.publica ?? null,
                  participacion_publica: e.participacion_publica ?? null,
                  privacidad: e.privacidad ?? null,
                })
              }
              for (const [idx, b] of brechasEstaticas.entries()) {
                batch.set(db.collection('brechas').doc(b.slug), {
                  slug: b.slug,
                  orden: idx,
                  empresa: b.empresa,
                  fecha: b.fecha,
                  riesgo: b.riesgo,
                  verificacion: b.verificacion ?? 'confirmado',
                  resumen: b.resumen,
                  titulo: b.titulo,
                  hechos: b.hechos,
                  datos: b.datos,
                  respuesta: b.respuesta,
                  consejo: b.consejo,
                  revision: b.revision,
                  revisar: b.revisar ?? null,
                  expuestos: b.expuestos.join(','),
                  incidente: b.incidente ?? null,
                  deteccion: b.deteccion ?? null,
                  aviso: b.aviso ?? b.fecha,
                  origen: b.origen ?? null,
                  proveedor_anonimo: b.proveedor_anonimo ?? 0,
                  fuentes: b.fuentes.map(([titulo, url]) => ({ titulo, url })),
                  sancion: b.sancion ?? null,
                })
              }
              await batch.commit()
            } catch (seedErr) {
              console.warn('Firestore auto-seed skipped:', seedErr instanceof Error ? seedErr.message : seedErr)
            }
          }
          if (!entSnap.empty && !breSnap.empty) {
            const entidadesLista: Entidad[] = entSnap.docs.map((doc) => {
              const d = doc.data()
              return {
                id: String(d.id ?? doc.id),
                nombre: String(d.nombre),
                sector: String(d.sector),
                gran_empresa: Number(d.gran_empresa ?? 0),
                publica: d.publica === 'empresa' || d.publica === 'organismo' ? d.publica : null,
                participacion_publica: d.participacion_publica ? String(d.participacion_publica) : null,
              }
            })
            const brechasLista = breSnap.docs.map((doc) => {
              const d = doc.data()
              const rawFuentes = Array.isArray(d.fuentes) ? d.fuentes : []
              const fuentes: [string, string][] = rawFuentes.map((f: any) =>
                Array.isArray(f) ? [String(f[0]), String(f[1] ?? '')] : [String(f.titulo ?? ''), String(f.url ?? '')],
              )
              return {
                empresa: String(d.empresa),
                fecha: String(d.fecha),
                riesgo: d.riesgo as Riesgo,
                verificacion: (d.verificacion === 'reivindicado' ? 'reivindicado' : 'confirmado') as Verificacion,
                resumen: String(d.resumen),
                titulo: String(d.titulo),
                datos: String(d.datos),
                revision: String(d.revision),
                revisar: d.revisar ? String(d.revisar) : null,
                hechos: String(d.hechos),
                respuesta: String(d.respuesta),
                consejo: String(d.consejo),
                fuentes,
                orden: typeof d.orden === 'number' ? d.orden : 0,
              }
            })
            const built = construirDesdeListas(`fs-${brechasLista.length}-${Date.now()}`, entidadesLista, brechasLista)
            cache = { expira: Date.now() + ttlMs, ...built }
            return built
          }
        } catch (err) {
          console.warn('Firestore read fallback to build-time snapshot:', err instanceof Error ? err.message : err)
        }
      }
      const fallback = construirDesdeEstatico()
      cache = { expira: Date.now() + 60_000, ...fallback }
      return fallback
    })().finally(() => {
      cargando = undefined
    })
  }
  return cargando
}

export async function version() {
  return (await cargar()).indice.version
}

export async function leerIndice(): Promise<Indice> {
  return (await cargar()).indice
}

export async function leerDetalles(): Promise<Detalles> {
  return (await cargar()).detalles
}

export function completarBrecha(entrada: Entrada, detalle: Detalle): Brecha {
  return { ...entrada, ...detalle }
}
