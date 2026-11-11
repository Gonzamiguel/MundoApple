"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-[28px] bg-white p-8">
      <h1 className="text-2xl font-semibold">No se pudo cargar esta sección</h1>
      <button type="button" onClick={reset} className="mt-4 rounded-full bg-ink px-4 py-2 text-sm text-white">
        Reintentar
      </button>
    </div>
  );
}
