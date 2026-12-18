"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCrestNavigate } from "@/components/CrestTransition";
import { toast } from "@/components/Toaster";
import { setDemoSession, useDemoSession } from "./demo-store";
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  ROL_TXT,
} from "@/lib/demo-portal";
import { toWhatsappUrl } from "@/lib/whatsapp";

/*
 * Login de estudiantes y docentes.
 * ============================================================
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/short-horse-99
 * MIT License, Copyright (c) Praashoo7 (Prashant)
 * Adaptado al acceso de la plataforma del colegio. Estilos (.lzf-*) en app/rediseno.css.
 * ============================================================
 * TODO (fase de lógica): conectar a NextAuth con roles (estudiante / docente). Hoy solo
 * valida que el correo y la contraseña no estén vacíos y entra con las cuentas de prueba de
 * src/lib/demo-portal.ts. El login de /admin es otro y no se toca.
 */
export default function LoginPanel({ showDemoAccounts }: { showDemoAccounts: boolean }) {
  const session = useDemoSession();
  const router = useRouter();
  const navigate = useCrestNavigate();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [bad, setBad] = useState({ email: false, pass: false });
  const [msg, setMsg] = useState("");
  const passRef = useRef<HTMLInputElement>(null);
  const checked = useRef(false);

  // Si al llegar ya hay una sesión de prueba abierta, va directo a su portal (como el prototipo).
  useEffect(() => {
    if (session === undefined || checked.current) return;
    checked.current = true;
    if (session) router.replace(`/${session.role}`);
  }, [session, router]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const mail = email.trim().toLowerCase();
    const okMail = /^\S+@\S+\.\S+$/.test(mail);
    setBad({ email: !okMail, pass: !pass });
    if (!okMail || !pass) {
      setMsg("Escribe tu correo institucional y tu contraseña.");
      return;
    }
    const account = DEMO_ACCOUNTS[mail];
    if (!account || account.pass !== pass) {
      setMsg("El correo o la contraseña no son correctos.");
      setPass("");
      passRef.current?.focus();
      return;
    }
    const { pass: _omit, ...rest } = account;
    void _omit;
    setDemoSession({ email: mail, ...rest });
    navigate(`/${account.role}`);
    window.setTimeout(() => toast(`¡Hola, ${account.name.split(" ")[0]}!`), 900);
  }

  function fill(mail: string) {
    setEmail(mail);
    setPass(DEMO_PASSWORD);
    setBad({ email: false, pass: false });
    setMsg("");
  }

  return (
    <div className="w-full max-w-md">
      <form className="lzf-form" onSubmit={onSubmit} noValidate>
        <div className="mb-2">
          <h1 className="text-4xl leading-tight sm:text-[2.75rem]">Iniciar sesión</h1>
          <p className="mt-1 text-muted">Plataforma escolar</p>
        </div>
        <div role="alert">
          {msg && <div className="rounded-[10px] bg-[#fbe7e3] px-3 py-2.5 text-sm text-[#8a2a1b]">{msg}</div>}
        </div>
        <label className="grid gap-2 text-sm font-bold">
          Correo institucional
          <input
          className={`lzf-input${bad.email ? " bad" : ""}`}
          type="email"
          autoComplete="username"
          inputMode="email"
          aria-invalid={bad.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Contraseña
          <input
          ref={passRef}
          className={`lzf-input${bad.pass ? " bad" : ""}`}
          type={show ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={bad.pass}
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          />
        </label>
        <div className="lzf-row">
          <label>
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Mostrar contraseña
          </label>
          <a
            className="lzf-link"
            href={toWhatsappUrl("+57 311 800 5429", "Hola, necesito ayuda para recuperar el acceso a la plataforma del colegio.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <button className="lzf-btn" type="submit">
          Entrar
        </button>
      </form>

      {/* Solo en desarrollo (npm run dev): atajos con las cuentas de prueba. */}
      {showDemoAccounts && (
        <label className="mt-6 block border-t border-dashed border-[#ddd1bb] pt-4 text-[13.5px] text-muted">
          <b className="text-ink">Cuentas de prueba</b> (contraseña <b className="text-ink">{DEMO_PASSWORD}</b>):
          <select
            className="mt-2.5 block w-full min-h-[42px] px-3 rounded-[10px] border-[1.5px] border-border bg-white text-ink font-semibold text-base min-[901px]:text-[14px] cursor-pointer"
            value={DEMO_ACCOUNTS[email.trim().toLowerCase()] ? email.trim().toLowerCase() : ""}
            onChange={(e) => e.target.value && fill(e.target.value)}
          >
            <option value="">Elegir una cuenta…</option>
            {Object.entries(DEMO_ACCOUNTS).map(([mail, cuenta]) => (
              <option key={mail} value={mail}>{ROL_TXT[cuenta.role]} · {cuenta.name} · {cuenta.detail}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
