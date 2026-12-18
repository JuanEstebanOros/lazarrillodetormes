import Image from "next/image";
import SectionHeading from "./SectionHeading";
import { diffs } from "@/lib/site-data";

export default function WhyChooseUs() {
  return (
    <section id="por-que-elegirnos" className="relative overflow-hidden bg-cream-soft py-16 sm:py-[88px] px-5 sm:px-8">
      <div
        className="absolute -right-16 -top-16 w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] opacity-[0.40] pointer-events-none select-none rotate-[25deg]"
        aria-hidden="true"
      >
        <Image src="/images/mancha-pintura.png" alt="" fill className="object-contain" />
      </div>
      <div
        className="absolute -left-24 bottom-0 w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] opacity-[0.34] pointer-events-none select-none rotate-[-60deg]"
        aria-hidden="true"
      >
        <Image src="/images/mancha-pintura.png" alt="" fill className="object-contain" />
      </div>

      {/* Lista a la izquierda, foto en arco a la derecha. En celular la foto va arriba. */}
      <div className="relative z-10 max-w-[1160px] mx-auto grid gap-12 items-center min-[861px]:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <figure
          className="relative w-full max-w-[420px] mx-auto min-[861px]:max-w-none min-[861px]:order-2"
          data-reveal="pic"
        >
          <Image
            src="/images/galeria/16-amistad-patio.jpg"
            alt="Estudiantes compartiendo en el patio del colegio"
            width={960}
            height={1280}
            sizes="(max-width: 860px) 420px, 460px"
            className="w-full aspect-[4/3] min-[861px]:aspect-[4/5] object-cover rounded-[120px_120px_20px_20px] min-[861px]:rounded-[200px_200px_24px_24px] border-8 border-white shadow-[0_24px_50px_rgba(51,49,44,0.18)]"
          />
          <Image
            src="/images/adornos/laurel.svg"
            alt=""
            aria-hidden="true"
            width={134}
            height={210}
            className="absolute -left-[34px] -bottom-[26px] h-[210px] w-auto -rotate-[8deg] pointer-events-none select-none"
          />
        </figure>

        <div>
          <SectionHeading
            align="left"
            eyebrow="Por qué elegirnos"
            title="Lo que nos hace diferentes"
            className="mb-10 sm:mb-12"
          />
          <div className="grid gap-3.5" data-reveal-group>
            {diffs.map((dif) => (
              <div key={dif.num} className="bg-white rounded-2xl p-7 flex gap-5 items-start">
                <div className="font-display font-extrabold text-xl text-yellow bg-ink w-11 h-11 rounded-[10px] flex items-center justify-center shrink-0">
                  {dif.num}
                </div>
                <div>
                  <h4 className="font-display text-[17px] font-bold mb-1.5">{dif.title}</h4>
                  <p className="text-[14.5px] leading-relaxed text-muted">{dif.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
