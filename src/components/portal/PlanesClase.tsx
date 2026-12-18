"use client";

import { useEffect, useState, type FormEvent } from "react";
import { estadoSemana, moverFecha, semanasPlanes } from "@/lib/calendario-escolar";
import { DEMO_ACCOUNTS, fdate, type DemoState, type PlanClase, type SesionDemo } from "@/lib/demo-portal";
import { toast } from "@/components/Toaster";
import { DescargarArchivo, guardarArchivo } from "./archivos-demo";
import { updateDemo } from "./demo-store";
import { Btn, Card, CardTitle, Empty, Field, PageTop, inputClass } from "./ui";

const semanasDe = (state: DemoState) => semanasPlanes(state.calendarioEscolar, state.calendarioPlanes);
const tituloSemana = (lunes: string, fin = moverFecha(lunes, 6)) => `Semana del ${fdate(lunes)} al ${fdate(fin)}`;

export function DocentePlanes({ session, state }: { session: SesionDemo; state: DemoState }) {
  const [ahora, setAhora] = useState(() => new Date());
  const [guardando, setGuardando] = useState<string>();
  const historial = (state.planes ?? []).filter((p) => p.docente === session.email);
  const semanas = semanasDe(state);
  const planes = new Map(historial.map((p) => [p.vence, p]));
  const anteriores = historial.filter((p) => !semanas.some((s) => s.lunes === p.vence));

  useEffect(() => {
    const interval = window.setInterval(() => setAhora(new Date()), 15_000);
    return () => window.clearInterval(interval);
  }, []);

  async function subir(e: FormEvent<HTMLFormElement>, lunes: string) {
    e.preventDefault();
    if (guardando || planes.has(lunes)) return;
    const form = e.currentTarget;
    const archivo = new FormData(form).get("archivo");
    if (!(archivo instanceof File) || !archivo.size || archivo.size > 15 * 1024 * 1024) {
      return toast("Elige un archivo de hasta 15 MB");
    }
    setGuardando(lunes);
    try {
      const archivoId = await guardarArchivo(archivo);
      const enviado = new Date();
      let registrado = false;
      updateDemo((s) => {
        const semana = semanasDe(s).find((x) => x.lunes === lunes);
        if (!semana || estadoSemana(semana, enviado) !== "Abierta") return s;
        const planes = s.planes ?? [];
        if (planes.some((p) => p.docente === session.email && p.vence === lunes)) return s;
        registrado = true;
        return {
          ...s,
          planes: [...planes, { docente: session.email, vence: lunes, enviado: enviado.toISOString(), archivo: archivo.name, archivoId }],
        };
      });
      toast(registrado ? "Plan enviado a rectoría" : "El plazo cambió o el plan ya fue enviado");
      if (registrado) form.reset();
    } catch {
      toast("No se pudo guardar el archivo. Intenta de nuevo.");
    } finally {
      setAhora(new Date());
      setGuardando(undefined);
    }
  }

  return (
    <>
      <PageTop title="Planes de clase" sub="Envía el plan de la semana siguiente desde el lunes anterior. El plazo vence el lunes de la semana del plan a las 7:00 a. m., hora de Colombia." />
      <Card>
        <CardTitle>Semanas del calendario escolar</CardTitle>
        {semanas.length ? (
          <ul className="divide-y divide-border">
            {semanas.map((semana) => {
              const plan = planes.get(semana.lunes);
              const estado = estadoSemana(semana, ahora);
              return (
                <li key={semana.lunes} className="py-3">
                  <h3 className="font-bold">{tituloSemana(semana.lunes, semana.fin)}</h3>
                  <p className="text-sm text-muted">
                    {plan ? "Enviado" : estado === "Próxima" ? `Abre el ${fdate(semana.abre)}` : estado === "Abierta" ? `Disponible hasta el ${fdate(semana.lunes)} a las 7:00 a. m.` : estado === "Cerrada" ? "Venció sin entrega" : `Sin entrega · ${estado}`}
                  </p>
                  {plan && <DatosPlan plan={plan} />}
                  {!plan && estado === "Abierta" && (
                    <form className="mt-3 flex flex-wrap items-center gap-x-4" onSubmit={(e) => subir(e, semana.lunes)}>
                      <Field label="Archivo del plan (PDF o Word)">
                        <input className={inputClass} name="archivo" type="file" accept=".pdf,.doc,.docx" required />
                      </Field>
                      <Btn type="submit" variant="gold" disabled={Boolean(guardando)}>{guardando === semana.lunes ? "Guardando…" : "Enviar a rectoría"}</Btn>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        ) : <Empty>Rectoría todavía no ha habilitado semanas para recibir planes.</Empty>}
      </Card>
      {anteriores.length > 0 && <Card>
        <CardTitle>Entregas de calendarios anteriores</CardTitle>
        {anteriores.map((p) => <div key={p.archivoId} className="py-2"><b>{tituloSemana(p.vence)}</b><DatosPlan plan={p} /></div>)}
      </Card>}
    </>
  );
}

function DatosPlan({ plan }: { plan: PlanClase }) {
  return (
    <div>
      <p className="text-sm text-muted">Enviado el {new Date(plan.enviado).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" })}</p>
      <DescargarArchivo id={plan.archivoId} nombre={plan.archivo} />
    </div>
  );
}

export function PlanesRecibidos({ state }: { state: DemoState }) {
  const semanas = new Map(semanasDe(state).map((s) => [s.lunes, s]));
  const planesPorSemana = new Map<string, PlanClase[]>();
  for (const plan of state.planes ?? []) {
    planesPorSemana.set(plan.vence, [...(planesPorSemana.get(plan.vence) ?? []), plan]);
  }
  const fechas = [...new Set([...semanas.keys(), ...planesPorSemana.keys()])].sort();
  const docentes = Object.entries(DEMO_ACCOUNTS).filter(([, cuenta]) => cuenta.role === "docente");
  return (
    <Card>
      <CardTitle>Planes de clase por semana</CardTitle>
      {fechas.length ? <div className="divide-y divide-border">
        {fechas.map((lunes) => {
          const semana = semanas.get(lunes);
          const planes = planesPorSemana.get(lunes) ?? [];
          return (
            <details key={lunes} className="py-3">
              <summary className="cursor-pointer font-bold">
                {tituloSemana(lunes, semana?.fin)} · {semana?.motivo ?? `${planes.length} recibidos`}
              </summary>
              <ul className="mt-2 grid gap-2 pl-4">
                {docentes.map(([correo, cuenta]) => {
                  const plan = planes.find((p) => p.docente === correo);
                  return <li key={correo}><b>{cuenta.name}</b>{plan ? <DatosPlan plan={plan} /> : <p className="text-sm text-muted">{semana?.motivo ? "Sin entrega programada" : "Sin entrega"}</p>}</li>;
                })}
              </ul>
            </details>
          );
        })}
      </div> : <Empty>Configura las fechas de actividades en Calendario escolar para ver las semanas.</Empty>}
    </Card>
  );
}
