import { fecha } from './registro.ts'

export const portalSpdp = 'https://www.spdp.gob.ec/'
export const portalDerechosSpdp = 'https://servicios.spdp.gob.ec/'
export const asunto = 'Solicitud de acceso a mis datos personales (LOPDP)'
export const asuntoSupresion = 'Solicitud de eliminación de mis datos personales (LOPDP)'

const saludo = (entidad?: string, aviso?: string) =>
  `A la persona responsable o Delegado de Protección de Datos${entidad ? ' de ' + entidad : ''}:

Me llamo [nombre y apellidos].${aviso ? ` Les escribo en relación con el incidente de seguridad documentado el ${fecha(aviso)}.` : ''}`

const firma = `Pueden identificarme a través de este correo electrónico. Si requieren verificación adicional, indíquenme el dato estrictamente necesario. No adjunto copia de mi cédula salvo justificación legal.

Atentamente,
[nombre y apellidos]`

/** Solicitud de acceso al amparo del artículo 13 y artículo 43 de la LOPDP de Ecuador. */
export function solicitud(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)}

Al amparo del artículo 13 de la Ley Orgánica de Protección de Datos Personales (LOPDP) del Ecuador, solicito que me confirmen de forma gratuita y dentro del plazo legal de 15 días:

1. Si algún incidente o vulneración de seguridad ha afectado a mis datos personales y qué categorías exactas resultaron expuestas.
2. Qué datos personales míos conservan y con qué finalidad los tratan.
3. A qué terceros o encargados han transferido o comunicado mis datos, dentro o fuera del Ecuador.
4. Durante cuánto tiempo conservarán mi información.
5. Las medidas técnicas y organizativas adoptadas para mitigar el impacto del incidente (artículo 43 de la LOPDP).

${firma}`
}

/** Solicitud de eliminación al amparo del artículo 15 de la LOPDP de Ecuador. */
export function supresion(entidad?: string, aviso?: string) {
  return `${saludo(entidad, aviso)} Ya no mantengo relación comercial ni contractual con ustedes.

Al amparo del artículo 15 de la Ley Orgánica de Protección de Datos Personales (LOPDP) del Ecuador, solicito la eliminación de mis datos personales que ya no sean necesarios para la finalidad con la que fueron recabados y la confirmación escrita en el plazo legal de 15 días.

Si una obligación legal exige conservar algún registro específico, indíquenme cuál es, el fundamento normativo y el plazo de conservación correspondiente.

${firma}`
}

export const correo = (destino: string, texto: string, tema = asunto) =>
  `mailto:${destino}?subject=${encodeURIComponent(tema)}&body=${encodeURIComponent(texto.replaceAll('\n', '\r\n'))}`
