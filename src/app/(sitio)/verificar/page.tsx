import type { Metadata } from "next";
import { COMPRA_EJEMPLO } from "@/lib/demo-portal";
import { TITULO_CERTIFICADO, normalizarCodigo, type CompraCertificado } from "@/lib/certificados";

export const metadata: Metadata = {
  title: "Verificar certificado",
  description:
    "Comprueba si un certificado expedido por la Institución Educativa Lazarillo de Tormes es auténtico con su código de verificación.",
};

/**
 * Busca un certificado pagado por su código.
 * TODO (fase de lógica): consultar CompraCertificado en Prisma (estado "Pagado"). Por ahora solo
 * existe la compra de ejemplo: las que se hacen en el portal viven en el navegador y no llegan aquí.
 */
function buscarCertificado(codigo: string): CompraCertificado | undefined {
  return [COMPRA_EJEMPLO].find((c) => c.estado === "Pagado" && c.codigo === codigo);
}

const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

export default async function VerificarPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const raw = (await searchParams).codigo;
  const codigo = normalizarCodigo(typeof raw === "string" ? raw : "");
  const compra = codigo ? buscarCertificado(codigo) : undefined;

  return (
    <div className="min-h-[calc(100vh-110px)] px-4 pt-12 sm:pt-16 pb-[70px] bg-[radial-gradient(circle_at_15%_20%,var(--color-yellow-pale),transparent_45%),radial-gradient(circle_at_85%_80%,var(--color-terracota-soft),transparent_40%),var(--color-cream)]">
      <div className="max-w-[560px] mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-gold">Certificados</span>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold leading-tight text-ink">
          Verificar un certificado
        </h1>
        <p className="mt-3 text-muted">
          Escribe el código que aparece abajo a la derecha del certificado, con el formato LT-AAAA-NNNNNN.
        </p>

        <form action="/verificar" method="get" className="mt-6 bg-white border border-border rounded-[18px] p-4 sm:p-[22px]">
          <label htmlFor="codigo" className="block text-[13px] font-semibold text-ink-soft mb-1.5">
            Código de verificación
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="codigo"
              name="codigo"
              defaultValue={codigo}
              placeholder="LT-2026-000123"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              maxLength={20}
              className="flex-1 w-full text-base px-3.5 py-3 min-h-[46px] border border-border rounded-[10px] bg-white text-ink uppercase tracking-wide focus:outline-none focus:border-gold focus:shadow-[0_0_0_3px_rgba(240,180,41,0.3)]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center font-bold min-h-[46px] px-5 text-[15px] rounded-xl bg-ink text-white hover:bg-[#1f1d1a] cursor-pointer focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2"
            >
              Verificar
            </button>
          </div>
        </form>

        {codigo && (
          <div role="status" className="mt-5">
            {compra ? (
              <div className="rounded-[18px] border-[1.5px] border-[#b9d9a8] bg-[#f1f8ec] p-5">
                <p className="flex items-center gap-2 font-display text-lg font-extrabold text-[#2f5d1f]">
                  <span aria-hidden="true" className="grid place-items-center w-7 h-7 rounded-full bg-[#2f5d1f] text-white text-sm">
                    ✓
                  </span>
                  Certificado válido
                </p>
                <dl className="mt-3 grid gap-2 text-[14.5px]">
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <dt className="text-muted">Tipo</dt>
                    <dd className="font-semibold">{TITULO_CERTIFICADO[compra.tipo]}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <dt className="text-muted">Estudiante</dt>
                    <dd className="font-semibold">{compra.estudiante}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <dt className="text-muted">Fecha de expedición</dt>
                    <dd className="font-semibold">{fechaLarga(compra.fecha)}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <dt className="text-muted">Código</dt>
                    <dd className="font-semibold tabular-nums">{compra.codigo}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="rounded-[18px] border-[1.5px] border-[#f0c4b6] bg-[#fdf1ed] p-5">
                <p className="font-display text-lg font-extrabold text-[#8a2a1b]">
                  No encontramos un certificado con ese código
                </p>
                <p className="mt-1 text-[14.5px] text-ink-soft">
                  Revisa que esté bien escrito. Si el problema sigue, comunícate con secretaría.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
