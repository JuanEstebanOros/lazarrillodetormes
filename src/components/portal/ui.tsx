"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { desempeno, DESEMPENO_TXT, fmt1, type Desempeno } from "@/lib/demo-portal";

/* Piezas visuales de los portales (ver .card, .kpi, .chip, .nota, .btn… en portal.css del prototipo). */

const focusRing = "focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2";

export const inputClass =
  "w-full text-base px-3.5 py-3 min-h-[46px] border border-border rounded-[10px] bg-white text-ink focus:outline-none focus:border-gold focus:shadow-[0_0_0_3px_rgba(240,180,41,0.3)]";
export const inputBadClass = "border-[#c2412d]! shadow-[0_0_0_3px_rgba(194,65,45,0.15)]";

type BtnVariant = "dark" | "gold" | "ghost";
const btnVariants: Record<BtnVariant, string> = {
  dark: "bg-ink text-white hover:bg-[#1f1d1a]",
  gold: "bg-yellow text-ink hover:bg-[#e6a817]",
  ghost: "bg-transparent text-ink border-[1.5px] border-border hover:bg-panel",
};

const btnClass = (variant: BtnVariant, small: boolean) =>
  `inline-flex items-center justify-center gap-2 font-bold cursor-pointer transition-[transform,background-color] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
    small ? "min-h-[38px] px-3.5 text-[13.5px] rounded-[10px]" : "min-h-[46px] px-5 text-[15px] rounded-xl"
  } ${btnVariants[variant]} ${focusRing}`;

export function Btn({
  variant = "dark",
  small = false,
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; small?: boolean }) {
  return <button type={type} className={`${btnClass(variant, small)} ${className}`} {...rest} />;
}

/** Enlace con el aspecto de Btn (por ejemplo, para abrir la vista previa de un boletín). */
export function BtnLink({
  href,
  variant = "dark",
  small = false,
  className = "",
  children,
}: {
  href: string;
  variant?: BtnVariant;
  small?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${btnClass(variant, small)} ${className}`}>
      {children}
    </Link>
  );
}

/** Interruptor de dos o más opciones excluyentes. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [value: T, label: ReactNode][];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 p-1 rounded-[14px] bg-panel">
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={`min-h-[42px] px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-left cursor-pointer ${focusRing} ${
            v === value ? "bg-ink text-white shadow-sm" : "text-ink-soft hover:bg-white"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Recuadro de aviso (lo que el colegio aún no ha enviado, datos provisionales…). */
export function Avisos({ items, title = "Pendiente del colegio" }: { items: string[]; title?: string }) {
  if (!items.length) return null;
  return (
    <div role="note" className="mb-4 rounded-[12px] border border-[#f3c98b] bg-[#fff6e5] px-4 py-3 text-[13.5px] text-[#7a4a06]">
      <b className="block mb-1">{title}</b>
      <ul className="list-disc pl-5 grid gap-0.5">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-border rounded-[18px] p-4 sm:p-[22px] mb-[18px] ${className}`}>{children}</div>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-lg font-bold mb-1">{children}</h2>;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-muted text-sm mb-4">{children}</p>;
}

export function PageTop({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-[22px]">
      <h1 className="font-display text-[clamp(24px,3vw,32px)] font-extrabold leading-[1.1]">{title}</h1>
      <p className="mt-1.5 text-muted">{sub}</p>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="text-center text-muted py-[26px] px-2.5 text-[14.5px]">{children}</div>;
}

export function Kpi({ value, label, accent = false }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl px-[18px] py-4 border ${accent ? "bg-ink border-ink" : "bg-white border-border"}`}>
      <div className={`font-display text-[28px] font-extrabold leading-[1.1] ${accent ? "text-yellow" : "text-ink"}`}>
        {value}
      </div>
      <div className={`text-[13px] mt-1 ${accent ? "text-footer-text" : "text-muted"}`}>{label}</div>
    </div>
  );
}

type ChipTone = "default" | "ok" | "warn" | "wait" | "dark";
const chipTones: Record<ChipTone, string> = {
  default: "bg-cream-soft text-gold",
  ok: "bg-[#e3f0dc] text-[#2f5d1f]",
  warn: "bg-terracota-soft text-[#9a4a12]",
  wait: "bg-panel text-ink-soft",
  dark: "bg-ink text-white",
};

export function Chip({ tone = "default", children }: { tone?: ChipTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${chipTones[tone]}`}
    >
      {children}
    </span>
  );
}

const notaColors: Record<Desempeno, string> = {
  bajo: "bg-[#fbe1da] text-[#8a2a1b]",
  basico: "bg-yellow-pale text-[#8a5a00]",
  alto: "bg-[#e3f0dc] text-[#2f5d1f]",
  superior: "bg-[#d6ecf3] text-[#164e63]",
  none: "bg-panel text-faint",
};

/** Nota con el color de su nivel de desempeño. */
export function Nota({ n }: { n: number | null }) {
  const d = desempeno(n);
  return (
    <span
      title={DESEMPENO_TXT[d]}
      className={`inline-block min-w-[42px] text-center px-2 py-[3px] rounded-lg font-bold tabular-nums ${notaColors[d]}`}
    >
      {fmt1(n)}
    </span>
  );
}

export function Legend() {
  const items: [number, string][] = [
    [1, "Bajo (1.0–2.9)"],
    [3, "Básico (3.0–3.9)"],
    [4, "Alto (4.0–4.5)"],
    [4.6, "Superior (4.6–5.0)"],
  ];
  return (
    <div className="flex gap-2.5 flex-wrap text-[12.5px] text-muted mt-3.5">
      {items.map(([n, label]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <Nota n={n} /> {label}
        </span>
      ))}
    </div>
  );
}

export const thClass =
  "text-left text-[12.5px] text-muted font-semibold p-2.5 border-b-[1.5px] border-border whitespace-nowrap";
export const thNumClass = `${thClass} text-right!`;
export const tdClass = "p-2.5 border-b border-border align-middle [tr:last-child_&]:border-b-0";
export const tdNumClass = `${tdClass} text-right tabular-nums whitespace-nowrap`;

export function Field({ label, full = false, children }: { label: string; full?: boolean; children: ReactNode }) {
  return (
    <label className={`block mb-4 ${full ? "sm:col-span-2" : ""}`}>
      <span className="block text-[13px] font-semibold text-ink-soft mb-1.5">{label}</span>
      {children}
    </label>
  );
}

/* ============================================================
   From Uiverse.io by Cobp - https://uiverse.io/Cobp/mighty-pig-13
   MIT License, Copyright (c) Cobp (Fabio Cobb)
   Zona de subida con la carpeta animada; acepta tocar o arrastrar y soltar.
   Estilos (.lz-up, .lz-folder) en app/rediseno.css.
   ============================================================ */
export function UploadFolder({
  title,
  subtitle,
  done = false,
  accept,
  onFile,
}: {
  title: string;
  subtitle: string;
  done?: boolean;
  accept?: string;
  onFile: (file: File) => void;
}) {
  const [over, setOver] = useState(false);

  return (
    <label
      className={`lz-up${over ? " is-over" : ""}${done ? " is-done" : ""}`}
      onDragEnter={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDragEnd={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
    >
      <div className="lz-folder" aria-hidden="true">
        <div className="work-5" />
        <div className="work-4" />
        <div className="work-3" />
        <div className="work-2" />
        <div className="work-1" />
      </div>
      <span className="grid gap-0.5">
        <b className="font-display text-[15px] text-ink">{title}</b>
        <span className="text-[13px] text-muted [overflow-wrap:anywhere]">{subtitle}</span>
      </span>
      <input
        type="file"
        accept={accept}
        aria-label={title}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
    </label>
  );
}
