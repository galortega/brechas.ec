import type { Dato } from './guias'

type Paso = [titulo: string, texto: string]

export interface Guia {
  titulo: string
  descripcion: string
  entrada: string[]
  ahora: Paso[]
  usado: { titulo: string; pasos: Paso[] }
  innecesario: string[]
  fuentes: [string, string][]
}

export const revisionGuias = '2026-12-23'

const spdp = 'https://www.spdp.gob.ec/'
const ecucert = 'https://www.ecucert.gob.ec/'
const superBancos = 'https://www.superbancos.gob.ec/'
const fiscalia = 'https://www.fiscalia.gob.ec/'
const borradorSpdp =
  'El reclamo se presenta en el [formulario de solicitud de la SPDP](https://servicios.spdp.gob.ec/solicitud), que exige haber hecho antes tu pedido a la entidad. Para llenarlo, usa este [borrador](/borrador-reclamo-spdp.txt) de la [Guía de brechas de datos en Ecuador](https://guia-brechas-ecuador.vercel.app/cartas/) (CC BY 4.0).'

export const guias: Record<Dato, Guia> = {
  dni: {
    titulo: 'Qué hago si se filtró mi cédula, RUC o pasaporte',
    descripcion:
      'Cómo vigilar si alguien solicita créditos o contrata servicios con tu cédula o RUC en Ecuador: buró de crédito, Superintendencia de Bancos, Fiscalía y SPDP.',
    entrada: [
      'Con tu nombre y número de cédula o RUC, terceros pueden intentar suplantar tu identidad para solicitar créditos, abrir líneas telefónicas o realizar fraudes de ingeniería social. Si además se filtró una fotografía o copia del documento, el riesgo aumenta.',
      'El número de cédula en Ecuador no cambia al renovar el documento; lo más efectivo es monitorear tu historial crediticio y nunca validar identidad solo con la cédula.',
    ],
    ahora: [
      [
        'Conserva el aviso o la evidencia de la brecha',
        'Guarda el correo, comunicado o captura donde conste el incidente: te servirá como respaldo ante bancos, operadoras, la SPDP o la Fiscalía.',
      ],
      [
        'Revisa tu reporte crediticio y obligaciones vigentes',
        'Consulta periódicamente tus operaciones de crédito reportadas en el sistema financiero mediante la [Superintendencia de Bancos](https://www.superbancos.gob.ec/) y los burós autorizados en Ecuador (como Equifax o Aval Buró) para detectar créditos o garantías que no reconoces.',
      ],
      [
        'Revisa tus líneas telefónicas y servicios registrados',
        'Comprueba con tu operadora móvil si existen líneas o portabilidades tramitadas a tu nombre sin autorización.',
      ],
      [
        'No envíes copias de tu cédula por WhatsApp o correo sin marca de agua',
        'Desconfía de quien te pida una foto de tu cédula para «verificar si fuiste afectado». Cuando un trámite legítimo exija copia, escribe encima la fecha y el propósito exclusivo.',
      ],
    ],
    usado: {
      titulo: 'Si ya suplantaron tu identidad',
      pasos: [
        [
          'Presenta denuncia ante la Fiscalía General del Estado',
          `La suplantación de identidad y el fraude informático están tipificados en el COIP. Reúne las pruebas y acude a la [Fiscalía General del Estado](${fiscalia}).`,
        ],
        [
          'Impugna el contrato o deuda ante la entidad',
          'Adjunta la denuncia y solicita por escrito la anulación del contrato y la eliminación o rectificación de tus datos en burós de crédito.',
        ],
        [
          'Reclama ante la SPDP',
          `Si el responsable no atiende tu solicitud de rectificación o eliminación en el plazo de 15 días de la LOPDP, presenta un reclamo ante la [Superintendencia de Protección de Datos Personales](${spdp}). ${borradorSpdp}`,
        ],
      ],
    },
    innecesario: [
      'Renovar la cédula no cambia tu número de identificación; solo es necesario si perdiste el documento físico o está caducado.',
      'No entregues dinero ni datos bancarios a gestores que prometan «limpiar» filtraciones en internet.',
    ],
    fuentes: [
      ['SPDP · Superintendencia de Protección de Datos Personales', spdp],
      ['Superintendencia de Bancos del Ecuador', superBancos],
      ['Fiscalía General del Estado', fiscalia],
    ],
  },
  iban: {
    titulo: 'Qué hago si se filtró mi número de cuenta bancaria',
    descripcion:
      'Qué riesgos existen si se expone tu número de cuenta en Ecuador, cómo activar alertas en tu banco y cómo reclamar ante la Superintendencia de Bancos.',
    entrada: [
      'Conocer tu número de cuenta por sí solo no permite transferir dinero sin tus credenciales ni segundo factor, pero facilita intentos de phishing telefónico y cargos o débitos no autorizados.',
    ],
    ahora: [
      [
        'Activa alertas inmediatas en tu banca móvil',
        'Configura notificaciones push o por correo para cada transferencia, retiro o débito sin monto mínimo.',
      ],
      [
        'Revisa tus estados de cuenta cada mes',
        'Presta atención a débitos automáticos pequeños que no reconozcas: suelen usarse para probar cuentas activas.',
      ],
      [
        'Cuelga ante llamadas supuestamente de «tu banco»',
        'Que conozcan tu nombre, cédula y número de cuenta no demuestra que sean tu banco. Ninguna entidad financiera te pedirá códigos temporales (OTP), claves ni transferencias a «cuentas seguras».',
      ],
    ],
    usado: {
      titulo: 'Si detectas un débito o transferencia no autorizada',
      pasos: [
        [
          'Bloquea canales y presenta el reclamo formal al banco',
          'Solicita el número de ticket o constancia escrita del reclamo y pide el reverso del movimiento no autorizado.',
        ],
        [
          'Escala ante la Superintendencia de Bancos o SEPS',
          `Si el banco no resuelve tu reclamo, puedes presentar una queja formal ante la [Superintendencia de Bancos](${superBancos}) (o ante la SEPS si se trata de una cooperativa de ahorro y crédito).`,
        ],
        [
          'Denuncia en Fiscalía',
          `Presenta la denuncia penal ante la [Fiscalía General del Estado](${fiscalia}) con el estado de cuenta y la respuesta del banco.`,
        ],
      ],
    },
    innecesario: [
      'No es obligatorio cerrar la cuenta si solo se filtró el número y no tus claves, salvo que persistan intentos de débito no autorizados.',
    ],
    fuentes: [
      ['Superintendencia de Bancos del Ecuador', superBancos],
      ['EcuCERT · Alertas y recomendaciones de seguridad', ecucert],
    ],
  },
  tarjeta: {
    titulo: 'Qué hago si se filtró mi tarjeta bancaria',
    descripcion:
      'Cuándo bloquear y reemplazar tu tarjeta de débito o crédito en Ecuador, cómo reportar consumos fraudulentos y qué derechos tienes.',
    entrada: [
      'Si se expuso el número completo junto con la fecha de caducidad y el código de seguridad (CVV), alguien puede intentar compras en línea.',
      'Si solo se filtraron los últimos cuatro dígitos no se puede pagar con ellos, pero sí hacer más creíble una llamada fraudulenta.',
    ],
    ahora: [
      [
        'Bloquea y reemplaza la tarjeta si salió el número completo',
        'Hazlo inmediatamente desde la aplicación de tu banco o llamando al número oficial impreso en el reverso de tu tarjeta.',
      ],
      [
        'Activa notificaciones de cada consumo y límites diarios',
        'Reduce el cupo para compras en internet cuando no lo necesites y revisa cada movimiento.',
      ],
      [
        'No apruebes códigos OTP ni notificaciones que no iniciaste',
        'Si llega una solicitud de confirmación de compra que no realizaste, recházala de inmediato.',
      ],
      [
        'Actualiza tus suscripciones con la nueva tarjeta',
        'Cambia el medio de pago entrando tú manualmente en cada servicio recurrente.',
      ],
    ],
    usado: {
      titulo: 'Si ya aparecen consumos que no hiciste',
      pasos: [
        [
          'Reporta el fraude inmediatamente a tu banco o emisor',
          'Pide el bloqueo definitivo, la emisión de una nueva tarjeta y abre el reclamo por consumos no reconocidos.',
        ],
        [
          'Escala ante la Superintendencia de Bancos si niegan el reclamo',
          `Conserva tu número de reclamo y acude a la [Superintendencia de Bancos](${superBancos}) si la entidad no responde conforme a la normativa vigente.`,
        ],
        [
          'Presenta denuncia en Fiscalía si corresponde',
          `Adjunta el estado de cuenta y los respaldos en la [Fiscalía General del Estado](${fiscalia}).`,
        ],
      ],
    },
    innecesario: [
      'Si lo filtrado fue una tarjeta de puntos o club de beneficios sin respaldo bancario, no necesitas bloquear tus tarjetas financieras.',
      'No hace falta cambiar de cuenta bancaria al reemplazar una tarjeta.',
    ],
    fuentes: [
      ['Superintendencia de Bancos del Ecuador', superBancos],
      ['EcuCERT · Centro de Respuesta a Incidentes Informáticos', ecucert],
    ],
  },
  contrasena: {
    titulo: 'Qué hago si se filtró mi contraseña',
    descripcion:
      'Dónde cambiar tu contraseña primero, cómo evitar el relleno de credenciales y cómo proteger tus cuentas con gestor de contraseñas y doble factor.',
    entrada: [
      'El mayor riesgo es la reutilización: quienes obtienen un listado de correos y contraseñas los prueban automáticamente en banca, correo electrónico, redes sociales y tiendas.',
      'Incluso si la empresa afirma que las contraseñas estaban cifradas o con hash, las claves cortas o comunes pueden descifrarse.',
    ],
    ahora: [
      [
        'Cámbiala en el servicio afectado',
        'Escribe tú la dirección en el navegador en lugar de pulsar enlaces recibidos por correo o WhatsApp.',
      ],
      [
        'Cámbiala en cualquier otro sitio donde la repetías',
        'Empieza por tu correo principal: quien accede a tu correo puede restablecer las claves de casi todas tus demás cuentas.',
      ],
      [
        'Usa un gestor de contraseñas',
        'Utiliza el gestor integrado de tu navegador o aplicaciones como Bitwarden, KeePassXC, 1Password o Proton Pass para usar claves únicas y largas (12+ caracteres) en cada servicio.',
      ],
      [
        'Activa la verificación en dos pasos (2FA)',
        'Prefiere aplicaciones autenticadoras o llaves de acceso (passkeys) antes que SMS.',
      ],
    ],
    usado: {
      titulo: 'Si alguien ya entró en tu cuenta',
      pasos: [
        [
          'Cierra todas las sesiones activas y cambia la clave',
          'Revisa la sección de seguridad para expulsar dispositivos desconocidos.',
        ],
        [
          'Comprueba reglas de reenvío y recuperación',
          'Verifica que no hayan añadido un correo o teléfono alterno ni filtros ocultos en tu bandeja.',
        ],
        [
          'Avisa a tus contactos',
          'Es frecuente que usen cuentas secuestradas para pedir transferencias urgentes por WhatsApp o correo.',
        ],
      ],
    },
    innecesario: [
      'Nunca escribas tu contraseña actual en páginas que prometan comprobar si fue filtrada. Para consultar tu correo de forma segura puedes usar [Have I Been Pwned](https://haveibeenpwned.com/).',
    ],
    fuentes: [
      ['EcuCERT · Buenas prácticas de contraseñas y seguridad', ecucert],
      ['Have I Been Pwned · Consulta de correos expuestos', 'https://haveibeenpwned.com/'],
    ],
  },
  contacto: {
    titulo: 'Qué hago si se filtró mi teléfono, correo o dirección',
    descripcion:
      'Cómo detectar phishing, smishing y llamadas falsas en Ecuador tras una brecha de datos y qué hacer ante sospecha de duplicado de SIM.',
    entrada: [
      'Los datos de contacto son el insumo principal para campañas de phishing y estafas por WhatsApp, SMS o llamadas telefónicas que citan tu nombre real, ciudad o servicio para ganar tu confianza.',
    ],
    ahora: [
      [
        'Desconfía aunque conozcan tu nombre o dirección',
        'Que un mensaje mencione tus datos reales no garantiza que provenga de un banco, municipio o empresa de envíos.',
      ],
      [
        'No abras enlaces ni descargues adjuntos inesperados',
        'Verifica cualquier multa, factura o paquete ingresando tú directamente a la web oficial.',
      ],
      [
        'Si pierdes señal celular repentinamente, actúa de inmediato',
        'Podría tratarse de un cambio de SIM no autorizado (SIM swapping). Llama desde otro teléfono a tu operadora móvil y revisa tus cuentas bancarias.',
      ],
      [
        'Reemplaza el SMS como segundo factor donde sea posible',
        'Usa aplicaciones autenticadoras o llaves de acceso en correo, banca y redes sociales.',
      ],
    ],
    usado: {
      titulo: 'Si ya hiciste clic o entregaste información',
      pasos: [
        ['Bloquea tarjetas o cambia claves de inmediato', 'Prioriza banca móvil y correo electrónico.'],
        [
          'Guarda capturas y reporta la campaña',
          `Puedes reportar incidentes o suplantaciones activas en Ecuador al [EcuCERT de ARCOTEL](${ecucert}) y denunciar pérdidas económicas en la [Fiscalía](${fiscalia}).`,
        ],
      ],
    },
    innecesario: [
      'No es necesario cambiar de número o correo de inmediato, salvo que sufras acoso constante o secuestro de línea.',
    ],
    fuentes: [
      ['EcuCERT (ARCOTEL) · Avisos de seguridad y campañas activas', 'https://www.ecucert.gob.ec/avisos-de-seguridad/'],
      ['SPDP · Derechos de los titulares en Ecuador', spdp],
    ],
  },
  salud: {
    titulo: 'Qué hago si se filtraron mis datos de salud',
    descripcion:
      'Cómo protegerte y ejercer tus derechos bajo la LOPDP en Ecuador si se expuso información clínica, citas médicas o recetas.',
    entrada: [
      'Los datos relativos a la salud son datos sensibles especialmente protegidos por la Ley Orgánica de Protección de Datos Personales (LOPDP) del Ecuador. No pueden cambiarse como una contraseña y pueden usarse para extorsión o suplantación.',
    ],
    ahora: [
      [
        'Solicita detalle exacto al centro médico, farmacia o aseguradora',
        'Usa el modelo de [Pregunta a la entidad](/guias/#preguntar) bajo el artículo 13 de la LOPDP para saber exactamente qué registros tuyos resultaron comprometidos.',
      ],
      [
        'No pagues rescates ni respondas a extorsiones',
        `Pagar no garantiza la eliminación de copias. Guarda evidencia y denuncia inmediatamente ante la [Fiscalía General del Estado](${fiscalia}).`,
      ],
      [
        'Confirma citas, resultados y cobros por canales oficiales',
        'Desconfía de llamadas que citen tratamientos o recetas para pedir pagos adelantados.',
      ],
    ],
    usado: {
      titulo: 'Si tus datos de salud fueron divulgados',
      pasos: [
        [
          'Exige retirada y presenta reclamo ante la SPDP',
          `Solicita la eliminación a los sitios donde aparezca tu información y presenta un reclamo ante la [Superintendencia de Protección de Datos Personales](${spdp}). ${borradorSpdp}`,
        ],
        [
          'Consulta acciones de reparación de daños',
          'La LOPDP reconoce derechos de protección y responsabilidades administrativas y civiles cuando una vulneración causa perjuicio al titular.',
        ],
      ],
    },
    innecesario: [
      'No estás obligado a cambiar de médico ni de seguro para ejercer tus derechos de acceso, rectificación o eliminación bajo la LOPDP.',
    ],
    fuentes: [
      ['SPDP · Superintendencia de Protección de Datos Personales', spdp],
      ['Fiscalía General del Estado · Denuncias', fiscalia],
    ],
  },
}
