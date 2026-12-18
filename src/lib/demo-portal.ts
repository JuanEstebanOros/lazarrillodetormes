/*
 * Datos de ejemplo de los portales de estudiante, docente y rectoría (prototipo).
 * El estado se guarda en el localStorage del navegador (ver components/portal/demo-store.ts).
 *
 * TODO (fase de lógica): estos tipos son el borrador de los modelos de Prisma
 * (Estudiante, Docente, Grado, Area, Nota, DireccionGrupo, InformePreescolar, Observacion,
 * Publicacion, Entrega, CompraCertificado) y las cuentas de prueba se reemplazan por usuarios
 * de NextAuth con roles.
 */

import type { CertificadoCatalogo, CompraCertificado } from "./certificados";
import {
  GRADOS,
  NUM_PERIODOS,
  areasDe,
  directorDe,
  nombreGrado,
  promedio,
  puestos,
  redondear1,
  type ClaveGrado,
  type NumPeriodo,
} from "./boletines/datos";

// ---------- Modelos ----------

export type Rol = "estudiante" | "docente" | "rectoria" | "psicologia";

export const ROL_TXT: Record<Rol, string> = { estudiante: "Estudiante", docente: "Docente", rectoria: "Rectoría", psicologia: "Psicología" };

export type Periodo = NumPeriodo;

/**
 * Nota de un área en un periodo. Escala 1.0 a 5.0; null = sin calificar.
 * Por componentes: Saber 40 · Hacer 40 · Ser 20. En "solo nota definitiva" se llena `final`.
 */
export interface NotaComponentes {
  saber: number | null;
  hacer: number | null;
  ser: number | null;
  final?: number | null;
}

/** notas[grado][área][periodo][idEstudiante] */
export type Notas = Record<string, Record<string, Record<number, Record<string, NotaComponentes>>>>;

export type ModoCalificacion = "componentes" | "definitiva";

/** Lo que pone el director de grupo en cada periodo. */
export interface DireccionGrupo {
  comportamiento: number | null;
  observaciones: string;
}

/** Informe descriptivo de preescolar: una descripción por propósito y las recomendaciones para la casa. */
export interface InformePreescolar {
  descripciones: [string, string, string];
  recomendaciones: string;
}

export interface EntradaObservador {
  id: number;
  /** AAAA-MM-DD */
  fecha: string;
  observacion: string;
  compromisos: string;
  autor: string;
}

export type TipoPublicacion = "Tarea" | "Material" | "Evaluación";

/** Tarea, evaluación o material de apoyo que publica un docente para un grado. */
export interface Publicacion {
  id: number;
  grado: string;
  materia: string;
  tipo: TipoPublicacion;
  titulo: string;
  desc: string;
  link: string;
  adjunto: string;
  /** Fecha de entrega (AAAA-MM-DD). Vacía para el material. */
  entrega: string;
  autor: string;
  /** Fecha de publicación (AAAA-MM-DD). */
  fecha: string;
}

/** Trabajo que sube un estudiante para una publicación. */
export interface Entrega {
  archivo: string;
  fecha: string;
  archivoId?: string;
}

/** entregas[idPublicacion][nombreEstudiante] */
export type Entregas = Record<number, Record<string, Entrega>>;

export interface Estudiante {
  /** "7-1": grado y número de lista. */
  id: string;
  grado: ClaveGrado;
  /** Nombre completo. En el boletín se imprime en mayúsculas. */
  nombre: string;
}

/**
 * Datos del registro del colegio que salen en los certificados.
 * TODO (fase de lógica): columnas del modelo Estudiante en Prisma.
 */
export interface FichaEstudiante {
  /** Nombre completo, como sale en el certificado (se imprime en mayúsculas). */
  nombreCompleto: string;
  tipoDocumento: "R.C" | "T.I." | "C.C.";
  /** Solo dígitos; el certificado le pone los puntos de miles. */
  numeroDocumento: string;
  /** Ciudad (Departamento). */
  lugarExpedicion: string;
  /** Grado actual en número (0 = transición … 9 = noveno). */
  gradoNumero: number;
  /**
   * Si está al día con las pensiones. Con false no se puede comprar el paz y salvo.
   * TODO (fase de lógica): leerlo del módulo de cartera.
   */
  alDiaEnPagos: boolean;
  /** Desempeño de comportamiento del año en curso (certificado de notas). */
  comportamiento: string;
  /** Años anteriores cursados en el colegio, para el certificado de notas. */
  aniosAnteriores: Record<number, { gradoNumero: number; notas: number[]; comportamiento: string }>;
}

export interface CuentaDemo {
  role: Rol;
  name: string;
  detail: string;
  /** Grado del docente director o del estudiante ("0" = Transición). */
  grado?: ClaveGrado;
  materias?: Partial<Record<ClaveGrado, string[]>>;
  /** Solo estudiantes. */
  estudianteId?: string;
  /** SHA-256 de "correo:contraseña" (la contraseña no queda escrita en el código). */
  passHash: string;
}

export interface SesionDemo extends Omit<CuentaDemo, "passHash"> {
  email: string;
}

// ---------- Catálogos ----------

/** Año escolar en curso. */
export const ANIO_ACTUAL = 2027;

const NOMBRES: Record<ClaveGrado, string[]> = {
  "0": ["Valentina Ortiz Ruiz", "Emiliano Cárdenas Rey", "Salomé Patiño Vargas", "Jerónimo Acosta León", "Antonella Quiroga Suárez"],
  "1": ["Isabella Moreno Díaz", "Santiago Peña Rojas", "Luciana Herrera Gil", "Matías Romero Castaño", "Gabriela Niño Fuentes"],
  "2": ["Samuel Rincón Parra", "Mariana Ochoa Villa", "Thiago Salazar Mejía", "Valeria Cortés Ibáñez", "Juan José Pineda Lara"],
  "3": ["Martina Gaitán Ríos", "Alejandro Bermúdez Sosa", "Sara Lucía Medina Toro", "Daniel Esteban Rueda Ávila", "Camila Andrea Silva Mora"],
  "4": ["Nicolás Ospina Garzón", "Ana Sofía Beltrán Cruz", "Tomás Arango Vélez", "Manuela Restrepo Galeano", "Emmanuel Duarte Pacheco"],
  "5": ["Juliana Montoya Reyes", "David Felipe Correa Uribe", "Laura Valentina Pardo Muñoz", "Sebastián Cifuentes Ortega", "María José Castillo Neira"],
  "6": ["Ana Lucía Pérez Galvis", "Brayan Torres Mendoza", "Daniel Gaitán Rivera", "Isabella Mora Quintana", "Juan Pablo Díaz Rangel"],
  "7": ["Sofía Ramírez Castro", "Andrés Camacho Lozano", "Luciana Vargas Prieto", "Mateo Quintero Gómez", "Sara Benítez Ardila"],
  "8": ["Samuel Herrera Zapata", "Mariana Silva Cárdenas", "Kevin Andrés Rojas Peña", "Paula Andrea Guevara Soto", "Felipe Hurtado Bravo"],
  "9": ["Tomás Pinilla Ochoa", "Camila Rojas Méndez", "Esteban Lozano Vera", "Natalia Forero Ruiz", "Cristian David Polo Marín"],
};

/** Estudiantes de cada grado (un solo grupo por grado). */
export const ESTUDIANTES: Record<ClaveGrado, Estudiante[]> = Object.fromEntries(
  GRADOS.map((g) => [g, NOMBRES[g].map((nombre, i) => ({ id: `${g}-${i + 1}`, grado: g, nombre }))]),
) as Record<ClaveGrado, Estudiante[]>;

export const estudiantesDe = (grado: string): Estudiante[] => ESTUDIANTES[grado as ClaveGrado] ?? [];

export const buscarEstudiante = (id: string): Estudiante | undefined =>
  Object.values(ESTUDIANTES)
    .flat()
    .find((e) => e.id === id);

/** Áreas de la carga de un docente para "Material y tareas" (Transición: una sola). */
export const materiasDe = (grado: string): string[] =>
  grado === "0" ? ["Preescolar"] : areasDe(grado).map((a) => a.area);

export const admiteTareas = (grado: string) => Number(grado) >= 5;

export const PERIODS: Periodo[] = NUM_PERIODOS;
export const periodoLabel = (p: Periodo) => `Periodo ${p}`;

/** Peso de cada componente en la definitiva. */
export const WEIGHTS = { saber: 0.4, hacer: 0.4, ser: 0.2 } as const;

/** Máximo de las observaciones del boletín: lo que cabe en las líneas de la hoja. */
export const MAX_OBSERVACIONES = 350;

/**
 * Asignaturas de los certificados de notas de años anteriores, en el orden y con la I.H del boceto.
 * El año en curso usa las áreas del grado (aprendizajes.json).
 * TODO (fase de lógica): plan de estudios por grado y año en Prisma.
 */
export const ASIGNATURAS_CERTIFICADO: { nombre: string; ih: number }[] = [
  { nombre: "LENGUA CASTELLANA", ih: 3 },
  { nombre: "MATEMÁTICAS Y GEOMETRIA", ih: 4 },
  { nombre: "CIENCIAS NATURALES", ih: 3 },
  { nombre: "CIENCIAS SOCIALES", ih: 3 },
  { nombre: "EDUCACION ARTISTICA", ih: 3 },
  { nombre: "EDUCACION RELIGIOSA", ih: 1 },
  { nombre: "EDUCACION FISICA, RECREACIÓN Y DEPORTES", ih: 1 },
  { nombre: "ETICA Y VALORES HUMANOS", ih: 1 },
  { nombre: "TECNOLOGIA E INFORMATICA", ih: 2 },
  { nombre: "INGLES", ih: 3 },
  { nombre: "LECTORES IDONEOS", ih: 1 },
];

/** Ficha de cada estudiante de prueba, por nombre (el de ESTUDIANTES y de la cuenta). */
export const FICHAS_ESTUDIANTE: Record<string, FichaEstudiante> = {
  "Sofía Ramírez Castro": {
    nombreCompleto: "Sofía Ramírez Castro",
    tipoDocumento: "T.I.",
    numeroDocumento: "1127456832",
    lugarExpedicion: "Puerto Carreño (Vichada)",
    gradoNumero: 7,
    alDiaEnPagos: true, // cámbialo a false para ver el paz y salvo bloqueado
    comportamiento: "ALTO",
    aniosAnteriores: {
      2026: { gradoNumero: 6, notas: [4.6, 4.3, 4.8, 4.5, 4.9, 4.7, 5.0, 4.8, 4.4, 4.6, 4.5], comportamiento: "SUPERIOR" },
    },
  },
  "Isabella Moreno Díaz": {
    nombreCompleto: "Isabella Moreno Díaz",
    tipoDocumento: "T.I.",
    numeroDocumento: "1000000001",
    lugarExpedicion: "Puerto Carreño (Vichada)",
    gradoNumero: 1,
    alDiaEnPagos: true,
    comportamiento: "ALTO",
    aniosAnteriores: {},
  },
  "Juliana Montoya Reyes": {
    nombreCompleto: "Juliana Montoya Reyes",
    tipoDocumento: "T.I.",
    numeroDocumento: "1000000002",
    lugarExpedicion: "Puerto Carreño (Vichada)",
    gradoNumero: 5,
    alDiaEnPagos: true,
    comportamiento: "ALTO",
    aniosAnteriores: {},
  },
};

/** Compra de ejemplo ya pagada. /verificar reconoce su código. */
export const COMPRA_EJEMPLO: CompraCertificado = {
  id: 1,
  tipo: "estudio",
  estudiante: "SOFÍA RAMÍREZ CASTRO",
  referencia: "LZ401928374",
  valor: 15000,
  estado: "Pagado",
  medio: "nequi",
  fecha: "2026-11-12",
  codigo: "LT-2026-000123",
  gradoNumero: 6,
  anioCursado: 2026,
};

/** "MARILIS KENICHE" → "Marilis Keniche" */
const nombrePropio = (s: string) =>
  s.toLocaleLowerCase("es-CO").replace(/(^|\s)(\p{L})/gu, (_, sp: string, l: string) => sp + l.toLocaleUpperCase("es-CO"));

/**
 * Cuentas del portal (fase demo).
 * TODO (fase de lógica): pasar a NextAuth con usuarios en la base de datos, contraseñas con
 * bcrypt y roles. Hoy la validación es en el navegador: sirve para mostrar la plataforma, NO
 * para guardar datos reales de estudiantes.
 */
const DOMINIO = "ielazarillodetormes.edu.co";

export const correoDocente = (grado: string) =>
  grado === "0" ? `docente.transicion@${DOMINIO}` : `docente${grado}@${DOMINIO}`;

/** Docentes con datos de demostración (notas, tareas). Solo el de 7° tiene cuenta de acceso. */
export const DOCENTES_DEMO = [
  { grado: "1", materias: { "1": ["ESPAÑOL"], "5": ["ESPAÑOL"], "7": ["ESPAÑOL"] } },
  { grado: "7", materias: { "1": ["CIENCIAS NATURALES"], "5": ["CIENCIAS NATURALES"], "7": ["MATEMATICAS Y GEOMETRIA", "CIENCIAS NATURALES"] } },
  { grado: "0", materias: { "0": ["Preescolar"], "1": ["INGLES"], "7": ["INGLÉS"] } },
] satisfies { grado: ClaveGrado; materias: CuentaDemo["materias"] }[];

const docentePruebas = DOCENTES_DEMO[1];
const estudiantePruebas = buscarEstudiante("7-1")!;

/** Calcula el hash con el que se compara la contraseña al iniciar sesión. */
export async function hashClave(correo: string, clave: string): Promise<string> {
  const datos = new TextEncoder().encode(`${correo}:${clave}`);
  const digest = await crypto.subtle.digest("SHA-256", datos);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const DEMO_ACCOUNTS: Record<string, CuentaDemo> = {
  [`rectoria@${DOMINIO}`]: {
    role: "rectoria",
    name: nombrePropio("MAIRA ALEJANDRA LASSO CRUZ"),
    detail: "Rectoría · todos los grados",
    passHash: "c59e28afbed8f62feeb4fdcde0b5a53133c1c857a26dc3747bbcfbadd4325b58",
  },
  [`sistemas@${DOMINIO}`]: {
    role: "rectoria",
    name: "Sistemas",
    detail: "Soporte técnico · todos los grados",
    passHash: "61c9cab2ff1a5cd77b4ee35b49a06899722b4d824e6b41be9d5d280cf3123ab7",
  },
  // Cuentas para probar cambios antes de publicarlos.
  [`pruebas.docente@${DOMINIO}`]: {
    role: "docente",
    name: nombrePropio(directorDe(docentePruebas.grado)),
    detail: `Director de grupo · ${nombreGrado(docentePruebas.grado)} (pruebas)`,
    grado: docentePruebas.grado,
    materias: docentePruebas.materias,
    passHash: "297eba59ed97015477396541c5c47d1c4672f46f34a6473ec12afc60f7775df4",
  },
  [`pruebas.estudiante@${DOMINIO}`]: {
    role: "estudiante",
    name: estudiantePruebas.nombre,
    detail: `${nombreGrado(estudiantePruebas.grado)} (pruebas)`,
    grado: estudiantePruebas.grado,
    estudianteId: estudiantePruebas.id,
    passHash: "b3d8ffa7d7525dc208007e58b5bc8c03becccb141adbcfe36b9dede786c65329",
  },
};

// ---------- Utilidades ----------

export const fmt1 = (n: number | null | undefined) =>
  n == null || Number.isNaN(n) ? "—" : redondear1(n).toFixed(1);

export const today = () => new Date().toISOString().slice(0, 10);

export const fdate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });

/**
 * Definitiva del periodo: la nota única si se calificó así, o Saber 40 %, Hacer 40 %, Ser 20 %.
 * Null si falta algún componente.
 */
export function definitiva(o: NotaComponentes | undefined | null): number | null {
  if (!o) return null;
  if (o.final != null) return o.final;
  if (o.saber == null || o.hacer == null || o.ser == null) return null;
  return o.saber * WEIGHTS.saber + o.hacer * WEIGHTS.hacer + o.ser * WEIGHTS.ser;
}

export type Desempeno = "bajo" | "basico" | "alto" | "superior" | "none";

/** Bajo < 3.0 · Básico 3.0–3.9 · Alto 4.0–4.5 · Superior 4.6–5.0 */
export function desempeno(n: number | null): Desempeno {
  if (n == null) return "none";
  const r = redondear1(n);
  if (r < 3) return "bajo";
  if (r < 4) return "basico";
  if (r < 4.6) return "alto";
  return "superior";
}

export const DESEMPENO_TXT: Record<Desempeno, string> = {
  bajo: "Bajo",
  basico: "Básico",
  alto: "Alto",
  superior: "Superior",
  none: "Sin nota",
};

// ---------- Estado ----------

export interface DemoState {
  /** Sube cuando cambia la forma del estado: lo guardado con otra versión se descarta. */
  version: number;
  /** Lo cambia rectoría (1 a 4). */
  periodoActual: Periodo;
  /** Cómo se califica en "Subir notas" (se le pregunta a la rectora cuál prefiere). */
  modoCalificacion: ModoCalificacion;
  notas: Notas;
  /** direccion[grado][periodo][idEstudiante] */
  direccion: Record<string, Record<number, Record<string, DireccionGrupo>>>;
  /** preescolar[periodo][idEstudiante] (solo Transición) */
  preescolar: Record<number, Record<string, InformePreescolar>>;
  /** observador[idEstudiante] */
  observador: Record<string, EntradaObservador[]>;
  tareas: Publicacion[];
  entregas: Entregas;
  notasActividad?: Record<number, Record<string, number>>;
  psicologia?: Record<string, Partial<Record<FormatoPsicologia, RegistroPsicologia>>>;
  calendarioPlanes?: TramoEscolar[];
  calendarioEscolar?: CalendarioEscolar;
  planes?: PlanClase[];
  compras: CompraCertificado[];
  catalogoCertificados?: CertificadoCatalogo[];
  /** pensiones[cuota AAAA-MM][idEstudiante] = fecha de pago simulado. */
  pensiones?: Record<string, Record<string, string>>;
  acudientes?: Record<string, { nombre: string; whatsapp: string }>;
  fichaColegio?: Record<string, string>;
}

export type FormatoPsicologia = "observacion" | "seguimiento";
export type RegistroPsicologia = { fecha: string; descripcion: string; acuerdos: string };
export type TramoEscolar = { inicio: string; fin: string };
export type CalendarioEscolar = TramoEscolar & {
  periodos: Partial<Record<Periodo, TramoEscolar & { boletines?: string }>>;
  eventos: { id: string; nombre: string; fecha: string }[];
  recesos: TramoEscolar[];
};
export type PlanClase = { docente: string; vence: string; enviado: string; archivo: string; archivoId: string };

export const DEMO_VERSION = 2;

/** Generador con semilla fija: los datos inventados siempre salen iguales. */
function aleatorio(semilla: number) {
  let seed = semilla % 2147483647 || 7;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const OBS_EJEMPLO = [
  "Es responsable y participativo en clase. Debe reforzar la lectura en casa.",
  "Muestra buena disposición para aprender. Se recomienda mejorar la puntualidad en la entrega de tareas.",
  "Excelente comportamiento y trabajo en equipo. ¡Felicitaciones!",
  "",
  "Debe esforzarse más en las áreas con desempeño básico y repasar en casa con apoyo del acudiente.",
];

const PRE_EJEMPLO: InformePreescolar[] = [
  {
    descripciones: [
      "Se muestra seguro y afectuoso con sus compañeros; reconoce su nombre y el de su familia.",
      "Se expresa con claridad, participa en las rondas y escucha con atención los cuentos.",
      "Cuenta hasta 10, reconoce las figuras básicas y ubica objetos arriba, abajo, dentro y fuera.",
    ],
    recomendaciones: "Leer un cuento corto cada noche, practicar el conteo con objetos de la casa y reforzar hábitos de orden con sus juguetes.",
  },
  {
    descripciones: [
      "Ha ganado confianza en el aula; comparte sus materiales y expresa lo que siente.",
      "Narra con sus palabras lo que vive en casa y en el colegio; está ampliando su vocabulario.",
      "Clasifica objetos por color y tamaño; está en proceso de reconocer los números del 1 al 10.",
    ],
    recomendaciones: "Conversar a diario sobre lo que hizo en el colegio, jugar a clasificar objetos y repasar los números con canciones.",
  },
];

/** Notas, comportamiento y observaciones inventadas para un grado y periodo. */
export function sembrarPeriodo(s: DemoState, grado: string, p: Periodo): DemoState {
  const rnd = aleatorio(Number(grado) * 97 + p * 13 + 5);
  const nota = (base: number) => Math.max(1, Math.min(5, redondear1(base + (rnd() - 0.5) * 1.0)));
  const lista = estudiantesDe(grado);

  if (grado === "0") {
    const informes = Object.fromEntries(lista.map((e, i) => [e.id, structuredClone(PRE_EJEMPLO[i % 2])]));
    return { ...s, preescolar: { ...s.preescolar, [p]: { ...informes, ...s.preescolar[p] } } };
  }

  const notas = { ...s.notas, [grado]: { ...s.notas[grado] } };
  const base = lista.map((_, i) => 3.3 + ((i * 37 + Number(grado) * 11) % 15) / 10);
  for (const a of areasDe(grado)) {
    const porEst: Record<string, NotaComponentes> = {};
    lista.forEach((e, i) => {
      porEst[e.id] = { saber: nota(base[i]), hacer: nota(base[i] + 0.1), ser: nota(base[i] + 0.3) };
    });
    notas[grado][a.area] = { ...notas[grado][a.area], [p]: porEst };
  }
  const dir: Record<string, DireccionGrupo> = Object.fromEntries(
    lista.map((e, i) => [e.id, { comportamiento: nota(base[i] + 0.4), observaciones: OBS_EJEMPLO[i % OBS_EJEMPLO.length] }]),
  );
  return { ...s, notas, direccion: { ...s.direccion, [grado]: { ...s.direccion[grado], [p]: dir } } };
}

/** ¿El grado no tiene nada registrado en ese periodo? */
function periodoVacio(s: DemoState, grado: string, p: Periodo): boolean {
  if (grado === "0") return !Object.keys(s.preescolar[p] ?? {}).length;
  const conNotas = areasDe(grado).some((a) => Object.keys(s.notas[grado]?.[a.area]?.[p] ?? {}).length);
  return !conNotas && !Object.keys(s.direccion[grado]?.[p] ?? {}).length;
}

/**
 * Cambia el periodo actual. Los periodos anteriores que estén completamente vacíos en un grado
 * se llenan con notas inventadas, para que haya boletines de periodos anteriores que mostrar.
 */
export function conPeriodoActual(s: DemoState, nuevo: Periodo): DemoState {
  let next: DemoState = { ...s, periodoActual: nuevo };
  for (const g of GRADOS) {
    for (const p of PERIODS) {
      if (p < nuevo && periodoVacio(next, g, p)) next = sembrarPeriodo(next, g, p);
    }
  }
  return next;
}

/** Estado inicial: periodo 1 y sus notas vacías, para registrarlas en vivo. */
export function createDemoState(): DemoState {
  const base: DemoState = {
    version: DEMO_VERSION,
    periodoActual: 1,
    modoCalificacion: "componentes",
    notas: {},
    direccion: {},
    preescolar: {},
    observador: {
      "7-4": [
        { id: 1, fecha: "2027-02-12", observacion: "No presentó la tarea de matemáticas por tercera vez.", compromisos: "El acudiente revisará el cuaderno diariamente.", autor: "Marilis Keniche" },
        { id: 2, fecha: "2027-03-03", observacion: "Participó activamente en la izada de bandera.", compromisos: "Felicitación verbal frente al grupo.", autor: "Marilis Keniche" },
      ],
      "1-2": [
        { id: 3, fecha: "2027-02-20", observacion: "Llega tarde con frecuencia a la primera hora de clase.", compromisos: "El acudiente se compromete a garantizar la llegada a las 6:50 a. m.", autor: "Nayrim Rincones" },
      ],
    },
    tareas: [
      { id: 1, grado: "7", materia: "MATEMATICAS Y GEOMETRIA", tipo: "Tarea", titulo: "Taller de números enteros", desc: "Resuelve los ejercicios 1 al 15 de la guía y sube una foto clara de tu cuaderno o un PDF.", link: "https://www.youtube.com/results?search_query=numeros+enteros", adjunto: "guia-enteros.pdf", entrega: "2026-12-04", autor: "Marilis Keniche", fecha: "2026-11-24" },
      { id: 2, grado: "7", materia: "CIENCIAS NATURALES", tipo: "Material", titulo: "Video: la célula y sus partes", desc: "Mira el video antes de la clase del jueves y toma apuntes de los organelos.", link: "https://www.youtube.com/results?search_query=la+celula+y+sus+partes", adjunto: "", entrega: "", autor: "Marilis Keniche", fecha: "2026-11-23" },
      { id: 3, grado: "7", materia: "ESPAÑOL", tipo: "Tarea", titulo: "Reseña de \"El Lazarillo de Tormes\" (cap. 1)", desc: "Escribe una reseña de una página: personajes, conflicto y tu opinión.", link: "", adjunto: "", entrega: "2026-11-20", autor: "Nayrim Rincones", fecha: "2026-11-10" },
    ],
    entregas: {
      1: { "Andrés Camacho Lozano": { archivo: "enteros-andres.jpg", fecha: "2026-11-25" } },
      3: {
        "Sofía Ramírez Castro": { archivo: "resena-lazarillo-sofia.docx", fecha: "2026-11-19" },
        "Mateo Quintero Gómez": { archivo: "resena.pdf", fecha: "2026-11-20" },
      },
    },
    compras: [COMPRA_EJEMPLO],
  };
  return conPeriodoActual(base, 1);
}

// ---------- Boletines ----------

/** Nota definitiva de un área en un periodo, con un decimal. */
export function notaArea(s: DemoState, grado: string, area: string, p: Periodo, estId: string): number | null {
  const d = definitiva(s.notas[grado]?.[area]?.[p]?.[estId]);
  return d == null ? null : redondear1(d);
}

export interface ResumenBoletin {
  estudiante: Estudiante;
  /** Nota por área (null = sin nota). */
  notas: Record<string, number | null>;
  promedio: number | null;
  puesto: number | null;
  comportamiento: number | null;
  observaciones: string;
  /** Lo que falta para que el boletín esté completo (áreas, "comportamiento", propósitos…). */
  faltan: string[];
  completo: boolean;
  /** ¿Tiene algo registrado en el periodo? */
  conDatos: boolean;
  /** Solo Transición. */
  preescolar?: InformePreescolar;
}

/** Boletín de cada estudiante de un grado en un periodo: notas, promedio, puesto y lo que falta. */
export function resumenGrado(s: DemoState, grado: string, p: Periodo): ResumenBoletin[] {
  const lista = estudiantesDe(grado);
  if (grado === "0") {
    return lista.map((e) => {
      const inf = s.preescolar[p]?.[e.id];
      const faltan = [
        ...[0, 1, 2].filter((i) => !inf?.descripciones[i]?.trim()).map((i) => `propósito ${i + 1}`),
        ...(inf?.recomendaciones.trim() ? [] : ["recomendaciones"]),
      ];
      return {
        estudiante: e,
        notas: {},
        promedio: null,
        puesto: null,
        comportamiento: null,
        observaciones: "",
        faltan,
        completo: faltan.length === 0,
        conDatos: faltan.length < 4,
        preescolar: inf,
      };
    });
  }

  const areas = areasDe(grado);
  const filas = lista.map((e) => {
    const notas = Object.fromEntries(areas.map((a) => [a.area, notaArea(s, grado, a.area, p, e.id)]));
    const dir = s.direccion[grado]?.[p]?.[e.id];
    const comportamiento = dir?.comportamiento ?? null;
    const faltan = [
      ...areas.filter((a) => notas[a.area] == null).map((a) => a.area),
      ...(comportamiento == null ? ["COMPORTAMIENTO"] : []),
    ];
    return {
      estudiante: e,
      notas,
      promedio: promedio(Object.values(notas)),
      puesto: null as number | null,
      comportamiento,
      observaciones: dir?.observaciones ?? "",
      faltan,
      completo: faltan.length === 0,
      conDatos: faltan.length < areas.length + 1,
    };
  });
  const pos = puestos(Object.fromEntries(filas.map((f) => [f.estudiante.id, f.promedio])));
  return filas.map((f) => ({ ...f, puesto: pos[f.estudiante.id] }));
}

// ---------- Certificados ----------

export interface FilaNotaCertificado {
  asignatura: string;
  ih: number;
  /** Nota definitiva con un decimal ("4.8"). */
  nota: string;
  /** SUPERIOR · ALTO · BÁSICO · BAJO */
  desempeno: string;
}

const DESEMPENO_CERT: Record<Desempeno, string> = {
  bajo: "BAJO",
  basico: "BÁSICO",
  alto: "ALTO",
  superior: "SUPERIOR",
  none: "",
};

const fila = (asignatura: string, ih: number, n: number | null): FilaNotaCertificado => {
  const r = n == null ? null : redondear1(n);
  return { asignatura, ih, nota: fmt1(r), desempeno: DESEMPENO_CERT[desempeno(r)] };
};

/** Años que el estudiante puede pedir en el certificado de notas (el actual primero). */
export function aniosCertificado(ficha: FichaEstudiante): { anio: number; gradoNumero: number }[] {
  return [
    { anio: ANIO_ACTUAL, gradoNumero: ficha.gradoNumero },
    ...Object.entries(ficha.aniosAnteriores)
      .map(([anio, a]) => ({ anio: Number(anio), gradoNumero: a.gradoNumero }))
      .sort((a, b) => b.anio - a.anio),
  ];
}

/**
 * Filas del certificado de notas. Año en curso: las áreas del grado y, como definitiva, el
 * promedio de los periodos calificados. Años anteriores: las notas guardadas en la ficha.
 */
export function notasCertificado(
  state: DemoState,
  grado: string,
  estudianteId: string,
  ficha: FichaEstudiante,
  anio: number,
): { filas: FilaNotaCertificado[]; comportamiento: string } {
  const anterior = ficha.aniosAnteriores[anio];
  if (anterior) {
    return {
      filas: ASIGNATURAS_CERTIFICADO.map((a, i) => fila(a.nombre, a.ih, anterior.notas[i] ?? null)),
      comportamiento: anterior.comportamiento,
    };
  }
  return {
    filas: areasDe(grado).map((a) =>
      fila(a.area, a.ih ?? 0, promedio(PERIODS.map((p) => notaArea(state, grado, a.area, p, estudianteId)))),
    ),
    comportamiento: ficha.comportamiento,
  };
}
