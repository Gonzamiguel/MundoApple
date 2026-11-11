"use client";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">No se pudo mostrar esta página</h1>
      <p className="mt-3 text-sm text-muted">Hubo un problema al cargar la información. Podés intentar de nuevo.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-ink px-5 py-3 text-sm text-white">
        Reintentar
      </button>
    </div>
  );
}
