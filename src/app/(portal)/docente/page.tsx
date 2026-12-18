import type { Metadata } from "next";
import TeacherPortal from "@/components/portal/TeacherPortal";

export const metadata: Metadata = {
  title: "Portal docente",
  description: "Subir notas y publicar material y tareas para los estudiantes.",
  robots: { index: false },
};

export default function DocentePage() {
  return <TeacherPortal />;
}
