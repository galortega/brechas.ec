import { expect, test } from 'bun:test'
import { guias } from '../src/data/guias-textos'

const ruta = '/borrador-reclamo-spdp.txt'
const borrador = () => Bun.file(new URL('../public' + ruta, import.meta.url)).text()

test('las guías que mandan a reclamar ante la SPDP enlazan al borrador', () => {
  const conEnlace = Object.entries(guias)
    .filter(([, guia]) => JSON.stringify(guia).includes(ruta))
    .map(([dato]) => dato)
  expect(conEnlace).toEqual(['dni', 'salud'])
})

test('el borrador lleva su licencia y el enlace a la guía de origen', async () => {
  const texto = await borrador()
  expect(texto).toContain('CC BY 4.0')
  expect(texto).toContain('https://guia-brechas-ecuador.vercel.app/cartas/')
})
