import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chdir } from 'node:process'
import { leerRegistro } from './registro.mjs'
import { consultarFuentesRss, normalizar } from './fuentes-rss.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const verbose = args.includes('--verbose')
const daysArg = args.find((a) => a.startsWith('--days='))
const rssDays = daysArg ? Number(daysArg.split('=')[1]) : 14

const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const token = process.env.GITHUB_TOKEN

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'brechas.ec-vigilancia/1.1' },
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

async function listarIssuesExistentes() {
  const urls = new Set()
  const titulos = new Set()
  if (!token) return { urls, titulos }
  const res = await fetch(
    `https://api.github.com/repos/${repo}/issues?state=all&labels=triage&per_page=100`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      signal: AbortSignal.timeout(12_000),
    },
  )
  if (!res.ok) return { urls, titulos }
  const items = await res.json()
  for (const item of items) {
    titulos.add(normalizar(item.title))
    for (const m of String(item.body || '').matchAll(/https:\/\/[^\s)]+/g)) urls.add(m[0])
  }
  return { urls, titulos }
}

async function crearIssue(titulo, cuerpo, etiquetas) {
  if (dryRun || !token) {
    console.log(`[DRY-RUN] Issue: ${titulo}\nLabels: ${etiquetas.join(', ')}\n`)
    return
  }
  const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: titulo, body: cuerpo, labels: etiquetas }),
    signal: AbortSignal.timeout(12_000),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`No se pudo crear el issue (${res.status}): ${text}`)
  }
  const data = await res.json()
  console.log(`Issue creado: ${data.html_url}`)
}

async function vigilarRansomwareLive() {
  const hallazgos = []
  try {
    const victims = await fetchJson('https://api.ransomware.live/v2/countryvictims/EC')
    const recientes = (Array.isArray(victims) ? victims : [])
      .filter((v) => String(v.discovered || v.published || '').slice(0, 4) >= '2026')
      .slice(0, 15)
    for (const v of recientes) {
      const victima = v.victim || v.post_title || 'Entidad sin nombre'
      const grupo = v.group || v.group_name || 'desconocido'
      const fecha = String(v.discovered || v.published || '').slice(0, 10)
      const url = v.permalink || 'https://www.ransomware.live/countrymap/EC'
      hallazgos.push({
        clave: normalizar(`${victima} ${fecha}`),
        url,
        titulo: `[Triage · Ransomware.live] ${victima} (${grupo}, ${fecha})`,
        etiquetas: ['triage', 'reivindicado'],
        cuerpo: `## Posible reivindicación detectada en Ransomware.live (EC)

- **Entidad mencionada:** ${victima}
- **Grupo:** ${grupo}
- **Fecha detectada:** ${fecha || 'Sin fecha exacta'}
- **Fuente pública (monitor):** ${url}

### Lista de verificación editorial (obligatoria antes de publicar)
- [ ] Confirmar que la entidad es ecuatoriana (alcance v1).
- [ ] Buscar comunicado oficial de la entidad, resolución de la SPDP o reporte de prensa ecuatoriana.
- [ ] Si **no** hay confirmación oficial, clasificar estrictamente como \`verificacion = 'reivindicado'\` con fecha de revisión (\`revisar\`).
- [ ] Verificar que **no** se enlazan archivos filtrados ni portales \`.onion\`.
- [ ] Añadir migración SQL en \`migrations/\` y sincronizar Firestore con \`npm run seed\`.`,
      })
    }
  } catch (err) {
    console.warn('Ransomware.live no disponible:', err.message)
  }
  return hallazgos
}

function construirHallazgoRss(item) {
  const fecha = item.dateIso ? item.dateIso.slice(0, 10) : 'sin-fecha'
  const tituloLimpio =
    item.categoria === 'google-news-rss'
      ? (item.title || '').replace(/\s+-\s+[^-]+$/, '').trim()
      : (item.title || '').trim()

  const prefijo =
    item.fuenteId === 'rss-spdp'
      ? 'SPDP'
      : item.fuenteId === 'rss-ecucert'
        ? 'EcuCERT'
        : item.categoria === 'bluesky-rss'
          ? 'Bluesky'
          : 'RSS'

  const etiquetas = ['triage']
  if (item.etiquetaFuente) etiquetas.push(item.etiquetaFuente)
  if (item.nivelSugerido === 'reivindicado') etiquetas.push('reivindicado')

  const alertas = item.banderasRojas.filter((b) => b !== 'unverified_claim')
  const bloqueAlertas = alertas.length
    ? `\n> ⚠️ **Banderas editoriales detectadas:** \`${alertas.join('`, `')}\` — verificar si corresponde a logs de infostealer o filtración reciclada antes de publicar.\n`
    : ''

  const bloqueRegistro = item.entidadesConocidas.length
    ? `- **Posible coincidencia en registro actual:** ${item.entidadesConocidas.join(', ')}\n`
    : ''

  return {
    clave: normalizar(`${tituloLimpio} ${fecha}`),
    url: item.link || '',
    titulo: `[Triage · ${prefijo}] ${tituloLimpio.slice(0, 95)}`,
    etiquetas: [...new Set(etiquetas)],
    cuerpo: `## Señal detectada vía RSS abierto (${item.fuenteNombre})

- **Titular / extracto:** ${item.title}
- **Fecha:** ${fecha}
- **Nivel sugerido:** \`${item.nivelSugerido}\`
- **Fuente:** ${item.link || 'Sin enlace'}
${bloqueRegistro}${bloqueAlertas}
### Lista de verificación editorial (obligatoria antes de publicar)
- [ ] Confirmar que la entidad afectada es ecuatoriana (alcance v1) y se trata de una brecha o sanción concreta (no artículo general ni filtración reciclada).
- [ ] Contrastar con comunicado oficial de la entidad, resolución de la SPDP o prensa ecuatoriana independiente.
- [ ] Clasificar como \`verificacion = 'confirmado'\` solo con fuente oficial o prensa contrastada; en caso contrario usar \`verificacion = 'reivindicado'\` con fecha de revisión (\`revisar\`).
- [ ] Verificar que **no** se enlazan archivos filtrados, dumps ni portales \`.onion\`.
- [ ] Añadir migración SQL en \`migrations/\` y sincronizar Firestore con \`npm run seed\`.`,
  }
}

async function vigilarFuentesRss(registro) {
  const { resultados, senales } = await consultarFuentesRss({ registro, days: rssDays })
  const activas = resultados.filter((r) => r.ok).length
  const totalItems = resultados.reduce((acc, r) => acc + r.totalItems, 0)
  console.log(
    `Fuentes RSS (ventana ${rssDays}d): ${activas}/${resultados.length} activas, ${totalItems} ítems revisados, ${senales.length} señales Ecuador.`,
  )
  for (const fallo of resultados.filter((r) => !r.ok)) {
    console.warn(`Fuente RSS no disponible [${fallo.fuente.id}]: ${fallo.error}`)
  }
  if (verbose) {
    console.table(
      resultados.map((r) => ({
        Fuente: r.fuente.id,
        Estado: r.status,
        'Lat(ms)': r.latencyMs,
        Total: r.totalItems,
        Senales: r.relevantes.length,
      })),
    )
  }
  return senales.map(construirHallazgoRss)
}

async function main() {
  const __dirname = dirname(fileURLToPath(import.meta.url))
  chdir(resolve(__dirname, '..'))

  const { brechas, empresas, fuentes } = leerRegistro()
  const urlsRegistradas = new Set(fuentes.map((f) => f.url).filter(Boolean))
  const clavesRegistradas = new Set(brechas.map((b) => normalizar(`${b.nombre} ${b.fecha}`)))
  const registro = {
    urlsRegistradas,
    entidadesNorm: empresas.map((e) => ({ id: e.id, nombre: e.nombre, clave: normalizar(e.nombre) })),
  }

  const { urls: urlsIssues, titulos: titulosIssues } = await listarIssuesExistentes()

  const candidatos = [
    ...(await vigilarRansomwareLive()),
    ...(await vigilarFuentesRss(registro)),
  ]

  const GENERIC_URLS = new Set(['https://www.ransomware.live/countrymap/EC'])
  const vistosEjecucion = new Set()
  let nuevos = 0
  for (const item of candidatos) {
    const tituloNorm = normalizar(item.titulo)
    const urlEspecifica = item.url && !GENERIC_URLS.has(item.url) ? item.url : ''
    if (
      (urlEspecifica &&
        (urlsRegistradas.has(urlEspecifica) || urlsIssues.has(urlEspecifica) || vistosEjecucion.has(urlEspecifica))) ||
      clavesRegistradas.has(item.clave) ||
      titulosIssues.has(tituloNorm) ||
      vistosEjecucion.has(`t:${tituloNorm}`)
    ) {
      continue
    }
    if (urlEspecifica) vistosEjecucion.add(urlEspecifica)
    vistosEjecucion.add(`t:${tituloNorm}`)

    await crearIssue(item.titulo, item.cuerpo, item.etiquetas)
    nuevos++
    if (nuevos >= 5) break
  }
  console.log(`Vigilancia completada: ${candidatos.length} señales revisadas, ${nuevos} issues nuevos.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
