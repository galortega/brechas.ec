declare module 'virtual:ecuador-portada' {
  export interface EstadisticasEcuador {
    actualizado: string
    resumen: {
      denunciasTicTotal: number
      denunciasTicUltimoAnio: number
      denunciasTicAnio: string
      denunciasTicPrevio: number
      victimasRansomwareTotal: number
      victimasRansomware2026: number
      victimasRansomware2025: number
      sancionesSpdpUsd: number
      sancionesSpdpCasos: number
      plazoSpdpDias: number
      plazoTitularesDias: number
    }
    delitosTicAnual: { periodo: string; valor: number; fuente: string }[]
    ransomwareAnual: { periodo: string; valor: number; fuente: string }[]
    ransomwareSectores: [string, number][]
    gruposActivos: [string, number][]
    fuentes: { titulo: string; organizacion: string; fecha: string; url: string }[]
  }
  export const portadaEcuador: EstadisticasEcuador
}

declare module 'virtual:registro-estatico' {
  export type BrechaEstatica = import('./data/registro').Brecha & {
    sector: string
    slug: string
    fechaMs: number
    expuestos: import('./data/guias').Dato[]
    incidente: string | null
    deteccion: string | null
    aviso: string
    origen: string | null
    proveedor_anonimo: number
    privacidad: string | null
    sancion: import('./data/registro').Sancion | null
  }
  export type EmpresaEstatica = import('./data/registro').Distintivos & {
    id: string
    nombre: string
    sector: string
    privacidad: string | null
  }
  export interface Origen {
    id: string
    nombre: string
    descripcion: string
  }
  export interface RegistroCliente {
    e: [
      id: string,
      nombre: string,
      gran_empresa: number,
      publica: 'empresa' | 'organismo' | null,
      participacion_publica: string | null,
      sector: string,
    ][]
    b: [
      empresaIdx: number,
      fecha: string,
      riesgoIdx: number,
      resumen: string,
      extraNorm: string,
      revisar: 0 | 1,
      expuestos: string,
      reivindicado: 0 | 1,
    ][]
  }
  export const brechas: BrechaEstatica[]
  export const empresas: EmpresaEstatica[]
  export const origenes: Origen[]
  export const registroCliente: RegistroCliente
}
