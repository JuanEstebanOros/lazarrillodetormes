import type { Metadata } from "next";
import Admissions from "@/components/Admissions";

export const metadata: Metadata = {
  title: "Admisiones",
  description:
    "Pasos para matricular a tu hijo o hija, documentos requeridos por nivel y uniformes de la Institución Educativa Lazarillo de Tormes.",
};

export default function AdmisionesPage() {
  return <Admissions />;
}
