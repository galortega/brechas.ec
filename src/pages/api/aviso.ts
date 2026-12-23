import { createHash } from 'node:crypto'
import type { APIRoute } from 'astro'
import { entretener, esGuion, permitir } from '../../data/abuso'
import { getAdminFirestore } from '../../data/firestore'

export const prerender = false

const response = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })

export const ALL: APIRoute = async ({ request, url }) => {
  if (request.method !== 'POST') return response(405)
  if (esGuion(request)) {
    await entretener()
    return response(201)
  }
  const origin = request.headers.get('origin')
  if (origin && origin !== url.origin) return response(403)
  if (request.headers.get('content-type') !== 'application/octet-stream') return response(415)
  // 384 bytes de clave RSA-OAEP 3072 + 12 de IV + 16 de tag AES-GCM + 20–9000 bytes UTF-8.
  const size = Number(request.headers.get('content-length'))
  if (!Number.isInteger(size) || size < 432 || size > 9412) return response(413)

  try {
    if (!(await permitir(request, 'aviso'))) return response(429)
    const data = await request.arrayBuffer()
    if (data.byteLength !== size) return response(400)

    const buf = Buffer.from(data)
    const docId = 'aviso-' + createHash('sha256').update(buf).digest('hex')
    const db = getAdminFirestore()
    if (!db) return response(503)

    const ref = db.collection('avisos').doc(docId)
    const existing = await ref.get()
    if (existing.exists) return response(409)

    const now = new Date()
    const expires = new Date(now.getTime() + 30 * 86_400_000)
    await ref.set({
      payload: buf.toString('base64'),
      sizeBytes: buf.byteLength,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    })
    return response(201)
  } catch (err) {
    console.error('Error guardando aviso cifrado:', err instanceof Error ? err.message : err)
    return response(503)
  }
}
