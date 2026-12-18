/*
 * Aprendizajes, I.H y directores de grupo del boletín, sacados de los Word de la rectora
 * (rediseno/boletines/boletines-datos.json → aprendizajes.json), y las reglas del boletín.
 * TODO (fase de lógica): plan de estudios por grado y periodo en Prisma, editable por rectoría.
 */

import crudo from "./aprendizajes.json";

export type NumPeriodo = 1 | 2 | 3 | 4;
export const NUM_PERIODOS: NumPeriodo[] = [1, 2, 3, 4];

/** Grados del colegio: "0" = Transición, "1" … "9". */
export type ClaveGrado = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export const GRADOS: ClaveGrado[] = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
export const GRADOS_CON_AREAS = GRADOS.filter((g) => g !== "0") as Exclude<ClaveGrado, "0">[];

export interface AreaBoletin {
  area: string;
  /** Intensidad horaria semanal. */
  ih: number | null;
  /** Aprendizajes por periodo ("1" … "4"). Vacío si el colegio no los ha enviado. */
  aprendizajes: Record<string, string[]>;
}

export interface GradoBoletin {
  /** Docente que firma el boletín (en mayúsculas, como en el Word). */
  directorGrupo: string;
  areas: AreaBoletin[];
}

export interface DatosBoletines {
  grados: Record<string, GradoBoletin>;
  preescolar: { directorGrupo: string; propositos: string[] };
  /** Lo que faltaba o venía con errores en el Word. No se inventa: se avisa en el portal. */
  pendientes: string[];
}

export const DATOS = crudo as DatosBoletines;

export const RECTORA = "MAIRA ALEJANDRA LASSO CRUZ";

/** Áreas de un grado (vacío para Transición). */
export const areasDe = (grado: string): AreaBoletin[] => DATOS.grados[grado]?.areas ?? [];

/** Director de grupo de un grado, como lo trae el Word. */
export const directorDe = (grado: string): string =>
  grado === "0" ? DATOS.preescolar.directorGrupo : (DATOS.grados[grado]?.directorGrupo ?? "");

export const aprendizajesDe = (area: AreaBoletin, periodo: NumPeriodo): string[] =>
  area.aprendizajes[String(periodo)] ?? [];

/** "Transición" · "1°" … "9°" (para pantalla). */
export const nombreGrado = (grado: string) => (grado === "0" ? "Transición" : `${grado}°`);

/** Cómo se imprime en el boletín: "TRANSICIÓN" · "1º" … "9º". */
export const gradoBoletin = (grado: string) => (grado === "0" ? "TRANSICIÓN" : `${grado}º`);

export const PERIODO_PALABRA: Record<NumPeriodo, string> = { 1: "PRIMERO", 2: "SEGUNDO", 3: "TERCERO", 4: "CUARTO" };

/** Nota con un decimal, redondeada como se imprime. */
export const redondear1 = (n: number) => Math.round(n * 10 + 1e-9) / 10;

/** "" si no hay nota: el boletín nunca muestra "NaN" ni "0". */
export const f1 = (n: number | null | undefined) =>
  n == null || Number.isNaN(n) ? "" : redondear1(n).toFixed(1);

/** S = Superior (4.6–5.0) · A = Alto (4.0–4.5) · B = Básico (3.0–3.9) · BJ = Bajo (1.0–2.9) */
export function letraDesempeno(n: number | null | undefined): "" | "S" | "A" | "B" | "BJ" {
  if (n == null || Number.isNaN(n)) return "";
  const r = redondear1(n);
  return r >= 4.6 ? "S" : r >= 4.0 ? "A" : r >= 3.0 ? "B" : "BJ";
}

/** Promedio de las notas (ya redondeadas a un decimal) que existen. Null si no hay ninguna. */
export function promedio(notas: (number | null | undefined)[]): number | null {
  const v = notas.filter((n): n is number => n != null && !Number.isNaN(n)).map(redondear1);
  return v.length ? redondear1(v.reduce((a, b) => a + b, 0) / v.length) : null;
}

/**
 * Puesto de cada estudiante según su promedio (1 = mejor). Los empates comparten el puesto
 * y el siguiente salta (4.5, 4.5, 4.1 → 1, 1, 3). Sin promedio no hay puesto.
 */
export function puestos(promedios: Record<string, number | null>): Record<string, number | null> {
  const con = Object.values(promedios).filter((p): p is number => p != null);
  return Object.fromEntries(
    Object.entries(promedios).map(([id, p]) => [id, p == null ? null : 1 + con.filter((q) => q > p).length]),
  );
}

/** "2026-11-28" → "28 de noviembre de 2026" */
export function fechaLarga(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  if (!a || !m || !d) return "";
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

/** Fecha de hoy en Colombia, AAAA-MM-DD. */
export function hoyISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
}

/** "2027-02-12" → "12/02/2027" (como en el observador). */
export function fechaCorta(iso: string): string {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

/**
 * Avisos de lo que falta en el material del colegio para un grado (y un área/periodo si se dan):
 * los `pendientes` del JSON y las áreas sin aprendizajes en el periodo.
 */
export function avisosDe(grado: string, periodo?: NumPeriodo, area?: string): string[] {
  const avisos: string[] = [];
  const prefijo = grado === "0" ? null : `Grado ${grado},`;
  const normalizar = (s: string) =>
    s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleUpperCase("es-CO");
  if (prefijo) {
    for (const p of DATOS.pendientes) {
      if (!p.startsWith(prefijo)) continue;
      const resto = p.slice(prefijo.length).trim();
      // "…del periodo 4" o "periodo 2: …": solo aplica a ese periodo.
      const mPeriodo = /periodo (\d)/i.exec(resto);
      if (mPeriodo && periodo && Number(mPeriodo[1]) !== periodo) continue;
      if (area && !normalizar(resto).includes(normalizar(area))) continue;
      avisos.push(p.replace(/^Grado \d+, /, ""));
    }
  }
  if (periodo) {
    for (const a of areasDe(grado)) {
      if (area && a.area !== area) continue;
      if (aprendizajesDe(a, periodo).length) continue;
      if (avisos.some((x) => normalizar(x).startsWith(`${normalizar(a.area)}:`) && x.includes("aprendizajes"))) continue;
      avisos.push(`${a.area}: el colegio no ha enviado los aprendizajes del periodo ${periodo}.`);
    }
  }
  return [...new Set(avisos)];
}
