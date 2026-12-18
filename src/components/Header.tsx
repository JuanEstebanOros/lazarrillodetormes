"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/academico", label: "Académico" },
  { href: "/vida-escolar", label: "Vida escolar" },
  { href: "/admisiones", label: "Admisiones" },
  { href: "/contacto", label: "Contacto" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const linkProps = (href: string) => {
    const current = pathname === href;
    return {
      className: `nav-link${current ? " is-current" : ""}`,
      "aria-current": current ? ("page" as const) : undefined,
    };
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-[0_2px_12px_rgba(51,49,44,0.04)]">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 text-ink min-w-0 sm:shrink-0">
          <Image
            src="/images/LogoNuevo.jpg"
            alt="Logo Institución Educativa Lazarillo de Tormes"
            width={100}
            height={100}
            className="w-14 h-14 sm:w-[70px] sm:h-[70px] lg:w-[100px] lg:h-[100px] rounded-full object-cover shrink-0"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="font-display font-bold text-[13.5px] sm:text-[15px]">Institución Educativa</span>
            <span className="font-display font-bold text-[13.5px] sm:text-[15px] text-gold">Lazarillo de Tormes</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden lg:flex items-center gap-6 lg:gap-7 flex-wrap text-[15px] font-medium">
          {navLinks.map((link) => {
            const { className, ...rest } = linkProps(link.href);
            return (
              <Link key={link.href} href={link.href} className={`${className} px-1 py-1.5`} {...rest}>
                {link.label}
              </Link>
            );
          })}
          <Link href="/ingresar" className="login-btn">
            Iniciar sesión
          </Link>
        </nav>

        <div className="lg:hidden flex items-center gap-1 shrink-0">
          <Link href="/ingresar" className="login-btn login-btn--sm" aria-current={pathname === "/ingresar" ? "page" : undefined}>
            Ingresar
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className="flex items-center justify-center w-10 h-10 shrink-0 text-ink"
          >
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Principal" className="lg:hidden border-t border-border px-5 sm:px-8 py-3 flex flex-col text-[15px] font-medium bg-white">
          {navLinks.map((link) => {
            const { className, ...rest } = linkProps(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`${className} py-3 border-b border-border/70`}
                {...rest}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href="/ingresar" onClick={() => setOpen(false)} className="login-btn mt-4 mb-1 mx-auto">
            Iniciar sesión
          </Link>
        </nav>
      )}
    </header>
  );
}
