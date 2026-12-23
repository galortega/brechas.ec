#!/usr/bin/env node
/**
 * Fuentes abiertas RSS (Opción B — $0/mes) para vigilancia de brechas en Ecuador.
 *
 * Incluye:
 * - Bluesky RSS nativo de monitores activos de ransomware y amenazas
 * - Google News Ecuador RSS (con filtro de sufijo de medio y ventana temporal)
 * - Feeds RSS oficiales de SPDP y EcuCERT
 * - Prensa técnica internacional (filtrada estrictamente por Ecuador)
 *
 * Uso diagnóstico:
 *   node scripts/fuentes-rss.mjs --self-test
 *   node scripts/fuentes-rss.mjs --days=30
 *   node scripts/fuentes-rss.mjs --json
 */

import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chdir } from 'node:process'
import { leerRegistro } from './registro.mjs'

const USER_AGENT = 'brechas.ec-vigilancia/1.1 (+https://github.com/galortega/brechas.ec)'

export const normalizar = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim()

export function construirFuentesRss(daysWindow = 14) {
  const gnewsWhen = daysWindow && Number.isFinite(daysWindow) && daysWindow > 0 ? ` when:${Math.ceil(daysWindow)}d` : ''

  return [
    // 1. Bluesky — RSS nativo por perfil (gratis, sin autenticación; ventana de 15-30 posts -> sondear cada 6h)
    {
      id: 'bsky-falconfeeds',
      nombre: 'Bluesky · FalconFeeds.io',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/falconfeedsio.bsky.social/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-hackmanac',
      nombre: 'Bluesky · Hackmanac',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/hackmanac.com/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-cyberintelligence',
      nombre: 'Bluesky · CyberIntelligence',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/cyberintelligence.bsky.social/rss',
      confianza: 'reivindicado',
      requiereEcuador: true,
      requiereSenalBrecha: false,
    },
    {
      id: 'bsky-therecord',
      nombre: 'Bluesky · The Record',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/therecordmedia.bsky.social/rss',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'bsky-campuscodi',
      nombre: 'Bluesky · Catalin Cimpanu',
      categoria: 'bluesky-rss',
      etiqueta: 'bluesky',
      url: 'https://bsky.app/profile/campuscodi.risky.biz/rss',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },

    // 2. Google News RSS (edición Ecuador, es-419)
    {
      id: 'gnews-ec-brechas',
      nombre: 'Google News EC · brechas y ciberataques',
      categoria: 'google-news-rss',
      etiqueta: 'prensa',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("filtración de datos" OR "brecha de datos" OR "ciberataque" OR ransomware) Ecuador${gnewsWhen}`,
        ) +
        '&hl=es-419&gl=EC&ceid=EC:es-419',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'gnews-ec-spdp',
      nombre: 'Google News EC · SPDP sanciones/multas',
      categoria: 'google-news-rss',
      etiqueta: 'spdp',
      url:
        'https://news.google.com/rss/search?q=' +
        encodeURIComponent(
          `("SPDP" OR "Superintendencia de Protección de Datos") (sanción OR multa OR vulneración OR filtración) Ecuador${gnewsWhen}`,
        ) +
        '&hl=es-419&gl=EC&ceid=EC:es-419',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },

    // 3. Feeds RSS oficiales de Ecuador
    {
      id: 'rss-spdp',
      nombre: 'SPDP Ecuador · RSS oficial',
      categoria: 'oficial-ec',
      etiqueta: 'spdp',
      url: 'https://www.spdp.gob.ec/feed/',
      confianza: 'oficial',
      requiereEcuador: false,
      requiereSenalBrecha: true,
      regexSenalCustom: /\b(sancion|sanciones|multa|multas|vulneracion|brecha|resolucion|infraccion|filtracion)\b/i,
    },
    {
      id: 'rss-ecucert',
      nombre: 'EcuCERT (ARCOTEL) · RSS oficial',
      categoria: 'oficial-ec',
      etiqueta: 'ecucert',
      url: 'https://www.ecucert.gob.ec/feed/',
      confianza: 'oficial',
      requiereEcuador: false,
      requiereSenalBrecha: true,
      regexSenalCustom: /\b(ransomware|filtracion|brecha|vulneracion|ciberataque|suplantacion|incidente)\b/i,
    },

    // 4. Prensa técnica internacional (filtrada por Ecuador)
    {
      id: 'rss-bleepingcomputer',
      nombre: 'BleepingComputer · RSS',
      categoria: 'prensa-global',
      etiqueta: 'prensa',
      url: 'https://www.bleepingcomputer.com/feed/',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
    {
      id: 'rss-thehackernews',
      nombre: 'The Hacker News · RSS',
      categoria: 'prensa-global',
      etiqueta: 'prensa',
      url: 'https://feeds.feedburner.com/TheHackersNews',
      confianza: 'prensa',
      requiereEcuador: true,
      requiereSenalBrecha: true,
    },
  ]
}

export function decodeHtmlEntities(str) {
  if (!str) return ''
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
    const match = block.match(re)
    if (match) return decodeHtmlEntities(match[1])
  }
  return ''
}

function extractLink(block) {
  const atomHref = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i)
  if (atomHref) return decodeHtmlEntities(atomHref[1])
  return extractTag(block, ['link', 'guid'])
}

/**
 * Parser XML mínimo sin dependencias externas para RSS 2.0 y Atom.
 */
export function parseFeedXml(xml) {
  const items = []
  const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml)
  const blockRegex = isAtom ? /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi : /<item\b[^>]*>([\s\S]*?)<\/item>/gi

  for (const match of xml.matchAll(blockRegex)) {
    const block = match[1]
    const title = extractTag(block, ['title'])
    const description = extractTag(block, ['description', 'summary', 'content:encoded', 'content'])
    const link = extractLink(block)
    const pubDateRaw = extractTag(block, ['pubDate', 'published', 'updated', 'dc:date'])
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null
    const dateIso = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null

    items.push({
      title: title || description.slice(0, 120),
      description,
      link,
      dateIso,
    })
  }
  return items
}

const REGEX_ECUADOR = [
  /\becuador\b/i,
  /\becuatorian[oa]s?\b/i,
  /\bquito\b/i,
  /\bguayaquil\b/i,
  /\bcuenca\b/i,
  /\b[a-z0-9-]+\.(?:gob|com|org|edu|net|fin|mil)\.ec\b/i,
  /\bspdp\b/i,
  /\blopdp\b/i,
  /\becucert\b/i,
  /\barcotel\b/i,
  /\biess\b/i,
  /\bcnt\s+ep\b/i,
  /\bepmmop\b/i,
  /\bsercop\b/i,
  /\bregistro\s+civil\b/i,
  /\bbanco\s+pichincha\b/i,
  /\bbanco\s+guayaquil\b/i,
  /\bprodubanco\b/i,
  /\bligapro\b/i,
  /\bsuperintendencia\s+de\s+proteccion\s+de\s+datos\b/i,
]

const REGEX_FALSO_POSITIVO_EC = /\bcuenca\b.*\b(espana|castilla|la mancha|madrid)\b|\bequator\b/i

const REGEX_SENAL_BRECHA =
  /\b(breach|brecha|filtracion|filtraciones|leak|leaked|ransomware|ciberataque|cyberattack|hacke[oa]|hacked|vulneracion|exfiltrat\w*|base\s+de\s+datos|database|sancion|sanciones|multa|multas|extorsion|dark\s*web|data\s+dump|stealer)\b/i

// Excluye artículos puramente educativos o guías generales que no reportan un incidente concreto
const REGEX_RUIDO_EDITORIAL =
  /\b(como\s+protegerse|que\s+medidas\s+deben\s+tomar|la\s+urgencia\s+de\s+modernizar|plan\s+nacional\s+de\s+seguridad)\b/i

const REGEX_STEALER_LOG =
  /\b(infostealer|stealer\s+logs?|redline|lumma|vidar|racoon|combo\s*list|combolist|ulp\s+logs?|credentials?\s+logs?)\b/i

const REGEX_DUMP_RECICLADO =
  /\b(novaestrat|registro\s+civil\s+2019|old\s+dump|recycled|resurfaced|repost(?:ed)?\s+leak|2019\s+leak)\b/i

function limpiarTextoParaRelevancia(item, fuente) {
  let titulo = item.title || ''
  let desc = item.description || ''
  if (fuente.categoria === 'google-news-rss') {
    // Retira " - Nombre del Medio" (p. ej. "- Panorama Ecuador") para evitar falsos positivos en noticias internacionales
    titulo = titulo.replace(/\s+-\s+[^-]+$/, '').trim()
    desc = ''
  }
  return `${titulo} ${desc}`.trim()
}

export function evaluarItemRss(item, fuente, registro) {
  const textoRelevancia = limpiarTextoParaRelevancia(item, fuente)
  const norm = normalizar(textoRelevancia)
  const normTitulo = normalizar(
    fuente.categoria === 'google-news-rss' ? (item.title || '').replace(/\s+-\s+[^-]+$/, '') : item.title || '',
  )

  const matchEcuador = REGEX_ECUADOR.some((re) => re.test(norm)) && !REGEX_FALSO_POSITIVO_EC.test(norm)
  const regexSenal = fuente.regexSenalCustom || REGEX_SENAL_BRECHA
  const matchBrecha = regexSenal.test(norm)
  const esRuidoEditorial = REGEX_RUIDO_EDITORIAL.test(normTitulo)

  const pasaEcuador = fuente.requiereEcuador ? matchEcuador : true
  const pasaBrecha = fuente.requiereSenalBrecha ? matchBrecha : true
  const relevante = pasaEcuador && pasaBrecha && !esRuidoEditorial

  const banderasRojas = []
  if (REGEX_STEALER_LOG.test(norm)) banderasRojas.push('possible_stealer_log')
  if (REGEX_DUMP_RECICLADO.test(norm)) banderasRojas.push('possible_recycled_dump')
  if (fuente.confianza === 'reivindicado') banderasRojas.push('unverified_claim')

  const nivelSugerido =
    fuente.confianza === 'oficial'
      ? 'confirmado_candidato'
      : fuente.confianza === 'prensa'
        ? 'verificar_prensa'
        : 'reivindicado'

  const urlRegistrada = Boolean(item.link && registro?.urlsRegistradas?.has(item.link))
  const entidadesConocidas = (registro?.entidadesNorm || [])
    .filter((e) => e.clave.length >= 4 && norm.includes(e.clave))
    .map((e) => e.nombre)

  return {
    ...item,
    fuenteId: fuente.id,
    fuenteNombre: fuente.nombre,
    categoria: fuente.categoria,
    etiquetaFuente: fuente.etiqueta,
    relevante,
    matchEcuador,
    matchBrecha,
    nivelSugerido,
    banderasRojas,
    urlRegistrada,
    entidadesConocidas,
  }
}

async function consultarFuente(fuente, timeoutMs, registro, cutoffMs) {
  const inicio = performance.now()
  try {
    const res = await fetch(fuente.url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(timeoutMs),
    })
    const latencyMs = Math.round(performance.now() - inicio)
    if (!res.ok) {
      return {
        fuente,
        ok: false,
        status: `HTTP ${res.status}`,
        latencyMs,
        totalItems: 0,
        itemsEnVentana: 0,
        relevantes: [],
        newestAgeHours: null,
        windowSpanHours: null,
        error: `HTTP ${res.status}`,
      }
    }

    const rawItems = parseFeedXml(await res.text())
    const itemsEnVentana = cutoffMs
      ? rawItems.filter((it) => !it.dateIso || Date.parse(it.dateIso) >= cutoffMs)
      : rawItems

    const evaluados = itemsEnVentana.map((it) => evaluarItemRss(it, fuente, registro))
    const relevantes = evaluados.filter((it) => it.relevante)

    const fechasMs = rawItems.map((it) => (it.dateIso ? Date.parse(it.dateIso) : NaN)).filter((t) => !Number.isNaN(t))
    const newestMs = fechasMs.length ? Math.max(...fechasMs) : null
    const oldestMs = fechasMs.length ? Math.min(...fechasMs) : null
    const newestAgeHours = newestMs ? Number(((Date.now() - newestMs) / 3_600_000).toFixed(1)) : null
    const windowSpanHours =
      newestMs !== null && oldestMs !== null ? Number(((newestMs - oldestMs) / 3_600_000).toFixed(1)) : null

    return {
      fuente,
      ok: true,
      status: `HTTP ${res.status}`,
      latencyMs,
      totalItems: rawItems.length,
      itemsEnVentana: itemsEnVentana.length,
      relevantes,
      newestAgeHours,
      windowSpanHours,
      error: null,
    }
  } catch (err) {
    const latencyMs = Math.round(performance.now() - inicio)
    const msg = err?.cause?.code || err?.name || err?.message || 'Error desconocido'
    return {
      fuente,
      ok: false,
      status: 'ERR',
      latencyMs,
      totalItems: 0,
      itemsEnVentana: 0,
      relevantes: [],
      newestAgeHours: null,
      windowSpanHours: null,
      error: `${msg}: ${err.message}`,
    }
  }
}

export async function consultarFuentesRss({ registro, days = 14, timeoutMs = 12_000 } = {}) {
  const fuentes = construirFuentesRss(days)
  const cutoffMs = days && Number.isFinite(days) && days > 0 ? Date.now() - days * 86_400_000 : null

  const resultados = await Promise.all(
    fuentes.map((fuente) => consultarFuente(fuente, timeoutMs, registro, cutoffMs)),
  )

  const vistos = new Set()
  const senales = []
  for (const r of resultados) {
    for (const item of r.relevantes) {
      const claveTitulo = normalizar(
        item.categoria === 'google-news-rss' ? (item.title || '').replace(/\s+-\s+[^-]+$/, '') : item.title || '',
      )
      const clave = item.link || claveTitulo
      if (vistos.has(clave) || (claveTitulo && vistos.has(`t:${claveTitulo}`))) continue
      vistos.add(clave)
      if (claveTitulo) vistos.add(`t:${claveTitulo}`)
      senales.push(item)
    }
  }

  senales.sort((a, b) => (Date.parse(b.dateIso || 0) || 0) - (Date.parse(a.dateIso || 0) || 0))
  return { resultados, senales }
}

export function ejecutarSelfTest() {
  const registroMock = {
    urlsRegistradas: new Set(['https://example.com/ya-registrada']),
    entidadesNorm: [{ id: 'cnt', nombre: 'CNT EP', clave: 'cnt ep' }],
  }
  const fuentes = construirFuentesRss(14)

  const rssSample = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0"><channel><title>Test</title>
    <item>
      <title><![CDATA[Ransomware hits Ecuador municipality]]></title>
      <link>https://bsky.app/profile/falconfeedsio.bsky.social/post/abc123</link>
      <pubDate>Wed, 23 Dec 2026 12:00:00 GMT</pubDate>
      <description>Threat actor claims 40 GB exfiltrated from municipio.gob.ec in Quito, Ecuador.</description>
    </item>
    <item>
      <title>Lumma stealer logs for Ecuadorian users + Novaestrat 2019 leak repost</title>
      <link>https://example.com/ya-registrada</link>
      <pubDate>Tue, 22 Dec 2026 12:00:00 GMT</pubDate>
      <description>Combo list circulating on Telegram.</description>
    </item>
    <item>
      <title>Ransomware hits hospital in Cuenca, Spain</title>
      <link>https://example.com/spain</link>
      <pubDate>Mon, 21 Dec 2026 12:00:00 GMT</pubDate>
      <description>Hospital in Cuenca, Castilla-La Mancha, España.</description>
    </item>
  </channel></rss>`

  const parsedRss = parseFeedXml(rssSample)
  if (parsedRss.length !== 3) throw new Error(`Se esperaban 3 items RSS, se obtuvieron ${parsedRss.length}`)

  const fuenteBsky = fuentes[0]
  const ev0 = evaluarItemRss(parsedRss[0], fuenteBsky, registroMock)
  const ev1 = evaluarItemRss(parsedRss[1], fuenteBsky, registroMock)
  const ev2 = evaluarItemRss(parsedRss[2], fuenteBsky, registroMock)

  if (!ev0.relevante || ev0.nivelSugerido !== 'reivindicado') {
    throw new Error('Falló clasificación del ítem válido de Ecuador')
  }
  if (
    !ev1.banderasRojas.includes('possible_stealer_log') ||
    !ev1.banderasRojas.includes('possible_recycled_dump') ||
    !ev1.urlRegistrada
  ) {
    throw new Error('Falló detección de banderas rojas o dedup por URL')
  }
  if (ev2.relevante) {
    throw new Error('Falló exclusión de falso positivo (Cuenca, España)')
  }

  const fuenteGnews = fuentes.find((f) => f.id === 'gnews-ec-brechas')
  const evGnewsFalsoPos = evaluarItemRss(
    {
      title: 'Ciberataque masivo paraliza banca digital de Portugal - Panorama Ecuador',
      description: 'Panorama Ecuador',
      link: 'https://news.google.com/rss/articles/test-fp',
      dateIso: '2026-12-22T20:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  if (evGnewsFalsoPos.relevante) {
    throw new Error('Falló exclusión de falso positivo por nombre de medio en Google News')
  }

  const evEditorial = evaluarItemRss(
    {
      title: 'Filtración de datos y estafas en Ecuador: ¿por qué circulan y cómo protegerse? - Diario La Hora',
      description: '',
      link: 'https://news.google.com/rss/articles/test-ed',
      dateIso: '2026-12-22T20:00:00.000Z',
    },
    fuenteGnews,
    registroMock,
  )
  if (evEditorial.relevante) {
    throw new Error('Falló exclusión de artículo puramente educativo')
  }

  const fuenteSpdp = fuentes.find((f) => f.id === 'rss-spdp')
  const evSpdpOnu = evaluarItemRss(
    {
      title: 'La SPDP expone ante la Relatora Especial de la ONU los avances de Ecuador en protección de datos personales',
      description: 'Reunión institucional sobre la LOPDP en Ginebra.',
      link: 'https://www.spdp.gob.ec/onu-avances/',
      dateIso: '2026-12-14T19:45:00.000Z',
    },
    fuenteSpdp,
    registroMock,
  )
  if (evSpdpOnu.relevante) {
    throw new Error('Falló filtro estricto de SPDP para comunicados sin sanción ni brecha')
  }

  console.log('Self-test OK: parser RSS/Atom, filtro Ecuador, Google News suffix, SPDP estricto, ruido editorial y banderas rojas verificados.')
}

function imprimirTabla(resultados, senales) {
  const filas = resultados.map((r) => ({
    Fuente: r.fuente.id,
    Cat: r.fuente.categoria,
    Estado: r.status,
    'Lat(ms)': r.latencyMs,
    Total: r.totalItems,
    'EC+Brecha': r.relevantes.length,
    Nuevos: r.relevantes.filter((it) => !it.urlRegistrada).length,
    RedFlags: r.relevantes.filter((it) => it.banderasRojas.some((b) => b !== 'unverified_claim')).length,
    'Último(h)': r.newestAgeHours ?? '-',
    'Ventana(h)': r.windowSpanHours ?? '-',
  }))
  console.table(filas)

  const errores = resultados.filter((r) => !r.ok)
  if (errores.length) {
    console.log('\nFuentes con error:')
    for (const e of errores) console.log(`- [${e.fuente.id}] ${e.error}`)
  }

  console.log(
    `\nResumen RSS ($0/mes): ${resultados.filter((r) => r.ok).length}/${resultados.length} fuentes activas | ` +
      `${resultados.reduce((s, r) => s + r.totalItems, 0)} ítems totales | ${senales.length} señales Ecuador deduplicadas.\n`,
  )
  for (const [idx, item] of senales.entries()) {
    const fecha = item.dateIso ? item.dateIso.slice(0, 10) : 'sin-fecha'
    const flags = item.banderasRojas.length ? ` | flags=[${item.banderasRojas.join(', ')}]` : ''
    const ent = item.entidadesConocidas.length ? ` | registro=[${item.entidadesConocidas.join(', ')}]` : ''
    console.log(`${idx + 1}. [${item.fuenteId}] (${fecha}) [${item.nivelSugerido}]${flags}${ent}`)
    console.log(`   ${item.title}`)
    if (item.link) console.log(`   ${item.link}`)
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) {
    ejecutarSelfTest()
    return
  }

  const __dirname = dirname(fileURLToPath(import.meta.url))
  chdir(resolve(__dirname, '..'))
  const { empresas, fuentes } = leerRegistro()
  const registro = {
    urlsRegistradas: new Set(fuentes.map((f) => f.url).filter(Boolean)),
    entidadesNorm: empresas.map((e) => ({ id: e.id, nombre: e.nombre, clave: normalizar(e.nombre) })),
  }

  const daysArg = args.find((a) => a.startsWith('--days='))
  const days = daysArg ? Number(daysArg.split('=')[1]) : 14
  const { resultados, senales } = await consultarFuentesRss({ registro, days })

  if (args.includes('--json')) {
    console.log(JSON.stringify({ timestamp: new Date().toISOString(), days, resultados, senales }, null, 2))
    return
  }
  imprimirTabla(resultados, senales)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
