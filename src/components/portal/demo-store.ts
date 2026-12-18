"use client";

import { useSyncExternalStore } from "react";
import { createDemoState, DEMO_ACCOUNTS, DEMO_VERSION, type DemoState, type SesionDemo } from "@/lib/demo-portal";

/*
 * Estado de ejemplo compartido por todos los portales (lo que guarda el docente lo ve rectoría
 * y el estudiante). Se guarda en el localStorage de este navegador, así que se conserva al
 * recargar y al cambiar de cuenta; otras pestañas abiertas se actualizan solas.
 * TODO (fase de lógica): reemplazar por lecturas y Server Actions sobre Prisma, y quitar el
 * localStorage (los datos reales no pueden vivir en el navegador).
 */

const STATE_KEY = "lz-demo-state";

/** Estado del servidor y de la hidratación: siempre el inicial. */
const serverState: DemoState = createDemoState();
let state: DemoState | undefined;
const stateListeners = new Set<() => void>();

function readStored(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    return parsed?.version === DEMO_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

function save(s: DemoState) {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    // localStorage lleno o bloqueado (modo privado estricto): el estado dura hasta recargar.
  }
}

const getState = (): DemoState => {
  if (state === undefined) state = readStored() ?? createDemoState();
  return state;
};

const emit = () => stateListeners.forEach((l) => l());

/** Si otra pestaña cambia los datos de prueba, esta los toma. */
function onStorage(e: StorageEvent) {
  if (e.key !== STATE_KEY && e.key !== null) return;
  state = readStored() ?? createDemoState();
  emit();
}

const subscribeState = (fn: () => void) => {
  if (!stateListeners.size) window.addEventListener("storage", onStorage);
  stateListeners.add(fn);
  return () => {
    stateListeners.delete(fn);
    if (!stateListeners.size) window.removeEventListener("storage", onStorage);
  };
};

export function useDemoState() {
  return useSyncExternalStore(subscribeState, getState, () => serverState);
}

export function updateDemo(fn: (s: DemoState) => DemoState) {
  state = fn(getState());
  save(state);
  emit();
}

/** Borra todo lo registrado y vuelve a los datos de prueba iniciales. */
export function resetDemo() {
  state = createDemoState();
  save(state);
  emit();
}

/*
 * Sesión de prueba guardada en sessionStorage (dura mientras la pestaña esté abierta).
 * TODO (fase de lógica): reemplazar por la sesión de NextAuth con el rol del usuario.
 */
const SESSION_KEY = "lz-demo-session";
let session: SesionDemo | null | undefined;
const sessionListeners = new Set<() => void>();

function readSession(): SesionDemo | null {
  if (session === undefined) {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? "null") as SesionDemo | null;
      // Una sesión de una versión anterior del prototipo (sin cuenta vigente) no sirve.
      const cuenta = saved ? DEMO_ACCOUNTS[saved.email] : undefined;
      if (cuenta) {
        const { passHash: _omit, ...rest } = cuenta;
        void _omit;
        session = { email: saved!.email, ...rest };
      } else session = null;
    } catch {
      session = null;
    }
  }
  return session;
}

const subscribeSession = (fn: () => void) => {
  sessionListeners.add(fn);
  return () => sessionListeners.delete(fn);
};

/** undefined mientras no se sabe (servidor e hidratación); null si no hay sesión. */
export function useDemoSession(): SesionDemo | null | undefined {
  return useSyncExternalStore(subscribeSession, readSession, () => undefined);
}

export function setDemoSession(next: SesionDemo | null) {
  session = next;
  try {
    if (next) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // sessionStorage bloqueado (modo privado estricto): la sesión dura hasta recargar.
  }
  sessionListeners.forEach((l) => l());
}
