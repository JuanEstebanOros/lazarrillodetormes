import type { CalendarioEscolar, TramoEscolar } from "./demo-portal";

const DIA = 86_400_000;
const iso = (fecha: Date) => fecha.toISOString().slice(0, 10);
const mover = (fecha: Date, dias: number) => new Date(fecha.getTime() + dias * DIA);
const alLunes = (fecha: Date) => mover(fecha, (8 - fecha.getUTCDay()) % 7);

// Algoritmo gregoriano de Meeus para el Domingo de Pascua.
function pascua(anio: number) {
  const a = anio % 19;
  const siglo = Math.floor(anio / 100);
  const resto = anio % 100;
  const bisiestos = Math.floor(siglo / 4);
  const ajuste = Math.floor((siglo + 8) / 25);
  const luna = (19 * a + siglo - bisiestos - Math.floor((siglo - ajuste + 1) / 3) + 15) % 30;
  const dia = (32 + 2 * (siglo % 4) + 2 * Math.floor(resto / 4) - luna - (resto % 4)) % 7;
  const correccion = Math.floor((a + 11 * luna + 22 * dia) / 451);
  const total = luna + dia - 7 * correccion + 114;
  return new Date(Date.UTC(anio, Math.floor(total / 31) - 1, (total % 31) + 1));
}

export function festivosColombia(anio: number): Set<string> {
  // Ley 51 de 1983 y Ley 2578 de 2026. Chiquinquirá se traslada según la Circular 23 de 2026 de MinTIC.
  const fijos = ["01-01", "05-01", "07-20", "08-07", "12-08", "12-25"];
  const trasladables = ["01-06", "03-19", "06-29", "08-15", "10-12", "11-01", "11-11"];
  if (anio >= 2026) trasladables.push("07-09");
  const domingo = pascua(anio);
  return new Set([
    ...fijos.map((fecha) => `${anio}-${fecha}`),
    ...trasladables.map((fecha) => iso(alLunes(new Date(`${anio}-${fecha}T00:00:00Z`)))),
    ...[-3, -2].map((dias) => iso(mover(domingo, dias))),
    ...[39, 60, 68].map((dias) => iso(alLunes(mover(domingo, dias)))),
  ]);
}

const desdeISO = (fecha: string) => new Date(`${fecha}T00:00:00Z`);
export const moverFecha = (fecha: string, dias: number) => iso(mover(desdeISO(fecha), dias));
export const diasEntre = (inicio: string, fin: string) => (desdeISO(fin).getTime() - desdeISO(inicio).getTime()) / DIA;
export const esLunes = (fecha: string) => desdeISO(fecha).getUTCDay() === 1;
export const dentroDe = (fecha: string, rango: TramoEscolar) => rango.inicio <= fecha && fecha <= rango.fin;
export const seCruzan = (a: TramoEscolar, b: TramoEscolar) => a.inicio <= b.fin && b.inicio <= a.fin;

export type SemanaPlan = { lunes: string; fin: string; abre: string; motivo?: "Festivo" | "Receso" };

export function semanasPlanes(calendario?: CalendarioEscolar, anteriores: TramoEscolar[] = []): SemanaPlan[] {
  const festivos = new Map<number, Set<string>>();
  const semanas = new Map<string, SemanaPlan>();
  for (const tramo of calendario ? [calendario] : anteriores) {
    for (let lunes = iso(alLunes(desdeISO(tramo.inicio))); lunes <= tramo.fin; lunes = moverFecha(lunes, 7)) {
      const anio = Number(lunes.slice(0, 4));
      if (!festivos.has(anio)) festivos.set(anio, festivosColombia(anio));
      const fin = moverFecha(lunes, 6);
      const abre = [moverFecha(lunes, -7), tramo.inicio].sort()[1];
      const motivo = calendario?.recesos.some((r) => dentroDe(lunes, r)) ? "Receso"
        : festivos.get(anio)?.has(lunes) ? "Festivo"
        : undefined;
      semanas.set(lunes, { lunes, fin, abre, motivo });
    }
  }
  return [...semanas.values()].sort((a, b) => a.lunes.localeCompare(b.lunes));
}

export function estadoSemana(semana: SemanaPlan, ahora: Date): "Próxima" | "Abierta" | "Cerrada" | "Festivo" | "Receso" {
  if (semana.motivo) return semana.motivo;
  const tiempo = ahora.getTime();
  if (tiempo < Date.parse(`${semana.abre}T00:00:00-05:00`)) return "Próxima";
  if (tiempo > Date.parse(`${semana.lunes}T07:00:00-05:00`)) return "Cerrada";
  return "Abierta";
}
