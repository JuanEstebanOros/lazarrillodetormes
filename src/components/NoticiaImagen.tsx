"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";

const MAX_ZOOM = 4;
const ZOOM_DOBLE_TOQUE = 2.5;

type Punto = { x: number; y: number };

/**
 * Imagen de una noticia (tipo periódico). Al tocarla se abre a pantalla completa con zoom de
 * pellizco, arrastre cuando está ampliada, doble toque para ampliar o volver, rueda del mouse
 * en PC y botón de cerrar. Sin librerías: <dialog> nativo + Pointer Events.
 */
export default function NoticiaImagen({ src, alt, unoptimized }: { src: string; alt: string; unoptimized: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);

  const abrir = () => {
    setAbierto(true);
    dialog.current?.showModal();
  };
  const cerrar = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label={`Ver en pantalla completa: ${alt}`}
        className="group relative block w-full cursor-zoom-in focus-visible:outline-3 focus-visible:outline-yellow focus-visible:-outline-offset-3"
      >
        <Image src={src} alt={alt} width={800} height={1131} className="w-full h-auto" unoptimized={unoptimized} />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-ink/80 text-white text-[12.5px] font-semibold px-3 py-1.5 opacity-90 group-hover:opacity-100"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5" />
          </svg>
          Ampliar
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={alt}
        onClose={() => setAbierto(false)}
        className="noticia-lightbox fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-black/90"
      >
        {abierto && <Visor src={src} alt={alt} unoptimized={unoptimized} onClose={cerrar} />}
      </dialog>
    </>
  );
}

function Visor({ src, alt, unoptimized, onClose }: { src: string; alt: string; unoptimized: boolean; onClose: () => void }) {
  const marco = useRef<HTMLDivElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  const vista = useRef({ s: 1, x: 0, y: 0 });
  const punteros = useRef(new Map<number, Punto>());
  const gesto = useRef<{ s: number; x: number; y: number; dist: number; medio: Punto } | null>(null);
  const ultimoToque = useRef({ t: 0, x: 0, y: 0, movio: false });
  const [ampliada, setAmpliada] = useState(false);

  const centro = (): Punto => {
    const r = marco.current!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  /** Aplica el zoom sin re-renderizar en cada movimiento; limita el arrastre al borde de la imagen. */
  const aplicar = useCallback((s: number, x: number, y: number, animar = false) => {
    const el = capa.current;
    const box = marco.current;
    if (!el || !box) return;
    s = Math.min(MAX_ZOOM, Math.max(1, s));
    const maxX = ((s - 1) * box.clientWidth) / 2;
    const maxY = ((s - 1) * box.clientHeight) / 2;
    x = Math.min(maxX, Math.max(-maxX, x));
    y = Math.min(maxY, Math.max(-maxY, y));
    vista.current = { s, x, y };
    el.style.transition = animar ? "transform 0.22s ease" : "none";
    el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    setAmpliada(s > 1.01);
  }, []);

  /** Zoom manteniendo fijo el punto `p` de la pantalla. */
  const zoomEn = useCallback(
    (nueva: number, p: Punto, animar = false) => {
      const c = centro();
      const { s, x, y } = vista.current;
      const lx = (p.x - c.x - x) / s;
      const ly = (p.y - c.y - y) / s;
      const n = Math.min(MAX_ZOOM, Math.max(1, nueva));
      aplicar(n, p.x - c.x - n * lx, p.y - c.y - n * ly, animar);
    },
    [aplicar],
  );

  useEffect(() => {
    const box = marco.current;
    if (!box) return;
    // Rueda o pellizco del trackpad (llega como ctrl + rueda) en PC.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomEn(vista.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), { x: e.clientX, y: e.clientY });
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [zoomEn]);

  const empezarGesto = () => {
    const ps = [...punteros.current.values()];
    const { s, x, y } = vista.current;
    if (ps.length >= 2) {
      const [a, b] = ps;
      gesto.current = { s, x, y, dist: Math.hypot(a.x - b.x, a.y - b.y), medio: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    } else if (ps.length === 1) {
      gesto.current = { s, x, y, dist: 0, medio: ps[0] };
    } else {
      gesto.current = null;
    }
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.current.size === 1) ultimoToque.current.movio = false;
    empezarGesto();
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    const ps = [...punteros.current.values()];
    if (ps.length >= 2 && g.dist > 0) {
      const [a, b] = ps;
      const medio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const n = Math.min(MAX_ZOOM, Math.max(1, (g.s * Math.hypot(a.x - b.x, a.y - b.y)) / g.dist));
      const c = centro();
      const lx = (g.medio.x - c.x - g.x) / g.s;
      const ly = (g.medio.y - c.y - g.y) / g.s;
      aplicar(n, medio.x - c.x - n * lx, medio.y - c.y - n * ly);
      ultimoToque.current.movio = true;
    } else if (ps.length === 1) {
      const dx = ps[0].x - g.medio.x;
      const dy = ps[0].y - g.medio.y;
      if (Math.hypot(dx, dy) > 6) ultimoToque.current.movio = true;
      if (g.s > 1) aplicar(g.s, g.x + dx, g.y + dy);
    }
  };

  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.delete(e.pointerId);
    empezarGesto();
    if (punteros.current.size > 0) return;
    if (vista.current.s <= 1.01) aplicar(1, 0, 0, true);

    // Doble toque: amplía donde se tocó, o vuelve al tamaño normal.
    const ahora = Date.now();
    const u = ultimoToque.current;
    if (!u.movio && ahora - u.t < 320 && Math.hypot(e.clientX - u.x, e.clientY - u.y) < 30) {
      if (vista.current.s > 1.01) aplicar(1, 0, 0, true);
      else zoomEn(ZOOM_DOBLE_TOQUE, { x: e.clientX, y: e.clientY }, true);
      u.t = 0;
    } else if (!u.movio) {
      ultimoToque.current = { t: ahora, x: e.clientX, y: e.clientY, movio: false };
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-black/70">
      <div className="flex items-center justify-between gap-3 px-4 pt-[calc(10px+env(safe-area-inset-top))] pb-2.5">
        <p className="min-w-0 truncate text-[14px] font-semibold">{alt}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          autoFocus
          className="grid flex-none place-items-center w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        ref={marco}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`relative min-h-0 flex-1 overflow-hidden touch-none select-none ${ampliada ? "cursor-grab" : "cursor-zoom-in"}`}
      >
        <div ref={capa} className="absolute inset-0 origin-center will-change-transform">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="100vw"
            draggable={false}
            className="object-contain"
            unoptimized={unoptimized}
          />
        </div>
      </div>

      <p className="px-4 pt-2 pb-[calc(10px+env(safe-area-inset-bottom))] text-center text-[12.5px] text-white/70">
        {ampliada ? "Arrastra para moverte · doble toque para volver" : "Pellizca o toca dos veces para ampliar"}
      </p>
    </div>
  );
}
