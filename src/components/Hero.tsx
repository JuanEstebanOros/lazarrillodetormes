import Image from "next/image";
import GooeyButton from "./GooeyButton";
import { motto as defaultMotto, portada } from "@/lib/site-data";
import { getSection, pick } from "@/lib/content";

/** Retrasos escalonados de la entrada (heroIn) de cada bloque del texto. */
const delay = (i: number) => ({ animationDelay: `${i * 80}ms` });

export default async function Hero() {
  const [content, simbolos] = await Promise.all([getSection("portada"), getSection("simbolos")]);

  const lema = pick(content, "lema", portada.lema);
  const parrafo = pick(content, "parrafo", portada.parrafo);
  const imagen = pick(content, "imagen_fondo", portada.imagen);
  const datos = portada.datos.map((dato, i) => ({
    valor: pick(content, `dato${i + 1}_valor`, dato.valor),
    texto: pick(content, `dato${i + 1}_texto`, dato.texto),
  }));
  const motto = pick(simbolos, "lema", defaultMotto);

  return (
    <section
      id="inicio"
      className="relative isolate flex flex-col md:flex-row md:items-center overflow-hidden bg-ink md:min-h-[min(86vh,720px)]"
    >
      <div className="relative -z-10 aspect-[2/1] md:absolute md:inset-0 md:aspect-auto">
        <Image
          src={imagen}
          alt="Estudiantes del Lazarillo de Tormes celebrando en el laboratorio de ciencias"
          fill
          preload
          sizes="100vw"
          unoptimized={imagen.startsWith("/uploads/")}
          className="lz-hero-bg object-cover object-center md:object-[70%_30%]"
        />
        <div className="lz-hero-shade absolute inset-0" aria-hidden="true" />
      </div>
      <Image
        src="/images/adornos/aves.svg"
        alt=""
        aria-hidden="true"
        width={220}
        height={110}
        className="lz-birds absolute top-[9%] left-[46%] hidden md:block w-[clamp(110px,14vw,190px)] h-auto invert opacity-75"
      />

      <div className="relative w-full max-w-[1240px] mx-auto px-5 sm:px-8 pt-5 pb-8 md:py-[clamp(56px,9vw,110px)]">
        <div className="max-w-[600px] text-white">
          <h1
            className="lz-hero-in font-display font-extrabold text-[clamp(30px,7.5vw,36px)] md:text-[clamp(36px,5.4vw,60px)] leading-[1.04] mb-[18px] text-balance"
            style={delay(0)}
          >
            Institución Educativa
            <br />
            <span className="text-yellow">Lazarillo de Tormes</span>
          </h1>
          <p className="lz-hero-in text-[clamp(17px,1.7vw,20px)] font-semibold leading-[1.45] mb-3" style={delay(1)}>
            {lema}
          </p>
          <p className="lz-hero-in text-base leading-relaxed text-[#e9e6df] mb-[30px] max-w-[520px]" style={delay(2)}>
            {parrafo}
          </p>
          <div className="lz-hero-in flex gap-3 flex-wrap mb-6 md:mb-9" style={delay(3)}>
            <GooeyButton
              href="/admisiones"
              color="var(--color-yellow)"
              hoverTextColor="var(--color-ink)"
              className="font-bold text-base px-7 py-[15px]"
            >
              Proceso de admisión
            </GooeyButton>
            <GooeyButton
              href="/nosotros"
              color="#ffffff"
              hoverTextColor="var(--color-ink)"
              className="font-bold text-base px-7 py-[15px]"
            >
              Conócenos
            </GooeyButton>
          </div>
          <dl className="lz-hero-in flex flex-wrap gap-y-4 border-t border-white/25 pt-[22px]" style={delay(4)}>
            {datos.map((dato, i) => (
              <div
                key={i}
                className="flex flex-col-reverse pr-4 mr-4 md:pr-7 md:mr-7 border-r border-white/20 last:border-0 last:mr-0 last:pr-0"
              >
                <dt className="text-[13px] text-[#d9d6cf]">{dato.texto}</dt>
                <dd className="font-display font-bold text-[19px] md:text-2xl text-yellow leading-[1.1]">{dato.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div
        className="lz-hero-in absolute top-4 right-4 md:top-auto md:right-[clamp(16px,4vw,56px)] md:bottom-[clamp(16px,4vw,44px)] flex items-center gap-3 bg-white/95 rounded-full p-1.5 md:py-2 md:pl-2 md:pr-[18px] shadow-[0_12px_30px_rgba(0,0,0,0.25)]"
        style={{ animationDelay: "500ms" }}
      >
        <Image
          src="/images/escudo-circular.png"
          alt="Escudo de la institución"
          width={64}
          height={64}
          className="w-14 h-14 md:w-16 md:h-16"
        />
        <span className="hidden md:block font-display font-bold text-sm text-ink max-w-[150px] leading-tight">
          {motto}
        </span>
      </div>
    </section>
  );
}
