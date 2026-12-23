-- Registro inicial documentado de brechas y reivindicaciones en Ecuador (2019-2026).

INSERT INTO empresas (id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad) VALUES
  ('ligapro', 'LigaPro', 'Deporte', 0, NULL, NULL, NULL),
  ('fef', 'Federación Ecuatoriana de Fútbol (FEF)', 'Deporte', 0, NULL, NULL, NULL),
  ('cne', 'Consejo Nacional Electoral (CNE)', 'Administración', 0, 'organismo', NULL, NULL),
  ('municipioquito', 'Municipio de Quito', 'Administración', 0, 'organismo', NULL, NULL),
  ('ant', 'Agencia Nacional de Tránsito (ANT)', 'Transporte', 0, 'organismo', NULL, NULL),
  ('bancopichincha', 'Banco Pichincha', 'Finanzas', 1, NULL, NULL, NULL),
  ('cnt', 'CNT EP', 'Telecomunicaciones', 1, 'empresa', NULL, NULL),
  ('novaestrat', 'Novaestrat', 'Tecnología', 0, NULL, NULL, NULL),
  ('farmacias911', 'Farmacias 911', 'Salud', 0, NULL, NULL, NULL),
  ('epmmop', 'EPMMOP', 'Transporte', 0, 'empresa', NULL, NULL),
  ('policianacional', 'Policía Nacional del Ecuador', 'Administración', 0, 'organismo', NULL, NULL);

INSERT INTO origenes (id, nombre, descripcion) VALUES
  ('thegentlemen-oct2026', 'Campaña atribuida a The Gentlemen (octubre 2026)', 'Grupo de ransomware de doble extorsión que listó a varias organizaciones ecuatorianas en su sitio de filtraciones durante octubre de 2026. Las inclusiones sin comunicado oficial se marcan como reivindicadas por terceros.'),
  ('hotarus-2021', 'Campaña atribuida a Hotarus Corp (febrero 2021)', 'Actor que afirmó haber comprometido sistemas ligados a entidades financieras y públicas en Ecuador; Banco Pichincha confirmó un incidente en un proveedor externo de marketing.');

-- 1. LigaPro (SPDP RES-SPDP-ICS-2025-0005)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'ligapro',
  '2025-12-01',
  'Alto',
  'confirmado',
  'Identidad, biometría y datos de registro Fan ID',
  'Sanción de la SPDP a LigaPro por infracción grave en el tratamiento de datos del sistema Fan ID',
  'El 1 de diciembre de 2025 la Superintendencia de Protección de Datos Personales (SPDP) anunció una de sus primeras sanciones administrativas bajo la LOPDP. Mediante la resolución RES-SPDP-ICS-2025-0005 declaró la responsabilidad administrativa de LigaPro por tratamiento irregular de datos personales en su plataforma Fan ID y ordenó notificar a 14.398 titulares afectados.',
  'Datos personales recabados a través del sistema de registro Fan ID de aficionados, incluyendo información de identificación y registro sin base de legitimación ni medidas adecuadas conforme a la LOPDP.',
  'La SPDP impuso una multa de US$ 259.644,01 y ordenó a LigaPro informar a los 14.398 titulares y adecuar sus procesos de protección de datos.',
  'Si te registraste en Fan ID, revisa las comunicaciones oficiales de LigaPro sobre el tratamiento y eliminación de tus datos y ejerce tus derechos de acceso o supresión al amparo de la LOPDP.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  NULL,
  NULL,
  '2025-12-01',
  NULL,
  0
);

-- 2. FEF (SPDP RES-SPDP-ICS-2025-0006)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'fef',
  '2025-12-01',
  'Alto',
  'confirmado',
  'Datos personales y registros del aplicativo Fan FEF',
  'Sanción de la SPDP a la FEF por tratamiento irregular de datos en el aplicativo Fan FEF',
  'El 1 de diciembre de 2025 la Superintendencia de Protección de Datos Personales (SPDP) emitió la resolución RES-SPDP-ICS-2025-0006 declarando la responsabilidad administrativa de la Federación Ecuatoriana de Fútbol (FEF) por infracciones graves a la LOPDP en el aplicativo Fan FEF.',
  'Datos personales de usuarios registrados en el aplicativo Fan FEF recabados sin consentimiento válido ni medidas de cumplimiento exigidas por la normativa ecuatoriana.',
  'La SPDP impuso una multa de US$ 194.856,16 y dispuso actualizar el Registro de Actividades de Tratamiento, notificar a los titulares sobre la invalidez del consentimiento y eliminar los datos tratados en Fan FEF.',
  'Si usaste la aplicación Fan FEF, solicita confirmación por escrito de la eliminación de tus datos personales y desconfía de correos sobre entradas o sorteos que pidan claves o pagos.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  NULL,
  NULL,
  '2025-12-01',
  NULL,
  0
);

-- 3. Farmacias 911 (Reivindicado — Ransomware.live / The Gentlemen)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'farmacias911',
  '2026-10-31',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware sin confirmación oficial',
  'Farmacias 911 listada en el sitio de filtraciones del grupo The Gentlemen',
  'El 31 de octubre de 2026 el monitor público Ransomware.live registró la inclusión de Farmacias 911 (Gettareq S.A.) en el sitio de filtraciones del grupo de ransomware The Gentlemen. A fecha de revisión, ni la empresa ni la SPDP han publicado un comunicado confirmando una extracción de datos personales.',
  'Sin confirmar oficialmente. El grupo atacante afirma haber accedido a archivos internos, pero no existe verificación independiente ni detalle oficial sobre si hay datos de clientes, recetas o facturación comprometidos.',
  'No consta comunicado público de la empresa ni resolución de la SPDP a la fecha de revisión. Esta ficha se mantiene bajo revisión periódica y abierta a rectificación oficial.',
  'Mientras no exista confirmación oficial, mantén precaución ante correos, llamadas o mensajes de WhatsApp que mencionen pedidos farmacéuticos o facturas y pidan claves o pagos. Si eres cliente y tienes dudas, contacta directamente con la farmacia.',
  '2026-12-23',
  '2027-01-15',
  'contacto',
  NULL,
  NULL,
  '2026-10-31',
  'thegentlemen-oct2026',
  0
);

-- 4. EPMMOP (Reivindicado — Ransomware.live / The Gentlemen)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'epmmop',
  '2026-10-31',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware sin confirmación oficial',
  'EPMMOP listada en el sitio de filtraciones del grupo The Gentlemen',
  'El 31 de octubre de 2026 el monitor público Ransomware.live registró la inclusión de la Empresa Pública Metropolitana de Movilidad y Obras Públicas (EPMMOP) de Quito en el sitio de filtraciones del grupo The Gentlemen. No existe confirmación oficial de la entidad sobre el alcance ni sobre una eventual exposición de datos personales.',
  'Sin confirmar oficialmente. No se ha verificado de forma independiente si existen datos personales de ciudadanos, contratistas o personal municipal comprometidos.',
  'No consta pronunciamiento público de la entidad sobre una filtración de datos personales a la fecha de revisión. La ficha permanece abierta a actualización o rectificación oficial.',
  'Desconfía de mensajes que exijan pagos urgentes por trámites de movilidad, estacionamientos o contratos municipales y verifica cualquier gestión únicamente en los portales oficiales del Municipio de Quito.',
  '2026-12-23',
  '2027-01-15',
  'contacto',
  NULL,
  NULL,
  '2026-10-31',
  'thegentlemen-oct2026',
  0
);

-- 5. Policía Nacional del Ecuador (Reivindicado — Ransomware.live / The Gentlemen)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'policianacional',
  '2026-10-16',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware sin confirmación oficial',
  'Policía Nacional del Ecuador listada por The Gentlemen en Ransomware.live',
  'El 16 de octubre de 2026 el monitor público Ransomware.live registró una entrada del grupo The Gentlemen atribuyéndose un ataque contra sistemas vinculados a policia.gob.ec. A la fecha de revisión no existe confirmación oficial de la institución ni de la SPDP sobre una filtración de datos personales.',
  'Sin confirmar oficialmente. La publicación del grupo atacante no ha sido corroborada por un comunicado oficial ni por autoridades ecuatorianas.',
  'No consta confirmación oficial de la institución a la fecha de revisión. Esta entrada se identifica explícitamente como reivindicación de terceros pendiente de verificación.',
  'No entregues datos personales, cédula ni códigos de verificación por llamadas o mensajes que simulen citaciones o trámites policiales. Verifica cualquier notificación por canales oficiales.',
  '2026-12-23',
  '2027-01-15',
  'dni,contacto',
  NULL,
  NULL,
  '2026-10-16',
  'thegentlemen-oct2026',
  0
);

-- 6. CNE (Agosto 2023)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'cne',
  '2023-08-20',
  'Medio',
  'confirmado',
  'Interrupción del sistema de voto telemático en el exterior',
  'Ataques informáticos contra la plataforma de voto telemático del CNE',
  'Durante la jornada electoral anticipada del 20 de agosto de 2023, el Consejo Nacional Electoral (CNE) confirmó ataques informáticos contra su plataforma de voto telemático para ecuatorianos residentes en el exterior, impidiendo el acceso normal de miles de votantes empadronados.',
  'El CNE declaró que la integridad de los votos emitidos no se vio vulnerada, aunque el incidente afectó la disponibilidad del servicio de autenticación y sufragio en línea. No se publicó un informe forense técnico completo sobre exposición de registros de acceso.',
  'El CNE denunció públicamente ataques desde el exterior, suspendió el mecanismo telemático en las circunscripciones afectadas y dispuso la repetición presencial de la votación en el exterior.',
  'Si te registraste en el padrón del exterior, utiliza contraseñas únicas para portales públicos y verifica tu correo frente a campañas de suplantación relacionadas con trámites electorales o consulares.',
  '2026-12-23',
  NULL,
  'contacto',
  '2023-08-20',
  '2023-08-20',
  '2023-08-20',
  NULL,
  0
);

-- 7. Municipio de Quito (Abril 2022 - BlackCat)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'municipioquito',
  '2022-04-16',
  'Alto',
  'confirmado',
  'Sistemas municipales, trámites y bases internas cifradas',
  'Ataque de ransomware BlackCat contra los sistemas del Municipio de Quito',
  'En abril de 2022 el Municipio del Distrito Metropolitano de Quito sufrió un ataque de ransomware atribuido al grupo BlackCat (ALPHV). Los servicios digitales de matriculación, pagos de impuestos prediales y citas quedaron interrumpidos. La dirección de tecnología municipal estimó que entre el 15 % y el 18 % de la información resultó afectada.',
  'Archivos y bases administrativas internas de servicios municipales, trámites ciudadanos y documentación institucional. No se publicó un desglose exhaustivo de cada categoría de datos personales expuestos.',
  'El Municipio aisló servidores, suspendió temporalmente los servicios en línea, activó planes de recuperación desde respaldos y notificó a las autoridades.',
  'Desconfía de correos o mensajes que ofrezcan descuentos o pagos urgentes de impuesto predial o matriculación por enlaces externos. Realiza siempre tus trámites ingresando manualmente al portal oficial del Municipio.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  '2022-04-16',
  '2022-04-16',
  '2022-04-18',
  NULL,
  0
);

-- 8. Agencia Nacional de Tránsito (Octubre 2021 - AXIS)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'ant',
  '2021-10-20',
  'Alto',
  'confirmado',
  'Sistema AXIS, licencias y registros vehiculares',
  'Ciberataque al sistema informático AXIS de la Agencia Nacional de Tránsito',
  'En octubre de 2021 la Agencia Nacional de Tránsito (ANT) confirmó un ciberataque contra su sistema informático central AXIS, lo que obligó a suspender la emisión de licencias de conducir y trámites de matriculación vehicular a escala nacional durante varios días.',
  'El sistema AXIS gestiona registros de licencias, multas, placas y datos identificativos de conductores y propietarios de vehículos en Ecuador. La institución no difundió un inventario público detallado de registros potencialmente extraídos.',
  'La ANT suspendió preventivamente la plataforma, coordinó con el EcuCERT y la Policía Nacional, presentó denuncias ante la Fiscalía y restableció gradualmente los servicios.',
  'Desconfía de mensajes SMS o WhatsApp que anuncien citaciones de tránsito falsas o trámites exprés de licencias usando tu número de cédula o placa. Consulta tus multas únicamente en la web oficial de la ANT.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  '2021-10-19',
  '2021-10-19',
  '2021-10-20',
  NULL,
  0
);

-- 9. Banco Pichincha (Octubre 2021)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'bancopichincha',
  '2021-10-11',
  'Medio',
  'confirmado',
  'Incidente de ciberseguridad con interrupción de canales digitales',
  'Banco Pichincha confirma incidente de ciberseguridad en sus sistemas',
  'El 11 de octubre de 2021 Banco Pichincha confirmó un incidente de ciberseguridad detectado durante el fin de semana del 9 de octubre que dejó inoperativos parcialmente su banca web, aplicación móvil y cajeros durante varios días. La entidad indicó que no se afectaron fondos de clientes, sin publicar el informe forense técnico.',
  'La entidad no confirmó extracción de datos financieros ni saldos de clientes; el alcance exacto de los archivos internos afectados no fue detallado públicamente.',
  'El banco aisló los sistemas potencialmente afectados, desplegó protocolos de contención con especialistas internacionales y restableció progresivamente los canales electrónicos.',
  'Activa alertas de movimientos en tu banca móvil, utiliza contraseñas exclusivas y desconfía de llamadas que mencionen fallos o bloqueos de cuenta para pedirte claves temporales o códigos OTP.',
  '2026-12-23',
  NULL,
  'iban,contacto',
  '2021-10-09',
  '2021-10-10',
  '2021-10-11',
  NULL,
  0
);

-- 10. CNT EP (Julio 2021 - RansomEXX)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'cnt',
  '2021-07-22',
  'Alto',
  'confirmado',
  'Sistemas de facturación, atención y archivos corporativos',
  'Ataque de ransomware RansomEXX contra CNT EP',
  'La noche del 14 de julio de 2021 un ataque de ransomware paralizó los sistemas de facturación, recargas y atención al cliente de la Corporación Nacional de Telecomunicaciones (CNT EP). El 22 de julio el Ministerio de Telecomunicaciones confirmó que se trataba de RansomEXX, grupo que afirmó haber sustraído alrededor de 190 GB de información.',
  'Documentación interna, procesos administrativos y bases vinculadas a facturación y servicios de telecomunicaciones. Los atacantes publicaron muestras en su portal de filtraciones tras la negativa estatal a pagar rescate.',
  'CNT EP anunció que no pagaría rescate, presentó una denuncia penal ante la Fiscalía General del Estado, coordinó con EcuCERT y reconstruyó sus plataformas de cobro y atención.',
  'Desconfía de llamadas o facturas falsas a nombre de CNT que incluyan tu número de línea, cédula o dirección. Verifica tus saldos directamente en el portal oficial o en la aplicación de la operadora.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  '2021-07-14',
  '2021-07-14',
  '2021-07-22',
  NULL,
  0
);

-- 11. Banco Pichincha (Febrero 2021 - proveedor de marketing)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'bancopichincha',
  '2021-02-26',
  'Alto',
  'confirmado',
  'Datos de clientes expuestos a través de un proveedor de marketing',
  'Acceso no autorizado a datos de clientes de Banco Pichincha en proveedor externo',
  'En febrero y marzo de 2021 circularon en foros de compraventa de datos registros atribuidos a clientes de Banco Pichincha, reivindicados por el actor Hotarus Corp. La entidad reconoció un acceso no autorizado en sistemas de un proveedor externo de marketing, descartando vulneración de su core bancario.',
  'Datos de contacto e identificación manejados en campañas de marketing; el banco señaló que no se comprometieron claves de acceso ni saldos bancarios.',
  'Banco Pichincha informó que revisó el incidente con el proveedor afectado y reiteró que los canales transaccionales centrales no fueron vulnerados.',
  'No compartas claves, códigos por SMS ni fotos de tu cédula si alguien te llama ofreciendo productos financieros y ya conoce tu nombre o teléfono.',
  '2026-12-23',
  NULL,
  'dni,contacto',
  NULL,
  NULL,
  '2021-02-26',
  'hotarus-2021',
  1
);

-- 12. Novaestrat (Septiembre 2019 — caso histórico)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'novaestrat',
  '2019-09-16',
  'Muy alto',
  'confirmado',
  'Cédulas, finanzas, vehículos y datos de casi toda la población',
  'Exposición masiva de hasta 20,8 millones de registros de ecuatorianos en servidor de Novaestrat',
  'El 11 de septiembre de 2019 investigadores de vpnMentor descubrieron un servidor Elasticsearch sin contraseña ni cifrado operado por la empresa de analítica Novaestrat, con alrededor de 18 GB y entre 17 y 20,8 millones de registros correspondientes a prácticamente toda la población ecuatoriana, incluyendo menores de edad. El caso se hizo público el 16 de septiembre y aceleró la aprobación de la Ley Orgánica de Protección de Datos Personales (LOPDP).',
  'Nombres completos, números de cédula, fechas y lugares de nacimiento, domicilios, correos, teléfonos, estado civil, nivel educativo, vínculos familiares, registros laborales e IESS, información tributaria, placas vehiculares y datos financieros vinculados a cuentas y créditos.',
  'EcuCERT coordinó el cierre del servidor expuesto. La Fiscalía abrió una investigación penal y allanó inmuebles vinculados a la empresa. El Gobierno envió posteriormente el proyecto de la LOPDP a la Asamblea Nacional.',
  'Dado el alcance masivo y permanente de esta filtración histórica, asume que tu cédula y datos básicos son conocidos por terceros: activa alertas bancarias, revisa periódicamente tu reporte crediticio en el buró y nunca valides identidad solo con tu número de cédula.',
  '2026-12-23',
  NULL,
  'dni,iban,contacto',
  NULL,
  '2019-09-11',
  '2019-09-16',
  NULL,
  0
);

-- Sanciones SPDP verificadas
INSERT INTO sanciones (empresa, fecha, autoridad, tipo, importe, pagado, nota, expediente, url) VALUES
  ('ligapro', '2025-12-01', 'SPDP', 'multa', 259644.01, NULL, 'Primera gran sanción de la SPDP bajo la LOPDP; ordenó notificar a 14.398 titulares del sistema Fan ID.', 'RES-SPDP-ICS-2025-0005', 'https://www.spdp.gob.ec/prensa/'),
  ('fef', '2025-12-01', 'SPDP', 'multa', 194856.16, NULL, 'Infracción grave por consentimiento inválido y tratamiento irregular en el aplicativo Fan FEF; ordenó eliminar los datos.', 'RES-SPDP-ICS-2025-0006', 'https://www.spdp.gob.ec/prensa/');

-- Fuentes públicas verificadas
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('ligapro', '2025-12-01', 0, 'SPDP · Comunicado oficial de sanciones a LigaPro y FEF', 'https://www.spdp.gob.ec/prensa/'),
  ('ligapro', '2025-12-01', 1, 'Primicias · Superintendencia de Datos sanciona a LigaPro y FEF', 'https://www.primicias.ec/deportes/futbol/superintendencia-datos-sanciona-ligapro-fef-infracciones-tratamiento-datos-personales-110763/'),
  ('ligapro', '2025-12-01', 2, 'Expreso · FEF y LigaPro sancionadas por infracciones a la LOPDP', 'https://www.expreso.ec/deportes/fef-y-liga-pro-sancionadas-por-infracciones-la-ley-de-proteccion-de-datos-266367.html'),

  ('fef', '2025-12-01', 0, 'SPDP · Comunicado oficial sobre resolución RES-SPDP-ICS-2025-0006', 'https://www.spdp.gob.ec/prensa/'),
  ('fef', '2025-12-01', 1, 'Primicias · Sanciones administrativas de la SPDP a LigaPro y FEF', 'https://www.primicias.ec/deportes/futbol/superintendencia-datos-sanciona-ligapro-fef-infracciones-tratamiento-datos-personales-110763/'),
  ('fef', '2025-12-01', 2, 'Ecuavisa · Superintendencia sanciona a la FEF y a LigaPro', 'https://www.ecuavisa.com/futbol-nacional/superintendencia-sanciona-fef-ligapro-infracciones-en-datos-personales-20260120-0117.html'),

  ('farmacias911', '2026-10-31', 1, 'Ransomware.live · Registro público de reivindicación (sin confirmación oficial)', 'https://www.ransomware.live/id/RmFybWFjaWFzIDkxMUB0aGVnZW50bGVtZW4'),
  ('farmacias911', '2026-10-31', 2, 'Ransomware.live · Mapa de reivindicaciones en Ecuador', 'https://www.ransomware.live/countrymap/EC'),

  ('epmmop', '2026-10-31', 1, 'Ransomware.live · Mapa de reivindicaciones en Ecuador (sin confirmación oficial)', 'https://www.ransomware.live/map/EC'),

  ('policianacional', '2026-10-16', 1, 'Ransomware.live · Registro público de reivindicación (sin confirmación oficial)', 'https://www.ransomware.live/id/RWN1YWRvcnMgTmF0aW9uYWwgUG9saWNlQHRoZWdlbnRsZW1lbg'),

  ('cne', '2023-08-20', 1, 'DDS Ecuador · Cronología de incidentes confirmados en Ecuador 2019-2026', 'https://dds.ec/informe/estado-ciberseguridad-ecuador-2026/'),

  ('municipioquito', '2022-04-16', 1, 'DDS Ecuador · Ransomware BlackCat contra el Municipio de Quito', 'https://dds.ec/empresas/ransomware/'),
  ('municipioquito', '2022-04-16', 2, 'DDS Ecuador · Informe estado de ciberseguridad en Ecuador 2026', 'https://dds.ec/informe/estado-ciberseguridad-ecuador-2026/'),

  ('ant', '2021-10-20', 1, 'DDS Ecuador · Incidente en sistema AXIS de la Agencia Nacional de Tránsito', 'https://dds.ec/informe/estado-ciberseguridad-ecuador-2026/'),

  ('bancopichincha', '2021-10-11', 1, 'El Comercio · Banco Pichincha confirma incidente de ciberseguridad', 'https://www.elcomercio.com/actualidad/negocios/banco-pichincha-ciberseguridad-ciberataque-hackeo/'),
  ('bancopichincha', '2021-10-11', 2, 'ESET · Banco Pichincha sufrió ataque informático que afectó parte de sus servicios', 'https://www.eset.com/blog/es/hogar/seguridad-digital/banco-pichincha-sufrio-ataque-informatico/'),

  ('cnt', '2021-07-22', 1, 'DDS Ecuador · Ataque RansomEXX contra CNT EP', 'https://dds.ec/empresas/ransomware/'),
  ('cnt', '2021-07-22', 2, 'Ransomware.live · Registro del ataque RansomEXX a CNT', 'https://www.ransomware.live/id/Q29ycG9yYWNpw7NuIE5hY2lvbmFsIGRlIFRlbGVjb211bmljYWNpw7NuIChDTlQpQHJhbnNvbWV4eA'),

  ('bancopichincha', '2021-02-26', 1, 'El Comercio · Información de clientes de Banco Pichincha en foro en marzo de 2021', 'https://www.elcomercio.com/actualidad/negocios/banco-pichincha-ciberseguridad-ciberataque-hackeo/'),
  ('bancopichincha', '2021-02-26', 2, 'DDS Ecuador · Cronología de incidentes 2019-2026', 'https://dds.ec/informe/estado-ciberseguridad-ecuador-2026/'),

  ('novaestrat', '2019-09-16', 1, 'GK · Investigación sobre la filtración masiva de datos en Novaestrat', 'https://gk.city/2019/09/22/filtracion-de-datos-en-ecuador/'),
  ('novaestrat', '2019-09-16', 2, 'DDS Ecuador · Balance de incidentes históricos en Ecuador', 'https://dds.ec/informe/estado-ciberseguridad-ecuador-2026/');
