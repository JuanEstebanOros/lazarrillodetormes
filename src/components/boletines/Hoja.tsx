/* eslint-disable @next/next/no-img-element --
   <img> normal a propósito: next/image carga en diferido y al imprimir las imágenes
   (encabezado, marca de agua, firma) tienen que estar ya cargadas. */
import type { ReactNode } from "react";
import "./boletin.css";

const IMG = "/images/boletines";

function Encabezado() {
  return (
    <div className="enc">
      <img className="gob" src={`${IMG}/gobernacion.png`} alt="Gobierno Departamental del Vichada" />
      <div className="txt">
        <div className="rep">REPÚBLICA DE COLOMBIA</div>
        DEPARTAMENTO DE VICHADA
        <br />
        MUNICIPIO DE PUERTO CARREÑO
        <br />
        <b>INSTITUCIÓN EDUCATIVA LAZARILLO DE TORMES</b>
        <br />
        APROBADO MEDIANTE RESOLUCIÓN No. 1420 DEL 25 DE NOVIEMBRE DE 2025
        <br />
        <b>CODIGO DANE</b>: 399001800001 - <b>NIT:</b> 1127384449-2
      </div>
      <img className="esc" src={`${IMG}/logo-colegio.jpg`} alt="Escudo" />
    </div>
  );
}

function Pie({ global = false }: { global?: boolean }) {
  return (
    <div className={global ? "global pie" : "pie"}>
      Dirección: Carrera 8 No. 23 - 57 Barrio Arturo Bueno Puerto Carreño
      <br />
      Tel: 3118005429 Email: <a href="mailto:lazarillodetormesschool@gmail.com">lazarillodetormesschool@gmail.com</a>
    </div>
  );
}

/**
 * Una hoja A4. El encabezado va en el <thead> y el espacio del pie en el <tfoot> de una tabla,
 * para que el navegador los repita en cada página impresa.
 */
export function Hoja({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`hoja ${className}`}>
      <img className="marca" src={`${IMG}/marca-agua.png`} alt="" />
      <table className="pag">
        <thead>
          <tr>
            <td>
              <Encabezado />
            </td>
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td>
              <div className="pie-espacio" />
            </td>
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td>{children}</td>
          </tr>
        </tbody>
      </table>
      <Pie />
    </section>
  );
}

/**
 * Contenedor de una o varias hojas. Pone una sola vez la marca de agua y el pie "globales",
 * que solo se ven al imprimir y se repiten en cada hoja (position: fixed).
 */
export function Hojas({ children }: { children: ReactNode }) {
  return (
    <div className="lzb">
      <img className="global marca" src={`${IMG}/marca-agua.png`} alt="" />
      <Pie global />
      {children}
    </div>
  );
}

export function Firmas({ docente, cargo = "RECTORA" }: { docente: string; cargo?: string }) {
  return (
    <div className="firmas">
      <div className="f">
        <span>
          {docente}
          <br />
          DOCENTE
        </span>
      </div>
      <div className="f">
        <img src={`${IMG}/firma-rectora.jpg`} alt="" />
        <span>
          MAIRA ALEJANDRA LASSO CRUZ
          <br />
          {cargo}
        </span>
      </div>
    </div>
  );
}

export { IMG };
