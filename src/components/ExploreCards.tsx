import Image from "next/image";
import Link from "next/link";

const cards = [
  {
    href: "/nosotros",
    image: "/images/galeria/02-comunidad-mural.jpg",
    title: "Nosotros",
    text: "Historia, misión, visión y nuestros símbolos",
  },
  {
    href: "/academico",
    image: "/images/galeria/10-laboratorio-ciencias.jpg",
    title: "Académico",
    text: "Preescolar, primaria y secundaria hasta 9° grado, con énfasis en inglés",
  },
  {
    href: "/vida-escolar",
    image: "/images/galeria/01-trofeo-ganador.jpg",
    title: "Vida escolar",
    text: "Momentos Lazarillo y noticias del colegio",
  },
  {
    href: "/admisiones",
    image: "/images/uniforme-1.jpg",
    // La foto es vertical: se sube el encuadre para que no corte la cara.
    position: "center 15%",
    title: "Admisiones",
    text: "Pasos, documentos por nivel y uniformes",
  },
];

/** Portada: tarjetas para explorar las demás secciones. */
export default function ExploreCards() {
  return (
    <section className="bg-white px-5 py-[clamp(48px,7vw,88px)]">
      <div className="max-w-[1160px] mx-auto">
        <h2 data-reveal className="font-display text-[clamp(26px,3.4vw,36px)] font-extrabold text-center mb-[30px]">
          Conoce el colegio
        </h2>
        <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(230px,1fr))]" data-reveal-group>
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="flex flex-col bg-cream border border-border rounded-[18px] overflow-hidden text-ink transition-[transform,box-shadow] duration-250 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(51,49,44,0.12)] focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-3"
            >
              <span className="relative block h-40">
                <Image
                  src={card.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 280px"
                  className="object-cover"
                  style={card.position ? { objectPosition: card.position } : undefined}
                />
              </span>
              <b className="font-display text-lg px-[18px] pt-4 pb-1">{card.title}</b>
              <span className="text-[14.5px] text-muted px-[18px] pb-[18px]">{card.text}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
