"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Certificado, { HojaEscalada, HojaParaImprimir, type DatosCertificado } from "@/components/certificados/Certificado";
import { DescargarArchivo } from "./archivos-demo";
import { updateDemo } from "./demo-store";
import { Btn, Card, CardTitle, Chip, Empty, Field, Hint, PageTop, inputClass } from "./ui";
import {
  catalogoCertificados,
  MEDIOS_PAGO,
  NOMBRE_MEDIO,
  TITULO_CERTIFICADO,
  formatoDocumento,
  formatoPesos,
  generarCodigo,
  generarReferencia,
  gradoEnLetras,
  hoyColombia,
  type CompraCertificado,
  type MedioPago,
  type TipoCertificado,
} from "@/lib/certificados";
import {
  ANIO_ACTUAL,
  aniosCertificado,
  fdate,
  notasCertificado,
  type DemoState,
  type FichaEstudiante,
  type SesionDemo,
} from "@/lib/demo-portal";
import { toWhatsappUrl } from "@/lib/whatsapp";

type Paso = 1 | 2 | 3 | 4;
const PASOS: [Paso, string][] = [
  [1, "Elegir"],
  [2, "Confirmar datos"],
  [3, "Pagar"],
  [4, "Descargar"],
];

/** El enlace "simular rechazo" solo existe en `npm run dev`. */
const ES_DEV = process.env.NODE_ENV !== "production";
const ESPERA_PAGO_MS = 2000;

type Modal =
  | { fase: "procesando" }
  | { fase: "aprobado"; compra: CompraCertificado }
  | { fase: "rechazado"; compra: CompraCertificado };

export default function Certificados({
  session,
  ficha,
  state,
  precios,
  telefonoSecretaria,
  restringido,
}: {
  session: SesionDemo;
  ficha: FichaEstudiante | undefined;
  state: DemoState;
  precios: Record<TipoCertificado, number>;
  telefonoSecretaria: string;
  restringido: boolean;
}) {
  const [pasoActual, setPaso] = useState<Paso>(1);
  const [seleccion, setSeleccion] = useState("");
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const [medio, setMedio] = useState<MedioPago>("pse");
  const [modal, setModal] = useState<Modal | null>(null);
  const [vista, setVista] = useState<CompraCertificado | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const arriba = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!ficha) {
    return (
      <>
        <PageTop title="Certificados" sub="Compra y descarga tus certificados en línea." />
        <Card>
          <Empty>Tu registro aún no tiene los datos para certificados. Escríbenos a secretaría.</Empty>
        </Card>
      </>
    );
  }

  const nombre = ficha.nombreCompleto.toLocaleUpperCase("es-CO");
  const grado = session.grado ?? "";
  const anios = aniosCertificado(ficha);
  const gradoDe = (a: number) => anios.find((x) => x.anio === a)?.gradoNumero ?? ficha.gradoNumero;
  const compras = state.compras.filter((c) => c.estudiante === nombre);
  const catalogo = state.catalogoCertificados ?? catalogoCertificados(precios);
  const elegido = catalogo.find((c) => c.id === seleccion && (c.tipo !== "pazysalvo" || ficha.alDiaEnPagos));
  const tipo = elegido?.tipo;
  const paso = pasoActual === 4 || elegido ? pasoActual : 1;

  /** Campos variables de la hoja para un tipo, año, código y fecha. */
  const datos = (t: TipoCertificado, a: number, codigo?: string, fecha?: string): DatosCertificado => {
    const notas = t === "notas" ? notasCertificado(state, grado, session.estudianteId ?? "", ficha, a) : null;
    return {
      nombre,
      tipoDocumento: ficha.tipoDocumento,
      numeroDocumento: ficha.numeroDocumento,
      lugarExpedicion: ficha.lugarExpedicion,
      gradoNumero: t === "notas" ? gradoDe(a) : ficha.gradoNumero,
      anioCursado: a,
      filasNotas: notas?.filas,
      comportamiento: notas?.comportamiento,
      codigo,
      fecha,
    };
  };

  const ir = (p: Paso) => {
    setPaso(p);
    arriba.current?.scrollIntoView({ block: "start" });
  };

  const reiniciar = () => {
    setVista(null);
    setSeleccion("");
    setAnio(ANIO_ACTUAL);
    setMedio("pse");
    ir(1);
  };

  function pagar(rechazar: boolean) {
    if (!elegido || !ficha || restringido) return;
    /*
     * TODO (integración real con la pasarela (Webcheckout), por definir con el banco):
     * 1. Una Server Action crea la CompraCertificado "Pendiente" con referencia única y el valor
     *    leído en el servidor (nunca el que manda el navegador), y firma la solicitud como lo pida
     *    la pasarela.
     * 2. Se abre el Webcheckout de la pasarela con esa referencia y la URL de respuesta de vuelta
     *    a este paso.
     * 3. Un route handler (/api/pagos/confirmacion) recibe la confirmación de la pasarela, valida
     *    su firma y marca la compra "Pagado" o "Rechazado".
     * 4. El certificado y su código de verificación solo se generan cuando el webhook confirma
     *    el pago; aquí el navegador solo consulta el estado de la compra.
     */
    window.clearTimeout(timer.current);
    setModal({ fase: "procesando" });
    const t = elegido.tipo;
    const a = t === "notas" ? anio : ANIO_ACTUAL;
    const gradoNumero = t === "notas" ? gradoDe(a) : ficha.gradoNumero;
    timer.current = window.setTimeout(() => {
      const fecha = hoyColombia();
      const compra: CompraCertificado = {
        id: Date.now(),
        tipo: t,
        titulo: elegido.titulo,
        texto: elegido.texto,
        documento: elegido.documento,
        estudiante: nombre,
        referencia: generarReferencia(),
        valor: elegido.precio,
        estado: rechazar ? "Rechazado" : "Pagado",
        medio,
        fecha,
        codigo: rechazar ? "" : generarCodigo(Number(fecha.slice(0, 4))),
        gradoNumero,
        anioCursado: a,
      };
      updateDemo((s) => ({ ...s, compras: [...s.compras, compra] }));
      setModal({ fase: rechazar ? "rechazado" : "aprobado", compra });
    }, ESPERA_PAGO_MS);
  }

  const verCompra = (c: CompraCertificado) => {
    if (restringido && c.tipo === "notas") return;
    setModal(null);
    setVista(c);
    ir(4);
  };

  const whatsapp = toWhatsappUrl(
    telefonoSecretaria,
    `Hola, soy ${ficha.nombreCompleto} de ${grado}. Antes de pagar un certificado necesito corregir un dato de mi registro: `,
  );

  return (
    <>
      <div ref={arriba} className="scroll-mt-20" />
      <PageTop title="Certificados" sub="Compra en línea y descarga al instante, con firma de rectoría y código de verificación." />

      {(!restringido || paso === 4) && <Card>
        <Pasos actual={paso} />

        {paso === 1 && (
          <>
            <CardTitle>¿Qué certificado necesitas?</CardTitle>
            <Hint>Todos se pagan en línea y se descargan en PDF apenas se aprueba el pago.</Hint>
            <div
              role="radiogroup"
              aria-label="Certificado"
              className="grid gap-3 mb-4 [grid-template-columns:repeat(auto-fit,minmax(210px,1fr))]"
            >
              {!catalogo.length && <Empty>Por el momento no hay certificados disponibles.</Empty>}
              {catalogo.map((c) => {
                const bloqueado = c.tipo === "pazysalvo" && !ficha.alDiaEnPagos;
                const on = c.id === elegido?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={bloqueado}
                    onClick={() => setSeleccion(c.id)}
                    className={`text-left grid content-start gap-1.5 rounded-[14px] p-4 border-[1.5px] min-h-[44px] focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2 ${
                      bloqueado
                        ? "border-border bg-panel cursor-not-allowed opacity-75"
                        : on
                          ? "border-gold bg-yellow-pale shadow-[0_0_0_3px_rgba(240,180,41,0.25)] cursor-pointer"
                          : "border-border bg-white cursor-pointer hover:border-gold"
                    }`}
                  >
                    <b className="font-display text-[15px]">{c.titulo}</b>
                    <span className="text-[13px] text-muted">{c.para}</span>
                    {bloqueado ? (
                      <span className="text-[13px] font-semibold text-[#9a4a12] mt-1">
                        Tienes pagos pendientes con el colegio
                      </span>
                    ) : (
                      <span className="font-display text-lg font-extrabold mt-1 tabular-nums">
                        {formatoPesos(c.precio)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <Btn variant="gold" disabled={!tipo} className="disabled:opacity-50 disabled:cursor-not-allowed" onClick={() => ir(2)}>
                Continuar
              </Btn>
            </div>
          </>
        )}

        {paso === 2 && tipo && elegido && (
          <>
            <CardTitle>Confirma tus datos</CardTitle>
            <Hint>{elegido.documento ? "Revisa tus datos antes de continuar con la compra." : `Así van a salir en tu ${elegido.titulo.toLowerCase()}. Vienen del registro del colegio.`}</Hint>
            <dl className="grid sm:grid-cols-2 gap-3 mb-4">
              <Dato label="Nombre completo">{nombre}</Dato>
              <Dato label="Documento">
                {ficha.tipoDocumento} {formatoDocumento(ficha.numeroDocumento)}
              </Dato>
              <Dato label="Lugar de expedición">{ficha.lugarExpedicion}</Dato>
              <Dato label="Grado">{gradoEnLetras(tipo === "notas" ? gradoDe(anio) : ficha.gradoNumero)}</Dato>
            </dl>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl bg-yellow-pale border border-[#f3dca6] px-4 py-3 mb-4 text-[14px]">
              <span>¿Algún dato está mal? Escríbenos antes de pagar.</span>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-gold underline underline-offset-2"
              >
                Escribir a secretaría por WhatsApp ↗
              </a>
            </div>

            {tipo === "notas" && (
              <div className="max-w-[280px]">
                <Field label="Año que necesitas">
                  <select className={inputClass} value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
                    {anios.map((a) => (
                      <option key={a.anio} value={a.anio}>
                        {a.anio} · {gradoEnLetras(a.gradoNumero)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            )}

            {elegido.documento ? (
              <p className="mb-5 text-sm text-muted">El PDF adjuntado por rectoría estará disponible después del pago.</p>
            ) : (
              <>
                <p className="text-[13px] font-semibold text-ink-soft mb-2">Vista previa</p>
                <HojaEscalada className="max-w-[330px] mb-5 sm:mx-0">
                  <Certificado tipo={tipo} titulo={elegido.titulo} texto={elegido.texto} datos={datos(tipo, anio)} vistaPrevia />
                </HojaEscalada>
              </>
            )}

            <div className="flex justify-between gap-2.5 flex-wrap">
              <Btn variant="ghost" onClick={() => ir(1)}>
                Atrás
              </Btn>
              <Btn variant="gold" onClick={() => ir(3)}>
                Continuar al pago
              </Btn>
            </div>
          </>
        )}

        {paso === 3 && tipo && elegido && (
          <>
            <CardTitle>Pagar</CardTitle>
            <Hint>Revisa el resumen y elige cómo quieres pagar.</Hint>
            <div className="rounded-[14px] border border-border overflow-hidden mb-5 text-[14.5px]">
              <Fila label="Certificado">
                {elegido.titulo}
                {tipo === "notas" ? ` · ${anio}` : ""}
              </Fila>
              <Fila label="Valor">{formatoPesos(elegido.precio)}</Fila>
              <Fila label="Total" fuerte>
                {formatoPesos(elegido.precio)}
              </Fila>
            </div>

            <p className="text-[13px] font-semibold text-ink-soft mb-2">Medio de pago</p>
            <div
              role="radiogroup"
              aria-label="Medio de pago"
              className="grid gap-2.5 mb-3 [grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]"
            >
              {MEDIOS_PAGO.map((m) => {
                const on = m.id === medio;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMedio(m.id)}
                    className={`text-left flex gap-3 items-start rounded-[14px] p-3.5 border-[1.5px] cursor-pointer min-h-[44px] focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2 ${
                      on ? "border-gold bg-yellow-pale" : "border-border bg-white hover:border-gold"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-[18px] h-[18px] flex-none rounded-full border-2 ${
                        on ? "border-gold bg-[radial-gradient(circle,var(--color-gold)_45%,transparent_50%)]" : "border-border"
                      }`}
                    />
                    <span className="grid gap-0.5">
                      <b className="font-display text-[14.5px]">{m.nombre}</b>
                      <span className="text-[12.5px] text-muted">{m.detalle}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="flex items-center gap-1.5 text-[13px] text-muted mb-5">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              Pago seguro en línea
            </p>

            <div className="flex justify-between gap-2.5 flex-wrap items-center">
              <Btn variant="ghost" onClick={() => ir(2)}>
                Atrás
              </Btn>
              <div className="flex items-center gap-3 flex-wrap justify-end">
                {ES_DEV && (
                  <button
                    type="button"
                    onClick={() => pagar(true)}
                    className="text-[12.5px] text-faint underline underline-offset-2 cursor-pointer min-h-[44px]"
                    title="Solo en desarrollo"
                  >
                    simular rechazo
                  </button>
                )}
                <Btn variant="gold" onClick={() => pagar(false)}>
                  Pagar {formatoPesos(elegido.precio)}
                </Btn>
              </div>
            </div>
          </>
        )}

        {paso === 4 && vista && (
          <>
            <CardTitle>{vista.titulo ?? TITULO_CERTIFICADO[vista.tipo]}</CardTitle>
            <Hint>
              Expedido el {fdate(vista.fecha)} · Código de verificación <b className="text-ink">{vista.codigo}</b>
            </Hint>
            <div className="flex gap-2.5 flex-wrap mb-5">
              {vista.documento ? (
                <div className="min-w-0 self-center [overflow-wrap:anywhere]">
                  <DescargarArchivo id={vista.documento.id} nombre={vista.documento.nombre} />
                </div>
              ) : (
                <Btn variant="gold" onClick={() => window.print()}>Descargar PDF</Btn>
              )}
              <Btn variant="ghost" onClick={reiniciar}>
                Volver a mis certificados
              </Btn>
            </div>
            {!vista.documento && (
              <>
                <p className="text-[12.5px] text-faint mb-4">
                  En la ventana de impresión elige “Guardar como PDF”.
                </p>
                <HojaEscalada>
                  <Certificado tipo={vista.tipo} titulo={vista.titulo} texto={vista.texto} datos={datos(vista.tipo, vista.anioCursado, vista.codigo, vista.fecha)} />
                </HojaEscalada>
                <HojaParaImprimir>
                  <Certificado tipo={vista.tipo} titulo={vista.titulo} texto={vista.texto} datos={datos(vista.tipo, vista.anioCursado, vista.codigo, vista.fecha)} />
                </HojaParaImprimir>
              </>
            )}
          </>
        )}
      </Card>}

      <Card>
        <CardTitle>Mis certificados</CardTitle>
        <div className="mt-3">
          {compras.length ? (
            <div className="flex flex-col gap-3">
              {[...compras].reverse().map((c) => (
                <div key={c.id} className="border border-border rounded-[14px] p-4 bg-white grid gap-2">
                  <div className="flex justify-between gap-2.5 flex-wrap items-start">
                    <h3 className="font-display text-base font-semibold leading-[1.3]">
                      {c.titulo ?? TITULO_CERTIFICADO[c.tipo]}
                      {c.tipo === "notas" ? ` · ${c.anioCursado}` : ""}
                    </h3>
                    <Chip tone={c.estado === "Pagado" ? "ok" : "warn"}>{c.estado}</Chip>
                  </div>
                  <div className="text-[13px] text-muted [overflow-wrap:anywhere]">
                    {fdate(c.fecha)} · Ref. {c.referencia} · {formatoPesos(c.valor)} · {NOMBRE_MEDIO[c.medio]}
                    {c.codigo ? ` · ${c.codigo}` : ""}
                  </div>
                  {c.estado === "Pagado" && (!restringido || c.tipo !== "notas") && (
                    <div className="border-t border-dashed border-border pt-2.5">
                      <Btn small onClick={() => verCompra(c)}>
                        Descargar
                      </Btn>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Empty>Aún no has comprado certificados.</Empty>
          )}
        </div>
      </Card>

      {modal && (
        <ModalPago
          modal={modal}
          onCerrar={() => setModal(null)}
          onVer={verCompra}
          onCambiarMedio={() => setModal(null)}
          onReintentar={() => pagar(false)}
        />
      )}
    </>
  );
}

function Pasos({ actual }: { actual: Paso }) {
  return (
    <ol aria-label="Pasos" className="relative flex gap-1.5 sm:gap-2 mb-6 overflow-x-auto pb-1">
      {PASOS.map(([n, label]) => {
        const hecho = n < actual;
        const on = n === actual;
        return (
          <li
            key={n}
            aria-current={on ? "step" : undefined}
            className={`${on ? "flex-[2.2]" : "flex-1"} sm:flex-1 min-w-0 grid gap-1.5 text-[12.5px] sm:text-[13.5px]`}
          >
            <span className={`h-1.5 rounded-full ${hecho || on ? "bg-yellow" : "bg-panel"}`} />
            <span className={`flex items-center gap-1.5 ${on ? "font-bold text-ink" : hecho ? "text-ink-soft" : "text-faint"}`}>
              <span
                className={`inline-grid place-items-center w-[22px] h-[22px] flex-none rounded-full text-[11.5px] font-bold ${
                  on ? "bg-ink text-yellow" : hecho ? "bg-yellow text-ink" : "bg-panel text-faint"
                }`}
              >
                {hecho ? "✓" : n}
              </span>
              <span className={`leading-tight ${on ? "" : "max-sm:sr-only"}`}>{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-panel px-3.5 py-2.5">
      <dt className="text-[12px] font-semibold text-muted">{label}</dt>
      <dd className="font-semibold text-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function Fila({ label, fuerte = false, children }: { label: string; fuerte?: boolean; children: ReactNode }) {
  return (
    <div
      className={`flex justify-between gap-3 px-4 py-3 border-b border-border last:border-b-0 ${
        fuerte ? "bg-panel font-display font-extrabold text-[16px]" : ""
      }`}
    >
      <span className={fuerte ? "" : "text-muted"}>{label}</span>
      <span className="text-right tabular-nums">{children}</span>
    </div>
  );
}

function ModalPago({
  modal,
  onCerrar,
  onVer,
  onCambiarMedio,
  onReintentar,
}: {
  modal: Modal;
  onCerrar: () => void;
  onVer: (c: CompraCertificado) => void;
  onCambiarMedio: () => void;
  onReintentar: () => void;
}) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    caja.current?.focus();
  }, [modal.fase]);

  useEffect(() => {
    if (modal.fase === "procesando") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal.fase, onCerrar]);

  // Portal a <body>: el panel animado (.lz-panel) crearía un contenedor para el position: fixed.
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-[rgba(33,31,27,0.55)] p-4">
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pago-titulo"
        aria-live="polite"
        tabIndex={-1}
        className="w-full max-w-[420px] bg-white rounded-[20px] p-6 text-center shadow-[0_20px_60px_rgba(0,0,0,0.25)] focus:outline-none"
      >
        {modal.fase === "procesando" && (
          <>
            <span
              aria-hidden="true"
              className="block mx-auto mb-4 w-11 h-11 rounded-full border-4 border-panel border-t-yellow animate-spin"
            />
            <h2 id="pago-titulo" className="font-display text-lg font-bold">
              Procesando pago…
            </h2>
            <p className="text-muted text-sm mt-1">No cierres esta ventana.</p>
          </>
        )}

        {modal.fase === "aprobado" && (
          <>
            <span aria-hidden="true" className="mx-auto mb-3 grid place-items-center w-12 h-12 rounded-full bg-[#e3f0dc] text-[#2f5d1f] text-2xl font-bold">
              ✓
            </span>
            <h2 id="pago-titulo" className="font-display text-xl font-extrabold">
              Pago aprobado
            </h2>
            <ResumenPago compra={modal.compra} />
            <Btn variant="gold" className="w-full" onClick={() => onVer(modal.compra)}>
              Ver mi certificado
            </Btn>
          </>
        )}

        {modal.fase === "rechazado" && (
          <>
            <span aria-hidden="true" className="mx-auto mb-3 grid place-items-center w-12 h-12 rounded-full bg-[#fbe1da] text-[#8a2a1b] text-2xl font-bold">
              ✕
            </span>
            <h2 id="pago-titulo" className="font-display text-xl font-extrabold">
              Pago rechazado
            </h2>
            <p className="text-muted text-sm mt-1">
              Tu banco o billetera no aprobó la transacción. No se hizo ningún cobro.
            </p>
            <ResumenPago compra={modal.compra} />
            <div className="grid gap-2">
              <Btn variant="gold" onClick={onReintentar}>
                Intentar de nuevo
              </Btn>
              <Btn variant="ghost" onClick={onCambiarMedio}>
                Cambiar medio de pago
              </Btn>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

function ResumenPago({ compra }: { compra: CompraCertificado }) {
  return (
    <dl className="text-left text-[14px] rounded-xl bg-panel px-4 py-3 my-4 grid gap-1.5">
      {(
        [
          ["Referencia", compra.referencia],
          ["Fecha", fdate(compra.fecha)],
          ["Valor", formatoPesos(compra.valor)],
          ["Medio", NOMBRE_MEDIO[compra.medio]],
        ] as const
      ).map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3">
          <dt className="text-muted">{k}</dt>
          <dd className="font-semibold tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
