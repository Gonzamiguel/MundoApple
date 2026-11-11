import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">No encontramos esa página</h1>
      <p className="mt-3 text-sm text-muted">El equipo puede haber dejado de publicarse o el enlace cambió.</p>
      <Link href="/catalogo" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm text-white">
        Volver al catálogo
      </Link>
    </div>
  );
}
