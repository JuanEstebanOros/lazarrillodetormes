type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  align?: "center" | "left";
  dark?: boolean;
  className?: string;
  /** Reemplaza el color de la etiqueta pequeña (p. ej. "text-ink" sobre la franja amarilla). */
  eyebrowClassName?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  align = "center",
  dark = false,
  className = "",
  eyebrowClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={`${align === "center" ? "mx-auto text-center max-w-2xl mb-10 sm:mb-12" : "text-left"} ${className}`}
    >
      <span
        className={`text-xs font-bold uppercase tracking-wider ${eyebrowClassName ?? (dark ? "text-yellow" : "text-gold")}`}
      >
        {eyebrow}
      </span>
      <h2
        data-reveal
        className={`mt-3 font-display text-3xl sm:text-4xl font-extrabold leading-tight ${dark ? "text-white" : "text-ink"}`}
      >
        {title}
      </h2>
    </div>
  );
}
