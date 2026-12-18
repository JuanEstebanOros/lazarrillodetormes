"use client";

import { useState } from "react";
import { toast } from "@/components/Toaster";
import { GRADOS, fechaCorta, hoyISO, nombreGrado } from "@/lib/boletines/datos";
import { ANIO_ACTUAL, estudiantesDe, type DemoState } from "@/lib/demo-portal";
import { LIMITE_CUOTAS, MESES_PENSION as MESES, cuotasVencidas } from "@/lib/pensiones";
import { toWhatsappUrl } from "@/lib/whatsapp";
import { updateDemo } from "./demo-store";
import { Btn, Card, Chip, Empty, Field, PageTop, inputClass, tdClass, thClass } from "./ui";

function MesField({ cuota, onChange }: { cuota: string; onChange: (cuota: string) => void }) {
  return (
    <Field label="Mes">
      <select className={inputClass} value={cuota} onChange={(e) => onChange(e.target.value)}>
        {MESES.map(({ nombre, id }) => <option key={id} value={id}>{nombre} de {ANIO_ACTUAL}</option>)}
      </select>
    </Field>
  );
}

export function PensionEstudiante({ state, estudianteId }: { state: DemoState; estudianteId: string }) {
  const [cuota, setCuota] = useState(() => MESES.find(({ id }) => !state.pensiones?.[id]?.[estudianteId])?.id ?? MESES[0].id);
  const [confirmar, setConfirmar] = useState(false);
  const fecha = state.pensiones?.[cuota]?.[estudianteId];
  const mes = MESES.find(({ id }) => id === cuota)?.nombre;
  const historial = MESES.filter(({ id }) => state.pensiones?.[id]?.[estudianteId]);
  const vencidas = cuotasVencidas(state, estudianteId);
  const vencida = vencidas.some(({ id }) => id === cuota);
  const proxima = MESES.find(({ id }) => !state.pensiones?.[id]?.[estudianteId]);

  const pagar = () => {
    const hoy = hoyISO();
    // TODO: iniciar el cobro con la pasarela (Webcheckout) y registrar el pago tras confirmarlo en el servidor.
    updateDemo((actual) => {
      const pagos = actual.pensiones?.[cuota] ?? {};
      if (pagos[estudianteId]) return actual;
      return {
        ...actual,
        pensiones: { ...actual.pensiones, [cuota]: { ...pagos, [estudianteId]: hoy } },
      };
    });
    setConfirmar(false);
    toast("Pago simulado registrado");
  };

  return (
    <>
      <PageTop title="Pensión" sub={`Cuotas mensuales · ${ANIO_ACTUAL}`} />
      <div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="rounded-[20px] bg-[#292722] p-5 text-white sm:p-6" aria-label="Cuota seleccionada">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#ffd66e]">
            {cuota === proxima?.id ? "Próxima cuota" : "Cuota seleccionada"}
          </p>
          <h2 className="mt-2 text-3xl text-white sm:text-4xl">{mes} de {ANIO_ACTUAL}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="text-[#e4dcd0]">{fecha ? "Registrado el " + fechaCorta(fecha) : "Valor por confirmar"}</span>
            <Chip tone={fecha ? "ok" : "warn"}>{fecha ? "Pagado" : vencida ? "Vencida" : "Pendiente"}</Chip>
          </div>
          {!fecha && (confirmar ? (
            <div className="mt-5">
              <p className="mb-3 text-sm">¿Registrar el pago simulado de {mes?.toLowerCase()}?</p>
              <div className="flex flex-wrap gap-2">
                <Btn variant="gold" onClick={pagar}>Confirmar simulación</Btn>
                <Btn variant="ghost" className="text-white! hover:bg-white/10!" onClick={() => setConfirmar(false)}>Cancelar</Btn>
              </div>
            </div>
          ) : <div className="mt-5"><Btn variant="gold" onClick={() => setConfirmar(true)}>Simular pago de pensión</Btn></div>)}
          <p className="mt-4 text-xs text-[#d5c9b7]">Demostración de pago. La pasarela de pago está pendiente de conexión.</p>
        </section>
        <section className="rounded-[20px] border border-border bg-white p-5 sm:p-6" aria-label="Progreso del año">
          <p className="font-extrabold">Progreso del año</p>
          <p className="mt-2 font-display text-4xl tabular-nums">{historial.length} de {MESES.length}</p>
          <div className="my-3 h-2.5 overflow-hidden rounded-full bg-[#eee7d5]" role="progressbar" aria-label="Cuotas pagadas" aria-valuenow={historial.length} aria-valuemin={0} aria-valuemax={MESES.length}>
            <div className="h-full rounded-full bg-yellow" style={{ width: historial.length / MESES.length * 100 + "%" }} />
          </div>
          <p className="text-sm text-muted">Cuotas simuladas como pagadas</p>
          {vencidas.length > 0 && <p className="mt-3 text-sm text-[#8a4518]">Cuotas vencidas ({vencidas.length}): {vencidas.map(({ nombre }) => nombre).join(", ")}.</p>}
        </section>
      </div>
      <Card>
        <h2 className="mb-4 font-display text-xl">Calendario de cuotas</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
          {MESES.map(({ id, nombre }) => {
            const pagada = Boolean(state.pensiones?.[id]?.[estudianteId]);
            const activa = id === cuota;
            const vencida = vencidas.some((mes) => mes.id === id);
            return (
              <button key={id} type="button" aria-pressed={activa}
                onClick={() => { setCuota(id); setConfirmar(false); }}
                className={"grid min-h-[80px] cursor-pointer content-center justify-items-start gap-1 rounded-2xl border-2 px-3 py-2 text-left hover:bg-yellow-pale focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold " + (activa ? "border-yellow bg-yellow-pale/40" : "border-border")}>
                <span className="text-sm font-extrabold sm:text-base">{nombre}</span>
                <Chip tone={pagada ? "ok" : "warn"}>{pagada ? "Pagado" : vencida ? "Vencida" : "Pendiente"}</Chip>
              </button>
            );
          })}
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 font-display text-lg font-bold">Historial de pagos simulados</h2>
        {historial.length ? (
          <ul className="divide-y divide-border">
            {historial.map(({ id, nombre }) => (
              <li className="flex flex-wrap justify-between gap-2 py-2 text-sm" key={id}>
                <span>{nombre} de {ANIO_ACTUAL}</span>
                <span className="text-muted">{fechaCorta(state.pensiones?.[id]?.[estudianteId] ?? "")}</span>
              </li>
            ))}
          </ul>
        ) : <Empty>Aún no tienes pagos registrados.</Empty>}
      </Card>
    </>
  );
}

export function PagosRectoria({ state }: { state: DemoState }) {
  const [cuota, setCuota] = useState(MESES[0].id);
  const [grado, setGrado] = useState("");
  const [estado, setEstado] = useState("");
  const [editarId, setEditarId] = useState("");
  const hoy = hoyISO();
  const pagos = state.pensiones?.[cuota];
  const filas = (grado ? [grado] : GRADOS).flatMap((g) =>
    estudiantesDe(g).map((e) => ({ ...e, grado: g, fecha: pagos?.[e.id] })),
  );
  const pagados = filas.filter(({ fecha }) => Boolean(fecha)).length;
  const pendientes = filas.length - pagados;
  const porcentaje = filas.length ? Math.round(pagados / filas.length * 100) : 0;
  const visibles = filas.filter(({ fecha }) => !estado || (fecha ? estado === "pagado" : estado === "pendiente"));
  const editando = visibles.find(({ id }) => id === editarId);

  return (
    <>
      <PageTop title="Pagos" sub={`Control de pensiones de prueba · ${ANIO_ACTUAL}`} />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-5">
        <TotalPagos cantidad={pagados} label="Pagados" porcentaje={porcentaje} />
        <TotalPagos cantidad={pendientes} label="Pendientes" porcentaje={filas.length ? 100 - porcentaje : 0} pendiente />
      </div>
      <Card>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <MesField cuota={cuota} onChange={setCuota} />
          <Field label="Grado">
            <select className={inputClass} value={grado} onChange={(e) => setGrado(e.target.value)}>
              <option value="">Todos los grados</option>
              {GRADOS.map((g) => <option key={g} value={g}>{nombreGrado(g)}</option>)}
            </select>
          </Field>
          <Field label="Estado">
            <select className={inputClass} value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos los estados</option>
              <option value="pagado">Pagado</option>
              <option value="pendiente">Pendiente</option>
            </select>
          </Field>
        </div>
        {editando && (
          <EditarAcudiente key={editando.id} id={editando.id} nombreEstudiante={editando.nombre}
            contacto={state.acudientes?.[editando.id]} cerrar={() => setEditarId("")} />
        )}
        {visibles.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className={thClass + " uppercase tracking-wide"} scope="col">Estudiante</th>
                  <th className={thClass + " uppercase tracking-wide"} scope="col">Grado</th>
                  <th className={thClass + " uppercase tracking-wide"} scope="col">Estado</th>
                  <th className={thClass + " uppercase tracking-wide"} scope="col">Fecha de registro</th>
                  <th className={thClass + " uppercase tracking-wide"} scope="col">Acudiente</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map(({ id, nombre, grado: g, fecha }) => {
                  const acudiente = state.acudientes?.[id];
                  const mora = cuotasVencidas(state, id, hoy).length;
                  const mes = MESES.find((m) => m.id === cuota)?.nombre;
                  const mensaje = `Hola, ${acudiente?.nombre}. Te escribimos de la Institución Educativa Lazarillo de Tormes para recordar que está pendiente la pensión de ${mes} de ${ANIO_ACTUAL} de ${nombre}. Si ya hiciste el pago, por favor confírmanos para actualizar el registro. Gracias.`;
                  return (
                  <tr key={id}>
                    <td className={tdClass + " font-extrabold"}>{nombre}</td>
                    <td className={tdClass}>{nombreGrado(g)}</td>
                    <td className={tdClass}>
                      <Chip tone={fecha ? "ok" : "warn"}>{fecha ? "Pagado" : "Pendiente"}</Chip>
                      {mora > 0 && <p className="mt-1 text-xs text-muted">{mora} en mora{mora > LIMITE_CUOTAS ? " · Acceso restringido" : ""}</p>}
                    </td>
                    <td className={tdClass}>{fecha ? fechaCorta(fecha) : "—"}</td>
                    <td className={tdClass}>
                      <button type="button" className="block cursor-pointer text-left font-semibold underline" onClick={() => setEditarId(id)}>
                        {acudiente?.nombre ?? "Agregar acudiente"}
                      </button>
                      {acudiente && (
                        <a className="mt-2 inline-flex min-h-9 items-center rounded-full bg-[#157a48] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#10643b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700" href={toWhatsappUrl(acudiente.whatsapp, fecha ? undefined : mensaje)} target="_blank" rel="noopener noreferrer">
                          {fecha ? "Abrir WhatsApp" : "Recordar por WhatsApp"}
                        </a>
                      )}
                    </td>
                  </tr>
                ); })}
              </tbody>
            </table>
          </div>
        ) : <Empty>No hay estudiantes con esos filtros.</Empty>}
      </Card>
    </>
  );
}

function TotalPagos({ cantidad, label, porcentaje, pendiente = false }: { cantidad: number; label: string; porcentaje: number; pendiente?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-border bg-white p-4 sm:p-6">
      <div>
        <p className="font-display text-4xl leading-none tabular-nums">{cantidad}</p>
        <p className="mt-1 text-sm text-muted">{label}</p>
      </div>
      <Chip tone={pendiente ? "warn" : "ok"}>{porcentaje}%</Chip>
    </div>
  );
}

function EditarAcudiente({ id, nombreEstudiante, contacto, cerrar }: {
  id: string;
  nombreEstudiante: string;
  contacto: NonNullable<DemoState["acudientes"]>[string] | undefined;
  cerrar: () => void;
}) {
  const [error, setError] = useState("");

  return (
    <form className="my-4 grid gap-3 rounded-xl border border-border p-4" onSubmit={(e) => {
      e.preventDefault();
      const datos = new FormData(e.currentTarget);
      const nombre = String(datos.get("nombre") ?? "").trim();
      const entrada = String(datos.get("whatsapp") ?? "").trim();
      const digitos = entrada.replace(/\D/g, "");
      const whatsapp = /^3\d{9}$/.test(digitos) && !entrada.startsWith("+") ? `57${digitos}` : digitos;
      if (!nombre || !/^[+\d ().-]+$/.test(entrada) || !/^[1-9]\d{9,14}$/.test(whatsapp) || (/^\d{10}$/.test(whatsapp) && !entrada.startsWith("+"))) {
        setError("Escribe el nombre y un celular colombiano de 10 dígitos o un número con indicativo.");
        return;
      }
      updateDemo((s) => ({ ...s, acudientes: { ...s.acudientes, [id]: { nombre, whatsapp } } }));
      toast("Contacto guardado");
      cerrar();
    }}>
      <h2 className="font-semibold">Acudiente de {nombreEstudiante}</h2>
      <Field label="Nombre del acudiente">
        <input name="nombre" className={inputClass} defaultValue={contacto?.nombre} maxLength={100} required autoFocus />
      </Field>
      <Field label="Número de WhatsApp">
        <input name="whatsapp" type="tel" className={inputClass} defaultValue={contacto ? `+${contacto.whatsapp}` : ""} required />
      </Field>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Btn type="submit">Guardar contacto</Btn>
        <Btn variant="ghost" onClick={cerrar}>Cancelar</Btn>
      </div>
    </form>
  );
}
