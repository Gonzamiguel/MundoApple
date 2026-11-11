import { listEvents } from "@/lib/firebase/store";

export default async function InsightsPage() {
  const events = await listEvents();
  const views = events.data.filter((event) => event.type === "product_view");
  const whatsapp = events.data.filter((event) => event.type === "whatsapp_click");
  const instagram = events.data.filter((event) => event.type === "instagram_click");
  const counts = new Map<string, number>();
  for (const event of [...views, ...whatsapp]) {
    if (!event.listingId) continue;
    counts.set(event.listingId, (counts.get(event.listingId) ?? 0) + 1);
  }
  const ranking = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Consultas</h1>
        <p className="mt-2 text-sm text-muted">Solo se muestran registros reales. Si todavía no hay visitas, los contadores quedan en cero.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Vistas de fichas", views.length],
          ["Clics de WhatsApp", whatsapp.length],
          ["Clics de Instagram", instagram.length],
        ].map(([label, value]) => (
          <article key={String(label)} className="rounded-[28px] bg-white p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <section className="rounded-[28px] bg-white p-5">
        <h2 className="font-semibold">Equipos con más actividad</h2>
        {ranking.length === 0 ? <p className="mt-3 text-sm text-muted">Todavía no hay consultas registradas.</p> : null}
        <ul className="mt-3 grid gap-2 text-sm">
          {ranking.map(([id, count]) => (
            <li key={id} className="flex justify-between border-t border-line pt-2">
              <span>{id}</span>
              <span>{count}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
