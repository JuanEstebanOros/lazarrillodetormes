"use client";

import { guardarArchivo } from "./archivos-demo";
import { FichaPsicologia } from "./PsicologiaPortal";

import { useState } from "react";
import PortalShell, { Icon, PortalGate, type IconName, type PortalItem } from "./PortalShell";
import Certificados from "./Certificados";
import { PensionEstudiante } from "./Pensiones";
import { updateDemo, useDemoState } from "./demo-store";
import {
  Btn,
  BtnLink,
  Card,
  CardTitle,
  Chip,
  Empty,
  Hint,
  Legend,
  Nota,
  PageTop,
  UploadFolder,
  tdClass,
  tdNumClass,
  thClass,
  thNumClass,
} from "./ui";
import { toast } from "@/components/Toaster";
import { urlImpresion } from "@/components/boletines/ImpresionBoletines";
import {
  ANIO_ACTUAL,
  FICHAS_ESTUDIANTE,
  PERIODS,
  definitiva,
  fdate,
  fmt1,
  notaArea,
  periodoLabel,
  resumenGrado,
  today,
  type DemoState,
  type Publicacion,
  type SesionDemo,
  admiteTareas,
} from "@/lib/demo-portal";
import { PERIODO_PALABRA, areasDe, fechaCorta, hoyISO, letraDesempeno, nombreGrado } from "@/lib/boletines/datos";
import type { TipoCertificado } from "@/lib/certificados";
import { LIMITE_CUOTAS, cuotasVencidas } from "@/lib/pensiones";

type Tab = "inicio" | "notas" | "observador" | "tareas" | "certificados" | "pension";

/** Lo que el servidor lee de /admin/contenido para la pestaña Certificados. */
interface ConfigCertificados {
  precios: Record<TipoCertificado, number>;
  telefonoSecretaria: string;
}

const ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.ppt,.pptx";
const MAX_BYTES = 15 * 1024 * 1024;

export default function StudentPortal(config: ConfigCertificados) {
  return <PortalGate role="estudiante">{(session) => <Student session={session} config={config} />}</PortalGate>;
}

function Student({ session, config }: { session: SesionDemo; config: ConfigCertificados }) {
  const [tab, setTab] = useState<Tab>("inicio");
  const state = useDemoState();
  const grado = session.grado ?? "";
  const conTareas = admiteTareas(grado);
  const me = session.name;
  const estId = session.estudianteId ?? "";
  const mora = estId ? cuotasVencidas(state, estId).length : 0;
  const restringido = mora > LIMITE_CUOTAS;

  const promedios = areasDe(grado).map(({ area: m }) => {
    const per = PERIODS.map((p) => notaArea(state, grado, m, p, estId));
    const got = per.filter((x): x is number => x != null);
    return { m, per, acum: got.length ? got.reduce((a, b) => a + b, 0) / got.length : null };
  });
  const misTareas = state.tareas
    .filter((t) => conTareas && t.grado === grado)
    .sort((a, b) => ((a.entrega || "9") < (b.entrega || "9") ? -1 : 1));
  const entregada = (t: Publicacion) => Boolean(state.entregas[t.id]?.[me]);
  const pendientes = misTareas.filter((t) => t.tipo !== "Material" && !entregada(t));

  return (
    <PortalShell
      session={session}
      items={[
        ["inicio", "Inicio", "home"],
        ["notas", "Mis notas", "grades", "Notas"],
        ["observador", "Observador", "book"],
        ...(conTareas ? [["tareas", "Tareas y material", "tasks", "Tareas"] satisfies PortalItem<Tab>] : []),
        ["certificados", "Certificados", "docs"],
        ["pension", "Pensión", "payment"],
      ]}
      barra={["inicio", "notas", "tareas", "pension", "certificados"]}
      active={tab}
      onPick={setTab}
    >
      {tab === "inicio" && (
        <Inicio session={session} promedios={restringido ? null : promedios} pendientes={pendientes} state={state} onPick={setTab} />
      )}
      {restringido && (tab === "inicio" || tab === "notas" || tab === "certificados") && (
        <Card>
          <CardTitle>Tienes {mora} cuotas de pensión vencidas</CardTitle>
          <Hint>Cuando queden como máximo dos cuotas vencidas, podrás volver a consultar tus notas y pagar certificados.</Hint>
          <Btn onClick={() => setTab("pension")}>Ir a Pensión</Btn>
        </Card>
      )}
      {tab === "notas" && !restringido && <MisNotas session={session} promedios={promedios} state={state} />}
      {tab === "observador" && <MiObservador session={session} state={state} />}
      {tab === "pension" && estId && <PensionEstudiante state={state} estudianteId={estId} />}
      {tab === "tareas" && conTareas && (
        <Tareas session={session} tareas={misTareas} pendientes={pendientes} entregada={entregada} state={state} />
      )}
      {tab === "certificados" && (
        <Certificados
          key={String(restringido)}
          restringido={restringido}
          session={session}
          ficha={FICHAS_ESTUDIANTE[session.name]}
          state={state}
          precios={config.precios}
          telefonoSecretaria={config.telefonoSecretaria}
        />
      )}
    </PortalShell>
  );
}

type Promedio = { m: string; per: (number | null)[]; acum: number | null };

const COLORES_MATERIA = [
  ["bg-[#e1edf9] text-[#224d7d]", "bg-[#498dce]"],
  ["bg-[#fae2d7] text-[#903c20]", "bg-[#d55e2c]"],
  ["bg-[#e2f1ec] text-[#20584e]", "bg-[#237364]"],
  ["bg-[#fff0cb] text-[#71500b]", "bg-[#e9a818]"],
  ["bg-[#eee3fa] text-[#55348c]", "bg-[#7951cb]"],
  ["bg-[#fae2ef] text-[#8e2a57]", "bg-[#cc4987]"],
];

const NIVELES_NOTA = { S: "Superior", A: "Alto", B: "Básico", BJ: "Bajo", "": "Sin nota" };

function Inicio({ session, promedios, pendientes, state, onPick }: {
  session: SesionDemo;
  promedios: Promedio[] | null;
  pendientes: Publicacion[];
  state: DemoState;
  onPick: (tab: Tab) => void;
}) {
  const conTareas = admiteTareas(session.grado ?? "");
  const got = promedios?.filter((a) => a.acum != null) ?? [];
  const prom = got.length ? got.reduce((s, a) => s + (a.acum ?? 0), 0) / got.length : null;
  const enBajo = got.filter((a) => letraDesempeno(a.acum) === "BJ").length;
  const comprados = state.compras.filter((c) => c.estado === "Pagado" && c.estudiante.toLocaleUpperCase("es-CO") === session.name.toLocaleUpperCase("es-CO")).length;
  const mora = cuotasVencidas(state, session.estudianteId ?? "").length;
  const fecha = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(hoyISO() + "T12:00:00Z"));
  const acciones: { icono: IconName; texto: string; detalle: string; tab: Tab; accion: string; color: string }[] = [
    { icono: "payment", texto: mora ? "Pensión pendiente" : "Pensión al día", detalle: mora ? mora + " cuotas vencidas" : "Consulta tus cuotas y pagos", tab: "pension", accion: "Ver pensión", color: COLORES_MATERIA[mora ? 1 : 2][0] },
    { icono: "docs", texto: "¿Necesitas un certificado?", detalle: "Estudio, notas, paz y salvo o buena conducta", tab: "certificados", accion: "Ver certificados", color: COLORES_MATERIA[4][0] },
  ];

  return (
    <>
      <section className="student-welcome mb-6 flex flex-wrap items-center justify-between gap-5 rounded-[24px] border-2 border-[#292722] px-5 py-6 sm:px-8">
        <div>
          <p className="text-sm font-extrabold capitalize text-[#67490e]">{fecha} · {periodoLabel(state.periodoActual)}</p>
          <h1 className="my-1 text-4xl sm:text-5xl">¡Hola, {session.name.split(" ")[0]}!</h1>
          {conTareas && <p className="text-[#49360e]">{pendientes.length ? <>Tienes <strong>{pendientes.length} {pendientes.length === 1 ? "tarea" : "tareas"}</strong> por entregar.</> : "Estás al día con tus entregas."}</p>}
        </div>
        <Btn onClick={() => onPick(conTareas ? "tareas" : "notas")}>{conTareas ? "Ver mis tareas" : "Ver mis notas"} <span aria-hidden="true">→</span></Btn>
      </section>
      <div className="mb-[18px] grid grid-cols-2 gap-3 xl:grid-cols-4">
        {promedios && <InicioIndicador icono="grades" color={COLORES_MATERIA[2][0]} valor={prom == null ? "—" : fmt1(prom)} label={"Promedio del año" + (prom == null ? "" : " · " + NIVELES_NOTA[letraDesempeno(prom)])} />}
        {conTareas && <InicioIndicador icono="tasks" color={COLORES_MATERIA[3][0]} valor={pendientes.length} label="Tareas por entregar" />}
        {promedios && <InicioIndicador icono="book" color={COLORES_MATERIA[0][0]} valor={enBajo} label="Materias en nivel bajo" />}
        <InicioIndicador icono="docs" color={COLORES_MATERIA[4][0]} valor={comprados} label="Certificados comprados" />
      </div>
      {conTareas && <Card>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <CardTitle>Próximas entregas</CardTitle>
          <button type="button" className="cursor-pointer text-sm font-extrabold text-[#805500] underline" onClick={() => onPick("tareas")}>Ver todas</button>
        </div>
        {pendientes.length ? (
          <div className="grid gap-3">
            {pendientes.slice(0, 3).map((t) => <TaskCard key={t.id} t={t} session={session} state={state} destacado />)}
          </div>
        ) : <Empty>¡Vas al día! No tienes tareas pendientes.</Empty>}
      </Card>}
      {promedios && (
        <Card>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <CardTitle>Mis materias</CardTitle>
            <span className="text-sm text-muted">{periodoLabel(state.periodoActual)}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {promedios.map(({ m, per }, i) => {
              const nota = per[state.periodoActual - 1];
              const [etiqueta, barra] = COLORES_MATERIA[i % COLORES_MATERIA.length];
              return (
                <article key={m} className="min-w-0 rounded-[16px] border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className={etiqueta + " rounded-full px-2.5 py-1 text-xs font-extrabold"}>{m}</span>
                    <span className="font-display text-2xl tabular-nums">{nota == null ? "—" : fmt1(nota)}</span>
                  </div>
                  <div className="my-3 h-2 overflow-hidden rounded-full bg-[#eee8d8]" aria-hidden="true">
                    <div className={barra + " h-full rounded-full"} style={{ width: ((nota ?? 0) / 5) * 100 + "%" }} />
                  </div>
                  <p className="text-xs text-muted">{NIVELES_NOTA[letraDesempeno(nota)]}</p>
                </article>
              );
            })}
          </div>
        </Card>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        {acciones.map(({ icono, texto, detalle, tab, accion, color }) => (
          <div key={tab} className="flex flex-wrap items-center gap-3 rounded-[18px] border border-border bg-white p-4">
            <span className={color + " grid size-11 shrink-0 place-items-center rounded-xl"}><Icon name={icono} className="block w-[19px] h-[19px] flex-none" /></span>
            <div className="min-w-0 grow"><p className="font-extrabold">{texto}</p><p className="text-sm text-muted">{detalle}</p></div>
            <button type="button" className="cursor-pointer text-sm font-extrabold text-[#805500] underline" onClick={() => onPick(tab)}>{accion}</button>
          </div>
        ))}
      </div>
    </>
  );
}

function InicioIndicador({ icono, color, valor, label }: { icono: IconName; color: string; valor: string | number; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[18px] border border-border bg-white p-4">
      <span className={color + " grid size-10 shrink-0 place-items-center rounded-xl"}><Icon name={icono} className="block w-[19px] h-[19px] flex-none" /></span>
      <div><p className="font-display text-3xl leading-none tabular-nums">{valor}</p><p className="mt-1 text-xs font-bold text-muted">{label}</p></div>
    </div>
  );
}

function MisNotas({ session, promedios, state }: { session: SesionDemo; promedios: Promedio[]; state: DemoState }) {
  const grado = session.grado ?? "";
  const estId = session.estudianteId ?? "";
  const actual = state.periodoActual;
  const boletin = (p: (typeof PERIODS)[number]) => resumenGrado(state, grado, p).find((r) => r.estudiante.id === estId);
  const delActual = boletin(actual);
  const anteriores = PERIODS.filter((p) => p < actual).filter((p) => boletin(p)?.conDatos);

  return (
    <>
      <PageTop title="Mis notas" sub={`Escala de 1.0 a 5.0 · ${nombreGrado(grado)} · Año ${ANIO_ACTUAL}`} />

      <Card>
        <CardTitle>Boletín del {periodoLabel(actual).toLowerCase()}</CardTitle>
        {delActual?.completo ? (
          <div className="flex flex-wrap gap-3 items-center justify-between mt-2">
            <div className="flex flex-wrap gap-2.5 items-center text-[14.5px]">
              <Chip tone="ok">Listo</Chip>
              <span>
                Promedio <Nota n={delActual.promedio} /> · Puesto <b>{delActual.puesto}</b>
              </span>
            </div>
            <BtnLink variant="gold" href={urlImpresion({ grado, periodo: actual, estudiante: estId })}>
              Descargar boletín
            </BtnLink>
          </div>
        ) : (
          <Hint>
            Tu boletín del periodo {PERIODO_PALABRA[actual].toLowerCase()} estará disponible cuando tus docentes terminen
            de registrar las notas.
          </Hint>
        )}
        {anteriores.length > 0 && (
          <div className="border-t border-dashed border-border mt-4 pt-4">
            <b className="block text-[14px] mb-2.5">Periodos anteriores</b>
            <div className="flex flex-wrap gap-2.5">
              {anteriores.map((p) => (
                <BtnLink key={p} small variant="ghost" href={urlImpresion({ grado, periodo: p, estudiante: estId })}>
                  Boletín del {periodoLabel(p).toLowerCase()}
                </BtnLink>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card>
        {/* Celular: una tarjeta por materia con un chip por periodo. */}
        <ul className="md:hidden grid gap-2.5">
          {promedios.map((a) => (
            <li key={a.m} className="rounded-[14px] border border-border p-3">
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <b className="text-[13.5px] leading-snug">{a.m}</b>
                <span className="flex-none text-[11.5px] text-muted text-right">
                  Acumulado
                  <span className="block mt-0.5">
                    <Nota n={a.acum} />
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {a.per.map((n, i) => (
                  <span key={i} className="grid justify-items-center gap-1 rounded-[10px] bg-[#faf6ed] py-1.5 text-[11.5px] font-semibold text-muted">
                    <span aria-hidden="true">P{PERIODS[i]}</span>
                    <span className="sr-only">{periodoLabel(PERIODS[i])}:</span>
                    <Nota n={n} />
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden md:block relative overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px] sm:text-[14.5px]">
            <thead>
              <tr>
                <th className={thClass}>Área</th>
                {PERIODS.map((p) => (
                  <th key={p} className={thNumClass}>
                    {periodoLabel(p)}
                  </th>
                ))}
                <th className={thNumClass}>Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {promedios.map((a) => (
                <tr key={a.m}>
                  <td className={`${tdClass} text-[13px]`}>{a.m}</td>
                  {a.per.map((n, i) => (
                    <td key={i} className={tdNumClass}>
                      <Nota n={n} />
                    </td>
                  ))}
                  <td className={tdNumClass}>
                    <Nota n={a.acum} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Legend />
      </Card>
      <Card>
        <CardTitle>Detalle del {periodoLabel(actual).toLowerCase()}</CardTitle>
        <Hint>Si tu docente calificó por componentes: Saber (40%), Hacer (40%) y Ser (20%).</Hint>
        {/* Celular: Saber, Hacer, Ser y Definitiva de cada materia en una tarjeta. */}
        <ul className="md:hidden grid gap-2.5">
          {areasDe(grado).map(({ area: m }) => {
            const o = state.notas[grado]?.[m]?.[actual]?.[estId];
            const comp: [string, number | null | undefined][] = [
              ["Saber", o?.saber],
              ["Hacer", o?.hacer],
              ["Ser", o?.ser],
            ];
            return (
              <li key={m} className="rounded-[14px] border border-border p-3">
                <b className="block text-[13.5px] leading-snug mb-2.5">{m}</b>
                <dl className="grid grid-cols-4 gap-1.5 text-center">
                  {comp.map(([k, v]) => (
                    <div key={k} className="grid gap-1 rounded-[10px] bg-[#faf6ed] py-1.5">
                      <dt className="text-[11.5px] font-semibold text-muted">{k}</dt>
                      <dd className="font-bold tabular-nums text-[14px] leading-[26px]">{fmt1(v)}</dd>
                    </div>
                  ))}
                  <div className="grid justify-items-center gap-1 rounded-[10px] bg-[#faf6ed] py-1.5">
                    <dt className="text-[11.5px] font-semibold text-muted">Definitiva</dt>
                    <dd>
                      <Nota n={definitiva(o)} />
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
        <div className="hidden md:block relative overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px] sm:text-[14.5px]">
            <thead>
              <tr>
                <th className={thClass}>Área</th>
                <th className={thNumClass}>Saber</th>
                <th className={thNumClass}>Hacer</th>
                <th className={thNumClass}>Ser</th>
                <th className={thNumClass}>Definitiva</th>
              </tr>
            </thead>
            <tbody>
              {areasDe(grado).map(({ area: m }) => {
                const o = state.notas[grado]?.[m]?.[actual]?.[estId];
                return (
                  <tr key={m}>
                    <td className={`${tdClass} text-[13px]`}>{m}</td>
                    <td className={tdNumClass}>{fmt1(o?.saber)}</td>
                    <td className={tdNumClass}>{fmt1(o?.hacer)}</td>
                    <td className={tdNumClass}>{fmt1(o?.ser)}</td>
                    <td className={tdNumClass}>
                      <Nota n={definitiva(o)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function MiObservador({ session, state }: { session: SesionDemo; state: DemoState }) {
  const entradas = [...(state.observador[session.estudianteId ?? ""] ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <>
      <PageTop title="Observador" sub={`Anotaciones de tus docentes · ${ANIO_ACTUAL}`} />
      <Card>
        {entradas.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px] sm:text-[14.5px]">
              <thead>
                <tr>
                  <th className={thClass}>Fecha</th>
                  <th className={thClass}>Observación</th>
                  <th className={thClass}>Sugerencias y compromisos</th>
                  <th className={thClass}>Docente</th>
                </tr>
              </thead>
              <tbody>
                {entradas.map((e) => (
                  <tr key={e.id}>
                    <td className={`${tdClass} whitespace-nowrap align-top`}>{fechaCorta(e.fecha)}</td>
                    <td className={`${tdClass} align-top min-w-[200px]`}>{e.observacion}</td>
                    <td className={`${tdClass} align-top min-w-[200px]`}>{e.compromisos}</td>
                    <td className={`${tdClass} align-top whitespace-nowrap`}>{e.autor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No tienes anotaciones en el observador.</Empty>
        )}
        <p className="text-[12.5px] text-muted mt-3">Solo lectura. Si tienes dudas, habla con tu director de grupo.</p>
      </Card>
      <FichaPsicologia registros={state.psicologia?.[session.estudianteId ?? ""]} />
    </>
  );
}

function Tareas({
  session,
  tareas,
  pendientes,
  entregada,
  state,
}: {
  session: SesionDemo;
  tareas: Publicacion[];
  pendientes: Publicacion[];
  entregada: (t: Publicacion) => boolean;
  state: DemoState;
}) {
  const material = tareas.filter((t) => t.tipo === "Material");
  const hechas = tareas.filter(entregada);
  const list = (items: Publicacion[]) => (
    <div className="flex flex-col gap-3">
      {items.map((t) => (
        <TaskCard key={t.id} t={t} session={session} state={state} />
      ))}
    </div>
  );

  return (
    <>
      <PageTop title="Tareas y material" sub={`Lo que publican tus profesores de ${nombreGrado(session.grado ?? "")}.`} />
      <Card>
        <CardTitle>Por entregar ({pendientes.length})</CardTitle>
        <Hint>Sube tu trabajo en PDF, Word o foto.</Hint>
        {pendientes.length ? list(pendientes) : <Empty>No tienes tareas pendientes.</Empty>}
      </Card>
      <Card>
        <CardTitle>Material de clase ({material.length})</CardTitle>
        <div className="mt-3">{material.length ? list(material) : <Empty>Aún no hay material publicado.</Empty>}</div>
      </Card>
      <Card>
        <CardTitle>Entregadas ({hechas.length})</CardTitle>
        <div className="mt-3">{hechas.length ? list(hechas) : <Empty>Todavía no has entregado trabajos.</Empty>}</div>
      </Card>
    </>
  );
}

function TaskCard({ t, session, state, destacado = false }: { t: Publicacion; session: SesionDemo; state: DemoState; destacado?: boolean }) {
  const sub = state.entregas[t.id]?.[session.name];
  const nota = state.notasActividad?.[t.id]?.[session.estudianteId ?? ""];
  const [subiendo, setSubiendo] = useState(false);
  const late = Boolean(t.entrega) && !sub && t.entrega < today();
  const fecha = t.entrega ? new Date(t.entrega + "T12:00:00Z") : null;

  const subir = async (file: File) => {
    if (subiendo || !admiteTareas(session.grado ?? "") || t.grado !== session.grado || t.tipo === "Material") return;
    if (file.size > MAX_BYTES) {
      toast("El archivo pesa más de 15 MB");
      return;
    }
    setSubiendo(true);
    try {
      const archivoId = await guardarArchivo(file);
      updateDemo((s) => ({
        ...s,
        entregas: { ...s.entregas, [t.id]: { ...s.entregas[t.id], [session.name]: { archivo: file.name, archivoId, fecha: today() } } },
      }));
      toast(sub ? "Entrega actualizada" : "Trabajo entregado");
    } catch {
      toast("No se pudo guardar el archivo. Intenta de nuevo.");
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <div className={`border border-border rounded-[16px] p-4 bg-white grid gap-3 ${destacado ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]" : ""}`}>
      <div className="flex items-start gap-3">
        {destacado && fecha && (
          <div className="grid shrink-0 place-items-center rounded-2xl bg-[#292722] px-3 py-2 text-white">
            <span className="text-xs font-bold uppercase text-[#ffd66e]">{new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" }).format(fecha)}</span>
            <span className="font-display text-2xl">{fecha.getUTCDate()}</span>
          </div>
        )}
        <div className="grid min-w-0 gap-2">
      <div className="flex justify-between gap-2.5 flex-wrap items-start">
        <h3 className="font-display text-base font-semibold leading-[1.3]">{t.titulo}</h3>
        {t.tipo === "Material" ? (
          <Chip>Material</Chip>
        ) : sub ? (
          <Chip tone="ok">Entregado</Chip>
        ) : late ? (
          <Chip tone="warn">Vencida</Chip>
        ) : (
          <Chip tone="wait">Pendiente</Chip>
        )}
      </div>
      <div className="flex gap-2 flex-wrap items-center text-[13px] text-muted">
        <Chip tone="dark">{t.materia}</Chip>
        <span>
          {t.tipo} · Prof. {t.autor}
        </span>
        {t.entrega && (
          <span>
            · Entrega: <b>{fdate(t.entrega)}</b>
          </span>
        )}
      </div>
      {t.desc && <p className="text-ink-soft text-[14.5px]">{t.desc}</p>}
      <Attachments t={t} linkLabel="Abrir enlace ↗" />
        </div>
      </div>
      {t.tipo !== "Material" && (
        <div className={destacado ? "grid content-center rounded-xl border border-dashed border-[#d7980f] bg-[#fffaf0] p-3" : "border-t border-dashed border-border pt-2.5"}>
          {nota != null && <p className="mb-2 font-semibold">Nota de la actividad · {fmt1(nota)} / 5.0</p>}
          {subiendo ? <p role="status">Guardando archivo…</p> : sub ? (
            <UploadFolder
              done
              accept={ACCEPT}
              title="Editar entrega"
              subtitle={`${sub.archivo} · ${fdate(sub.fecha)} · selecciona el archivo de reemplazo`}
              onFile={subir}
            />
          ) : (
            <UploadFolder
              accept={ACCEPT}
              title="Subir trabajo"
              subtitle="Toca o arrastra aquí tu archivo (PDF, Word o foto)"
              onFile={subir}
            />
          )}
        </div>
      )}
    </div>
  );
}

export function Attachments({ t, linkLabel }: { t: Publicacion; linkLabel: string }) {
  if (!t.link && !t.adjunto) return null;
  const att =
    "inline-flex items-center gap-1.5 text-[13.5px] text-ink bg-panel rounded-lg px-2.5 py-1.5 [overflow-wrap:anywhere]";
  return (
    <div className="flex gap-2 flex-wrap items-center">
      {t.link && (
        <a className={`${att} hover:bg-cream-soft`} href={t.link} target="_blank" rel="noopener noreferrer">
          {linkLabel}
        </a>
      )}
      {t.adjunto && <span className={att}>Adjunto: {t.adjunto}</span>}
    </div>
  );
}
