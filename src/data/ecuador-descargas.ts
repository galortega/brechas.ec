import datos from './ecuador-estadisticas.json' with { type: 'json' }

const columnas = ['indicador', 'periodo_o_categoria', 'valor', 'fuente'] as const

const filas = [
  ...datos.delitosTicAnual.map((d) => ({
    indicador: 'denuncias_delitos_tic_ecuador',
    periodo_o_categoria: d.periodo,
    valor: d.valor,
    fuente: d.fuente,
  })),
  ...datos.ransomwareAnual.map((d) => ({
    indicador: 'ransomware_reivindicaciones_ec_anual',
    periodo_o_categoria: d.periodo,
    valor: d.valor,
    fuente: d.fuente,
  })),
  ...datos.ransomwareSectores.map(([categoria, valor]) => ({
    indicador: 'ransomware_ec_por_sector',
    periodo_o_categoria: String(categoria),
    valor: Number(valor),
    fuente: 'https://www.ransomware.live/countrymap/EC',
  })),
  ...datos.gruposActivos.map(([categoria, valor]) => ({
    indicador: 'ransomware_ec_por_grupo',
    periodo_o_categoria: String(categoria),
    valor: Number(valor),
    fuente: 'https://www.ransomware.live/countrymap/EC',
  })),
  {
    indicador: 'spdp_multas_publicas_usd',
    periodo_o_categoria: '2025-2026',
    valor: datos.resumen.sancionesSpdpUsd,
    fuente: 'https://www.spdp.gob.ec/prensa/',
  },
]

const celda = (valor: string | number) =>
  /[",\n]/.test(String(valor)) ? `"${String(valor).replaceAll('"', '""')}"` : valor

export const csv =
  '\uFEFF' +
  [columnas, ...filas.map((fila) => columnas.map((c) => celda(fila[c])))]
    .map((fila) => fila.join(',') + '\r\n')
    .join('')

export const json = JSON.stringify(
  {
    proyecto: 'brechas.ec',
    pais: 'Ecuador',
    actualizado: datos.actualizado,
    resumen: datos.resumen,
    delitosTicAnual: datos.delitosTicAnual,
    ransomwareAnual: datos.ransomwareAnual,
    ransomwareSectores: datos.ransomwareSectores,
    gruposActivos: datos.gruposActivos,
    fuentes: datos.fuentes,
  },
  null,
  2,
)

export const descargasEcuador = {
  csv: '/datos/estadisticas-ecuador.csv',
  json: '/datos/estadisticas-ecuador.json',
}
