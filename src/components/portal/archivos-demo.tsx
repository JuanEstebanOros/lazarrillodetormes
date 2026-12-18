"use client";

import { toast } from "@/components/Toaster";

async function abrirArchivos(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("lz-demo-archivos", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("archivos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function guardarArchivo(file: File): Promise<string> {
  const id = crypto.randomUUID();
  const db = await abrirArchivos();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("archivos", "readwrite");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      tx.objectStore("archivos").put(file, id);
    });
    return id;
  } finally {
    db.close();
  }
}

export function DescargarArchivo({ id, nombre }: { id?: string; nombre: string }) {
  if (!id) return <>{nombre}</>;

  const descargar = async () => {
    try {
      const db = await abrirArchivos();
      const archivo = await new Promise<Blob | undefined>((resolve, reject) => {
        const tx = db.transaction("archivos", "readonly");
        const request = tx.objectStore("archivos").get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        db.close();
      });
      if (!archivo) return toast("El archivo no está disponible en este navegador");
      const url = URL.createObjectURL(archivo);
      const link = document.createElement("a");
      link.href = url;
      link.download = nombre;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast("No se pudo descargar el archivo");
    }
  };

  return <button type="button" className="cursor-pointer font-semibold underline" onClick={descargar}>{nombre}</button>;
}
