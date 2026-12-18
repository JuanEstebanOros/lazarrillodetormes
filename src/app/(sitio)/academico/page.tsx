import type { Metadata } from "next";
import EducationalOffer from "@/components/EducationalOffer";
import WhyChooseUs from "@/components/WhyChooseUs";

export const metadata: Metadata = {
  title: "Académico",
  description:
    "Preescolar, básica primaria y básica secundaria con énfasis en inglés y tecnología. Conoce por qué las familias de Puerto Carreño nos eligen.",
};

export default function AcademicoPage() {
  return (
    <>
      <EducationalOffer />
      <WhyChooseUs />
    </>
  );
}
