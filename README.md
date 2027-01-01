# brechas.ec

Registro público ciudadano de brechas de seguridad y exposición de datos personales en Ecuador, derivado del proyecto de código abierto [`midudev/brechas.es`](https://github.com/midudev/brechas.es) (licencia MIT).

## Qué incluye

- **Registro verificable (Ecuador):** Fichas de empresas e instituciones ecuatorianas con buscador en vivo y filtros por año, riesgo, sector y reincidencia.
- **Separación estricta de verificación:** Distingue visual y editorialmente entre **casos confirmados** (comunicados oficiales, sanciones de la SPDP, alertas de EcuCERT o prensa contrastada) y **reivindicaciones de terceros sin confirmación oficial** (por ejemplo, listados de `ransomware.live`), sin enlazar nunca a archivos filtrados ni portales `.onion` y con canal abierto de rectificación.
- **Sanciones de la SPDP (`/sanciones/`):** Resoluciones sancionatorias públicas bajo la LOPDP (importes en USD).
- **Plazos LOPDP (`/plazos/`):** Comparativa frente a los plazos de notificación de la LOPDP (art. 43) y la Resolución `SPDP-SPD-2026-0040-R` (5 días a la SPDP/ARCOTEL y 3 días a titulares).
- **Estadísticas abiertas (`/estadisticas/`):** Compilado descargable en CSV y JSON de denuncias TIC del Ministerio del Interior, reivindicaciones en Ecuador en Ransomware.live y sanciones públicas de la SPDP.
- **Guías ciudadanas para Ecuador (`/guias/`):** Qué hacer si se filtró tu cédula/RUC, cuenta bancaria, tarjeta, contraseña, teléfono o datos de salud, con modelos de solicitud de acceso y eliminación bajo la LOPDP.
- **Mis empresas (`/mis-empresas/`):** Cruce 100 % local en el navegador sin cookies ni cuentas.
- **Avisos privados cifrados (`/avisar/`):** Cifrado de extremo a extremo en el navegador (AES-GCM 256 + RSA-OAEP 3072) guardado por 30 días.
- **Endpoint MCP (`/mcp`):** Herramienta pública `search_breaches` con filtro por empresa, fechas, riesgo, datos afectados y estado de verificación (`confirmed` / `claimed_unconfirmed`).
- **Vigilancia semi-automatizada:** Flujo diario en GitHub Actions (`.github/workflows/vigilancia-brechas.yml`) que monitorea Ransomware.live (`EC`), SPDP y EcuCERT para abrir *triage issues* deduplicados para revisión humana.

## Desarrollo local

```bash
bun install
bun run build
npm start
```

Para sincronizar los datos de `migrations/` hacia Firestore:

```bash
npm run seed
```

Para probar el vigilante de fuentes en modo simulación:

```bash
node scripts/vigilancia.mjs --dry-run
```

## Licencia

Código bajo licencia **MIT**, derivado de [`midudev/brechas.es`](https://github.com/midudev/brechas.es).

El borrador de reclamo ante la SPDP (`public/borrador-reclamo-spdp.txt`) viene de la [Guía de brechas de datos en Ecuador](https://guia-brechas-ecuador.vercel.app/cartas/) y tiene licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
