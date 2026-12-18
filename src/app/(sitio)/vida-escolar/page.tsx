import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import News from "@/components/News";

export const metadata: Metadata = {
  title: "Vida escolar",
  description: "Momentos Lazarillo y noticias de la Institución Educativa Lazarillo de Tormes.",
};

export default function VidaEscolarPage() {
  return (
    <>
      <Gallery />
      <News />
    </>
  );
}
