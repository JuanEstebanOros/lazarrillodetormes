import Image from "next/image";
import SectionHeading from "./SectionHeading";
import { cifras as defaultCifras } from "@/lib/site-data";
import { getSection, pick } from "@/lib/content";

/**
 * Separa el número inicial del resto ("8 años" → 8 + " años") para que ScrollReveal lo
 * haga contar desde 0. Si el texto no empieza con un número, se muestra tal cual.
 */
function CifraNum({ value }: { value: string }) {
  const match = value.trim().match(/^(\d+)([\s\S]*)$/);
  if (!match) return <>{value}</>;
  return (
    <>
      <span data-count={match[1]}>{match[1]}</span>
      {match[2]}
    </>
  );
}

export default async function Stats() {
  const content = await getSection("cifras");
  const cifras = defaultCifras.map((cifra, i) => ({
    num: pick(content, `cifra${i + 1}_num`, cifra.num),
    label: pick(content, `cifra${i + 1}_label`, cifra.label),
  }));

  return (
    <section className="relative overflow-hidden bg-yellow py-12 sm:py-[72px] px-5 sm:px-8">
      <div
        className="absolute top-1/2 -left-20 -translate-y-1/2 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] opacity-35 brightness-[1.2] pointer-events-none select-none rotate-[20deg]"
        aria-hidden="true"
      >
        <Image src="/images/mancha-pintura.png" alt="" fill className="object-contain" />
      </div>
      <Image
        src="/images/adornos/laurel.svg"
        alt=""
        aria-hidden="true"
        width={192}
        height={300}
        className="absolute left-[2%] -bottom-2.5 h-[40%] md:h-[78%] w-auto opacity-50 md:opacity-90 pointer-events-none select-none"
      />
      <Image
        src="/images/adornos/laurel.svg"
        alt=""
        aria-hidden="true"
        width={192}
        height={300}
        className="absolute right-[2%] -bottom-2.5 h-[40%] md:h-[78%] w-auto opacity-50 md:opacity-90 -scale-x-100 pointer-events-none select-none"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto">
        <SectionHeading eyebrow="Lazarillo en cifras" title="Una comunidad que crece cada año" eyebrowClassName="text-ink" />
        {/* Celular: las 3 cifras en una sola fila, más compactas. Desde 768 px, como siempre. */}
        <div
          className="grid grid-cols-3 gap-2.5 md:gap-6 md:[grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]"
          data-reveal-group
        >
          {cifras.map((cifra) => (
            <div
              key={cifra.label}
              className="bg-white/[0.92] rounded-[14px] px-1.5 py-4 md:rounded-[20px] md:p-9 text-center shadow-[0_6px_0_rgba(51,49,44,0.9)] md:shadow-[0_10px_0_rgba(51,49,44,0.9)]"
            >
              <div className="font-display font-extrabold text-[26px] md:text-[clamp(40px,5vw,56px)] leading-tight text-ink whitespace-nowrap">
                <CifraNum value={cifra.num} />
              </div>
              <div className="text-[12.5px] leading-snug md:text-[15px] md:leading-normal font-semibold text-ink mt-1 md:mt-2">{cifra.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
