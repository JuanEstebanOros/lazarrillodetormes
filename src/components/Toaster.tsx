"use client";

import { useEffect, useState } from "react";

const EVENT = "lz-toast";

/** Muestra un aviso corto abajo en el centro. Se puede llamar desde cualquier componente cliente. */
export function toast(text: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));
}

export default function Toaster() {
  const [text, setText] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer = 0;
    const onToast = (e: Event) => {
      setText((e as CustomEvent<string>).detail);
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), 2800);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className={`lz-toast${visible ? " show" : ""}`} role="status" aria-live="polite">
      {text}
    </div>
  );
}
