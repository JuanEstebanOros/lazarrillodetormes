/* eslint-disable @next/next/no-img-element -- ver Hoja.tsx */
import { Hoja, IMG } from "./Hoja";
import { fechaCorta } from "@/lib/boletines/datos";

export interface DatosObservador {
  anio: number;
  estudiante: string;
  entradas: { fecha: string; observacion: string; compromisos: string }[];
}

/** Filas que caben en la primera hoja; las que falten salen vacías para escribir y firmar a mano. */
const FILAS_HOJA = 8;

/** Observador del estudiante, idéntico a la plantilla del colegio. */
export default function Observador({ anio, estudiante, entradas }: DatosObservador) {
  const vacias = Math.max(0, FILAS_HOJA - entradas.length);
  return (
    <Hoja className="obsv">
      <img className="ninos" src={`${IMG}/ninos-primaria.png`} alt="" />
      <table className="ob">
        <tbody>
          <tr>
            <td className="tit" colSpan={5}>
              OBSERVADOR DEL ESTUDIANTE {anio}
            </td>
          </tr>
          <tr>
            <td className="nom" colSpan={5}>
              NOMBRE DEL ESTUDIANTE: {estudiante.toLocaleUpperCase("es-CO")}
            </td>
          </tr>
          <tr>
            <th>FECHA</th>
            <th>OBSERVACIÓN</th>
            <th>SUGERENCIAS Y COMPROMISOS</th>
            <th>FIRMA ACUDIENTE</th>
            <th>FIRMA DOCENTE</th>
          </tr>
          {entradas.map((e, i) => (
            <tr key={i}>
              <td className="fecha">{fechaCorta(e.fecha)}</td>
              <td>{e.observacion}</td>
              <td>{e.compromisos}</td>
              <td className="firma" />
              <td className="firma" />
            </tr>
          ))}
          {Array.from({ length: vacias }, (_, i) => (
            <tr key={`v${i}`} className="vacia">
              <td />
              <td />
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
    </Hoja>
  );
}
