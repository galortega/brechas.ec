import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

const consultas = [
  'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY b.fecha DESC, b.rowid DESC',
  'SELECT id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad FROM empresas ORDER BY id',
  'SELECT empresa, fecha, titulo, url FROM fuentes ORDER BY empresa, fecha, orden',
  'SELECT id, nombre, descripcion FROM origenes ORDER BY id',
  'SELECT * FROM sanciones ORDER BY fecha DESC, empresa',
]

/** Aplica en memoria los archivos SQL de una carpeta, en orden. Quien la abre la cierra. */
export function aplicarMigraciones(carpeta) {
  const db = new DatabaseSync(':memory:')
  for (const archivo of readdirSync(carpeta)
    .filter((file) => file.endsWith('.sql'))
    .sort())
    db.exec(readFileSync(carpeta + '/' + archivo, 'utf8'))
  return db
}

function leerMigraciones(carpeta) {
  const db = aplicarMigraciones(carpeta)
  try {
    return consultas.map((sql) => db.prepare(sql).all())
  } finally {
    db.close()
  }
}

export function leerRegistro() {
  const [brechas, empresas, fuentes, origenes, sanciones] = leerMigraciones('migrations')
  return {
    brechas,
    empresas,
    fuentes,
    origenes,
    sanciones,
    historial: Map.groupBy(brechas, (b) => b.empresa),
  }
}
