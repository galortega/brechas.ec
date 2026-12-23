import { codigoDatos, type Dato } from './guias.ts'

const patrones: [letra: string, patron: RegExp][] = [
  [
    'n',
    /\bnombres?\b(?! de usuario| y clave de la red)|\bapellidos?\b|datos identificativos|datos (basicos|de (identidad|identificacion))/,
  ],
  [
    'g',
    /(copias?|imagen|imagenes|fotocopias?) (escaneadas? )?(de la |de los?|del|de )?(cedula|dni|documento|pasaporte)|documentos? de identidad escaneados|biometria|reconocimiento facial|selfis?\b|selfies?\b|\bfoto(grafia)?s?\b/,
  ],
  ['f', /(fecha|ano|lugar) (y el lugar )?de nacimiento/],
  ['e', /\bcorreos?\b(?! postal)/],
  ['o', /\btelefonos?\b|\bcelulares?\b|\bmoviles\b|\bmovil\b/],
  ['a', /\bdireccion(es)?\b(?! (ip|de correo|del? correo|electronica|profesional))|\bdomicilios?\b/],
  ['q', /seguridad social|\biess\b|\bbiess\b/],
  ['x', /\bsexo\b|(?<!violencia de )\bgenero\b|\bnacionalidad\b|estado civil/],
  [
    'l',
    /\bnominas?\b(?! de (empleados|la plantilla))|salariales|laborales|\bpuestos?\b|curriculos?|\bprofesion\b|situacion laboral|academicos?|nivel educativo/,
  ],
  ['k', /\bpolizas?\b|\bcontratos?\b|productos? contratados?/],
  [
    'p',
    /\bpedidos?\b|(?<!tarjeta para )\bcompras?\b|comprados|(?<!se cobran las )\bfacturas?\b|facturacion/,
  ],
  [
    'r',
    /\breservas?\b|\bestancia\b|\bbilletes?\b|\btrayectos\b|\bhotel(es)?\b|\bviajes\b|alojamiento/,
  ],
  ['v', /\bplacas?\b|\bmatriculas?\b|vehicular(es)?|licencias? de conducir/],
]

const sinTildes = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const descarte =
  /\b(no|ni|sin|exclu\w+|descart\w+|niega|nego|atacantes? (dicen?|afirm\w+|asegur\w+)|grupo atacante afirma)\b.*/
const sinConfirmar = /^(no hay datos afectados confirmados|sin confirmar|no ha confirmado)/

export function detallar(texto: string, expuestos: Dato[]) {
  const limpio = sinTildes(texto)
  const afirmado = sinConfirmar.test(limpio)
    ? ''
    : limpio
        .replace(/(^|\. )de la plantilla.*/, '')
        .split(/[.;:]\s+/)
        .filter((frase) => !frase.includes('fue un error'))
        .map((frase) => frase.replace(descarte, ''))
        .join('. ')
  const contacto = expuestos.includes('contacto')
  const letras = patrones
    .filter(([letra, patron]) => (contacto || !'eoa'.includes(letra)) && patron.test(afirmado))
    .map(([letra]) => letra)
  const detallado = letras.some((letra) => 'eoa'.includes(letra))
  const guias = codigoDatos(expuestos.filter((dato) => dato !== 'contacto' || !detallado))
  return guias + letras.join('')
}
