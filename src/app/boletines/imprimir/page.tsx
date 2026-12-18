import type { Metadata } from "next";
import ImpresionBoletines from "@/components/boletines/ImpresionBoletines";
import type { NumPeriodo } from "@/lib/boletines/datos";

export const metadata: Metadata = {
  title: "Imprimir boletín",
  robots: { index: false },
};

const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * Vista previa e impresión de boletines, informes de preescolar y observadores.
 * /boletines/imprimir?grado=1&periodo=1&estudiante=1-3 · &todos=1 · &tipo=observador
 * Fuera del layout del sitio: solo va la hoja, sin el menú ni el pie.
 */
export default async function ImprimirPage({ searchParams }: PageProps<"/boletines/imprimir">) {
  const q = await searchParams;
  const periodo = Number(uno(q.periodo));
  return (
    <ImpresionBoletines
      tipo={uno(q.tipo) === "observador" ? "observador" : "boletin"}
      grado={uno(q.grado)}
      periodo={([1, 2, 3, 4].includes(periodo) ? periodo : 1) as NumPeriodo}
      estudiante={uno(q.estudiante)}
      todos={uno(q.todos) === "1"}
    />
  );
}
