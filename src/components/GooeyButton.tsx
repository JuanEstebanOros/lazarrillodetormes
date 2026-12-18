import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import Link from "next/link";

type GooeyColors = {
  /** Border, text (initial) and blob fill color. */
  color: string;
  /** Text color once the blobs have filled the button on hover. */
  hoverTextColor: string;
  children: ReactNode;
  className?: string;
};

type GooeyButtonProps =
  | (GooeyColors & { as?: "a" } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | (GooeyColors & { as: "button" } & ButtonHTMLAttributes<HTMLButtonElement>);

export default function GooeyButton({
  as = "a",
  color,
  hoverTextColor,
  className = "",
  children,
  ...rest
}: GooeyButtonProps) {
  const style = {
    "--gooey-color": color,
    "--gooey-hover-text": hoverTextColor,
  } as CSSProperties;

  const blobs = (
    <span className="gooey-btn__blobs" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );

  if (as === "button") {
    return (
      <button
        className={`gooey-btn ${className}`}
        style={style}
        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {blobs}
        <span className="gooey-btn__label">{children}</span>
      </button>
    );
  }

  const { href, ...anchorRest } = rest as AnchorHTMLAttributes<HTMLAnchorElement>;

  // Rutas internas ("/admisiones", "/vida-escolar#noticias") van con <Link> para navegar sin
  // recargar la página (y con la transición del escudo).
  if (href?.startsWith("/")) {
    return (
      <Link href={href} className={`gooey-btn ${className}`} style={style} {...anchorRest}>
        {blobs}
        <span className="gooey-btn__label">{children}</span>
      </Link>
    );
  }

  return (
    <a href={href} className={`gooey-btn ${className}`} style={style} {...anchorRest}>
      {blobs}
      <span className="gooey-btn__label">{children}</span>
    </a>
  );
}
