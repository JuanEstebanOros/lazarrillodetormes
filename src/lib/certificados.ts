/*
 * Certificados pagos: catálogo, precios, tipos y ayudantes de formato.
 * Sin "use client": lo usan el portal (cliente), /admin/contenido y /verificar (servidor).
 */

// Sin importar ./content: ese archivo trae Prisma y este también se usa en el navegador.

// ---------- Tipos (borrador de los modelos para la fase de lógica) ----------

export type TipoCertificado = "notas" | "estudio" | "pazysalvo" | "conducta";

export type EstadoCompra = "Pagado" | "Rechazado";

export type MedioPago = "pse" | "nequi" | "tarjeta" | "bancolombia";

type DocumentoCertificado = { id: string; nombre: string };

/**
 * Compra de un certificado.
 * TODO (fase de lógica): modelo de Prisma. El registro se crea "Pendiente" al abrir el pago de
 * la pasarela (Webcheckout) y solo pasa a "Pagado" (y recibe su código) cuando la confirmación
 * de la pasarela lo valida.
 */
export interface CompraCertificado {
  id: number;
  tipo: TipoCertificado;
  titulo?: string;
  texto?: string;
  documento?: DocumentoCertificado;
  /** Nombre del estudiante, como sale en el certificado. */
  estudiante: string;
  /** Referencia de pago (en la versión real, la referencia de la transacción en la pasarela (Webcheckout)). */
  referencia: string;
  /** Valor pagado, en pesos. */
  valor: number;
  estado: EstadoCompra;
  medio: MedioPago;
  /** Fecha de la compra y de expedición del certificado (AAAA-MM-DD). */
  fecha: string;
  /** Código de verificación (LT-AAAA-NNNNNN). Vacío si el pago fue rechazado. */
  codigo: string;
  /** Grado (0 a 11) y año que salen en el certificado. */
  gradoNumero: number;
  anioCursado: number;
}

export interface CertificadoCatalogo {
  id: string;
  tipo: TipoCertificado;
  titulo: string;
  para: string;
  texto?: string;
  documento?: DocumentoCertificado;
  precio: number;
}

// ---------- Catálogo y precios ----------

export const CERTIFICADOS: { tipo: TipoCertificado; titulo: string; para: string }[] = [
  { tipo: "notas", titulo: "Certificado de notas", para: "Notas definitivas de un año, por asignatura. Para traslados y becas." },
  { tipo: "estudio", titulo: "Certificado de estudio", para: "Constancia de que estudias en el colegio. Para EPS, subsidios y trámites." },
  { tipo: "pazysalvo", titulo: "Paz y salvo", para: "Constancia de que estás al día con el colegio. Para retiro o traslado." },
  { tipo: "conducta", titulo: "Certificado de buena conducta", para: "Constancia de tu comportamiento según el Manual de convivencia." },
];

export const TITULO_CERTIFICADO = Object.fromEntries(CERTIFICADOS.map((c) => [c.tipo, c.titulo])) as Record<
  TipoCertificado,
  string
>;

/**
 * Precio de cada certificado, en pesos. Son los valores por defecto: el colegio los puede
 * cambiar en /admin/contenido → "Certificados".
 * TODO: el colegio confirma los valores reales.
 */
export const PRECIOS_CERTIFICADOS: Record<TipoCertificado, number> = {
  notas: 15000,
  estudio: 15000,
  pazysalvo: 15000,
  conducta: 15000,
};

export function catalogoCertificados(precios: Record<TipoCertificado, number> = PRECIOS_CERTIFICADOS): CertificadoCatalogo[] {
  return CERTIFICADOS.map((c) => ({ ...c, id: c.tipo, precio: precios[c.tipo] }));
}

/** Precios guardados en /admin/contenido (sección "certificados"); si falta alguno, el de arriba. */
export function preciosDesdeContenido(content: Record<string, string>): Record<TipoCertificado, number> {
  const out = { ...PRECIOS_CERTIFICADOS };
  for (const tipo of Object.keys(out) as TipoCertificado[]) {
    const n = Number((content[`precio_${tipo}`] ?? "").replace(/\D/g, ""));
    if (n > 0) out[tipo] = n;
  }
  return out;
}

export const MEDIOS_PAGO: { id: MedioPago; nombre: string; detalle: string }[] = [
  { id: "pse", nombre: "PSE", detalle: "Débito desde tu cuenta de ahorros o corriente" },
  { id: "nequi", nombre: "Nequi", detalle: "Aprueba el pago en la app de Nequi" },
  { id: "tarjeta", nombre: "Tarjeta", detalle: "Crédito o débito Visa, Mastercard o Amex" },
  { id: "bancolombia", nombre: "Botón Bancolombia", detalle: "Paga desde tu Sucursal Virtual Personas" },
];

export const NOMBRE_MEDIO = Object.fromEntries(MEDIOS_PAGO.map((m) => [m.id, m.nombre])) as Record<MedioPago, string>;

// ---------- Ayudantes de formato ----------

const GRADOS = [
  "transición",
  "primero",
  "segundo",
  "tercero",
  "cuarto",
  "quinto",
  "sexto",
  "séptimo",
  "octavo",
  "noveno",
  "décimo",
  "undécimo",
];

/** 2 → "segundo (2°)" · 0 → "transición (0°)". De 0 a 11. */
export function gradoEnLetras(n: number): string {
  const palabra = GRADOS[n];
  if (palabra == null) throw new RangeError(`Grado fuera de rango: ${n}`);
  return `${palabra} (${n}°)`;
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "2026-11-24" → { dia: "24", mes: "noviembre", anio: "2026" } */
export function partesFecha(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return { dia: String(dia), mes: MESES[mes - 1], anio: String(anio) };
}

/** Fecha de hoy en hora de Colombia (AAAA-MM-DD). */
export function hoyColombia(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}

/** "1109935195" → "1.109.935.195" */
export function formatoDocumento(numero: string): string {
  return numero.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 15000 → "$15.000" */
export function formatoPesos(n: number): string {
  return `$${formatoDocumento(String(Math.round(n)))}`;
}

/** Código de verificación LT-AAAA-NNNNNN. TODO (fase de lógica): consecutivo en la base, no al azar. */
export function generarCodigo(anio: number): string {
  return `LT-${anio}-${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;
}

/** Referencia de pago de prueba. TODO (fase de lógica): la referencia la crea el servidor para la pasarela (Webcheckout). */
export function generarReferencia(): string {
  return `LZ${Date.now().toString().slice(-9)}`;
}

/** Normaliza lo que escribe la persona en /verificar: mayúsculas y sin espacios. */
export const normalizarCodigo = (codigo: string) => codigo.trim().toUpperCase().replace(/\s+/g, "");
