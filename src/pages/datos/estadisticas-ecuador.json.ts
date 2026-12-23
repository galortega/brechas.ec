import { json } from '../../data/ecuador-descargas'

export const prerender = true

export const GET = () =>
  new Response(json, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
