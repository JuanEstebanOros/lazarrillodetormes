import Image from "next/image";
import SectionHeading from "./SectionHeading";
import { levels as defaultLevels } from "@/lib/site-data";
import { getSection, pick } from "@/lib/content";

export default async function EducationalOffer() {
  const content = await getSection("oferta");
  const levels = defaultLevels.map((nivel, i) => ({
    name: pick(content, `nivel${i + 1}_nombre`, nivel.name),
    age: pick(content, `nivel${i + 1}_edad`, nivel.age),
    desc: pick(content, `nivel${i + 1}_desc`, nivel.desc),
  }));

  return (
    <section id="oferta-educativa" className="bg-white py-16 sm:py-[88px] px-5 sm:px-8">
      {/* Dos columnas: libro, título y foto a la izquierda; niveles a la derecha. Una sola en celular. */}
      <div className="max-w-[1160px] mx-auto grid gap-x-12 gap-y-5 items-start min-[861px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div>
          <Image
            src="/images/adornos/libro.svg"
            alt=""
            aria-hidden="true"
            width={92}
            height={54}
            className="block w-[92px] h-auto mb-3.5"
          />
          <SectionHeading
            align="left"
            eyebrow="Oferta educativa"
            title="Un camino educativo completo, de preescolar a noveno grado"
          />
          <figure className="mt-6" data-reveal="pic">
            <Image
              src="/images/galeria/12-preescolar.jpg"
              alt="Estudiantes de preescolar"
              width={1280}
              height={960}
              sizes="(max-width: 860px) 100vw, 460px"
              className="w-full aspect-[4/3] object-cover rounded-[24px_24px_24px_4px] shadow-[8px_8px_0_var(--color-yellow)] min-[861px]:shadow-[14px_14px_0_var(--color-yellow)]"
            />
          </figure>
        </div>

        <div className="grid gap-6" data-reveal-group>
          {levels.map((nivel) => (
            <div
              key={nivel.name}
              className="grid grid-cols-[8px_minmax(0,1fr)] border border-border rounded-2xl overflow-hidden"
            >
              <div className="bg-yellow" />
              <div className="p-7">
                <h3 className="font-display text-xl font-bold mb-1">{nivel.name}</h3>
                <div className="text-[13px] text-gold font-bold mb-3.5">{nivel.age}</div>
                <p className="text-[14.5px] leading-relaxed text-ink-soft">{nivel.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className="col-span-full bg-ink rounded-[18px] px-7 sm:px-11 py-9 flex flex-wrap gap-8 items-center"
          data-reveal
        >
          <span className="font-display font-extrabold text-xl text-yellow whitespace-nowrap">Inglés y tecnología</span>
          <p className="text-[15px] leading-relaxed text-panel">
            En los tres niveles —preescolar, básica primaria y básica secundaria— el inglés como segunda lengua y la
            tecnología como eje pedagógico fortalecen las competencias comunicativas de nuestros estudiantes y
            potencian su pensamiento crítico, su creatividad y su capacidad de interactuar en contextos
            multiculturales, aspectos esenciales en un mundo globalizado.
          </p>
        </div>
      </div>
    </section>
  );
}
