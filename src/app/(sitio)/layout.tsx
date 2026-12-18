import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsappFloatingButton from "@/components/WhatsappFloatingButton";

// Force per-request rendering: Railway's private network to Postgres is only
// reachable at runtime, not during `next build`. Static prerendering would bake
// in whatever the DB-reading components fell back to during that build (see
// their try/catch) and keep serving it until an admin action calls
// revalidatePath — which never happens for rows inserted outside the admin
// panel (e.g. via prisma/seed.ts), so the public pages could go stale forever.
// Set here so it covers every route of the public site (Footer reads the DB too).
export const dynamic = "force-dynamic";

/** Sitio público: encabezado, pie de página y botón de WhatsApp. Los portales no los llevan. */
export default function SitioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="w-full overflow-x-hidden">{children}</main>
      <Footer />
      <WhatsappFloatingButton />
    </>
  );
}
