"use client";

import { useState } from "react";
import Image from "next/image";
import { urlImpresion } from "@/components/boletines/ImpresionBoletines";
import PortalShell, { Icon, PortalGate, type IconName } from "./PortalShell";
import { BoletinesGrado, PeriodoField, SelectorGrado } from "./Escolar";
import { PlanesRecibidos } from "./PlanesClase";
import CalendarioEscolar from "./CalendarioEscolar";
import CatalogoCertificados from "./CatalogoCertificados";
import { FichaPsicologia } from "./PsicologiaPortal";
import { PagosRectoria } from "./Pensiones";
import { resetDemo, updateDemo, useDemoState } from "./demo-store";
import { Btn, BtnLink, Card, CardTitle, Chip, Empty, Field, Hint, PageTop, Segmented, inputClass, tdClass, thClass } from "./ui";
import { toast } from "@/components/Toaster";
import {
  ANIO_ACTUAL,
  PERIODS,
  DEMO_ACCOUNTS,
  conPeriodoActual,
  estudiantesDe,
  fdate,
  periodoLabel,
  resumenGrado,
  type DemoState,
  type Periodo,
  type SesionDemo,
} from "@/lib/demo-portal";
import { GRADOS, GRADOS_CON_AREAS, directorDe, f1, fechaCorta, hoyISO, letraDesempeno, nombreGrado, promedio } from "@/lib/boletines/datos";

import { MESES_PENSION, cuotasVencidas } from "@/lib/pensiones";
import { TITULO_CERTIFICADO, type TipoCertificado } from "@/lib/certificados";

type Tab = "resumen" | "colegio" | "calendario" | "boletines" | "observador" | "docentes" | "pagos" | "certificados";
type Precios = Record<TipoCertificado, number>;

export default function RectoriaPortal({ precios }: { precios: Precios }) {
  return <PortalGate role="rectoria">{(session) => <Rectoria session={session} precios={precios} />}</PortalGate>;
}

function Rectoria({ session, precios }: { session: SesionDemo; precios: Precios }) {
  const [tab, setTab] = useState<Tab>("resumen");
  const [grado, setGrado] = useState("1");
  const state = useDemoState();

  const abrir = (g: string) => {
    setGrado(g);
    setTab("boletines");
    window.scrollTo(0, 0);
  };

  return (
    <PortalShell
      session={session}
      items={[
        ["resumen", "Resumen", "home"],
        ["colegio", "Datos del colegio", "docs", "Colegio"],
        ["calendario", "Calendario escolar", "tasks", "Calendario"],
        ["boletines", "Boletines", "print"],
        ["observador", "Observador", "book"],
        ["docentes", "Docentes", "group"],
        ["pagos", "Pagos y cartera", "payment", "Pagos"],
        ["certificados", "Certificados", "docs"],
      ]}
      barra={["resumen", "boletines", "pagos", "observador"]}
      active={tab}
      onPick={setTab}
    >
      {tab === "resumen" && <Resumen state={state} abrir={abrir} onPick={setTab} />}
      {tab === "boletines" && <SelectorGrado value={grado} onChange={setGrado} />}
      {tab === "pagos" && <PagosRectoria state={state} />}
      {tab === "colegio" && <FichaColegio state={state} editable />}
      {tab === "calendario" && <CalendarioEscolar state={state} />}
      {tab === "docentes" && <DirectorioDocente state={state} />}
      {tab === "certificados" && <>
        <PageTop title="Certificados" sub="Administra el catálogo y consulta las compras de los estudiantes." />
        <CatalogoCertificados state={state} precios={precios} />
        <RegistroCertificados state={state} />
      </>}
      {/* key: al cambiar de grado, cada sección arranca de nuevo. */}
      {tab === "boletines" && <BoletinesGrado key={grado} state={state} grado={grado} />}
      {tab === "observador" && <ObservadorRectoria state={state} />}
    </PortalShell>
  );
}

function ObservadorRectoria({ state }: { state: DemoState }) {
  const [grado, setGrado] = useState("");
  const [estudiante, setEstudiante] = useState("");
  const lista = grado ? estudiantesDe(grado) : GRADOS.flatMap(estudiantesDe);
  const visibles = estudiante ? lista.filter((e) => e.id === estudiante) : lista;
  return (
    <>
      <PageTop title="Observador" sub="Consulta anotaciones y abre la ficha individual para ver los formatos de psicología." />
      <Card>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Grado">
            <select className={inputClass} value={grado} onChange={(e) => { setGrado(e.target.value); setEstudiante(""); }}>
              <option value="">Todos los grados</option>
              {GRADOS.map((g) => <option key={g} value={g}>{nombreGrado(g)}</option>)}
            </select>
          </Field>
          <Field label="Estudiante">
            <select className={inputClass} value={estudiante} onChange={(e) => setEstudiante(e.target.value)}>
              <option value="">Todos los estudiantes</option>
              {lista.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {nombreGrado(e.grado)}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid gap-3">
          {visibles.map((e) => {
            const entradas = [...(state.observador[e.id] ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
            return (
              <details key={e.id} open={Boolean(estudiante) || entradas.length > 0} className="rounded-xl border border-border p-3">
                <summary className="cursor-pointer font-bold">{e.nombre} · {nombreGrado(e.grado)} <span className="font-normal text-muted">({entradas.length} anotaciones)</span></summary>
                {entradas.map((x) => (
                  <section key={x.id} className="my-3 border-t border-border pt-3">
                    <p className="text-sm text-muted">{fdate(x.fecha)} · {x.autor}</p>
                    <p className="whitespace-pre-wrap">{x.observacion}</p>
                    {x.compromisos && <p className="whitespace-pre-wrap text-ink-soft"><b>Compromisos</b> · {x.compromisos}</p>}
                  </section>
                ))}
                <div className="mt-3 flex flex-wrap gap-2">
                  {!estudiante && <Btn small onClick={() => setEstudiante(e.id)}>Ver ficha individual</Btn>}
                  <BtnLink variant="gold" href={urlImpresion({ tipo: "observador", grado: e.grado, estudiante: e.id })}>Imprimir observador</BtnLink>
                </div>
              </details>
            );
          })}
        </div>
      </Card>
      {estudiante && <FichaPsicologia registros={state.psicologia?.[estudiante]} />}
    </>
  );
}

function Resumen({ state, abrir, onPick }: { state: DemoState; abrir: (g: string) => void; onPick: (tab: Tab) => void }) {
  const periodo = state.periodoActual;
  const hoy = hoyISO();
  const mesActual = hoy.slice(0, 7);
  const alumnos = GRADOS.flatMap(estudiantesDe);
  const mora = alumnos.map(({ id }) => cuotasVencidas(state, id, hoy).length);
  const filas = GRADOS.map((grado) => {
    const boletines = resumenGrado(state, grado, periodo);
    return {
      grado,
      total: boletines.length,
      completos: boletines.filter((b) => b.completo).length,
      notas: boletines.map((b) => b.promedio),
      alDia: boletines.filter((b) => cuotasVencidas(state, b.estudiante.id, hoy).length === 0).length,
    };
  });
  const completos = filas.reduce((total, f) => total + f.completos, 0);
  const media = promedio(filas.flatMap((f) => f.notas));
  const cuotas = MESES_PENSION.filter(({ id }) => id <= mesActual);
  const recaudado = cuotas.map(({ id, nombre }) => ({
    id, nombre,
    porcentaje: Math.round(alumnos.filter((e) => state.pensiones?.[id]?.[e.id]).length * 100 / Math.max(1, alumnos.length)),
  }));
  const mesEnCurso = recaudado.find(({ id }) => id === mesActual);
  const inicioSemana = new Date(hoy + "T12:00:00Z");
  inicioSemana.setUTCDate(inicioSemana.getUTCDate() - 6);
  const primeraFecha = inicioSemana.toISOString().slice(0, 10);
  const nuevas = Object.values(state.observador).flat().filter(({ fecha }) => fecha >= primeraFecha && fecha <= hoy).length;
  const compras = state.compras.filter((c) => c.estado === "Pagado" && c.fecha.startsWith(mesActual)).length;
  const avisos: { icono: IconName; titulo: string; detalle: string; destino: Tab }[] = [
    { icono: "payment", titulo: mora.filter((m) => m >= 2).length + " estudiantes con dos o más cuotas vencidas", detalle: "Ver cartera y enviar recordatorios", destino: "pagos" },
    { icono: "book", titulo: nuevas + (nuevas === 1 ? " anotación reciente" : " anotaciones recientes"), detalle: "Observador · últimos siete días", destino: "observador" },
    { icono: "docs", titulo: compras + (compras === 1 ? " certificado comprado" : " certificados comprados"), detalle: "Compras de este mes", destino: "certificados" },
  ];

  return (
    <div className="rectoria-report">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#865b06]">Panel de Rectoría · Año lectivo {ANIO_ACTUAL}</p>
          <h1 className="my-1 text-4xl sm:text-5xl">Así va el colegio hoy</h1>
          <p className="text-sm text-muted">{periodoLabel(periodo)} en curso · <Chip tone="wait">Datos de ejemplo</Chip></p>
        </div>
        <div className="rectoria-print-hide flex flex-wrap items-center gap-2">
          <Segmented label="Periodo actual" value={String(periodo)} options={PERIODS.map((p) => [String(p), "P" + p])} onChange={(v) => updateDemo((s) => conPeriodoActual(s, Number(v) as Periodo))} />
          <Btn variant="gold" onClick={() => window.print()}>Descargar informe</Btn>
        </div>
      </header>

      <div className="mb-[18px] grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador titulo="Estudiantes matriculados" valor={alumnos.length} detalle="Transición a 9° · 10 grados" oscuro />
        <Indicador titulo="Promedio institucional" valor={media == null ? "—" : f1(media) + " / 5"} detalle={media == null ? "Sin notas registradas" : "Promedio académico del periodo"} />
        <Indicador titulo={mesEnCurso ? "Pensión de " + mesEnCurso.nombre.toLowerCase() : "Pensión del mes"} valor={mesEnCurso ? mesEnCurso.porcentaje + "%" : "—"} detalle={mesEnCurso ? "Cuotas pagadas del mes" : "Fuera del calendario de prueba"} progreso={mesEnCurso?.porcentaje} />
        <Indicador titulo={"Boletines del periodo " + periodo} valor={completos + "/" + alumnos.length} detalle={completos === alumnos.length ? "Todos listos para imprimir" : "Boletines completos"} />
      </div>

      <div className="grid gap-x-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Matrícula por grado</CardTitle>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {filas.map(({ grado, total }) => (
              <li key={grado} className="grid grid-cols-[4.75rem_minmax(0,1fr)_1.5rem] items-center gap-2">
                <span className="font-semibold">{nombreGrado(grado)}</span>
                <div className="h-3.5 overflow-hidden rounded bg-[#f2eddf]" aria-hidden="true">
                  <div className={"h-full rounded " + (grado === "0" ? "bg-[#498dce]" : "bg-[#e9a818]")} style={{ width: total * 100 / Math.max(1, ...filas.map((f) => f.total)) + "%" }} />
                </div>
                <strong className="text-right">{total}</strong>
              </li>
            ))}
          </ul>
        </Card>
        <ComportamientoPorGrado state={state} />
        <Card>
          <CardTitle>Recaudo de pensiones</CardTitle>
          {recaudado.length ? (
            <div className="mt-5 relative overflow-x-auto">
              <ul className="flex h-36 min-w-max items-end gap-2">
                {recaudado.map(({ id, nombre, porcentaje }) => (
                  <li key={id} className="grid h-full w-9 grid-rows-[1fr_auto] items-end gap-1 text-center text-[11px]" aria-label={nombre + ": " + porcentaje + "% pagado"}>
                    <div className="flex h-full flex-col justify-end">
                      <strong>{porcentaje}%</strong>
                      <div className={"min-h-1 rounded-t " + (id === mesActual ? "bg-[#e9a818]" : "bg-[#292722]")} style={{ height: porcentaje * .82 + "%" }} />
                    </div>
                    <span>{nombre.slice(0, 3)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : <Hint>El calendario de pensiones de {ANIO_ACTUAL} aún no ha empezado.</Hint>}
          <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold">
            {[
              { label: "Al día", total: mora.filter((m) => m === 0).length, color: "bg-[#e2f1ec] text-[#20584e]" },
              { label: "Debe 1 mes", total: mora.filter((m) => m === 1).length, color: "bg-[#fff0cb] text-[#71500b]" },
              { label: "2 meses o más", total: mora.filter((m) => m >= 2).length, color: "bg-[#fae2d7] text-[#903c20]" },
            ].map(({ label, total, color }) => <div key={label} className={color + " rounded-xl p-3"}><p className="font-display text-2xl">{total}</p>{label}</div>)}
          </div>
        </Card>
        <Card>
          <CardTitle>Necesita su atención</CardTitle>
          <ul className="mt-3 grid gap-2">
            {avisos.map(({ icono, titulo, detalle, destino }) => (
              <li key={destino} className="flex items-center gap-3 rounded-xl bg-[#faf6ed] p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fff0cb] text-[#71500b]"><Icon name={icono} className="block w-[19px] h-[19px] flex-none" /></span>
                <div className="grow"><p className="text-sm font-extrabold">{titulo}</p><p className="text-xs text-muted">{detalle}</p></div>
                <button type="button" className="rectoria-print-hide cursor-pointer text-sm font-extrabold text-[#805500] underline" onClick={() => onPick(destino)} aria-label={"Ver " + detalle}>Ver</button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card>
        <CardTitle>Resumen por grado</CardTitle>
        <div className="mt-3 relative overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>
              {["Grado", "Director de grupo", "Estudiantes", "Promedio", "Boletines", "Pensión al día"].map((label) => <th scope="col" key={label} className={thClass}>{label}</th>)}
            </tr></thead>
            <tbody>
              {filas.map((f) => <tr key={f.grado}>
                <td className={tdClass}><strong>{nombreGrado(f.grado)}</strong></td>
                <td className={tdClass}>{directorDe(f.grado)}</td>
                <td className={tdClass}>{f.total}</td>
                <td className={tdClass}>{f1(promedio(f.notas)) || "—"}</td>
                <td className={tdClass}><button type="button" onClick={() => abrir(f.grado)} className="cursor-pointer" aria-label={"Ver boletines de " + nombreGrado(f.grado)}><Chip tone={f.completos === f.total ? "ok" : "wait"}>{f.completos}/{f.total} listos</Chip></button></td>
                <td className={tdClass}>{f.alDia} de {f.total}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </Card>
      <FichaColegio state={state} abrir={() => onPick("colegio")} />
      <div className="rectoria-print-hide">
        <Btn variant="ghost" onClick={() => {
          if (!window.confirm("¿Reiniciar los datos de prueba guardados en este navegador?")) return;
          resetDemo();
          toast("Datos de prueba reiniciados");
        }}>Reiniciar datos de prueba</Btn>
      </div>
    </div>
  );
}

function Indicador({ titulo, valor, detalle, oscuro, progreso }: { titulo: string; valor: number | string; detalle: string; oscuro?: boolean; progreso?: number }) {
  return (
    <div className={"rounded-[20px] border border-border p-5 " + (oscuro ? "bg-[#292722] text-[#ffd66e]" : "bg-white")}>
      <p className={"text-sm font-bold " + (oscuro ? "text-[#e5dac5]" : "text-muted")}>{titulo}</p>
      <p className="my-2 font-display text-4xl leading-none tabular-nums">{valor}</p>
      {progreso != null && <div className="mb-2 h-2 overflow-hidden rounded-full bg-[#eee8d8]" aria-hidden="true"><div className="h-full bg-[#e9a818]" style={{ width: progreso + "%" }} /></div>}
      <p className={"text-xs " + (oscuro ? "text-[#e5dac5]" : "text-muted")}>{detalle}</p>
    </div>
  );
}

const FICHA = [
  ["nombre", "Nombre", "Institución Educativa Lazarillo de Tormes"],
  ["rectora", "Rectora", "Maira Alejandra Lasso Cruz"],
  ["dane", "Código DANE", "399001800001"],
  ["niveles", "Niveles", "Transición, primaria y básica secundaria hasta 9°"],
  ["direccion", "Dirección", "Cra. 8 #23-57, Barrio Arturo Bueno, Puerto Carreño"],
  ["telefono", "Teléfono / WhatsApp", "+57 311 800 5429"],
  ["correo", "Correo", "lazarillodetormesschool@gmail.com"],
  ["horario", "Horario de atención", ""],
  ["resolucion", "Resolución de aprobación", "1420 del 25 de noviembre de 2025"],
] as const;

function FichaColegio({ state, abrir, editable = false }: { state: DemoState; abrir?: () => void; editable?: boolean }) {
  const [editando, setEditando] = useState(false);
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Image src="/images/escudo-circular.png" alt="" width={48} height={48} />
        <div className="grow">
          <CardTitle>Ficha del colegio</CardTitle>
          <p className="text-sm text-muted">Datos institucionales de la plataforma</p>
        </div>
        {(abrir || (editable && !editando)) && <div className="rectoria-print-hide"><Btn variant="ghost" onClick={abrir ?? (() => setEditando(true))}>Editar datos</Btn></div>}
      </div>
      {editando ? (
        <form onSubmit={(e) => {
          e.preventDefault();
          const datos = new FormData(e.currentTarget);
          const fichaColegio = Object.fromEntries(FICHA.map(([id]) => [id, String(datos.get(id) ?? "").trim()]));
          updateDemo((s) => ({ ...s, fichaColegio }));
          setEditando(false);
          toast("Ficha de prueba guardada");
        }}>
          <Hint>Los cambios se guardan en la ficha de prueba de este navegador.</Hint>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {FICHA.map(([id, label, valor]) => <Field key={id} label={label}><input className={inputClass} name={id} defaultValue={state.fichaColegio?.[id] ?? valor} maxLength={180} /></Field>)}
          </div>
          <div className="mt-4 flex gap-2"><Btn type="submit">Guardar datos</Btn><Btn variant="ghost" onClick={() => setEditando(false)}>Cancelar</Btn></div>
        </form>
      ) : (
        <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
          {FICHA.map(([id, label, valor]) => <div className="border-b border-border pb-2" key={id}>
            <dt className="text-xs font-bold text-muted">{label}</dt>
            <dd className="mt-1 break-words text-sm font-semibold">{(state.fichaColegio?.[id] ?? valor) || "Pendiente de confirmar"}</dd>
          </div>)}
        </dl>
      )}
    </Card>
  );
}

function DirectorioDocente({ state }: { state: DemoState }) {
  return (
    <>
      <PageTop title="Docentes" sub="Dirección de grupo, materias asignadas y planes de clase" />
      <Card>
        <ul className="divide-y divide-border">
          {Object.entries(DEMO_ACCOUNTS).filter(([, cuenta]) => cuenta.role === "docente").map(([correo, cuenta]) => (
            <li key={correo} className="py-3">
              <p className="font-bold">{cuenta.name} · {cuenta.detail}</p>
              {Object.entries(cuenta.materias ?? {}).map(([g, materias]) => (
                <p key={g} className="text-sm text-muted">{nombreGrado(g)} · {materias.join(", ")}</p>
              ))}
              <a className="break-all text-sm text-[#805500] underline" href={`mailto:${correo}`}>{correo}</a>
            </li>
          ))}
        </ul>
      </Card>
      <PlanesRecibidos state={state} />
    </>
  );
}

function RegistroCertificados({ state }: { state: DemoState }) {
  const compras = state.compras.filter((c) => c.estado === "Pagado").sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
      <Card>
        <CardTitle>Compras registradas</CardTitle>
        {compras.length ? <ul className="divide-y divide-border">
          {compras.map((c) => <li key={c.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
            <div><p className="font-bold">{c.titulo ?? TITULO_CERTIFICADO[c.tipo]}</p><p className="text-muted">{c.estudiante}</p></div>
            <div className="text-muted">{fechaCorta(c.fecha)} · {c.referencia}</div>
          </li>)}
        </ul> : <Empty>Aún no hay compras de certificados.</Empty>}
      </Card>
  );
}

const NIVELES = [
  { id: "S", label: "Superior", color: "#15803d" },
  { id: "A", label: "Alto", color: "#2563eb" },
  { id: "B", label: "Básico", color: "#eab308" },
  { id: "BJ", label: "Bajo", color: "#dc2626" },
  { id: "", label: "Sin nota", color: "#d6d3d1" },
] as const;

function ComportamientoPorGrado({ state }: { state: DemoState }) {
  const [periodoElegido, setPeriodo] = useState<Periodo>();
  const [grado, setGrado] = useState("");
  const [indicador, setIndicador] = useState("academico");
  const periodo = periodoElegido ?? state.periodoActual;
  const notas = (grado ? [grado] : GRADOS_CON_AREAS).flatMap((g) => indicador === "academico"
    ? resumenGrado(state, g, periodo).map((r) => r.promedio)
    : estudiantesDe(g).map((e) => state.direccion[g]?.[periodo]?.[e.id]?.comportamiento));
  const desempenos = notas.map(letraDesempeno);
  const media = promedio(notas);
  const segmentos = NIVELES.map((nivel) => ({
    ...nivel,
    cantidad: desempenos.filter((d) => d === nivel.id).length,
  }));
  const cortes = segmentos.filter(({ cantidad }) => cantidad > 0)
    .map(({ color, cantidad }, i, visibles) => {
      const inicio = visibles.slice(0, i).reduce((total, anterior) => total + anterior.cantidad, 0);
      const fin = inicio + cantidad;
      return `${color} ${(inicio / notas.length) * 100}% ${(fin / notas.length) * 100}%`;
    });

  return (
    <Card>
      <CardTitle>{indicador === "academico" ? "Desempeño académico" : "Comportamiento estudiantil"}</CardTitle>
      <div className="rectoria-print-hide mb-4 grid gap-3 sm:grid-cols-3">
        <Field label="Indicador">
          <select className={inputClass} value={indicador} onChange={(e) => setIndicador(e.target.value)}>
            <option value="academico">Académico</option>
            <option value="comportamiento">Comportamiento</option>
          </select>
        </Field>
        <PeriodoField value={periodo} actual={state.periodoActual} onChange={setPeriodo} />
        <Field label="Grado">
          <select className={inputClass} value={grado} onChange={(e) => setGrado(e.target.value)}>
            <option value="">Todos (1° a 9°)</option>
            {GRADOS_CON_AREAS.map((g) => <option key={g} value={g}>{nombreGrado(g)}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid max-w-xl items-center gap-6 sm:grid-cols-[12rem_1fr]">
        <div className="relative mx-auto grid size-44 place-items-center sm:size-48">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full"
            style={{ background: cortes.length ? "conic-gradient(" + cortes.join(", ") + ")" : "#d6d3d1" }}
          />
          <div className="relative grid size-[70%] content-center rounded-full bg-white text-center">
            <span className="font-display text-3xl font-bold tabular-nums">{notas.length}</span>
            <span className="text-xs text-muted">Estudiantes</span>
          </div>
        </div>
        <div>
          <ul className="divide-y divide-border text-sm" aria-label="Estudiantes por desempeño">
            {segmentos.map(({ id, label, color, cantidad }) => (
              <li key={id} className="flex items-center gap-2 py-2">
                <span className="size-3 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                <span className="grow">{label}</span>
                <span className="font-semibold tabular-nums">{cantidad}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {media == null ? "Aún no hay notas registradas." : "Promedio de las notas registradas · " + f1(media)}
          </p>
        </div>
      </div>
    </Card>
  );
}
