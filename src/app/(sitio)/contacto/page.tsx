import type { Metadata } from "next";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Escríbenos, llámanos o visítanos en Puerto Carreño, Vichada. Dirección, teléfono, correo y horario de atención.",
};

export default function ContactoPage() {
  return <Contact />;
}
