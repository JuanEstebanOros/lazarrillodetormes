import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";
import SchoolSymbols from "@/components/SchoolSymbols";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Historia, misión, visión, origen del nombre y símbolos de la Institución Educativa Lazarillo de Tormes, en Puerto Carreño, Vichada.",
};

export default function NosotrosPage() {
  return (
    <>
      <AboutSection />
      <SchoolSymbols />
    </>
  );
}
