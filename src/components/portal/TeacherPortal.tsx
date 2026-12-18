"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import PortalShell, { PortalGate, type PortalItem } from "./PortalShell";
import { Attachments } from "./StudentPortal";
import { BoletinesGrado, ObservadorGrado, PeriodoField } from "./Escolar";
import { updateDemo, useDemoState } from "./demo-store";
import { DocentePlanes } from "./PlanesClase";
import { DescargarArchivo } from "./archivos-demo";
import {
  Avisos,
  Btn,
  Card,
  CardTitle,
  Chip,
  Empty,
  Field,
  Hint,
  Nota,
  PageTop,
  Segmented,
  UploadFolder,
  inputBadClass,
  inputClass,
  tdClass,
  tdNumClass,
  thClass,
  thNumClass,
} from "./ui";
import { toast } from "@/components/Toaster";
import {
  MAX_OBSERVACIONES,
  definitiva,
  estudiantesDe,
  fdate,
  fmt1,
  admiteTareas,
  notaArea,
  periodoLabel,
  today,
  type DemoState,
  type DireccionGrupo,
  type InformePreescolar,
  type ModoCalificacion,
  type NotaComponentes,
  type Periodo,
  type SesionDemo,
  type TipoPublicacion,
} from "@/lib/demo-portal";
import { DATOS, aprendizajesDe, areasDe, avisosDe, letraDesempeno, nombreGrado } from "@/lib/boletines/datos";

type Tab = "notas" | "direccion" | "boletines" | "observador" | "material" | "planes";

export default function TeacherPortal() {
  return <PortalGate role="docente">{(session) => <Teacher session={session} />}</PortalGate>;
}

function Teacher({ session }: { session: SesionDemo }) {
  const grado = session.grado ?? "1";
  const pre = grado === "0";
  const carga = session.materias ?? {};
  const grados = Object.keys(carga);
  const gradosNotas = grados.filter((g) => g !== "0");
  const gradosTareas = grados.filter(admiteTareas);
  const [tab, setTab] = useState<Tab>(pre ? "direccion" : "notas");
  const [gradoNotas, setGradoNotas] = useState(gradosNotas.includes(grado) ? grado : gradosNotas[0]);
  const [gradoTareas, setGradoTareas] = useState(gradosTareas.includes(grado) ? grado : gradosTareas[0]);
  const state = useDemoState();
  const gradosTab = tab === "notas" ? gradosNotas : gradosTareas;
  const gradoTab = tab === "notas" ? gradoNotas : gradoTareas;

  return (
    <PortalShell
      session={session}
      items={[
        ...(gradosNotas.length ? [["notas", "Notas de materias", "grades", "Notas"] satisfies PortalItem<Tab>] : []),
        ["direccion", pre ? "Informe descriptivo" : "Comportamiento del grupo", "group", pre ? "Informe" : "Grupo"],
        ["boletines", pre ? "Informes" : "Boletines", "print", pre ? "Imprimir" : "Boletines"],
        ["observador", "Observador", "book"],
        ...(gradosTareas.length ? [["material", "Actividades y entregas", "upload", "Actividades"] satisfies PortalItem<Tab>] : []),
        ["planes", "Planes de clase", "docs", "Planes"],
      ]}
      barra={["notas", "direccion", "boletines", "material", "observador", "planes"]}
      active={tab}
      onPick={setTab}
    >
      {(tab === "notas" || tab === "material") && gradosTab.length > 1 && (
        <Field label="Grado de la materia">
          <select className={inputClass} value={gradoTab} onChange={(e) => (tab === "notas" ? setGradoNotas : setGradoTareas)(e.target.value)}>
            {gradosTab.map((g) => <option key={g} value={g}>{nombreGrado(g)}</option>)}
          </select>
        </Field>
      )}
      {tab === "notas" && gradoNotas && <SubirNotas key={gradoNotas} state={state} grado={gradoNotas} materias={carga[gradoNotas as keyof typeof carga] ?? []} />}
      {tab === "direccion" &&
        (pre ? <DireccionPreescolar state={state} /> : <DireccionGrupoTab state={state} grado={grado} />)}
      {tab === "boletines" && <BoletinesGrado state={state} grado={grado} />}
      {tab === "observador" && <ObservadorGrado state={state} grado={grado} autor={session.name} editable />}
      {tab === "material" && gradoTareas && <Material key={gradoTareas} session={session} state={state} grado={gradoTareas} materias={carga[gradoTareas as keyof typeof carga] ?? []} />}
      {tab === "planes" && <DocentePlanes session={session} state={state} />}
    </PortalShell>
  );
}

// ---------------- Utilidades de las planillas ----------------

/** "4,5" → 4.5 · "" → null · "abc" → NaN */
function parseNota(v: string): number | null {
  const s = v.trim().replace(",", ".");
  if (s === "") return null;
  const n = Number(s);
  return Number.isNaN(n) ? NaN : n;
}
const invalida = (v: string) => {
  const n = parseNota(v);
  return n !== null && (Number.isNaN(n) || n < 1 || n > 5);
};
const valida = (v: string) => {
  const n = parseNota(v);
  return n != null && !Number.isNaN(n) && n >= 1 && n <= 5 ? n : null;
};
const txt = (n: number | null | undefined) => (n != null ? fmt1(n) : "");

const notaInputClass = (bad: boolean) =>
  `w-16 sm:w-[76px] text-right font-semibold text-base px-2.5 py-2 border rounded-lg tabular-nums focus:outline-none focus:border-gold focus:shadow-[0_0_0_3px_rgba(240,180,41,0.3)] ${
    bad ? "border-[#c2412d] bg-[#fff6f4]" : "border-border bg-white"
  }`;

// ---------------- Subir notas ----------------

const KEYS = ["saber", "hacer", "ser"] as const;
type Key = (typeof KEYS)[number] | "final";
type Draft = Record<string, Record<Key, string>>;

const MODOS: [ModoCalificacion, string][] = [
  ["componentes", "Calificar por componentes (Saber 40 · Hacer 40 · Ser 20)"],
  ["definitiva", "Solo nota definitiva"],
];

function SubirNotas({ state, grado, materias }: { state: DemoState; grado: string; materias: string[] }) {
  const areas = areasDe(grado).filter((a) => materias.includes(a.area));
  const [area, setArea] = useState(areas[0]?.area ?? "");
  const [periodo, setPeriodo] = useState<Periodo>(state.periodoActual);
  const modo = state.modoCalificacion;
  const a = areas.find((x) => x.area === area) ?? areas[0];
  const aprendizajes = a ? aprendizajesDe(a, periodo) : [];
  const calificadas = (x: string) =>
    estudiantesDe(grado).filter((e) => notaArea(state, grado, x, periodo, e.id) != null).length;

  return (
    <>
      <PageTop title="Notas de materias" sub={`${nombreGrado(grado)} · Calificaciones académicas del boletín · Escala de 1.0 a 5.0`} />
      <div className="mb-[18px]">
        <Segmented
          label="Forma de calificar"
          value={modo}
          options={MODOS}
          onChange={(m) => {
            updateDemo((s) => ({ ...s, modoCalificacion: m }));
            toast(m === "definitiva" ? "Ahora se escribe solo la nota definitiva" : "Ahora se califica por componentes");
          }}
        />
      </div>
      <div className="grid gap-[18px] grid-cols-[minmax(0,1fr)] min-[1180px]:grid-cols-[minmax(0,1fr)_340px] items-start">
        <Card className="mb-0!">
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
            <Field label="Materia">
              <select className={inputClass} value={a?.area} onChange={(e) => setArea(e.target.value)}>
                {areas.map((x) => (
                  <option key={x.area} value={x.area}>
                    {x.area} ({calificadas(x.area)}/{estudiantesDe(grado).length})
                  </option>
                ))}
              </select>
            </Field>
            <PeriodoField value={periodo} actual={state.periodoActual} onChange={setPeriodo} />
          </div>
          <Avisos items={avisosDe(grado, periodo, a?.area)} />
          {/* key: al cambiar de área, periodo o forma de calificar, la planilla arranca con lo guardado. */}
          {a && <Planilla key={`${a.area}-${periodo}-${modo}`} grado={grado} area={a.area} periodo={periodo} modo={modo} state={state} />}
        </Card>

        <details open className="bg-white border border-border rounded-[18px] p-4 sm:p-[22px] group">
          <summary className="cursor-pointer font-display text-base font-bold">
            Aprendizajes que salen en el boletín ({aprendizajes.length})
          </summary>
          <p className="text-[12.5px] text-muted mt-1 mb-2.5">
            {a?.area} · {periodoLabel(periodo)} · I.H {a?.ih ?? "—"}
          </p>
          {aprendizajes.length ? (
            <ul className="list-disc pl-5 grid gap-1.5 text-[13.5px] text-ink-soft">
              {aprendizajes.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-[#7a4a06] bg-[#fff6e5] rounded-[10px] px-3 py-2">
              El colegio no ha enviado los aprendizajes de este periodo.
            </p>
          )}
        </details>
      </div>
    </>
  );
}

function draftFrom(state: DemoState, grado: string, area: string, periodo: Periodo): Draft {
  const saved = state.notas[grado]?.[area]?.[periodo] ?? {};
  return Object.fromEntries(
    estudiantesDe(grado).map((e) => {
      const o = saved[e.id];
      return [e.id, { saber: txt(o?.saber), hacer: txt(o?.hacer), ser: txt(o?.ser), final: txt(definitiva(o)) }];
    }),
  );
}

function Planilla({
  grado,
  area,
  periodo,
  modo,
  state,
}: {
  grado: string;
  area: string;
  periodo: Periodo;
  modo: ModoCalificacion;
  state: DemoState;
}) {
  const [draft, setDraft] = useState<Draft>(() => draftFrom(state, grado, area, periodo));
  const [dirty, setDirty] = useState(false);
  const tableRef = useRef<HTMLTableElement>(null);
  const lista = estudiantesDe(grado);
  const campos: Key[] = modo === "componentes" ? [...KEYS] : ["final"];

  const set = (id: string, k: Key, v: string) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], [k]: v } }));
    setDirty(true);
  };

  const guardar = () => {
    if (Object.values(draft).some((row) => campos.some((k) => invalida(row[k])))) {
      toast("Revisa las notas en rojo: deben estar entre 1.0 y 5.0");
      tableRef.current?.querySelector<HTMLInputElement>("input[aria-invalid='true']")?.focus();
      return;
    }
    // TODO (fase de lógica): Server Action que guarda las notas en Prisma (solo para la carga del docente).
    updateDemo((s) => {
      const porEst: Record<string, NotaComponentes> = {};
      for (const [id, row] of Object.entries(draft)) {
        if (modo === "definitiva") {
          const final = parseNota(row.final);
          if (final != null) porEst[id] = { saber: null, hacer: null, ser: null, final };
        } else {
          const o = { saber: parseNota(row.saber), hacer: parseNota(row.hacer), ser: parseNota(row.ser) };
          if (o.saber != null || o.hacer != null || o.ser != null) porEst[id] = o;
        }
      }
      return {
        ...s,
        notas: { ...s.notas, [grado]: { ...s.notas[grado], [area]: { ...s.notas[grado]?.[area], [periodo]: porEst } } },
      };
    });
    setDirty(false);
    toast(`Notas de ${area} guardadas`);
  };

  const descartar = () => {
    setDraft(draftFrom(state, grado, area, periodo));
    setDirty(false);
    toast("Cambios descartados");
  };

  return (
    <>
      <div className="relative overflow-x-auto">
        <table ref={tableRef} className="w-full border-collapse text-[13.5px] sm:text-[14.5px]">
          <thead>
            <tr>
              <th className={thClass}>Estudiante</th>
              {modo === "componentes" && (
                <>
                  <th className={thNumClass}>Saber</th>
                  <th className={thNumClass}>Hacer</th>
                  <th className={thNumClass}>Ser</th>
                </>
              )}
              <th className={thNumClass}>{modo === "componentes" ? "Definitiva" : "Nota definitiva"}</th>
              <th className={thNumClass}>Desempeño</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((e) => {
              const row = draft[e.id];
              const def =
                modo === "componentes"
                  ? definitiva({ saber: valida(row.saber), hacer: valida(row.hacer), ser: valida(row.ser) })
                  : valida(row.final);
              return (
                <tr key={e.id}>
                  <td className={tdClass}>{e.nombre}</td>
                  {campos.map((k) => {
                    const bad = invalida(row[k]);
                    return (
                      <td key={k} className={tdNumClass}>
                        <input
                          inputMode="decimal"
                          aria-label={`${k === "final" ? "Nota definitiva" : k} de ${e.nombre}`}
                          aria-invalid={bad}
                          value={row[k]}
                          placeholder="—"
                          onChange={(ev) => set(e.id, k, ev.target.value)}
                          className={notaInputClass(bad)}
                        />
                      </td>
                    );
                  })}
                  {modo === "componentes" && (
                    <td className={tdNumClass}>
                      <Nota n={def} />
                    </td>
                  )}
                  <td className={`${tdNumClass} font-bold`}>{letraDesempeno(def) || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2.5 flex-wrap items-center justify-end mt-1.5">
        {dirty && <span className="text-[13px] text-[#8a5a00] mr-auto">Tienes cambios sin guardar</span>}
        <Btn variant="ghost" onClick={descartar}>
          Descartar
        </Btn>
        <Btn variant="gold" onClick={guardar}>
          Guardar notas de la materia
        </Btn>
      </div>
    </>
  );
}

// ---------------- Dirección de grupo ----------------

type DraftDir = Record<string, { comportamiento: string; observaciones: string }>;

function draftDir(state: DemoState, grado: string, periodo: Periodo): DraftDir {
  return Object.fromEntries(
    estudiantesDe(grado).map((e) => {
      const d = state.direccion[grado]?.[periodo]?.[e.id];
      return [e.id, { comportamiento: txt(d?.comportamiento), observaciones: d?.observaciones ?? "" }];
    }),
  );
}

function DireccionGrupoTab({ state, grado }: { state: DemoState; grado: string }) {
  const [periodo, setPeriodo] = useState<Periodo>(state.periodoActual);
  return (
    <>
      <PageTop title="Comportamiento del grupo" sub={`${nombreGrado(grado)} · Escala de 1.0 a 5.0 y observaciones de convivencia para el boletín`} />
      <Card>
        <div className="w-[min(100%,240px)]">
          <PeriodoField value={periodo} actual={state.periodoActual} onChange={setPeriodo} />
        </div>
        <FormDireccion key={periodo} state={state} grado={grado} periodo={periodo} />
      </Card>
      <Avance state={state} grado={grado} periodo={periodo} />
    </>
  );
}

function FormDireccion({ state, grado, periodo }: { state: DemoState; grado: string; periodo: Periodo }) {
  const [draft, setDraft] = useState<DraftDir>(() => draftDir(state, grado, periodo));
  const [dirty, setDirty] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const set = (id: string, k: keyof DraftDir[string], v: string) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], [k]: v } }));
    setDirty(true);
  };

  const guardar = () => {
    if (Object.values(draft).some((r) => invalida(r.comportamiento))) {
      toast("Revisa el comportamiento en rojo: debe estar entre 1.0 y 5.0");
      ref.current?.querySelector<HTMLInputElement>("input[aria-invalid='true']")?.focus();
      return;
    }
    // TODO (fase de lógica): Server Action que guarda la DireccionGrupo en Prisma.
    updateDemo((s) => {
      const porEst: Record<string, DireccionGrupo> = {};
      for (const [id, r] of Object.entries(draft)) {
        const comportamiento = parseNota(r.comportamiento);
        const observaciones = r.observaciones.trim().slice(0, MAX_OBSERVACIONES);
        if (comportamiento != null || observaciones) porEst[id] = { comportamiento, observaciones };
      }
      return { ...s, direccion: { ...s.direccion, [grado]: { ...s.direccion[grado], [periodo]: porEst } } };
    });
    setDirty(false);
    toast("Comportamiento y observaciones guardados");
  };

  return (
    <>
      <div ref={ref} className="grid gap-3">
        {estudiantesDe(grado).map((e) => {
          const r = draft[e.id];
          const bad = invalida(r.comportamiento);
          const n = valida(r.comportamiento);
          return (
            <div key={e.id} className="border border-border rounded-[14px] p-3.5 grid gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
              <div className="grid gap-2 content-start">
                <b className="font-display text-[15px] leading-tight">{e.nombre}</b>
                <label className="flex items-center gap-2.5 text-[13px] font-semibold text-ink-soft">
                  Comportamiento
                  <input
                    inputMode="decimal"
                    aria-label={`Comportamiento de ${e.nombre}`}
                    aria-invalid={bad}
                    value={r.comportamiento}
                    placeholder="—"
                    onChange={(ev) => set(e.id, "comportamiento", ev.target.value)}
                    className={notaInputClass(bad)}
                  />
                  <span className="font-bold text-ink w-6">{letraDesempeno(n)}</span>
                </label>
              </div>
              <label className="grid gap-1">
                <span className="text-[13px] font-semibold text-ink-soft">Observaciones del boletín</span>
                <textarea
                  value={r.observaciones}
                  maxLength={MAX_OBSERVACIONES}
                  onChange={(ev) => set(e.id, "observaciones", ev.target.value)}
                  className={`${inputClass} min-h-[72px] resize-y min-[901px]:text-[14.5px]!`}
                  placeholder="Ej.: Es responsable y participativo. Debe reforzar la lectura en casa."
                />
                <span className="text-[12px] text-muted justify-self-end tabular-nums">
                  {r.observaciones.length}/{MAX_OBSERVACIONES}
                </span>
              </label>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2.5 flex-wrap items-center justify-end mt-3.5">
        {dirty && <span className="text-[13px] text-[#8a5a00] mr-auto">Tienes cambios sin guardar</span>}
        <Btn
          variant="ghost"
          onClick={() => {
            setDraft(draftDir(state, grado, periodo));
            setDirty(false);
          }}
        >
          Descartar
        </Btn>
        <Btn variant="gold" onClick={guardar}>
          Guardar comportamiento y observaciones
        </Btn>
      </div>
    </>
  );
}

const Ok = () => (
  <span className="text-[#2f5d1f] font-bold" aria-label="Listo">
    ✓
  </span>
);
const Falta = () => <span className="text-[#9a4a12] text-[12px] font-semibold">falta</span>;

/** Qué áreas ya tienen nota para cada estudiante. */
function Avance({ state, grado, periodo }: { state: DemoState; grado: string; periodo: Periodo }) {
  const lista = estudiantesDe(grado);
  const filas: [string, (id: string) => boolean][] = [
    ...areasDe(grado).map((a) => [a.area, (id: string) => notaArea(state, grado, a.area, periodo, id) != null] as [string, (id: string) => boolean]),
    ["COMPORTAMIENTO", (id) => state.direccion[grado]?.[periodo]?.[id]?.comportamiento != null],
  ];
  return <TablaAvance titulo={`Avance del ${periodoLabel(periodo).toLowerCase()}`} lista={lista} filas={filas} />;
}

function TablaAvance({
  titulo,
  lista,
  filas,
}: {
  titulo: string;
  lista: { id: string; nombre: string }[];
  filas: [string, (id: string) => boolean][];
}) {
  return (
    <Card>
      <CardTitle>{titulo}</CardTitle>
      <Hint>Lo que ya está registrado para el boletín de cada estudiante.</Hint>
      <div className="relative overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th className={thClass} />
              {lista.map((e) => (
                <th key={e.id} className={`${thClass} text-center!`} title={e.nombre}>
                  {e.nombre.split(" ")[0]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map(([nombre, ok]) => (
              <tr key={nombre}>
                <td className={`${tdClass} text-[12.5px] font-semibold`}>{nombre}</td>
                {lista.map((e) => (
                  <td key={e.id} className={`${tdClass} text-center`}>
                    {ok(e.id) ? <Ok /> : <Falta />}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className={`${tdClass} text-[12.5px] font-bold`}>Boletín</td>
              {lista.map((e) => {
                const n = filas.filter(([, ok]) => !ok(e.id)).length;
                return (
                  <td key={e.id} className={`${tdClass} text-center`}>
                    {n ? <Chip tone="warn">Faltan {n}</Chip> : <Chip tone="ok">Completo</Chip>}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ---------------- Preescolar: informe descriptivo ----------------

const vacioPre = (): InformePreescolar => ({ descripciones: ["", "", ""], recomendaciones: "" });

function DireccionPreescolar({ state }: { state: DemoState }) {
  const lista = estudiantesDe("0");
  const [periodo, setPeriodo] = useState<Periodo>(state.periodoActual);
  const [estId, setEstId] = useState(lista[0].id);
  const listo = (id: string, f: (i: InformePreescolar) => string) => Boolean(state.preescolar[periodo]?.[id] && f(state.preescolar[periodo][id]).trim());

  return (
    <>
      <PageTop title="Informe descriptivo" sub="Transición · Descripción de cada propósito y recomendaciones para la casa" />
      <Card>
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
          <Field label="Estudiante">
            <select className={inputClass} value={estId} onChange={(e) => setEstId(e.target.value)}>
              {lista.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </Field>
          <PeriodoField value={periodo} actual={state.periodoActual} onChange={setPeriodo} />
        </div>
        <FormPreescolar key={`${estId}-${periodo}`} state={state} estId={estId} periodo={periodo} />
      </Card>
      <TablaAvance
        titulo={`Avance del ${periodoLabel(periodo).toLowerCase()}`}
        lista={lista}
        filas={[
          ...[0, 1, 2].map((i) => [`PROPÓSITO ${i + 1}`, (id: string) => listo(id, (x) => x.descripciones[i] ?? "")] as [string, (id: string) => boolean]),
          ["RECOMENDACIONES", (id) => listo(id, (x) => x.recomendaciones)],
        ]}
      />
    </>
  );
}

function FormPreescolar({ state, estId, periodo }: { state: DemoState; estId: string; periodo: Periodo }) {
  const [d, setD] = useState<InformePreescolar>(() => structuredClone(state.preescolar[periodo]?.[estId] ?? vacioPre()));
  const [dirty, setDirty] = useState(false);
  const nombre = estudiantesDe("0").find((e) => e.id === estId)?.nombre ?? "";

  const guardar = () => {
    // TODO (fase de lógica): Server Action que guarda el InformePreescolar en Prisma.
    const limpio: InformePreescolar = {
      descripciones: d.descripciones.map((x) => x.trim()) as InformePreescolar["descripciones"],
      recomendaciones: d.recomendaciones.trim(),
    };
    updateDemo((s) => ({ ...s, preescolar: { ...s.preescolar, [periodo]: { ...s.preescolar[periodo], [estId]: limpio } } }));
    setDirty(false);
    toast(`Informe de ${nombre.split(" ")[0]} guardado`);
  };

  return (
    <>
      <div className="grid gap-3.5">
        {DATOS.preescolar.propositos.map((p, i) => (
          <label key={i} className="grid gap-1.5">
            <span className="text-[13px] font-semibold text-ink-soft">Propósito {i + 1}</span>
            <span className="text-[12.5px] text-muted leading-snug">{p}</span>
            <textarea
              value={d.descripciones[i]}
              maxLength={600}
              onChange={(e) => {
                const descripciones = [...d.descripciones] as InformePreescolar["descripciones"];
                descripciones[i] = e.target.value;
                setD({ ...d, descripciones });
                setDirty(true);
              }}
              className={`${inputClass} min-h-[80px] resize-y`}
              placeholder={`Cómo va ${nombre.split(" ")[0]} en este propósito`}
            />
          </label>
        ))}
        <label className="grid gap-1.5">
          <span className="text-[13px] font-semibold text-ink-soft">Recomendaciones para la casa</span>
          <textarea
            value={d.recomendaciones}
            maxLength={700}
            onChange={(e) => {
              setD({ ...d, recomendaciones: e.target.value });
              setDirty(true);
            }}
            className={`${inputClass} min-h-[90px] resize-y`}
            placeholder="Acciones para promover y fortalecer su desarrollo y aprendizaje en casa"
          />
        </label>
      </div>
      <div className="flex gap-2.5 flex-wrap items-center justify-end mt-3.5">
        {dirty && <span className="text-[13px] text-[#8a5a00] mr-auto">Tienes cambios sin guardar</span>}
        <Btn variant="gold" onClick={guardar}>
          Guardar informe
        </Btn>
      </div>
    </>
  );
}

// ---------------- Material y tareas ----------------

function Material({ session, state, grado, materias }: { session: SesionDemo; state: DemoState; grado: string; materias: string[] }) {
  const lista = estudiantesDe(grado);
  const [fileName, setFileName] = useState("");
  const [bad, setBad] = useState<{ titulo?: boolean; fecha?: boolean; link?: boolean }>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [minDate, setMinDate] = useState<string>();

  useEffect(() => {
    if (confirmId == null) return;
    const t = window.setTimeout(() => setConfirmId(null), 3000);
    return () => window.clearTimeout(t);
  }, [confirmId]);

  const mias = state.tareas.filter((t) => t.autor === session.name && t.grado === grado).sort((a, b) => b.id - a.id);

  function publicar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const titulo = String(data.get("titulo") ?? "").trim();
    const tipo = String(data.get("tipo")) as TipoPublicacion;
    const fecha = String(data.get("fecha") ?? "");
    const link = String(data.get("link") ?? "").trim();

    const errors = {
      titulo: !titulo,
      fecha: tipo !== "Material" && !fecha,
      link: Boolean(link) && !/^https?:\/\//i.test(link),
    };
    setBad(errors);
    if (errors.titulo) return toast("Escribe un título");
    if (errors.fecha) return toast("Pon una fecha de entrega");
    if (errors.link) return toast("El enlace debe empezar con https://");

    const materia = String(data.get("materia") ?? materias[0]);
    if (!admiteTareas(grado) || !materias.includes(materia)) return;
    // TODO (fase de lógica): Server Action que crea la Publicacion en Prisma y guarda el adjunto.
    updateDemo((s) => ({
      ...s,
      tareas: [
        ...s.tareas,
        {
          id: Math.max(0, ...s.tareas.map((t) => t.id)) + 1,
          grado,
          materia,
          tipo,
          titulo,
          desc: String(data.get("desc") ?? "").trim(),
          link,
          adjunto: fileName,
          entrega: tipo === "Material" ? "" : fecha,
          autor: session.name,
          fecha: today(),
        },
      ],
    }));
    form.reset();
    setFileName("");
    toast(`Publicado para ${nombreGrado(grado)}`);
  }

  const eliminar = (id: number) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    updateDemo((s) => {
      const entregas = { ...s.entregas };
      const notasActividad = { ...s.notasActividad };
      delete entregas[id];
      delete notasActividad[id];
      return { ...s, tareas: s.tareas.filter((t) => t.id !== id), entregas, notasActividad };
    });
    setConfirmId(null);
    toast("Publicación eliminada");
  };

  return (
    <>
      <PageTop title="Actividades y entregas" sub="Publica actividades, revisa entregas y guarda la calificación de cada actividad." />
      <form className="bg-white border border-border rounded-[18px] p-4 sm:p-[22px] mb-[18px]" onSubmit={publicar} noValidate>
        <CardTitle>Publicar</CardTitle>
        <Hint>Deja una tarea, una evaluación o material de apoyo para {nombreGrado(grado)}.</Hint>
        <div className="grid sm:grid-cols-2 gap-x-3.5">
          <Field label="Área">
            <select name="materia" className={inputClass} defaultValue={materias[0]}>
              {materias.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Tipo">
            <select name="tipo" className={inputClass} defaultValue="Tarea">
              <option>Tarea</option>
              <option>Material</option>
              <option>Evaluación</option>
            </select>
          </Field>
          <Field label="Título" full>
            <input
              name="titulo"
              className={`${inputClass} ${bad.titulo ? inputBadClass : ""}`}
              maxLength={90}
              placeholder="Ej.: Taller de ecuaciones de primer grado"
              aria-invalid={bad.titulo}
            />
          </Field>
          <Field label="Instrucciones" full>
            <textarea
              name="desc"
              className={`${inputClass} min-h-[90px] resize-y`}
              maxLength={600}
              placeholder="Explica qué deben hacer y cómo entregarlo"
            />
          </Field>
          <Field label="Enlace (video, formulario, lectura)">
            <input
              name="link"
              type="url"
              className={`${inputClass} ${bad.link ? inputBadClass : ""}`}
              placeholder="https://"
              aria-invalid={bad.link}
            />
          </Field>
          <Field label="Fecha de entrega">
            <input
              name="fecha"
              type="date"
              min={minDate}
              onFocus={() => setMinDate(today())}
              className={`${inputClass} ${bad.fecha ? inputBadClass : ""}`}
              aria-invalid={bad.fecha}
            />
          </Field>
          <div className="block mb-4 sm:col-span-2">
            <span className="block text-[13px] font-semibold text-ink-soft mb-1.5">Archivo adjunto (opcional)</span>
            <UploadFolder
              done={Boolean(fileName)}
              title={fileName ? `Adjunto: ${fileName}` : "Adjuntar archivo"}
              subtitle={fileName ? "Toca para cambiarlo" : "Toca o arrastra una guía, taller o presentación"}
              onFile={(f) => setFileName(f.name)}
            />
          </div>
        </div>
        <div className="flex justify-end mt-1.5">
          <Btn variant="gold" type="submit">
            Publicar
          </Btn>
        </div>
      </form>

      <Card>
        <CardTitle>Publicado por mí</CardTitle>
        {mias.length ? (
          <div className="flex flex-col gap-3 mt-3">
            {mias.map((t) => {
              const entregas = state.entregas[t.id];
              return (
                <div key={t.id} className="border border-border rounded-[14px] p-4 bg-white grid gap-2">
                  <div className="flex justify-between gap-2.5 flex-wrap items-start">
                    <h3 className="font-display text-base font-semibold leading-[1.3]">{t.titulo}</h3>
                    <Chip>{t.tipo}</Chip>
                  </div>
                  <div className="flex gap-2 flex-wrap items-center text-[13px] text-muted">
                    <Chip tone="dark">
                      {nombreGrado(t.grado)} · {t.materia}
                    </Chip>
                    <span>Publicado {fdate(t.fecha)}</span>
                    {t.entrega && <span>· Entrega {fdate(t.entrega)}</span>}
                  </div>
                  {t.desc && <p className="text-ink-soft text-[14.5px]">{t.desc}</p>}
                  <Attachments t={t} linkLabel="Enlace ↗" />
                  {t.tipo !== "Material" && (
                    <details>
                      <summary className="cursor-pointer font-semibold text-[13.5px] text-gold py-1.5">
                        Entregas y calificaciones · {lista.filter((e) => entregas?.[e.nombre]).length} de {lista.length} entregadas
                      </summary>
                      <div className="grid gap-1.5 mt-1 text-[13.5px]">
                        {lista.map((est) => {
                          const entrega = entregas?.[est.nombre];
                          return (
                            <div key={est.id} className="flex justify-between items-center gap-2.5 flex-wrap py-1.5 border-b border-border">
                              <span>{est.nombre}</span>
                              <span className="text-[13px] text-muted [overflow-wrap:anywhere]">
                                {entrega ? <><DescargarArchivo id={entrega.archivoId} nombre={entrega.archivo} /> · {fdate(entrega.fecha)}</> : "Pendiente de entrega"}
                              </span>
                              <NotaActividad id={t.id} estudiante={est.id} nombre={est.nombre} nota={state.notasActividad?.[t.id]?.[est.id]} />
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  )}
                  <div className="border-t border-dashed border-border pt-2.5">
                    <Btn variant="ghost" small onClick={() => eliminar(t.id)}>
                      {confirmId === t.id ? "¿Seguro? Toca de nuevo" : "Eliminar"}
                    </Btn>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Empty>No has publicado nada para este grado.</Empty>
        )}
      </Card>
    </>
  );
}

function NotaActividad({ id, estudiante, nombre, nota }: { id: number; estudiante: string; nombre: string; nota?: number }) {
  return (
    <form key={nota ?? ""} className="flex items-center gap-2" onSubmit={(e) => {
      e.preventDefault();
      const valor = String(new FormData(e.currentTarget).get("nota") ?? "");
      if (invalida(valor)) return toast("La nota debe estar entre 1.0 y 5.0");
      updateDemo((s) => {
        const notas = { ...s.notasActividad?.[id] };
        const nuevaNota = valida(valor);
        if (nuevaNota == null) delete notas[estudiante];
        else notas[estudiante] = nuevaNota;
        return { ...s, notasActividad: { ...s.notasActividad, [id]: notas } };
      });
      toast("Calificación de actividad guardada");
    }}>
      <input className={notaInputClass(false)} name="nota" inputMode="decimal" aria-label={`Nota de actividad de ${nombre}`} defaultValue={nota} placeholder="1 a 5" />
      <Btn type="submit" small>{nota == null ? "Guardar nota" : "Actualizar nota"}</Btn>
    </form>
  );
}
