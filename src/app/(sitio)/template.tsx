import type { ReactNode } from "react";
import ScrollReveal from "@/components/ScrollReveal";

/**
 * Un template se vuelve a montar en cada navegación (a diferencia del layout), así que cada
 * página nueva entra con la animación .lz-view y vuelve a preparar la animación al bajar.
 */
export default function SitioTemplate({ children }: { children: ReactNode }) {
  return <ScrollReveal>{children}</ScrollReveal>;
}
