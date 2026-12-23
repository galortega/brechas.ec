import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import node from '@astrojs/node'
import { defineConfig, passthroughImageService } from 'astro/config'
import { leerRegistro } from './scripts/registro.mjs'
import { normalizar } from './src/data/busqueda.ts'
import { detallar } from './src/data/detalle.ts'
import { leerDatos } from './src/data/guias.ts'
import { rutaMosaico } from './src/data/mosaico.ts'
import { riesgos } from './src/data/registro.ts'
import { codigoTransiciones } from './src/data/transiciones.ts'

const hashTransiciones = 'sha256-' + createHash('sha256').update(codigoTransiciones).digest('base64')

function registroEstaticoPlugin() {
  const id = 'virtual:registro-estatico'
  const resuelto = '\0' + id
  let cache
  return {
    name: 'registro-estatico',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      if (!cache) {
        const {
          brechas: brechasRaw,
          empresas: empresasRaw,
          fuentes: fuentesRaw,
          origenes,
          sanciones,
        } = leerRegistro()
        const sancionPorSlug = new Map(sanciones.map((s) => [s.empresa + '-' + s.fecha, s]))
        const entidades = new Map(empresasRaw.map((e) => [e.id, e]))
        const fuentesPorSlug = new Map()
        for (const f of fuentesRaw) {
          const k = f.empresa + '-' + f.fecha
          let lista = fuentesPorSlug.get(k)
          if (!lista) fuentesPorSlug.set(k, (lista = []))
          lista.push([f.titulo, f.url])
        }
        const brechas = brechasRaw.map((b) => {
          const e = entidades.get(b.empresa)
          const s = b.empresa + '-' + b.fecha
          return {
            empresa: b.empresa,
            nombre: e.nombre,
            sector: e.sector,
            gran_empresa: e.gran_empresa,
            publica: e.publica,
            participacion_publica: e.participacion_publica,
            fecha: b.fecha,
            fechaMs: Date.parse(b.fecha),
            riesgo: b.riesgo,
            verificacion: b.verificacion ?? 'confirmado',
            resumen: b.resumen,
            titulo: b.titulo,
            hechos: b.hechos,
            datos: b.datos,
            respuesta: b.respuesta,
            consejo: b.consejo,
            revision: b.revision,
            revisar: b.revisar,
            expuestos: leerDatos(b.expuestos),
            incidente: b.incidente,
            deteccion: b.deteccion,
            aviso: b.aviso ?? b.fecha,
            origen: b.origen,
            proveedor_anonimo: b.proveedor_anonimo,
            privacidad: e.privacidad,
            sancion: sancionPorSlug.get(s) ?? null,
            slug: s,
            fuentes: fuentesPorSlug.get(s) ?? [],
          }
        })
        const indiceEmpresa = new Map(empresasRaw.map((e, i) => [e.id, i]))
        const registroCliente = {
          e: empresasRaw.map((e) => [
            e.id,
            e.nombre,
            e.gran_empresa,
            e.publica,
            e.participacion_publica,
            e.sector,
          ]),
          b: brechas.map((b) => [
            indiceEmpresa.get(b.empresa),
            b.fecha,
            riesgos.indexOf(b.riesgo),
            b.resumen,
            normalizar(b.datos + ' ' + b.titulo),
            b.revisar ? 1 : 0,
            detallar(b.datos, b.expuestos),
            b.verificacion === 'reivindicado' ? 1 : 0,
          ]),
        }
        cache = `export const brechas = ${JSON.stringify(brechas)};\nexport const empresas = ${JSON.stringify(empresasRaw)};\nexport const origenes = ${JSON.stringify(origenes)};\nexport const registroCliente = ${JSON.stringify(registroCliente)};`
      }
      return cache
    },
  }
}

function ecuadorPortadaPlugin() {
  const id = 'virtual:ecuador-portada'
  const resuelto = '\0' + id
  const archivo = resolve('src/data/ecuador-estadisticas.json')
  return {
    name: 'ecuador-portada',
    resolveId(origen) {
      if (origen === id) return resuelto
    },
    load(origen) {
      if (origen !== resuelto) return
      this.addWatchFile(archivo)
      const datos = JSON.parse(readFileSync(archivo, 'utf8'))
      return `export const portadaEcuador = ${JSON.stringify(datos)};`
    },
  }
}

function sinModulePreloadPlugin() {
  return {
    name: 'sin-module-preload',
    configEnvironment(name) {
      if (name === 'client') return { build: { modulePreload: false } }
    },
  }
}

export default defineConfig({
  site: process.env.SITE_URL || 'https://brechas.ec',
  output: 'server',
  adapter: node({ mode: 'middleware' }),
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: './src/data/sin-imagen.ts' },
  },
  session: false,
  integrations: [
    {
      name: 'mosaico-logos',
      hooks: {
        'astro:server:setup': ({ server }) => {
          server.middlewares.use(rutaMosaico, async (_, res, next) => {
            try {
              const { mosaico } = await import('./scripts/mosaico.mjs')
              const imagen = await mosaico()
              res.setHeader('Content-Type', 'image/avif')
              res.end(imagen)
            } catch (error) {
              next(error)
            }
          })
        },
        'astro:build:done': async ({ dir }) => {
          const { mosaico } = await import('./scripts/mosaico.mjs')
          await writeFile(new URL(rutaMosaico.slice(1), dir), await mosaico())
        },
      },
    },
    {
      name: 'tarjetas-sociales',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { tarjetas } = await import('./scripts/tarjetas.mjs')
          await tarjetas({ dir })
        },
      },
    },
  ],
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [ecuadorPortadaPlugin(), registroEstaticoPlugin(), sinModulePreloadPlugin()],
    build: { assetsInlineLimit: 0, modulePreload: false },
    define: {
      'import.meta.env.BRECHAS_BUILD': JSON.stringify(Date.now().toString(36)),
      'import.meta.env.BRECHAS_TRANSICIONES_HASH': JSON.stringify(hashTransiciones),
    },
  },
})
