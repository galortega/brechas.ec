import { entretener, esGuion, permitir } from '../../data/abuso'

export const prerender = false

export async function GET({ request }: { request: Request }) {
  if (!(await permitir(request, 'correo').catch(() => true))) {
    if (esGuion(request)) await entretener()
    return new Response(null, { status: 429, headers: { 'Cache-Control': 'no-store' } })
  }
  const activo = process.env.CORREO_ACTIVO === '1'
  return Response.json(
    { activo },
    { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } },
  )
}
