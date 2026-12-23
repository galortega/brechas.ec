import { leerRegistro } from './registro.mjs'

const dryRun = process.argv.includes('--dry-run')
const repo = process.env.GITHUB_REPOSITORY || 'galortega/brechas.ec'
const token = process.env.GITHUB_TOKEN

const normalizar = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'brechas.ec-vigilancia/1.0' } })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.json()
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'brechas.ec-vigilancia/1.0' } })
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
  return res.text()
}

async function listarIssuesExistentes() {
  if (!token) return new Set()
  const urls = new Set()
  const titulos = new Set()
  const res = await fetch(
    `https://api.github.com/repos/${repo}/issues?state=all&labels=triage&per_page=100`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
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

async function vigilarSpdp() {
  const hallazgos = []
  try {
    const html = await fetchText('https://www.spdp.gob.ec/prensa/')
    const enlaces = [...html.matchAll(/<a[^>]+href="(https:\/\/www\.spdp\.gob\.ec\/[^"]+)"[^>]*>([^<]{15,180})<\/a>/gi)]
    const palabrasClave = /sanci[oó]n|multa|vulneraci[oó]n|brecha|resoluci[oó]n|infracci[oó]n/i
    const vistos = new Set()
    for (const [, url, textoRaw] of enlaces) {
      const texto = textoRaw.replace(/\s+/g, ' ').trim()
      if (!palabrasClave.test(texto) || vistos.has(url)) continue
      vistos.add(url)
      hallazgos.push({
        clave: normalizar(texto),
        url,
        titulo: `[Triage · SPDP] ${texto.slice(0, 90)}`,
        etiquetas: ['triage', 'spdp'],
        cuerpo: `## Publicación detectada en SPDP Ecuador

- **Titular:** ${texto}
- **URL:** ${url}

### Lista de verificación editorial
- [ ] Confirmar si corresponde a una vulneración de datos o sanción administrativa bajo la LOPDP.
- [ ] Extraer número de resolución, monto en USD y datos afectados.
- [ ] Documentar como \`verificacion = 'confirmado'\` si corresponde e incorporar a \`migrations/\` y Firestore.`,
      })
    }
  } catch (err) {
    console.warn('SPDP no disponible:', err.message)
  }
  return hallazgos.slice(0, 8)
}

async function vigilarEcuCert() {
  const hallazgos = []
  try {
    const html = await fetchText('https://www.ecucert.gob.ec/alertas/')
    const enlaces = [...html.matchAll(/<a[^>]+href="(https:\/\/www\.ecucert\.gob\.ec\/[^"]+)"[^>]*>([^<]{15,180})<\/a>/gi)]
    const palabrasClave = /ransomware|filtraci[oó]n|brecha|vulneraci[oó]n|suplantaci[oó]n|ecuador/i
    const vistos = new Set()
    for (const [, url, textoRaw] of enlaces) {
      const texto = textoRaw.replace(/\s+/g, ' ').trim()
      if (!palabrasClave.test(texto) || vistos.has(url)) continue
      vistos.add(url)
      hallazgos.push({
        clave: normalizar(texto),
        url,
        titulo: `[Triage · EcuCERT] ${texto.slice(0, 90)}`,
        etiquetas: ['triage', 'ecucert'],
        cuerpo: `## Alerta detectada en EcuCERT (ARCOTEL)

- **Título:** ${texto}
- **URL:** ${url}

### Lista de verificación editorial
- [ ] Evaluar si nombra una entidad ecuatoriana afectada o una campaña relevante para el registro.
- [ ] Contrastar con comunicados oficiales antes de incorporar al registro.`,
      })
    }
  } catch (err) {
    console.warn('EcuCERT no disponible:', err.message)
  }
  return hallazgos.slice(0, 8)
}

async function main() {
  const { brechas, fuentes } = leerRegistro()
  const urlsRegistradas = new Set(fuentes.map((f) => f.url).filter(Boolean))
  const clavesRegistradas = new Set(brechas.map((b) => normalizar(`${b.nombre} ${b.fecha}`)))
  const { urls: urlsIssues, titulos: titulosIssues } = await listarIssuesExistentes()

  const candidatos = [
    ...(await vigilarRansomwareLive()),
    ...(await vigilarSpdp()),
    ...(await vigilarEcuCert()),
  ]

  let nuevos = 0
  for (const item of candidatos) {
    if (
      urlsRegistradas.has(item.url) ||
      urlsIssues.has(item.url) ||
      clavesRegistradas.has(item.clave) ||
      titulosIssues.has(normalizar(item.titulo))
    ) {
      continue
    }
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
