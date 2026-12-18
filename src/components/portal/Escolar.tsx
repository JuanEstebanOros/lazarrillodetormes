"use client";

import { useEffect, useState, type FormEvent } from "react";
import { updateDemo } from "./demo-store";
import {
  Btn,
  BtnLink,
  Card,
  CardTitle,
  Chip,
  Empty,
  Field,
  Hint,
  Nota,
  PageTop,
  inputBadClass,
  inputClass,
  tdClass,
  tdNumClass,
  thClass,
  thNumClass,
} from "./ui";
import { urlImpresion } from "@/components/boletines/ImpresionBoletines";
import { toast } from "@/components/Toaster";
import {
  PERIODS,
  estudiantesDe,
  fdate,
  periodoLabel,
  resumenGrado,
  type DemoState,
  type Periodo,
} from "@/lib/demo-portal";
import { GRADOS, areasDe, directorDe, hoyISO, nombreGrado } from "@/lib/boletines/datos";

/* Secciones que comparten el portal docente (su grado) y el de rectoría (cualquier grado). */

export function PeriodoField({
  value,
  actual,
  onChange,
  label = "Periodo",
}: {
  value: Periodo;
  actual: Periodo;
  onChange: (p: Periodo) => void;
  label?: string;
}) {
  return (
    <Field label={label}>
      <select className={inputClass} value={value} onChange={(e) => onChange(Number(e.target.value) as Periodo)}>
        {PERIODS.map((p) => (
          <option key={p} value={p}>
            {periodoLabel(p)}
            {p === actual ? " (actual)" : ""}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Botones para elegir el grado (rectoría). */
export function SelectorGrado({ value, onChange }: { value: string; onChange: (g: string) => void }) {
  return (
    <div className="flex gap-2 flex-wrap mb-[18px]" role="group" aria-label="Grado">
      {GRADOS.map((g) => (
        <button
          key={g}
          type="button"
          aria-pressed={g === value}
          onClick={() => onChange(g)}
          className={`rounded-full px-4 min-h-[40px] font-semibold text-sm border-[1.5px] cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2 ${
            g === value ? "bg-ink text-white border-ink" : "bg-white text-ink-soft border-border"
          }`}
        >
          {nombreGrado(g)}
        </button>
      ))}
    </div>
  );
}

const primerNombre = (n: string) => n.split(" ")[0];

// ---------------- Boletines ----------------

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** "Faltan N áreas" en una línea; el botón despliega la lista completa (antes hacía filas enormes). */
function Faltantes({ faltan, pre }: { faltan: string[]; pre: boolean }) {
  const [abierto, setAbierto] = useState(false);
  let resumen: string;
  if (pre) {
    resumen = `${faltan.length === 1 ? "Falta" : "Faltan"} ${plural(faltan.length, "parte", "partes")}`;
  } else {
    const areas = faltan.filter((x) => x !== "COMPORTAMIENTO").length;
    const comportamiento = areas < faltan.length;
    resumen = areas
      ? `${areas === 1 ? "Falta" : "Faltan"} ${plural(areas, "área", "áreas")}${comportamiento ? " y comportamiento" : ""}`
      : "Falta comportamiento";
  }
  return (
    <>
      <span className="text-[12.5px] text-muted leading-snug">
        {resumen}
        {" · "}
        <button
          type="button"
          aria-expanded={abierto}
          onClick={() => setAbierto((v) => !v)}
          className="font-semibold text-ink underline underline-offset-2 cursor-pointer"
        >
          {abierto ? "Ocultar" : "Ver detalle"}
        </button>
      </span>
      {abierto && <span className="text-[12.5px] text-muted leading-snug">{faltan.join(", ")}</span>}
    </>
  );
}

export function BoletinesGrado({ state, grado }: { state: DemoState; grado: string }) {
  const [periodo, setPeriodo] = useState<Periodo>(state.periodoActual);
  const filas = resumenGrado(state, grado, periodo);
  const pre = grado === "0";
  const completos = filas.filter((f) => f.completo).length;
  const doc = pre ? "informe" : "boletín";

  return (
    <>
      <PageTop
        title={pre ? "Informes descriptivos" : "Boletines"}
        sub={`${nombreGrado(grado)} · Director de grupo: ${directorDe(grado)}`}
      />
      <Card>
        <div className="flex flex-wrap gap-x-4 items-end justify-between">
          <div className="w-[min(100%,240px)]">
            <PeriodoField value={periodo} actual={state.periodoActual} onChange={setPeriodo} />
          </div>
          <div className="flex gap-2.5 flex-wrap items-center mb-4">
            <span className="text-[13.5px] text-muted">
              {completos} de {filas.length} completos
            </span>
            <BtnLink variant="gold" href={urlImpresion({ grado, periodo, todos: true })}>
              Imprimir todos los del grado
            </BtnLink>
          </div>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px] sm:text-[14.5px]">
            <thead>
              <tr>
                <th className={thClass}>Estudiante</th>
                {!pre && <th className={thNumClass}>Promedio</th>}
                {!pre && <th className={thNumClass}>Puesto</th>}
                <th className={thClass}>Estado</th>
                <th className={thClass}>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.estudiante.id}>
                  <td className={`${tdClass} font-semibold`}>{f.estudiante.nombre}</td>
                  {!pre && (
                    <td className={tdNumClass}>
                      <Nota n={f.promedio} />
                    </td>
                  )}
                  {!pre && <td className={`${tdNumClass} font-bold`}>{f.puesto ?? "—"}</td>}
                  <td className={`${tdClass} min-w-[170px]`}>
                    {f.completo ? (
                      <Chip tone="ok">Completo</Chip>
                    ) : (
                      <div className="grid gap-1 justify-items-start">
                        <span>
                          <Chip tone="warn">{pre ? "Le falta información" : "Le faltan notas"}</Chip>
                        </span>
                        <Faltantes faltan={f.faltan} pre={pre} />
                      </div>
                    )}
                  </td>
                  <td className={`${tdClass} text-right`}>
                    <BtnLink
                      small
                      variant="ghost"
                      className="whitespace-nowrap"
                      href={urlImpresion({ grado, periodo, estudiante: f.estudiante.id })}
                    >
                      Ver {doc}
                    </BtnLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12.5px] text-muted mt-3">
          {pre
            ? "El informe se abre en una hoja A4: revisa y presiona Imprimir (o guarda como PDF)."
            : "El puesto se calcula con el promedio del periodo entre los estudiantes del grado; los empates comparten el puesto. El boletín se abre en una hoja A4: revisa y presiona Imprimir (o guarda como PDF)."}
        </p>
      </Card>
      {!pre && <NotasGrado state={state} grado={grado} periodo={periodo} />}
    </>
  );
}

/** Detalle de notas de un estudiante en el periodo seleccionado. */
function NotasGrado({ state, grado, periodo }: { state: DemoState; grado: string; periodo: Periodo }) {
  const [busqueda, setBusqueda] = useState("");
  const [estId, setEstId] = useState("");
  const normalizar = (texto: string) =>
    texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("es-CO");
  const consulta = normalizar(busqueda.trim());
  const resultados = resumenGrado(state, grado, periodo).filter(({ estudiante }) =>
    normalizar(estudiante.nombre).includes(consulta),
  );
  const fila = resultados.find(({ estudiante }) => estudiante.id === estId) ?? resultados[0];
  const notas = fila ? [
    ...areasDe(grado).map(({ area }) => ({ area, nota: fila.notas[area] })),
    { area: "Comportamiento", nota: fila.comportamiento },
    { area: "Promedio", nota: fila.promedio },
  ] : [];

  return (
    <Card>
      <details>
        <summary className="cursor-pointer font-display text-lg font-bold">
          Notas por estudiante · {periodoLabel(periodo)}
        </summary>
        <div className="my-4 grid gap-3 sm:grid-cols-2">
          <Field label="Buscar por nombre">
            <input
              className={inputClass}
              type="search"
              placeholder="Nombre o apellido"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </Field>
          {fila && (
            <Field label="Estudiante">
              <select className={inputClass} value={fila.estudiante.id} onChange={(e) => setEstId(e.target.value)}>
                {resultados.map(({ estudiante }) => (
                  <option key={estudiante.id} value={estudiante.id}>{estudiante.nombre}</option>
                ))}
              </select>
            </Field>
          )}
        </div>
        {fila ? (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th scope="col" className={thClass}>Área</th>
                <th scope="col" className={thNumClass}>Nota</th>
              </tr>
            </thead>
            <tbody>
              {notas.map(({ area, nota }) => (
                <tr key={area}>
                  <th scope="row" className={`${tdClass} text-left font-semibold`}>{area}</th>
                  <td className={tdNumClass}><Nota n={nota} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No se encontraron estudiantes con ese nombre.</Empty>}
      </details>
    </Card>
  );
}

// ---------------- Observador ----------------

export function ObservadorGrado({
  state,
  grado,
  autor,
  editable,
}: {
  state: DemoState;
  grado: string;
  /** Nombre de quien escribe las anotaciones. */
  autor: string;
  editable: boolean;
}) {
  const lista = estudiantesDe(grado);
  const [estId, setEstId] = useState(lista[0]?.id ?? "");
  const [bad, setBad] = useState<{ observacion?: boolean; fecha?: boolean }>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  // El portal solo se pinta en el navegador (después de leer la sesión): hoy es la fecha local.
  const [fechaDefault] = useState(hoyISO);

  useEffect(() => {
    if (confirmId == null) return;
    const t = window.setTimeout(() => setConfirmId(null), 3000);
    return () => window.clearTimeout(t);
  }, [confirmId]);

  // Al cambiar de grado (rectoría), arranca en el primer estudiante.
  const est = lista.find((e) => e.id === estId) ?? lista[0];
  if (!est) return null;
  const entradas = [...(state.observador[est.id] ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

  function agregar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const fecha = String(data.get("fecha") ?? "");
    const observacion = String(data.get("observacion") ?? "").trim();
    const compromisos = String(data.get("compromisos") ?? "").trim();
    const errors = { fecha: !fecha, observacion: !observacion };
    setBad(errors);
    if (errors.fecha) return toast("Pon la fecha de la anotación");
    if (errors.observacion) return toast("Escribe la observación");
    // TODO (fase de lógica): Server Action que crea la Observacion en Prisma.
    updateDemo((s) => {
      const id = Math.max(0, ...Object.values(s.observador).flat().map((x) => x.id)) + 1;
      return {
        ...s,
        observador: { ...s.observador, [est.id]: [...(s.observador[est.id] ?? []), { id, fecha, observacion, compromisos, autor }] },
      };
    });
    form.reset();
    toast(`Anotación agregada al observador de ${primerNombre(est.nombre)}`);
  }

  const eliminar = (id: number) => {
    if (confirmId !== id) return setConfirmId(id);
    updateDemo((s) => ({ ...s, observador: { ...s.observador, [est.id]: (s.observador[est.id] ?? []).filter((x) => x.id !== id) } }));
    setConfirmId(null);
    toast("Anotación eliminada");
  };

  return (
    <>
      <PageTop title="Observador del estudiante" sub={`${nombreGrado(grado)} · Anotaciones de convivencia y seguimiento`} />
      <Card>
        <div className="flex flex-wrap gap-x-4 items-end justify-between">
          <div className="w-[min(100%,340px)]">
            <Field label="Estudiante">
              <select className={inputClass} value={est.id} onChange={(e) => setEstId(e.target.value)}>
                {lista.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.nombre} ({(state.observador[x.id] ?? []).length})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mb-4">
            <BtnLink variant="gold" href={urlImpresion({ tipo: "observador", grado, estudiante: est.id })}>
              Imprimir observador
            </BtnLink>
          </div>
        </div>

        {entradas.length ? (
          <div className="grid gap-2.5">
            {entradas.map((x) => (
              <div key={x.id} className="border border-border rounded-[14px] p-4 grid gap-1.5">
                <div className="flex justify-between gap-2 flex-wrap items-center text-[13px] text-muted">
                  <Chip tone="dark">{fdate(x.fecha)}</Chip>
                  <span>Por {x.autor}</span>
                </div>
                <p className="text-[14.5px]">
                  <b>Observación:</b> {x.observacion}
                </p>
                {x.compromisos && (
                  <p className="text-[14.5px] text-ink-soft">
                    <b>Sugerencias y compromisos:</b> {x.compromisos}
                  </p>
                )}
                {editable && x.autor === autor && (
                  <div>
                    <Btn variant="ghost" small onClick={() => eliminar(x.id)}>
                      {confirmId === x.id ? "¿Seguro? Toca de nuevo" : "Eliminar"}
                    </Btn>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <Empty>{primerNombre(est.nombre)} no tiene anotaciones en el observador.</Empty>
        )}
        <p className="text-[12.5px] text-muted mt-3">
          Al imprimir salen las anotaciones y filas vacías para completar la hoja, con las columnas de firma del
          acudiente y del docente.
        </p>
      </Card>

      {editable && (
        <form className="bg-white border border-border rounded-[18px] p-4 sm:p-[22px] mb-[18px]" onSubmit={agregar} noValidate>
          <CardTitle>Nueva anotación</CardTitle>
          <Hint>Para {est.nombre}.</Hint>
          <div className="grid sm:grid-cols-[200px_1fr] gap-x-3.5">
            <Field label="Fecha">
              <input
                name="fecha"
                type="date"
                defaultValue={fechaDefault}
                className={`${inputClass} ${bad.fecha ? inputBadClass : ""}`}
                aria-invalid={bad.fecha}
              />
            </Field>
            <div />
            <Field label="Observación" full>
              <textarea
                name="observacion"
                maxLength={500}
                className={`${inputClass} min-h-[80px] resize-y ${bad.observacion ? inputBadClass : ""}`}
                aria-invalid={bad.observacion}
                placeholder="Qué pasó (situación, actitud, logro…)"
              />
            </Field>
            <Field label="Sugerencias y compromisos" full>
              <textarea
                name="compromisos"
                maxLength={500}
                className={`${inputClass} min-h-[70px] resize-y`}
                placeholder="Lo que se acordó con el estudiante o el acudiente"
              />
            </Field>
          </div>
          <div className="flex justify-end">
            <Btn variant="gold" type="submit">
              Agregar al observador
            </Btn>
          </div>
        </form>
      )}
    </>
  );
}
