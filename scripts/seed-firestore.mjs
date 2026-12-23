import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { leerRegistro } from './registro.mjs'

const cfg = JSON.parse(readFileSync(resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8'))
const projectId = process.env.GOOGLE_CLOUD_PROJECT || cfg.projectId
const databaseId = process.env.FIRESTORE_DATABASE_ID || cfg.firestoreDatabaseId || 'brechas-ec-db'

const app = initializeApp({ projectId })
const db = getFirestore(app, databaseId)

const { brechas, empresas, fuentes, sanciones } = leerRegistro()
const sancionPorSlug = new Map(sanciones.map((s) => [`${s.empresa}-${s.fecha}`, s]))
const fuentesPorSlug = new Map()
for (const f of fuentes) {
  const k = `${f.empresa}-${f.fecha}`
  if (!fuentesPorSlug.has(k)) fuentesPorSlug.set(k, [])
  fuentesPorSlug.get(k).push({ titulo: f.titulo, url: f.url })
}

const batch = db.batch()
for (const e of empresas) {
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

for (const [idx, b] of brechas.entries()) {
  const slug = `${b.empresa}-${b.fecha}`
  const sancion = sancionPorSlug.get(slug) ?? null
  batch.set(db.collection('brechas').doc(slug), {
    slug,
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
    expuestos: b.expuestos ?? '',
    incidente: b.incidente ?? null,
    deteccion: b.deteccion ?? null,
    aviso: b.aviso ?? b.fecha,
    origen: b.origen ?? null,
    proveedor_anonimo: b.proveedor_anonimo ?? 0,
    fuentes: fuentesPorSlug.get(slug) ?? [],
    sancion,
  })
}

await batch.commit()
console.log(`Seeded ${empresas.length} entidades and ${brechas.length} brechas into Firestore (${projectId}/${databaseId}).`)
