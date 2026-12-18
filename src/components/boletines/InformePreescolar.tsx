/* eslint-disable @next/next/no-img-element -- ver Hoja.tsx */
import { Firmas, Hoja, IMG } from "./Hoja";
import { DATOS, PERIODO_PALABRA, type NumPeriodo } from "@/lib/boletines/datos";

export interface DatosInformePreescolar {
  periodo: NumPeriodo;
  estudiante: string;
  fecha: string;
  /** Una descripción por propósito, en el orden de aprendizajes.json. */
  descripciones: string[];
  recomendaciones: string;
}

/** Informe descriptivo de preescolar (Transición), idéntico a la plantilla del colegio. */
export default function InformePreescolar(d: DatosInformePreescolar) {
  const P = DATOS.preescolar;
  return (
    <Hoja className="pre">
      <h1>
        INFORME DESCRIPTIVO
        <br />
        NIVEL PREESCOLAR
      </h1>
      <div className="cab" style={{ marginTop: 0 }}>
        <div className="datos">
          <b>ESTUDIANTE:</b> {d.estudiante.toLocaleUpperCase("es-CO")}
          <br />
          <b>GRADO:</b> TRANSICIÓN
          <br />
          <b>PERIODO:</b> {PERIODO_PALABRA[d.periodo]}
          <br />
          <b>FECHA:</b> {d.fecha}
        </div>
        <img src={`${IMG}/nino-preescolar.png`} alt="" style={{ width: "30mm" }} />
      </div>
      <table className="pro">
        <thead>
          <tr>
            <th>PROPÓSITOS</th>
            <th>DESCRIPCIÓN</th>
          </tr>
        </thead>
        <tbody>
          {P.propositos.map((p, i) => (
            <tr key={i}>
              <td>{p}</td>
              <td>{d.descripciones[i] ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cierre">
        <div className="rec">
          <h2>ACCIONES PARA PROMOVER Y FORTALECER EL DESARROLLO Y APRENDIZAJE DE LOS NIÑOS Y NIÑAS EN CASA</h2>
          <h3>RECOMENDACIONES DEL DOCENTE</h3>
          {d.recomendaciones}
        </div>
        <Firmas docente={P.directorGrupo} cargo="DIRECTORA" />
      </div>
    </Hoja>
  );
}
