import type { MetadataRoute } from "next";

/** Permite instalar el sitio como app ("Agregar a pantalla de inicio"). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lazarillo de Tormes",
    short_name: "Lazarillo",
    description: "Institución Educativa Lazarillo de Tormes · Puerto Carreño, Vichada. Sitio y plataforma escolar.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#f0b429",
    background_color: "#fffcf6",
    icons: [
      // Mismo escudo optimizado de app/icon.png (512×512); el navegador lo reduce a 192 cuando lo necesita.
      { src: "/icon.png", sizes: "192x192 512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
