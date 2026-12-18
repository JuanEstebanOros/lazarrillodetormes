import { hoyISO } from "@/lib/boletines/datos";
import { ANIO_ACTUAL, type DemoState } from "@/lib/demo-portal";

export const MESES_PENSION = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
].map((nombre, i) => ({ nombre, id: `${ANIO_ACTUAL}-${String(i + 1).padStart(2, "0")}` }));

export const LIMITE_CUOTAS = 2;

export function cuotasVencidas(state: DemoState, estudianteId: string, hoy = hoyISO()) {
  const mesActual = hoy.slice(0, 7);
  return MESES_PENSION.filter(({ id }) => id < mesActual && !state.pensiones?.[id]?.[estudianteId]);
}
