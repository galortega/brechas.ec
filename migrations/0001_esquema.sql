DROP TABLE IF EXISTS fuentes;
DROP TABLE IF EXISTS sanciones;
DROP TABLE IF EXISTS brechas;
DROP TABLE IF EXISTS origenes;
DROP TABLE IF EXISTS empresas;

CREATE TABLE empresas (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL,
  gran_empresa INTEGER NOT NULL DEFAULT 0 CHECK (gran_empresa IN (0, 1)),
  publica TEXT CHECK (publica IN ('empresa', 'organismo')),
  participacion_publica TEXT CHECK (participacion_publica <> ''),
  privacidad TEXT
) STRICT;

CREATE TABLE origenes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL
) STRICT;

CREATE TABLE brechas (
  empresa TEXT NOT NULL REFERENCES empresas (id),
  fecha TEXT NOT NULL CHECK (fecha IS date(fecha)),
  riesgo TEXT NOT NULL CHECK (riesgo IN ('Muy alto', 'Alto', 'Medio', 'Bajo')),
  verificacion TEXT NOT NULL DEFAULT 'confirmado' CHECK (verificacion IN ('confirmado', 'reivindicado')),
  resumen TEXT NOT NULL,
  titulo TEXT NOT NULL,
  hechos TEXT NOT NULL,
  datos TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  consejo TEXT NOT NULL,
  revision TEXT NOT NULL CHECK (revision IS date(revision) AND revision >= fecha),
  revisar TEXT CHECK (revisar IS NULL OR (revisar IS date(revisar) AND revisar > revision)),
  expuestos TEXT NOT NULL DEFAULT '',
  incidente TEXT,
  deteccion TEXT,
  aviso TEXT,
  origen TEXT REFERENCES origenes(id),
  proveedor_anonimo INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (empresa, fecha)
) STRICT;

CREATE INDEX brechas_por_fecha ON brechas (fecha DESC, empresa);

CREATE TABLE sanciones (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  autoridad TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('multa', 'infraccion', 'apercibimiento', 'resolucion')),
  importe REAL,
  pagado REAL,
  nota TEXT,
  expediente TEXT,
  url TEXT,
  PRIMARY KEY (empresa, fecha),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas(empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;

CREATE TABLE fuentes (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  orden INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url = '' OR url GLOB 'https://?*'),
  PRIMARY KEY (empresa, fecha, orden),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas (empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;
