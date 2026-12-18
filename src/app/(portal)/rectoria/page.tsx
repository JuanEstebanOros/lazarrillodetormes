import type { Metadata } from "next";
import RectoriaPortal from "@/components/portal/RectoriaPortal";
import { preciosDesdeContenido } from "@/lib/certificados";
import { getSection } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portal de rectoría",
  description: "Seguimiento de notas, boletines y observador de todos los grados.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function RectoriaPage() {
  const certificados = await getSection("certificados");
  return <RectoriaPortal precios={preciosDesdeContenido(certificados)} />;
}
