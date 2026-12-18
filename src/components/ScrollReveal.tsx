"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
 * Animación al bajar (ver "Animación al bajar + contadores" en rediseno/referencia/assets/app.js).
 * Marca en el HTML qué se anima:
 *   data-reveal            → el elemento aparece con fade y sube un poco.
 *   data-reveal="pic"      → igual, con un leve zoom (fotos).
 *   data-reveal-group      → cada hijo directo aparece uno tras otro (90 ms entre cada uno).
 *   data-count="130"       → el número cuenta desde 0 cuando se ve.
 * Las clases .rv las pone este script: sin JavaScript o con movimiento reducido todo se ve normal.
 * Vive dentro de app/(sitio)/template.tsx, que se vuelve a montar en cada navegación.
 */
export default function ScrollReveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    root.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-group] > *").forEach((el) => {
      el.classList.add("rv");
      if (el.dataset.reveal === "pic") el.classList.add("rv-pic");
      const parent = el.parentElement;
      if (parent?.hasAttribute("data-reveal-group")) {
        const index = Array.prototype.indexOf.call(parent.children, el);
        el.style.setProperty("--rv-d", `${Math.min(index, 5) * 90}ms`);
      }
      io.observe(el);
    });

    const frames = new Set<number>();
    const counters = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          counters.unobserve(el);
          const end = Number(el.dataset.count);
          if (!Number.isFinite(end)) return;
          const start = performance.now();
          const duration = 1400;
          const tick = (now: number) => {
            const k = Math.min(1, (now - start) / duration);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
            if (k < 1) frames.add(requestAnimationFrame(tick));
          };
          el.textContent = "0";
          frames.add(requestAnimationFrame(tick));
        }),
      { threshold: 0.6 },
    );
    root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => counters.observe(el));

    return () => {
      io.disconnect();
      counters.disconnect();
      frames.forEach((f) => cancelAnimationFrame(f));
    };
  }, []);

  return (
    <div ref={scope} className="lz-view">
      {children}
    </div>
  );
}
