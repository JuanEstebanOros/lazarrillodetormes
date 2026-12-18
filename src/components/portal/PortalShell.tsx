"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCrestNavigate } from "@/components/CrestTransition";
import { toast } from "@/components/Toaster";
import { setDemoSession, useDemoSession } from "./demo-store";
import { ROL_TXT, type Rol, type SesionDemo } from "@/lib/demo-portal";

const ICONS = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  grades: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  payment: <path d="M3 5h18v14H3zM3 10h18M7 15h4" />,
  tasks: (
    <>
      <path d="M9 11l3 3 8-8" />
      <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" />
    </>
  ),
  docs: (
    <>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </>
  ),
  upload: <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />,
  group: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
    </>
  ),
  print: (
    <>
      <path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2" />
      <path d="M6 14h12v7H6z" />
    </>
  ),
  book: <path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z" />,
  out: <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  site: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
};
export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  className = "hidden min-[901px]:block w-[19px] h-[19px] flex-none",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICONS[name]}
    </svg>
  );
}

const itemClass =
  "flex items-center gap-2.5 shrink-0 whitespace-nowrap rounded-[10px] font-medium min-h-[44px] px-3 py-2 text-[13.5px] min-[901px]:py-[11px] min-[901px]:text-[14.5px] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2";
const itemIdle = "text-footer-text hover:bg-dark-soft hover:text-white";
const itemOn = "bg-yellow text-ink font-bold";

/** Sección del portal: clave, nombre completo (menú de PC y hoja "Más"), ícono y nombre corto (barra de abajo). */
export type PortalItem<K extends string> = [key: K, label: string, icon: IconName, short?: string];

/** Máximo de secciones en la barra de abajo del celular; el quinto botón es "Más". */
const EN_BARRA = 4;

/**
 * Muestra el portal solo si hay una sesión de prueba con el rol correcto; si no, manda a /ingresar.
 * TODO (fase de lógica): esta verificación va en el servidor (proxy.ts / getServerSession con roles).
 */
export function PortalGate({ role, children }: { role: Rol; children: (s: SesionDemo) => ReactNode }) {
  const session = useDemoSession();
  const router = useRouter();
  const ok = session != null && session.role === role;

  // Última sesión válida: al cerrar sesión el portal sigue visible bajo el velo del escudo
  // hasta que la transición termina de llevar a /ingresar.
  const [last, setLast] = useState<SesionDemo | null>(null);
  if (ok && session !== last) setLast(session);

  useEffect(() => {
    if (session === undefined || ok || last) return; // aún no se sabe, todo bien, o se está saliendo
    router.replace("/ingresar");
  }, [session, ok, last, router]);

  const shown = ok ? session : last;
  return shown ? <>{children(shown)}</> : <div className="min-h-screen bg-cream" />;
}

/**
 * Marco de los portales.
 * - PC (901 px o más): menú lateral fijo, igual que siempre.
 * - Celular y tableta (900 px o menos): barra delgada arriba (escudo, nombre y rol) y barra fija
 *   abajo tipo app con hasta 4 secciones + "Más". "Más" abre una hoja desde abajo con el resto de
 *   secciones, "Ver página del colegio" y "Cerrar sesión".
 * `barra`: claves de las secciones que van en la barra de abajo, en orden (si falta, las primeras 4).
 */
export default function PortalShell<K extends string>({
  session,
  items,
  barra,
  active,
  onPick,
  children,
}: {
  session: SesionDemo;
  items: PortalItem<K>[];
  barra?: K[];
  active: K;
  onPick: (key: K) => void;
  children: ReactNode;
}) {
  const navigate = useCrestNavigate();
  const [masAbierto, setMasAbierto] = useState(false);

  const logout = () => {
    setMasAbierto(false);
    setDemoSession(null);
    navigate("/ingresar");
    toast("Sesión cerrada");
  };

  const pick = (key: K) => {
    setMasAbierto(false);
    onPick(key);
    window.scrollTo(0, 0);
  };

  const enBarra = (barra ?? items.map(([key]) => key))
    .map((key) => items.find(([k]) => k === key))
    .filter((item): item is PortalItem<K> => item !== undefined)
    .slice(0, EN_BARRA);
  const enMas = items.filter((item) => !enBarra.includes(item));
  const activoEnMas = enMas.some(([key]) => key === active);

  return (
    <div className="grid min-h-screen bg-[#faf6ed] min-[901px]:grid-cols-[230px_minmax(0,1fr)]">
      {/* Celular: barra delgada arriba */}
      <header className="min-[901px]:hidden print:hidden sticky top-0 z-20 flex items-center gap-2.5 px-3.5 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 bg-[#292722] text-footer-text">
        <Image src="/images/escudo-circular.png" alt="" width={36} height={36} className="w-9 h-9 rounded-full flex-none" />
        <b className="min-w-0 flex-1 truncate text-white font-display text-[14.5px]">{session.name}</b>
        <span className="flex-none bg-yellow text-ink font-bold text-[11.5px] px-2.5 py-[3px] rounded-full">
          {ROL_TXT[session.role]}
        </span>
      </header>

      {/* PC: menú lateral */}
      <aside
        aria-label="Menú del portal"
        className="hidden min-[901px]:flex sticky top-0 z-20 flex-col items-stretch gap-1 h-screen px-4 py-6 bg-[#292722] text-footer-text"
      >
        <div className="flex flex-col items-center text-center gap-1.5 flex-none pb-[18px] mb-2.5 border-b border-dark-border">
          <Image src="/images/escudo-circular.png" alt="" width={84} height={84} className="w-[84px] h-[84px] rounded-full" />
          <b className="text-white font-display text-[15.5px]">{session.name}</b>
          <span className="text-[12.5px]">{session.detail}</span>
          <span className="self-center bg-yellow text-ink font-bold text-[11.5px] px-2.5 py-[3px] rounded-full">
            {ROL_TXT[session.role]}
          </span>
        </div>

        {items.map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            aria-current={key === active ? "page" : undefined}
            className={`${itemClass} ${key === active ? itemOn : itemIdle}`}
            onClick={() => pick(key)}
          >
            <Icon name={icon} />
            {label}
          </button>
        ))}

        <div className="flex-1" />
        <Link href="/" className={`${itemClass} ${itemIdle}`}>
          <Icon name="site" />
          Ver página del colegio
        </Link>
        <button type="button" onClick={logout} className={`${itemClass} text-[#f0b9a8] hover:bg-dark-soft`}>
          <Icon name="out" />
          Cerrar sesión
        </button>
      </aside>

      <main className="min-w-0 p-[clamp(18px,3vw,40px)] max-[900px]:pb-[calc(96px+env(safe-area-inset-bottom))]">
        <div key={active} className="lz-panel">
          {children}
        </div>
      </main>

      {/* Celular: barra de abajo */}
      <nav
        aria-label="Menú del portal"
        className="portal-tabbar min-[901px]:hidden print:hidden fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-[#292722] border-t border-dark-border pb-[env(safe-area-inset-bottom)]"
      >
        {enBarra.map(([key, label, icon, short]) => (
          <TabBtn
            key={key}
            icon={icon}
            label={short ?? label}
            on={key === active}
            current={key === active}
            onClick={() => pick(key)}
          />
        ))}
        {/* Rellena los huecos si hay menos de 4 secciones, para que "Más" quede siempre a la derecha. */}
        {Array.from({ length: EN_BARRA - enBarra.length }, (_, i) => (
          <span key={i} aria-hidden="true" />
        ))}
        <TabBtn
          icon="more"
          label="Más"
          on={activoEnMas || masAbierto}
          current={false}
          expanded={masAbierto}
          onClick={() => setMasAbierto((v) => !v)}
        />
      </nav>

      {masAbierto && (
        <HojaMas
          items={enMas}
          active={active}
          onPick={pick}
          onLogout={logout}
          onClose={() => setMasAbierto(false)}
        />
      )}
    </div>
  );
}

function TabBtn({
  icon,
  label,
  on,
  current,
  expanded,
  onClick,
}: {
  icon: IconName;
  label: string;
  on: boolean;
  current: boolean;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? undefined : "dialog"}
      onClick={onClick}
      className={`flex min-w-0 flex-col items-center justify-center gap-1 min-h-[58px] px-1 pt-1.5 pb-1 text-[11px] leading-tight font-semibold cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow focus-visible:-outline-offset-3 ${
        on ? "text-yellow" : "text-footer-text"
      }`}
    >
      <span className={`grid place-items-center w-12 h-7 rounded-full transition-colors ${on ? "bg-yellow text-ink" : ""}`}>
        <Icon name={icon} className="w-[21px] h-[21px]" />
      </span>
      <span className="max-w-full truncate">{label}</span>
    </button>
  );
}

/** Hoja que sube desde abajo con las secciones que no caben en la barra, el sitio y cerrar sesión. */
function HojaMas<K extends string>({
  items,
  active,
  onPick,
  onLogout,
  onClose,
}: {
  items: PortalItem<K>[];
  active: K;
  onPick: (key: K) => void;
  onLogout: () => void;
  onClose: () => void;
}) {
  const titulo = useId();
  const hoja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    hoja.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previo?.focus();
    };
  }, [onClose]);

  const fila =
    "flex w-full items-center gap-3 min-h-[52px] px-4 rounded-[12px] text-left text-[15px] font-semibold cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow focus-visible:-outline-offset-3";

  return (
    <div className="min-[901px]:hidden fixed inset-0 z-40" role="presentation">
      <button
        type="button"
        aria-label="Cerrar menú"
        tabIndex={-1}
        onClick={onClose}
        className="portal-sheet-backdrop absolute inset-0 bg-black/45 cursor-default"
      />
      <div
        ref={hoja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titulo}
        className="portal-sheet absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[22px] bg-[#292722] text-footer-text px-3 pt-2 pb-[calc(12px+env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-dark-border" aria-hidden="true" />
        <div className="flex items-center justify-between px-2 pb-2">
          <h2 id={titulo} className="text-white font-display text-[17px]">
            Más opciones
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid place-items-center w-10 h-10 rounded-full hover:bg-dark-soft cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow"
          >
            <Icon name="close" className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && (
          <ul className="grid gap-1 pb-2 mb-2 border-b border-dark-border">
            {items.map(([key, label, icon]) => (
              <li key={key}>
                <button
                  type="button"
                  aria-current={key === active ? "page" : undefined}
                  onClick={() => onPick(key)}
                  className={`${fila} ${key === active ? "bg-yellow text-ink" : "text-footer-text hover:bg-dark-soft hover:text-white"}`}
                >
                  <Icon name={icon} className="w-[21px] h-[21px] flex-none" />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}

        <Link href="/" className={`${fila} text-footer-text hover:bg-dark-soft hover:text-white`}>
          <Icon name="site" className="w-[21px] h-[21px] flex-none" />
          Ver página del colegio
        </Link>
        <button type="button" onClick={onLogout} className={`${fila} text-[#f0b9a8] hover:bg-dark-soft`}>
          <Icon name="out" className="w-[21px] h-[21px] flex-none" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
