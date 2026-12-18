"use client";

import { useState, type FormEvent } from "react";
import GooeyButton from "./GooeyButton";
import { toWhatsappUrl } from "@/lib/whatsapp";

const inputClass =
  "w-full px-3.5 py-3 rounded-lg border border-border text-base lg:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow aria-[invalid=true]:border-red-500";
const labelClass = "text-[13px] font-semibold text-ink-soft block mb-1.5";
const errorClass = "text-[13px] text-red-600 mt-1";

type Campo = "nombre" | "correo" | "mensaje";
type Errores = Partial<Record<Campo, string>>;

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar(datos: Record<Campo, string>): Errores {
  const errores: Errores = {};
  if (!datos.nombre) errores.nombre = "Escribe tu nombre.";
  if (!datos.correo) errores.correo = "Escribe tu correo electrónico.";
  else if (!CORREO_VALIDO.test(datos.correo)) errores.correo = "Revisa el correo: parece incompleto.";
  if (!datos.mensaje) errores.mensaje = "Cuéntanos en qué podemos ayudarte.";
  return errores;
}

/**
 * Formulario de contacto. No guarda nada en el servidor: arma un mensaje con los
 * datos y abre WhatsApp hacia el número de contacto del colegio (`telefono`,
 * el mismo del footer, leído en el componente servidor con getContactInfo).
 */
export default function ContactForm({ telefono }: { telefono: string }) {
  const [errores, setErrores] = useState<Errores>({});
  const [enlace, setEnlace] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const leer = (campo: string) => String(form.get(campo) ?? "").trim();
    const datos = { nombre: leer("nombre"), correo: leer("correo"), mensaje: leer("mensaje") };
    const tel = leer("telefono");
    const nivel = leer("nivel");

    const encontrados = validar(datos);
    setErrores(encontrados);
    const primero = (Object.keys(encontrados) as Campo[])[0];
    if (primero) {
      event.currentTarget.querySelector<HTMLElement>(`#${primero}`)?.focus();
      return;
    }

    const texto = [
      "Hola, escribo desde la página del colegio.",
      "",
      `*Nombre:* ${datos.nombre}`,
      `*Teléfono:* ${tel || "No indicado"}`,
      `*Correo:* ${datos.correo}`,
      `*Nivel de interés:* ${nivel}`,
      "",
      `*Mensaje:* ${datos.mensaje}`,
    ].join("\n");
    const url = toWhatsappUrl(telefono, texto);

    const ventana = window.open(url, "_blank");
    if (ventana) ventana.opener = null;
    else window.location.href = url;
    setEnlace(url);
  }

  return (
    <div className="bg-panel rounded-[18px] p-7 sm:p-9">
      {enlace ? (
        <div className="text-[15px] leading-relaxed text-ink-soft">
          <p className="font-display font-bold text-lg text-ink mb-2">¡Gracias por escribirnos!</p>
          <p>
            Abrimos WhatsApp con tu mensaje listo. Solo falta que lo envíes desde allí y te responderemos lo antes
            posible.
          </p>
          <p className="mt-3">
            ¿No se abrió WhatsApp?{" "}
            <a href={enlace} target="_blank" rel="noopener noreferrer" className="text-gold font-semibold">
              Toca aquí para abrirlo
            </a>
            .
          </p>
          <button
            type="button"
            onClick={() => setEnlace(null)}
            className="mt-4 text-[14px] font-semibold text-ink underline underline-offset-2 cursor-pointer"
          >
            Escribir otro mensaje
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
            <div>
              <label className={labelClass} htmlFor="nombre">
                Nombre completo
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                autoComplete="name"
                placeholder="Nombre y apellido"
                className={inputClass}
                required
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={errores.nombre ? "nombre-error" : undefined}
              />
              {errores.nombre && (
                <p id="nombre-error" className={errorClass}>
                  {errores.nombre}
                </p>
              )}
            </div>
            <div>
              <label className={labelClass} htmlFor="telefono">
                Teléfono
              </label>
              <input
                id="telefono"
                name="telefono"
                type="tel"
                autoComplete="tel"
                placeholder="+57 300 000 0000"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="correo">
              Correo electrónico
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              className={inputClass}
              required
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? "correo-error" : undefined}
            />
            {errores.correo && (
              <p id="correo-error" className={errorClass}>
                {errores.correo}
              </p>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="nivel">
              Nivel de interés
            </label>
            <select id="nivel" name="nivel" className={inputClass} defaultValue="Preescolar">
              <option>Preescolar</option>
              <option>Primaria</option>
              <option>Secundaria (6° a 9°)</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="mensaje">
              Mensaje
            </label>
            <textarea
              id="mensaje"
              name="mensaje"
              placeholder="Cuéntanos en qué podemos ayudarte"
              rows={4}
              className={`${inputClass} resize-y`}
              required
              aria-invalid={Boolean(errores.mensaje)}
              aria-describedby={errores.mensaje ? "mensaje-error" : undefined}
            />
            {errores.mensaje && (
              <p id="mensaje-error" className={errorClass}>
                {errores.mensaje}
              </p>
            )}
          </div>
          <GooeyButton
            as="button"
            type="submit"
            color="var(--color-gold)"
            hoverTextColor="#fff"
            className="self-start font-bold text-[15px] px-7 py-3.5 cursor-pointer"
          >
            Enviar por WhatsApp
          </GooeyButton>
        </form>
      )}
    </div>
  );
}
