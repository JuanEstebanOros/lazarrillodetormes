import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import GooeyFilter from "@/components/GooeyFilter";
import CrestTransition from "@/components/CrestTransition";
import Toaster from "@/components/Toaster";
import "./globals.css";
import "./rediseno.css";

const bree = localFont({
  src: "./(portal)/fonts/BreeSerif.woff2",
  variable: "--font-bree-serif",
  weight: "400",
  display: "swap",
});

const mulish = localFont({
  src: "./(portal)/fonts/Mulish.woff2",
  variable: "--font-mulish",
  weight: "200 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Institución Educativa Lazarillo de Tormes | Puerto Carreño, Vichada",
    template: "%s · Lazarillo de Tormes",
  },
  description:
    "Institución educativa privada en Puerto Carreño, Vichada. Educamos con amor, formamos en valores y sembramos autonomía desde preescolar hasta noveno grado.",
};

export const viewport: Viewport = {
  themeColor: "#f0b429",
  // La página llega hasta los bordes del iPhone (notch y barra de inicio); cada barra fija
  // respeta env(safe-area-inset-*) para no quedar debajo.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${bree.variable} ${mulish.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <GooeyFilter />
        <CrestTransition>{children}</CrestTransition>
        <Toaster />
      </body>
    </html>
  );
}
