import type { Metadata } from "next";
import Image from "next/image";
import LoginPanel from "@/components/portal/LoginPanel";
import { motto, portada } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Plataforma de estudiantes y docentes de la Institución Educativa Lazarillo de Tormes.",
  robots: { index: false },
};

export default function IngresarPage() {
  return (
    <div className="grid min-h-[calc(100svh-110px)] md:grid-cols-[minmax(0,55fr)_minmax(0,45fr)]">
      <section aria-label="Institución Educativa Lazarillo de Tormes" className="relative isolate flex min-h-[20rem] flex-col justify-between gap-14 overflow-hidden bg-[#34554a] px-5 py-6 text-white sm:px-9 md:min-h-[37rem] lg:px-[clamp(2.5rem,5vw,5rem)] lg:py-10">
        <Image src="/images/galeria-14.jpg" alt="" fill sizes="(min-width: 768px) 55vw, 100vw" className="-z-20 object-cover object-center" preload />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(23,37,30,.8),transparent_42%,rgba(23,37,30,.92))]" />
        <div className="flex items-center gap-3">
          <Image src="/images/escudo-circular.png" alt="" width={64} height={64} className="size-12 shrink-0 lg:size-16" />
          <p className="font-display text-xl leading-tight sm:text-2xl">
            Institución Educativa <span className="block text-[#ffd66e]">Lazarillo de Tormes</span>
          </p>
        </div>
        <div>
          <p className="font-display max-w-[18ch] text-[clamp(1.75rem,3.5vw,4rem)] leading-tight">{motto}.</p>
          <p className="mt-2 hidden max-w-lg text-sm text-[#fff5e2] sm:block sm:text-base">{portada.lema}</p>
        </div>
      </section>
      <div className="grid min-w-0 place-items-center bg-[#f8f4eb] px-5 py-9 sm:p-10 lg:px-[clamp(2rem,5vw,5rem)]">
        <LoginPanel showDemoAccounts={process.env.NODE_ENV !== "production"} />
      </div>
    </div>
  );
}
