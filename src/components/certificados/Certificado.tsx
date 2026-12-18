"use client";

/* eslint-disable @next/next/no-img-element --
   <img> normal a propósito: next/image carga en diferido y la hoja oculta para imprimir
   (.lzc-print-root) tiene que traer el encabezado y la marca de agua ya cargados. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  formatoDocumento,
  gradoEnLetras,
  hoyColombia,
  partesFecha,
  type TipoCertificado,
} from "@/lib/certificados";
import type { FilaNotaCertificado } from "@/lib/demo-portal";
import "./certificado.css";

/** Campos variables del boceto (los que van en amarillo con data-f en certificados.html). */
export interface DatosCertificado {
  /** Nombre completo; se imprime en MAYÚSCULAS. */
  nombre: string;
  tipoDocumento: string;
  /** Con o sin puntos: se formatea con puntos de miles. */
  numeroDocumento: string;
  lugarExpedicion: string;
  /** 0 = transición … 9 = noveno. */
  gradoNumero: number;
  /** Año que cursó (solo certificado de notas). */
  anioCursado: number;
  /** Solo certificado de notas. */
  filasNotas?: FilaNotaCertificado[];
  comportamiento?: string;
  /** Código de verificación LT-AAAA-NNNNNN. Sin código no se muestra. */
  codigo?: string;
  /** Fecha de expedición (AAAA-MM-DD). Por defecto, hoy. */
  fecha?: string;
}

const TITULOS: Record<TipoCertificado, string> = {
  notas: "CERTIFICADO DE NOTAS",
  estudio: "CERTIFICADO DE ESTUDIO",
  pazysalvo: "PAZ Y SALVO",
  conducta: "CERTIFICADO DE BUENA CONDUCTA",
};

/** Hoja A4 del certificado, idéntica al boceto. Solo cambian los campos variables. */
export default function Certificado({
  tipo,
  titulo,
  texto,
  datos,
  vistaPrevia = false,
}: {
  tipo: TipoCertificado;
  titulo?: string;
  texto?: string;
  datos: DatosCertificado;
  vistaPrevia?: boolean;
}) {
  const { dia, mes, anio } = partesFecha(datos.fecha ?? hoyColombia());
  const grado = gradoEnLetras(datos.gradoNumero);

  const identificado = (
    <>
      Que el estudiante <b>{datos.nombre.toLocaleUpperCase("es-CO")}</b> identificado (a) con {datos.tipoDocumento}{" "}
      número {formatoDocumento(datos.numeroDocumento)} expedido en {datos.lugarExpedicion},{" "}
    </>
  );

  return (
    <section className="lzc-hoja" data-tipo={tipo}>
      <img className="lzc-marca" src="/images/certificados/escudo-certificado.png" alt="" />
      <div className="lzc-enc">
        <img className="lzc-gob" src="/images/certificados/gobernacion-vichada.png" alt="Gobernación del Vichada" />
        <div className="lzc-txt">
          <div className="lzc-rep">REPÚBLICA DE COLOMBIA</div>
          DEPARTAMENTO DE VICHADA
          <br />
          MUNICIPIO DE PUERTO CARREÑO
          <br />
          <b>INSTITUCIÓN EDUCATIVA LAZARILLO DE TORMES</b>
          <br />
          APROBADO MEDIANTE RESOLUCIÓN No. 1420 DEL 25 DE NOVIEMBRE DE 2025
          <br />
          <b>CODIGO DANE</b>: 399001800001 - <b>NIT</b>: 1127384449-2
        </div>
        <img className="lzc-esc" src="/images/certificados/escudo-certificado.png" alt="Escudo del colegio" />
      </div>

      <h1>{titulo?.toLocaleUpperCase("es-CO") ?? TITULOS[tipo]}</h1>
      <h2>
        LA SUSCRITA RECTORA DE LA INSTITUCIÓN EDUCATIVA
        <br />
        LAZARILLO DE TORMES
      </h2>
      <h3>CERTIFICA:</h3>

      {tipo === "notas" && (
        <>
          <p>
            {identificado}cursó y aprobó el grado {grado} en el año {datos.anioCursado} y obtuvo los siguientes
            resultados:
          </p>
          <table>
            <thead>
              <tr>
                <th>ASIGNATURA</th>
                <th>I.H</th>
                <th>NOTA DEFINITIVA</th>
                <th>EQUIVALENTE DE DESEMPEÑO</th>
              </tr>
            </thead>
            <tbody>
              {(datos.filasNotas ?? []).map((f) => (
                <tr key={f.asignatura}>
                  <td>{f.asignatura}</td>
                  <td>{f.ih}</td>
                  <td>{f.nota}</td>
                  <td>{f.desempeno}</td>
                </tr>
              ))}
              <tr>
                <td>COMPORTAMIENTO</td>
                <td></td>
                <td></td>
                <td>{datos.comportamiento}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Esta certificación se expide a solicitud del interesado, en Puerto Carreño a los {dia} días del mes de{" "}
            {mes} del {anio}.
          </p>
        </>
      )}

      {texto && <p className="whitespace-pre-line">{tipo !== "notas" && identificado}{texto}</p>}
      {!texto && tipo === "estudio" && <p>{identificado}cursó el grado {grado} en esta Institución Educativa.</p>}
      {!texto && tipo === "pazysalvo" && (
        <p>{identificado}se encuentra paz y salvo por todo concepto en esta Institución educativa.</p>
      )}
      {!texto && tipo === "conducta" && (
        <p>
          {identificado}cumplió con todas las normas estipuladas en el Manual de convivencia, su comportamiento y
          conducta fue sobresaliente en esta Institución Educativa.
        </p>
      )}

      {tipo !== "notas" && (
        <p>
          Esta certificación se expide a solicitud del interesado, en Puerto Carreño a los {dia} días del mes de{" "}
          {mes} de {anio}.
        </p>
      )}

      <p>Atentamente,</p>
      <div className="lzc-firma">
        <div className="lzc-linea" />
        <b>MAIRA ALEJANDRA LASSO CRUZ</b>Rectora
      </div>

      {datos.codigo && <div className="lzc-codigo">Código de verificación: {datos.codigo}</div>}
      <div className="lzc-pie">
        Dirección: Carrera 8 No. 23 - 57 Barrio Arturo Bueno Puerto Carreño
        <br />
        Tel: 3118005429 Email:{" "}
        <a href="mailto:lazarillodetormesschool@gmail.com">lazarillodetormesschool@gmail.com</a>
      </div>

      {vistaPrevia && (
        <div className="lzc-vista" aria-hidden="true">
          <span>VISTA PREVIA</span>
        </div>
      )}
    </section>
  );
}

/** 210 × 297 mm a 96 ppp. */
const HOJA_W = (210 * 96) / 25.4;
const HOJA_H = (297 * 96) / 25.4;

/** Muestra la hoja A4 reducida para que quepa en el ancho disponible (nunca la agranda). */
export function HojaEscalada({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setAncho(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const escala = ancho ? Math.min(1, ancho / HOJA_W) : 0;
  return (
    <div ref={ref} className={`w-full ${className}`}>
      <div
        className="mx-auto overflow-hidden rounded-[4px] shadow-[0_6px_24px_rgba(0,0,0,0.15)]"
        style={{ width: HOJA_W * escala, height: HOJA_H * escala, visibility: escala ? "visible" : "hidden" }}
      >
        <div style={{ width: HOJA_W, transform: `scale(${escala})`, transformOrigin: "top left" }}>{children}</div>
      </div>
    </div>
  );
}

/**
 * Copia de la hoja colgada directo de <body>: en pantalla no se ve y al imprimir es lo único
 * que sale (ver @media print en certificado.css). Así "Descargar PDF" es solo window.print().
 */
export function HojaParaImprimir({ children }: { children: ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className="lzc-print-root">{children}</div>, document.body);
}
