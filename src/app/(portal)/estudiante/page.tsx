import type { Metadata } from "next";
import StudentPortal from "@/components/portal/StudentPortal";
import { getSection } from "@/lib/content";
import { getContactInfo } from "@/lib/socials";
import { preciosDesdeContenido } from "@/lib/certificados";

export const metadata: Metadata = {
  title: "Portal estudiante",
  description: "Notas, tareas, material de clase y certificados en línea.",
  robots: { index: false },
};

// Los precios de los certificados se editan en /admin/contenido: se leen en cada visita.
export const dynamic = "force-dynamic";

export default async function EstudiantePage() {
  const [certificados, contacto] = await Promise.all([getSection("certificados"), getSection("contacto")]);
  return (
    <StudentPortal
      precios={preciosDesdeContenido(certificados)}
      telefonoSecretaria={getContactInfo(contacto).telefono}
    />
  );
}
