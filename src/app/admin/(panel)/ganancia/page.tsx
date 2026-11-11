import { EarningsBoard } from "@/components/admin/earnings-board";
import { listSales } from "@/lib/firebase/store";

export default async function EarningsPage() {
  const sales = await listSales();
  const monthKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .slice(0, 7);
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Ganancia</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Cada venta guarda el precio cobrado. El costo sale de la ficha en el momento de la venta. Si faltaba, lo podés completar acá. Los totales solo suman las ventas que tienen los dos importes.
        </p>
      </div>
      {sales.status !== "ok" ? <p className="text-sm">{sales.message}</p> : null}
      <EarningsBoard sales={sales.data} monthKey={monthKey} />
    </div>
  );
}
