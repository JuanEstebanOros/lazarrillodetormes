import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import ExploreCards from "@/components/ExploreCards";

export const metadata: Metadata = {
  title: { absolute: "Institución Educativa Lazarillo de Tormes | Puerto Carreño, Vichada" },
  description:
    "Institución educativa privada en Puerto Carreño, Vichada. Educamos con amor, formamos en valores y sembramos autonomía desde preescolar hasta noveno grado.",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <ExploreCards />
    </>
  );
}
