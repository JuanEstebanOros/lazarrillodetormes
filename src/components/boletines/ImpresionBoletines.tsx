"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Boletin from "./Boletin";
import InformePreescolar from "./InformePreescolar";
import Observador from "./Observador";
import { Hojas } from "./Hoja";
import { LIMITE_CUOTAS, cuotasVencidas } from "@/lib/pensiones";
import { useDemoSession, useDemoState } from "@/components/portal/demo-store";
import { ANIO_ACTUAL, estudiantesDe, resumenGrado, type SesionDemo } from "@/lib/demo-portal";
import { GRADOS, fechaLarga, hoyISO, nombreGrado, type NumPeriodo } from "@/lib/boletines/datos";

export interface ParamsImpresion {
  tipo: "boletin" | "observador";
  grado: string;
  periodo: NumPeriodo;
  /** Id del estudiante; vacío con `todos`. */
  estudiante: string;
  todos: boolean;
}

/** ¿Esta sesión puede ver los documentos de ese grado y estudiante? */
function permitido(s: SesionDemo, p: ParamsImpresion) {
  if (s.role === "rectoria") return true;
  if (s.role === "docente") return s.grado === p.grado;
  return s.grado === p.grado && !p.todos && s.estudianteId === p.estudiante;
}

/**
 * Vista previa A4 e impresión de boletines, informes de preescolar y observadores.
 * Solo va la hoja (esta ruta está fuera del layout del sitio) y una barra que no se imprime.
 * TODO (fase de lógica): generar en el servidor con los datos de Prisma y validar el permiso ahí.
 */
export default function ImpresionBoletines(p: ParamsImpresion) {
  const session = useDemoSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) router.replace("/ingresar");
  }, [session, router]);

  if (!session) return <div className="lzb-print" />;
  return <Impresion session={session} p={p} />;
}

function Impresion({ session, p }: { session: SesionDemo; p: ParamsImpresion }) {
  const state = useDemoState();
  const [fecha, setFecha] = useState(hoyISO);
  const volver = `/${session.role}`;

  const valido = GRADOS.includes(p.grado as (typeof GRADOS)[number]);
  const lista = estudiantesDe(p.grado).filter((e) => p.todos || e.id === p.estudiante);
  const resumen = valido ? resumenGrado(state, p.grado, p.periodo).filter((r) => lista.includes(r.estudiante)) : [];

  const [uno, varios] =
    p.tipo === "observador"
      ? ["Observador", "Observadores"]
      : p.grado === "0"
        ? ["Informe preescolar", "Informes preescolar"]
        : ["Boletín", "Boletines"];
  const enPeriodo = p.tipo === "boletin" ? ` · Periodo ${p.periodo}` : "";
  const titulo =
    lista.length === 1
      ? `${uno} ${lista[0].nombre} · ${nombreGrado(p.grado)}${enPeriodo}`
      : `${varios} ${nombreGrado(p.grado)}${enPeriodo}`;

  // El título es el nombre que propone el navegador al guardar como PDF.
  useEffect(() => {
    document.title = titulo;
  }, [titulo]);

  const barra = (extra?: ReactNode) => (
    <div className="lzb-barra">
      <Link href={volver}>← Volver al portal</Link>
      {extra}
    </div>
  );

  if (!valido || !lista.length || !permitido(session, p)) {
    return (
      <div className="lzb-print">
        {barra()}
        <div className="lzb-aviso">No encontramos ese documento o no tienes permiso para verlo.</div>
      </div>
    );
  }

  const fechaTxt = fechaLarga(fecha);
  if (session.role === "estudiante" && p.tipo === "boletin" && cuotasVencidas(state, p.estudiante).length > LIMITE_CUOTAS) {
    return (
      <div className="lzb-print">
        {barra()}
        <div className="lzb-aviso">El boletín se habilita cuando te quedan como máximo dos cuotas de pensión vencidas.</div>
      </div>
    );
  }
  const incompletos = p.tipo === "boletin" ? resumen.filter((r) => !r.completo).length : 0;

  return (
    <div className="lzb-print">
      {barra(
        <>
          {p.tipo === "boletin" && (
            <label>
              Fecha de entrega
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value || hoyISO())} />
            </label>
          )}
          <span className="info">
            {lista.length === 1 ? "1 hoja" : `${lista.length} documentos`}
            {incompletos > 0 && ` · ${incompletos === 1 ? "1 con notas pendientes" : `${incompletos} con notas pendientes`}`}
          </span>
          <button type="button" onClick={() => window.print()}>
            Imprimir
          </button>
        </>,
      )}
      <Hojas>
        {p.tipo === "observador"
          ? lista.map((e) => (
              <Observador
                key={e.id}
                anio={ANIO_ACTUAL}
                estudiante={e.nombre}
                entradas={[...(state.observador[e.id] ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha))}
              />
            ))
          : resumen.map((r) =>
              p.grado === "0" ? (
                <InformePreescolar
                  key={r.estudiante.id}
                  periodo={p.periodo}
                  estudiante={r.estudiante.nombre}
                  fecha={fechaTxt}
                  descripciones={r.preescolar?.descripciones ?? []}
                  recomendaciones={r.preescolar?.recomendaciones ?? ""}
                />
              ) : (
                <Boletin
                  key={r.estudiante.id}
                  grado={p.grado}
                  periodo={p.periodo}
                  estudiante={r.estudiante.nombre}
                  fecha={fechaTxt}
                  notas={r.notas}
                  comportamiento={r.comportamiento}
                  promedio={r.promedio}
                  puesto={r.puesto}
                  observaciones={r.observaciones}
                />
              ),
            )}
      </Hojas>
    </div>
  );
}

/** Enlace a la vista previa e impresión. */
export function urlImpresion(o: {
  tipo?: "boletin" | "observador";
  grado: string;
  periodo?: NumPeriodo;
  estudiante?: string;
  todos?: boolean;
}) {
  const q = new URLSearchParams({ grado: o.grado });
  if (o.tipo === "observador") q.set("tipo", "observador");
  if (o.periodo) q.set("periodo", String(o.periodo));
  if (o.todos) q.set("todos", "1");
  else if (o.estudiante) q.set("estudiante", o.estudiante);
  return `/boletines/imprimir?${q}`;
}
