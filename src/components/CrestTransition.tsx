"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

/*
 * Transición entre secciones con el escudo.
 *
 * Principal: video (public/videos/transicion-escudo.mp4, 1,6 s, fondo blanco a pantalla completa).
 *   0,00–0,40 s círculo de pincel · 0,40–1,00 s aparece el escudo · 1,00–1,30 s lo cubre una mancha
 *   · 1,30–1,60 s se abre un círculo y queda en blanco.
 *   1. La capa aparece con un fundido de 120 ms y el video arranca desde 0.
 *   2. A los 0,55 s del video (escudo en pantalla, página tapada) se hace router.push.
 *   3. Cuando el video termina Y la ruta nueva ya se montó, la capa se desvanece en 250 ms.
 *      Si la ruta tarda más que el video, la capa se queda en blanco hasta que llegue.
 *
 * Respaldo: el velo con CSS cuando el video tarda en arrancar, se traba o da error.
 *   1. Un velo crema cubre la pantalla con un círculo que crece desde el centro (.crest-veil.in).
 *   2. Con la pantalla cubierta se hace router.push a la ruta nueva.
 *   3. Cuando la ruta nueva ya está montada, el velo se abre (.crest-veil.out).
 *
 * No corre en la primera carga, con prefers-reduced-motion, ni para enlaces a la misma página,
 * a /admin o a sitios externos.
 *
 * Datos móviles: el video arranca con preload="none" y se descarga cuando el navegador queda
 * libre (requestIdleCallback, o un setTimeout si no existe) o al primer toque/clic, lo que pase
 * primero. Si alguien navega antes de que esté listo, el respaldo con CSS cubre la transición.
 */

type Phase = "idle" | "in" | "out";
type VideoPhase = "idle" | "show" | "hide";

const VIDEO_SRC = "/videos/transicion-escudo.mp4";
const PUSH_AT_S = 0.55; // momento del video en que se cambia de página
const VIDEO_FADE_IN_MS = 120;
const VIDEO_FADE_OUT_MS = 250;
const VIDEO_START_MS = 400;
const VIDEO_STALL_MS = 2200;
const VIDEO_IDLE_TIMEOUT_MS = 3000; // requestIdleCallback: a más tardar a los 3 s
const VIDEO_IDLE_FALLBACK_MS = 2000; // navegadores sin requestIdleCallback (Safari)

const COVER_MS = 450; // duración de veilIn: a partir de aquí la pantalla está cubierta
const MIN_VISIBLE_MS = 620; // tiempo mínimo con el escudo a la vista (igual que el prototipo)
const OPEN_MS = 560; // duración de veilOut
const FAILSAFE_MS = 8000; // si la ruta nunca llega, abre igual

const SKIP_PATHS = /^\/(admin|api|uploads)(\/|$)/;

interface Pending {
  mode: "video" | "css";
  path: string;
  target: string;
  hash: string;
  started: number;
  pushed: boolean;
  videoEnded: boolean;
  routeReady: boolean;
}

const NavigateContext = createContext<(href: string) => void>(() => {});

/** Navega con la transición del escudo (para botones o formularios, no hace falta en enlaces). */
export function useCrestNavigate() {
  return useContext(NavigateContext);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Baja hasta la sección del # (con la capa todavía encima, para que no se vea el salto). */
function scrollToHash(hash: string) {
  if (!hash) return;
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  el?.scrollIntoView({ block: "start", behavior: "instant" });
}

export default function CrestTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [videoPhase, setVideoPhase] = useState<VideoPhase>("idle");
  const pending = useRef<Pending | null>(null);
  const timers = useRef<number[]>([]);
  const frame = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    cancelAnimationFrame(frame.current);
  }, []);

  /** Deja el video en 0 y en pausa, listo para la siguiente vez. */
  const rewind = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    try {
      v.currentTime = 0;
    } catch {
      // sin metadatos todavía: no importa
    }
  }, []);

  const push = useCallback(() => {
    const p = pending.current;
    if (!p || p.pushed) return;
    p.pushed = true;
    router.push(p.target);
  }, [router]);

  // ---------- Respaldo con CSS ----------

  const openVeil = useCallback(() => {
    clearTimers();
    setPhase("out");
    schedule(() => {
      setPhase("idle");
      pending.current = null;
    }, OPEN_MS);
  }, [clearTimers, schedule]);

  const startCss = useCallback(() => {
    const p = pending.current;
    if (!p) return;
    clearTimers();
    rewind();
    setVideoPhase("idle");
    p.mode = "css";
    setPhase("in");
    if (p.pushed) {
      // El video falló después del cambio de ruta: abre apenas la ruta esté lista.
      if (p.routeReady) schedule(openVeil, MIN_VISIBLE_MS);
    } else {
      schedule(push, COVER_MS);
    }
    schedule(openVeil, FAILSAFE_MS);
  }, [clearTimers, rewind, schedule, push, openVeil]);

  // ---------- Video ----------

  const closeVideo = useCallback(() => {
    clearTimers();
    setVideoPhase("hide");
    schedule(() => {
      setVideoPhase("idle");
      rewind();
      pending.current = null;
    }, VIDEO_FADE_OUT_MS);
  }, [clearTimers, schedule, rewind]);

  const tryCloseVideo = useCallback(() => {
    const p = pending.current;
    if (p?.mode === "video" && p.videoEnded && p.routeReady) closeVideo();
  }, [closeVideo]);

  const startVideo = useCallback(() => {
    const v = videoRef.current;
    const p = pending.current;
    if (!v || !p) return;
    v.currentTime = 0;
    schedule(startCss, VIDEO_START_MS);

    // Cambia de página cuando el video pasa de 0,55 s.
    const watch = () => {
      if (pending.current !== p || p.mode !== "video") return;
      if (v.currentTime >= PUSH_AT_S || v.ended) push();
      else frame.current = requestAnimationFrame(watch);
    };

    v.play().then(
      () => {
        if (pending.current !== p || p.mode !== "video") return;
        clearTimers();
        setVideoPhase("show");
        frame.current = requestAnimationFrame(watch);
        schedule(() => {
          if (!p.videoEnded) startCss();
        }, VIDEO_STALL_MS);
        schedule(() => {
          // Nunca dejar la capa puesta para siempre.
          if (pending.current === p) {
            p.videoEnded = true;
            p.routeReady = true;
            closeVideo();
          }
        }, FAILSAFE_MS);
      },
      () => {
        if (pending.current === p && p.mode === "video") startCss();
      },
    );
  }, [clearTimers, push, schedule, closeVideo, startCss]);

  // ---------- Navegación ----------

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || SKIP_PATHS.test(url.pathname)) {
        window.location.assign(url.href);
        return;
      }
      const target = url.pathname + url.search + url.hash;
      if (reducedMotion() || url.pathname === window.location.pathname) {
        router.push(target);
        return;
      }
      if (pending.current) return; // ya hay una transición en curso

      const v = videoRef.current;
      const videoOk = Boolean(v && !v.error);
      pending.current = {
        mode: videoOk ? "video" : "css",
        path: url.pathname,
        target,
        hash: url.hash,
        started: performance.now(),
        pushed: false,
        videoEnded: false,
        routeReady: false,
      };
      if (videoOk) startVideo();
      else startCss();
    },
    [router, startVideo, startCss],
  );

  // La ruta nueva ya se montó.
  useEffect(() => {
    const p = pending.current;
    if (!p || !p.pushed || pathname !== p.path) return;
    p.routeReady = true;
    // Espera a que la página nueva pinte antes de bajar al # y destapar.
    requestAnimationFrame(() => {
      scrollToHash(p.hash);
      if (p.mode === "video") {
        tryCloseVideo();
      } else {
        clearTimers();
        schedule(openVeil, Math.max(0, MIN_VISIBLE_MS - (performance.now() - p.started)));
      }
    });
  }, [pathname, clearTimers, schedule, openVeil, tryCloseVideo]);

  const onVideoEnded = useCallback(() => {
    const p = pending.current;
    if (!p || p.mode !== "video") return;
    p.videoEnded = true;
    push(); // por si el rAF no alcanzó a verlo (pestaña en segundo plano)
    tryCloseVideo();
  }, [push, tryCloseVideo]);

  const onVideoError = useCallback(() => {
    if (pending.current?.mode === "video") startCss();
  }, [startCss]);

  // Intercepta los clics en enlaces internos. Se escucha en captura: al marcar el evento con
  // preventDefault, <Link> de Next ve defaultPrevented y no navega por su cuenta, pero los
  // onClick propios del enlace (p. ej. cerrar el menú del celular) siguen corriendo.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      if (url.origin !== window.location.origin || SKIP_PATHS.test(url.pathname)) return;
      if (url.pathname === window.location.pathname || reducedMotion()) return;
      e.preventDefault();
      navigate(url.href); // si ya hay una transición, navigate no hace nada: el clic se ignora
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  useEffect(() => clearTimers, [clearTimers]);

  // Descarga diferida del video (ver comentario de arriba).
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let done = false;
    let idle = 0;
    let timeout = 0;
    const cargar = () => {
      if (done) return;
      done = true;
      quitar();
      // Con preload="none", load() solo no descarga nada: primero se sube a "auto".
      v.preload = "auto";
      v.load();
    };
    const quitar = () => {
      window.removeEventListener("pointerdown", cargar, true);
      window.removeEventListener("touchstart", cargar, true);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timeout);
    };
    window.addEventListener("pointerdown", cargar, { capture: true, passive: true });
    window.addEventListener("touchstart", cargar, { capture: true, passive: true });
    // Safari no tiene requestIdleCallback.
    const enReposo = window.requestIdleCallback as Window["requestIdleCallback"] | undefined;
    if (enReposo) idle = window.requestIdleCallback(cargar, { timeout: VIDEO_IDLE_TIMEOUT_MS });
    else timeout = window.setTimeout(cargar, VIDEO_IDLE_FALLBACK_MS);
    return quitar;
  }, []);

  return (
    <NavigateContext.Provider value={navigate}>
      {children}
      <div
        className={`crest-video${videoPhase === "idle" ? "" : ` ${videoPhase}`}`}
        style={
          {
            "--fade-in": `${VIDEO_FADE_IN_MS}ms`,
            "--fade-out": `${VIDEO_FADE_OUT_MS}ms`,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          tabIndex={-1}
          onEnded={onVideoEnded}
          onError={onVideoError}
        />
      </div>
      <div className={`crest-veil${phase === "idle" ? "" : ` ${phase}`}`} aria-hidden="true">
        <span className="ring" />
        <Image src="/images/escudo-circular.png" alt="" width={230} height={230} sizes="230px" loading="eager" />
      </div>
    </NavigateContext.Provider>
  );
}
