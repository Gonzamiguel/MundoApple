"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ListControls } from "@/components/admin/list-controls";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input, Select } from "@/components/ui";
import { formatArsFromCents } from "@/lib/money";
import { matchesListingQuery, pageOf } from "@/lib/paging";
import { lineProfit, profitTotals } from "@/lib/sales";
import { updateSaleCostAction, voidSaleAction } from "@/server/actions";
import type { SaleRecord } from "@/types/domain";

function monthInArgentina(iso: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit" })
    .format(new Date(iso))
    .slice(0, 7);
}

export function EarningsBoard({ sales, monthKey }: { sales: SaleRecord[]; monthKey: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState<"todo" | "mes">("todo");
  const [pending, setPending] = useState<string | null>(null);
  const [voidTarget, setVoidTarget] = useState<SaleRecord | null>(null);

  const visible = sales
    .filter((sale) => !sale.voided)
    .filter((sale) => period === "todo" || monthInArgentina(sale.soldAt) === monthKey)
    .filter((sale) => matchesListingQuery(sale, query))
    .sort((a, b) => b.soldAt.localeCompare(a.soldAt));
  const totals = profitTotals(visible);
  const view = pageOf(visible, page);

  async function run(id: string, task: () => Promise<{ ok: boolean; message: string }>) {
    setPending(id);
    const result = await task();
    setPending(null);
    if (!result.ok) toast.error(result.message);
    else toast.success(result.message);
    setVoidTarget(null);
    router.refresh();
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <ListControls
          query={query}
          onQuery={(value) => {
            setQuery(value);
            setPage(1);
          }}
          page={view.page}
          pages={view.pages}
          total={view.total}
          onPage={setPage}
        />
        <label className="grid gap-1 text-sm">
          Período
          <Select
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value === "mes" ? "mes" : "todo");
              setPage(1);
            }}
            className="w-40"
          >
            <option value="todo">Todo</option>
            <option value="mes">Este mes</option>
          </Select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Comprado", totals.cost],
          ["Cobrado", totals.revenue],
          ["Ganancia", totals.profit],
        ].map(([label, value]) => (
          <article key={String(label)} className="rounded-[28px] bg-white p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{formatArsFromCents(Number(value))}</p>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted">
        {totals.complete} ventas con costo y precio cobrado entran en los totales.
        {totals.pending > 0 ? ` ${totals.pending} siguen sin costo y no se suman.` : ""}
      </p>
      <div className="overflow-x-auto rounded-[28px] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Venta</th>
              <th className="px-4 py-3">Costo</th>
              <th className="px-4 py-3">Cobrado</th>
              <th className="px-4 py-3">Ganancia</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {view.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-muted">Todavía no hay ventas anotadas en este período.</td>
              </tr>
            ) : null}
            {view.items.map((sale) => {
              const profit = lineProfit(sale);
              return (
                <tr key={sale.id} className="border-t border-line align-top">
                  <td className="px-4 py-4">
                    <p className="font-medium">{sale.modelName}</p>
                    <p className="text-muted">
                      {sale.internalCode} · {sale.quantity} {sale.quantity === 1 ? "unidad" : "unidades"} · {new Date(sale.soldAt).toLocaleString("es-AR")}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    {sale.unitCostArsCents == null ? (
                      <form
                        className="flex gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const cost = String(new FormData(event.currentTarget).get("cost") ?? "");
                          void run(sale.id, () => updateSaleCostAction(sale.id, cost));
                        }}
                      >
                        <Input name="cost" placeholder="Costo por unidad" className="h-9 w-36" />
                        <Button type="submit" size="sm" variant="secondary" disabled={pending === sale.id}>Guardar</Button>
                      </form>
                    ) : (
                      formatArsFromCents(sale.unitCostArsCents * sale.quantity)
                    )}
                  </td>
                  <td className="px-4 py-4">{formatArsFromCents(sale.unitSaleArsCents * sale.quantity)}</td>
                  <td className="px-4 py-4">{profit == null ? "Pendiente" : formatArsFromCents(profit)}</td>
                  <td className="px-4 py-4">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setVoidTarget(sale)}>Anular</Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Dialog open={Boolean(voidTarget)} onOpenChange={(open) => !open && setVoidTarget(null)}>
        <DialogContent>
          <DialogTitle>Anular venta</DialogTitle>
          <DialogDescription>
            {voidTarget ? `${voidTarget.modelName} (${voidTarget.internalCode}) vuelve al inventario y deja de sumar en la ganancia.` : ""}
          </DialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setVoidTarget(null)}>Cancelar</Button>
            <Button type="button" onClick={() => voidTarget && void run(voidTarget.id, () => voidSaleAction(voidTarget.id))}>
              Anular venta
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
