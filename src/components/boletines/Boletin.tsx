/* eslint-disable @next/next/no-img-element -- ver Hoja.tsx */
import { Firmas, Hoja, IMG } from "./Hoja";
import {
  PERIODO_PALABRA,
  aprendizajesDe,
  areasDe,
  directorDe,
  f1,
  gradoBoletin,
  letraDesempeno,
  type NumPeriodo,
} from "@/lib/boletines/datos";

export interface DatosBoletin {
  grado: string;
  periodo: NumPeriodo;
  /** Nombre completo; se imprime en mayúsculas. */
  estudiante: string;
  /** Fecha de entrega ya escrita ("28 de noviembre de 2026"). */
  fecha: string;
  /** Nota definitiva de cada área (null o ausente = sin nota: celdas vacías). */
  notas: Record<string, number | null>;
  comportamiento: number | null;
  promedio: number | null;
  puesto: number | null;
  observaciones: string;
}

/** Boletín de 1° a 9°, idéntico a la plantilla del colegio (rediseno/boletines/plantilla-boletin.html). */
export default function Boletin(d: DatosBoletin) {
  const img = Number(d.grado) <= 5 ? `${IMG}/ninos-primaria.png` : `${IMG}/jovenes-bachillerato.jpg`;
  return (
    <Hoja>
      <div className="cab">
        <div>
          <h1>BOLETÍN INFORMATIVO</h1>
          <div className="datos">
            <b>NOMBRE DEL ESTUDIANTE:</b> {d.estudiante.toLocaleUpperCase("es-CO")}
            <br />
            <b>FECHA:</b> {d.fecha}
            <br />
            <b>PERIODO:</b> {PERIODO_PALABRA[d.periodo]}
            <br />
            <b>GRADO:</b> {gradoBoletin(d.grado)}
          </div>
        </div>
        <img src={img} alt="" />
      </div>
      <table className="bol">
        <thead>
          <tr>
            <th>ÁREA</th>
            <th>APRENDIZAJES</th>
            <th>I.H</th>
            <th>DESEMPEÑO</th>
            <th>EVALUACIÓN CUANTITATIVA</th>
          </tr>
        </thead>
        <tbody>
          {areasDe(d.grado).map((a) => {
            const n = d.notas[a.area] ?? null;
            return (
              <tr key={a.area}>
                <td className="area">{a.area}</td>
                <td>
                  <ul>
                    {aprendizajesDe(a, d.periodo).map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </td>
                <td className="ih">{a.ih ?? ""}</td>
                <td className="des">{letraDesempeno(n)}</td>
                <td className="num">{f1(n)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="cierre">
        <div className="leyenda">Desempeño superior (4.6-5.0) Desempeño Alto (4.0-4.5) Desempeño Básico (3.0-3.9)</div>
        <div className="resumen">
          COMPORTAMIENTO: {letraDesempeno(d.comportamiento)} ( {f1(d.comportamiento)} ) &nbsp; PROMEDIO: {f1(d.promedio)}{" "}
          &nbsp; PUESTO: {d.puesto ?? ""}
        </div>
        <div className="obs">
          <span className="t">OBSERVACIONES:</span>
          <div className="lineas">{d.observaciones}</div>
          <div className="lineas" />
        </div>
        <Firmas docente={directorDe(d.grado)} />
      </div>
    </Hoja>
  );
}
