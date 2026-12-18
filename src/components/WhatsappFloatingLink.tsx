"use client";

import { usePathname } from "next/navigation";
import { WhatsappIcon } from "./SocialIcons";

/** Rutas donde el botón flotante taparía la acción principal de la página. */
const HIDDEN_ON = ["/ingresar", "/verificar"];

export default function WhatsappFloatingLink({ href }: { href: string }) {
  const pathname = usePathname();
  if (HIDDEN_ON.some((route) => pathname === route || pathname.startsWith(`${route}/`))) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] sm:right-5 sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-[60] flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] hover:shadow-[0_6px_22px_rgba(0,0,0,0.32)] hover:scale-110 transition-all duration-200"
    >
      <WhatsappIcon className="w-6 h-6 sm:w-7 sm:h-7" />
    </a>
  );
}
