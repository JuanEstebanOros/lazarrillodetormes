"use client";

import { useRef, useState, type FormEvent } from "react";
import { CERTIFICADOS, catalogoCertificados, formatoPesos, type CertificadoCatalogo, type TipoCertificado } from "@/lib/certificados";
import type { DemoState } from "@/lib/demo-portal";
import { toast } from "@/components/Toaster";
import { updateDemo } from "./demo-store";
import { DescargarArchivo, guardarArchivo } from "./archivos-demo";
import { Btn, Card, CardTitle, Empty, Field, inputClass } from "./ui";

export default function CatalogoCertificados({ state, precios }: { state: DemoState; precios: Record<TipoCertificado, number> }) {
  const [editando, setEditando] = useState<string | null>(null);
  const [eliminar, setEliminar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const guardandoRef = useRef(false);
  const base = catalogoCertificados(precios);
  const catalogo = state.catalogoCertificados ?? base;
  const actual = catalogo.find((c) => c.id === editando);

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (guardandoRef.current) return;
    const datos = new FormData(e.currentTarget);
    const tipo = datos.get("tipo") as TipoCertificado;
    const titulo = String(datos.get("titulo") ?? "").trim();
    const para = String(datos.get("para") ?? "").trim();
    const texto = String(datos.get("texto") ?? "").trim();
    const precio = Number(datos.get("precio"));
    if (!titulo || !para || !Number.isSafeInteger(precio) || precio < 0 || !CERTIFICADOS.some((c) => c.tipo === tipo)) {
      return toast("Revisa el nombre, la descripción, la plantilla y el precio en pesos");
    }
    const archivo = datos.get("documento");
    const pdf = archivo instanceof File && archivo.name ? archivo : null;
    if (!actual && !pdf) return toast("Adjunta el PDF del certificado");
    guardandoRef.current = true;
    setGuardando(true);
    try {
      if (pdf && (!pdf.size || await pdf.slice(0, 5).text() !== "%PDF-")) {
        return toast("Selecciona un archivo PDF válido");
      }
      const documento = pdf ? { id: await guardarArchivo(pdf), nombre: pdf.name } : actual?.documento;
      const nuevo: CertificadoCatalogo = { id: actual?.id ?? crypto.randomUUID(), tipo, titulo, para, precio, texto: texto || undefined, documento };
      updateDemo((s) => {
        const lista = s.catalogoCertificados ?? base;
        return { ...s, catalogoCertificados: actual ? lista.map((c) => c.id === actual.id ? nuevo : c) : [...lista, nuevo] };
      });
      setEditando(null);
      toast("Catálogo actualizado");
    } catch {
      toast("No se pudo guardar el certificado. Inténtalo de nuevo.");
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Catálogo disponible para estudiantes</CardTitle>
        <Btn variant="gold" disabled={guardando} onClick={() => { setEditando(""); setEliminar(null); }}>Agregar certificado</Btn>
      </div>
      {catalogo.length ? <ul className="divide-y divide-border">
        {catalogo.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="font-bold">{c.titulo} · {formatoPesos(c.precio)}</p>
              <p className="text-sm text-muted">{c.para}</p>
              {c.documento && <DescargarArchivo id={c.documento.id} nombre={c.documento.nombre} />}
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn small disabled={guardando} onClick={() => { setEditando(c.id); setEliminar(null); }}>Editar</Btn>
              {eliminar === c.id ? (
                <>
                  <Btn small variant="ghost" onClick={() => setEliminar(null)}>Cancelar</Btn>
                  <Btn small disabled={guardando} onClick={() => {
                    updateDemo((s) => ({ ...s, catalogoCertificados: (s.catalogoCertificados ?? base).filter((x) => x.id !== c.id) }));
                    if (editando === c.id) setEditando(null);
                    setEliminar(null);
                    toast("Certificado retirado del catálogo");
                  }}>Confirmar eliminación</Btn>
                </>
              ) : <Btn small variant="ghost" onClick={() => setEliminar(c.id)}>Eliminar</Btn>}
            </div>
          </li>
        ))}
      </ul> : <Empty>El catálogo está vacío.</Empty>}
      {(editando === "" || actual) && (
        <form key={editando} className="mt-4 border-t border-border pt-4" onSubmit={guardar}>
          <CardTitle>{actual ? `Editar ${actual.titulo}` : "Nuevo certificado"}</CardTitle>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Nombre"><input className={inputClass} name="titulo" maxLength={90} defaultValue={actual?.titulo} required /></Field>
            <Field label="Precio en pesos"><input className={inputClass} name="precio" type="number" min={0} step={1} defaultValue={actual?.precio} required /></Field>
            <Field label="Plantilla del documento">
              <select className={inputClass} name="tipo" defaultValue={actual?.tipo ?? "estudio"}>
                {CERTIFICADOS.map((c) => <option key={c.tipo} value={c.tipo}>{c.titulo}</option>)}
              </select>
            </Field>
            <Field label="Descripción para estudiantes"><textarea className={inputClass} name="para" maxLength={300} rows={2} defaultValue={actual?.para} required /></Field>
          </div>
          <Field label="Texto del documento (opcional)">
            <textarea className={inputClass} name="texto" maxLength={500} rows={3} defaultValue={actual?.texto} />
          </Field>
          <Field label={actual?.documento ? "Reemplazar PDF (opcional)" : actual ? "Adjuntar PDF (opcional)" : "Documento del certificado (PDF)"}>
            <input className={inputClass} name="documento" type="file" accept=".pdf,application/pdf" required={!actual} />
          </Field>
          <p className="mb-4 text-sm text-muted">El estudiante descarga el PDF adjunto después del pago. Los certificados sin PDF se generan con la plantilla automática.</p>
          <div className="flex flex-wrap gap-2">
            <Btn variant="gold" type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar certificado"}</Btn>
            <Btn variant="ghost" disabled={guardando} onClick={() => setEditando(null)}>Cancelar</Btn>
          </div>
        </form>
      )}
    </Card>
  );
}
