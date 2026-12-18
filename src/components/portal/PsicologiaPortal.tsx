"use client";

import { useState, type FormEvent } from "react";
import { GRADOS, nombreGrado } from "@/lib/boletines/datos";
import { estudiantesDe, fdate, today, type DemoState, type FormatoPsicologia, type SesionDemo } from "@/lib/demo-portal";
import { toast } from "@/components/Toaster";
import PortalShell, { PortalGate } from "./PortalShell";
import { updateDemo, useDemoState } from "./demo-store";
import { Btn, Card, CardTitle, Empty, Field, PageTop, inputClass } from "./ui";

const FORMATOS = {
  observacion: { titulo: "Observación inicial", descripcion: "Motivo y observaciones", acuerdos: "Orientaciones" },
  seguimiento: { titulo: "Seguimiento", descripcion: "Avances observados", acuerdos: "Acuerdos y próximos pasos" },
};
const TIPOS: FormatoPsicologia[] = ["observacion", "seguimiento"];
type Registros = NonNullable<DemoState["psicologia"]>[string];

export default function PsicologiaPortal() {
  return <PortalGate role="psicologia">{(session) => <Psicologia session={session} />}</PortalGate>;
}

function Psicologia({ session }: { session: SesionDemo }) {
  const [grado, setGrado] = useState("7");
  const [elegido, setElegido] = useState("");
  const [tipo, setTipo] = useState<FormatoPsicologia>("observacion");
  const state = useDemoState();
  const lista = estudiantesDe(grado);
  const estudiante = lista.find((e) => e.id === elegido) ?? lista[0];
  const registro = state.psicologia?.[estudiante?.id]?.[tipo];
  const formato = FORMATOS[tipo];

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const fecha = String(datos.get("fecha") ?? "");
    const descripcion = String(datos.get("descripcion") ?? "").trim();
    const acuerdos = String(datos.get("acuerdos") ?? "").trim();
    if (!estudiante || !fecha || !descripcion) return toast("Completa la fecha y la descripción");
    updateDemo((s) => ({
      ...s,
      psicologia: { ...s.psicologia, [estudiante.id]: { ...s.psicologia?.[estudiante.id], [tipo]: { fecha, descripcion, acuerdos } } },
    }));
    toast("Formato guardado");
  }

  return (
    <PortalShell session={session} items={[["formatos", "Formatos de prueba", "docs", "Formatos"]]} active="formatos" onPick={() => {}}>
      <PageTop title="Psicología" sub="Formatos de prueba visibles para rectoría y el estudiante seleccionado. Usa datos ficticios." />
      <Card>
        <div className="grid gap-x-4 sm:grid-cols-3">
          <Field label="Grado">
            <select className={inputClass} value={grado} onChange={(e) => { setGrado(e.target.value); setElegido(""); }}>
              {GRADOS.map((g) => <option key={g} value={g}>{nombreGrado(g)}</option>)}
            </select>
          </Field>
          <Field label="Estudiante">
            <select className={inputClass} value={estudiante?.id ?? ""} onChange={(e) => setElegido(e.target.value)}>
              {lista.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </Field>
          <Field label="Formato">
            <select className={inputClass} value={tipo} onChange={(e) => setTipo(e.target.value as FormatoPsicologia)}>
              {TIPOS.map((t) => <option key={t} value={t}>{FORMATOS[t].titulo}</option>)}
            </select>
          </Field>
        </div>
        <form key={`${estudiante?.id}-${tipo}`} onSubmit={guardar}>
          <Field label="Fecha"><input className={inputClass} type="date" name="fecha" required defaultValue={registro?.fecha ?? today()} /></Field>
          <Field label={formato.descripcion}><textarea className={inputClass} name="descripcion" rows={4} required defaultValue={registro?.descripcion} /></Field>
          <Field label={formato.acuerdos}><textarea className={inputClass} name="acuerdos" rows={3} defaultValue={registro?.acuerdos} /></Field>
          <Btn variant="gold" type="submit">Guardar formato</Btn>
        </form>
      </Card>
    </PortalShell>
  );
}

export function FichaPsicologia({ registros }: { registros?: Registros }) {
  return (
    <Card>
      <CardTitle>Psicología</CardTitle>
      {TIPOS.some((tipo) => registros?.[tipo]) ? TIPOS.map((tipo) => {
        const registro = registros?.[tipo];
        if (!registro) return null;
        const formato = FORMATOS[tipo];
        return (
          <section key={tipo} className="grid gap-1 border-t border-border py-3">
            <h3 className="font-bold">{formato.titulo}</h3>
            <p className="text-sm text-muted">{fdate(registro.fecha)}</p>
            <p className="whitespace-pre-wrap"><b>{formato.descripcion}</b><br />{registro.descripcion}</p>
            {registro.acuerdos && <p className="whitespace-pre-wrap"><b>{formato.acuerdos}</b><br />{registro.acuerdos}</p>}
          </section>
        );
      }) : <Empty>Aún no hay formatos de psicología.</Empty>}
    </Card>
  );
}
