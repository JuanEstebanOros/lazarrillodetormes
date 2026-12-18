"use client";

import type { FormEvent } from "react";
import { diasEntre, dentroDe, esLunes, moverFecha, seCruzan } from "@/lib/calendario-escolar";
import { PERIODS, fdate, type CalendarioEscolar as Calendario, type DemoState } from "@/lib/demo-portal";
import { toast } from "@/components/Toaster";
import { updateDemo } from "./demo-store";
import { Btn, Card, CardTitle, Empty, Field, Hint, PageTop, inputClass } from "./ui";

const texto = (datos: FormData, campo: string) => String(datos.get(campo) ?? "").trim();

export default function CalendarioEscolar({ state }: { state: DemoState }) {
  const calendario = state.calendarioEscolar;
  const anteriores = [...(state.calendarioPlanes ?? [])].sort((a, b) => a.inicio.localeCompare(b.inicio));

  function guardarFechas(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const inicio = texto(datos, "inicio");
    const fin = texto(datos, "fin");
    if (!inicio || !fin || fin < inicio) return toast("Elige un inicio y un fin de actividades válidos");
    const rango = { inicio, fin };
    const fechas = calendario ? [
      ...Object.values(calendario.periodos).flatMap((p) => [p.inicio, p.fin, p.boletines]),
      ...calendario.eventos.map((evento) => evento.fecha),
      ...calendario.recesos.flatMap((r) => [r.inicio, r.fin]),
    ] : [];
    if (fechas.some((f) => f && !dentroDe(f, rango))) return toast("Ajusta primero las fechas del calendario que quedarían por fuera");

    const recesosAnteriores = anteriores.slice(1).map((tramo, i) => ({
      inicio: moverFecha(anteriores[i].fin, 1),
      fin: moverFecha(tramo.inicio, -1),
    })).filter((r) => r.inicio <= r.fin && dentroDe(r.inicio, rango) && dentroDe(r.fin, rango));
    updateDemo((s) => ({
      ...s,
      calendarioEscolar: { periodos: {}, eventos: [], recesos: recesosAnteriores, ...s.calendarioEscolar, ...rango },
    }));
    toast("Fechas de actividades guardadas");
  }

  return (
    <>
      <PageTop title="Calendario escolar" sub="Define el inicio y el fin de actividades. Dentro de ese rango puedes programar periodos, boletines, eventos y recesos." />
      <Card>
        <CardTitle>Fechas de actividades</CardTitle>
        <form className="flex flex-wrap items-center gap-x-4" onSubmit={guardarFechas}>
          <Field label="Inicio de actividades"><input className={inputClass} name="inicio" type="date" defaultValue={calendario?.inicio ?? anteriores[0]?.inicio} required /></Field>
          <Field label="Fin de actividades"><input className={inputClass} name="fin" type="date" defaultValue={calendario?.fin ?? anteriores.at(-1)?.fin} required /></Field>
          <Btn type="submit" variant="gold">Guardar fechas</Btn>
        </form>
      </Card>
      {calendario && <DetallesCalendario key={`${calendario.inicio}-${calendario.fin}`} calendario={calendario} />}
    </>
  );
}

function DetallesCalendario({ calendario }: { calendario: Calendario }) {
  const dentro = (fecha: string) => dentroDe(fecha, calendario);

  function guardarPeriodos(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const periodos: Calendario["periodos"] = {};
    let finAnterior = "";
    for (const p of PERIODS) {
      const inicio = texto(datos, `inicio-${p}`);
      const fin = texto(datos, `fin-${p}`);
      const boletines = texto(datos, `boletines-${p}`);
      if (!inicio && !fin && !boletines) continue;
      if (!dentro(inicio) || !dentro(fin) || fin < inicio || inicio <= finAnterior) {
        return toast(`Revisa las fechas del periodo ${p}. Los periodos deben ir en orden y sin cruces.`);
      }
      if (boletines && (!dentro(boletines) || boletines < fin)) {
        return toast(`La entrega de boletines del periodo ${p} debe ser desde su cierre y dentro de las fechas de actividades.`);
      }
      periodos[p] = { inicio, fin, boletines: boletines || undefined };
      finAnterior = fin;
    }
    editar((actual) => ({ ...actual, periodos }));
    toast("Periodos y entregas de boletines guardados");
  }

  function editar(fn: (actual: Calendario) => Calendario) {
    updateDemo((s) => s.calendarioEscolar ? { ...s, calendarioEscolar: fn(s.calendarioEscolar) } : s);
  }

  function agregarEvento(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    const nombre = texto(datos, "nombre");
    const fecha = texto(datos, "fecha");
    if (!nombre || !dentro(fecha)) return toast("Pon un nombre y una fecha dentro del calendario escolar");
    const evento = { id: crypto.randomUUID(), nombre, fecha };
    editar((actual) => ({ ...actual, eventos: [...actual.eventos, evento].sort((a, b) => a.fecha.localeCompare(b.fecha)) }));
    form.reset();
    toast("Evento agregado");
  }

  function agregarReceso(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    const inicio = texto(datos, "inicio");
    const semanas = Number(datos.get("semanas"));
    if (!dentro(inicio) || !esLunes(inicio) || !Number.isInteger(semanas) || semanas < 1 || semanas > 52) {
      return toast("Elige un lunes dentro del calendario y la cantidad de semanas");
    }
    const fin = moverFecha(inicio, semanas * 7 - 1);
    const receso = { inicio, fin };
    if (!dentro(fin) || calendario.recesos.some((r) => seCruzan(r, receso))) {
      return toast("El receso debe quedar dentro del calendario y sin cruzarse con otro");
    }
    editar((actual) => ({ ...actual, recesos: [...actual.recesos, receso].sort((a, b) => a.inicio.localeCompare(b.inicio)) }));
    form.reset();
    toast("Receso agregado");
  }

  const fecha = { type: "date", min: calendario.inicio, max: calendario.fin, className: inputClass };
  return (
    <>
      <Card>
        <CardTitle>Periodos y entrega de boletines</CardTitle>
        <Hint>Marca el inicio y el fin de cada periodo. Puedes guardar los periodos que ya tengas definidos.</Hint>
        <form onSubmit={guardarPeriodos}>
          {PERIODS.map((p) => {
            const periodo = calendario.periodos[p];
            return (
              <fieldset key={p} className="mb-3 rounded-xl border border-border px-3">
                <legend className="px-1 font-semibold">Periodo {p}{periodo ? ` · ${diasEntre(periodo.inicio, periodo.fin) + 1} días calendario` : ""}</legend>
                <div className="grid gap-x-4 sm:grid-cols-3">
                  <Field label="Inicio"><input {...fecha} name={`inicio-${p}`} defaultValue={periodo?.inicio} /></Field>
                  <Field label="Fin"><input {...fecha} name={`fin-${p}`} defaultValue={periodo?.fin} /></Field>
                  <Field label="Entrega de boletines"><input {...fecha} name={`boletines-${p}`} defaultValue={periodo?.boletines} /></Field>
                </div>
              </fieldset>
            );
          })}
          <Btn type="submit" variant="gold">Guardar periodos y boletines</Btn>
        </form>
      </Card>
      <Card>
        <CardTitle>Eventos</CardTitle>
        <form className="flex flex-wrap items-center gap-x-4" onSubmit={agregarEvento}>
          <Field label="Nombre del evento"><input className={inputClass} name="nombre" maxLength={120} required /></Field>
          <Field label="Fecha del evento"><input {...fecha} name="fecha" required /></Field>
          <Btn type="submit" variant="gold">Agregar evento</Btn>
        </form>
        {calendario.eventos.length ? calendario.eventos.map((evento) => (
          <div key={evento.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-3">
            <span><b>{evento.nombre}</b> · {fdate(evento.fecha)}</span>
            <Btn variant="ghost" small onClick={() => editar((actual) => ({ ...actual, eventos: actual.eventos.filter((x) => x.id !== evento.id) }))}>Quitar evento</Btn>
          </div>
        )) : <Empty>Aún no hay eventos programados.</Empty>}
      </Card>
      <Card>
        <CardTitle>Semanas de receso</CardTitle>
        <Hint>Elige el primer lunes y cuántas semanas dura el receso. Esas semanas quedan sin entrega de plan.</Hint>
        <form className="flex flex-wrap items-center gap-x-4" onSubmit={agregarReceso}>
          <Field label="Primer lunes del receso"><input {...fecha} name="inicio" required /></Field>
          <Field label="Semanas de receso"><input className={inputClass} name="semanas" type="number" min={1} max={52} step={1} defaultValue={1} required /></Field>
          <Btn type="submit" variant="gold">Agregar receso</Btn>
        </form>
        {calendario.recesos.length ? calendario.recesos.map((r) => (
          <div key={r.inicio} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-3">
            <span>{fdate(r.inicio)} al {fdate(r.fin)}</span>
            <Btn variant="ghost" small onClick={() => editar((actual) => ({ ...actual, recesos: actual.recesos.filter((x) => x.inicio !== r.inicio) }))}>Quitar receso</Btn>
          </div>
        )) : <Empty>Aún no hay recesos programados.</Empty>}
      </Card>
    </>
  );
}
