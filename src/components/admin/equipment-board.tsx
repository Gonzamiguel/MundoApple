"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ListControls } from "@/components/admin/list-controls";
import { SaleDialog } from "@/components/admin/sale-dialog";
import { Badge, Button } from "@/components/ui";
import { formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import { matchesListingQuery, pageOf, sortNewest } from "@/lib/paging";
import { isInStore, STATUS_LABEL } from "@/lib/stock";
import { registerSaleAction } from "@/server/actions";
import type { Listing } from "@/types/domain";

const filters = [
  ["local", "En el local"],
  ["reservados", "Reservados"],
  ["vendidos", "Vendidos"],
  ["ocultos", "Ocultos"],
  ["todos", "Todos"],
] as const;

type EquipmentFilter = (typeof filters)[number][0];

function matchesFilter(listing: Listing, filter: EquipmentFilter) {
  if (filter === "todos") return true;
  if (listing.archived) return false;
  if (filter === "reservados") return listing.stockStatus === "reservado";
  if (filter === "vendidos") return listing.stockStatus === "vendido";
  if (filter === "ocultos") return listing.stockStatus === "oculto";
  return isInStore(listing) && listing.stockStatus !== "oculto";
}

function coverUrl(listing: Listing) {
  const cover = listing.images.find((image) => image.isCover && image.url);
  return cover?.url ?? listing.images.find((image) => image.url)?.url ?? null;
}

export function EquipmentBoard({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<EquipmentFilter>("local");
  const [soldTarget, setSoldTarget] = useState<Listing | null>(null);
  const [pending, setPending] = useState(false);
  const filtered = sortNewest(listings.filter((item) => matchesFilter(item, filter) && matchesListingQuery(item, query)));
  const view = pageOf(filtered, page);

  function chooseFilter(next: EquipmentFilter) {
    setFilter(next);
    setPage(1);
  }

  async function confirmSale(quantity: number, salePrice: string) {
    if (!soldTarget) return;
    setPending(true);
    const result = await registerSaleAction(soldTarget.id, quantity, salePrice);
    setPending(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    setSoldTarget(null);
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {filters.map(([id, label]) => (
          <Button key={id} type="button" size="sm" variant={filter === id ? "primary" : "secondary"} onClick={() => chooseFilter(id)}>
            {label}
          </Button>
        ))}
      </div>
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
      <div className="overflow-x-auto rounded-[28px] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Equipo</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Costo USD</th>
              <th className="px-4 py-3">Web</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {view.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-muted">
                  {filter === "vendidos" ? "Todavía no hay equipos vendidos." : "No hay equipos en esta vista."}
                </td>
              </tr>
            ) : null}
            {view.items.map((listing) => {
              const photo = coverUrl(listing);
              const canSell = isInStore(listing) && listing.quantity > 0;
              return (
                <tr key={listing.id} className="border-t border-line">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-mist">
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photo} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="px-1 text-center text-[10px] text-muted">Sin foto</span>
                        )}
                      </div>
                      <div>
                        <Link href={`/admin/productos/${listing.id}`} className="font-medium hover:underline">
                          {listing.modelName}
                        </Link>
                        <p className="text-muted">
                          {listing.internalCode} · {listing.storageGb} GB · {listing.colorName ?? "Color a confirmar"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {STATUS_LABEL[listing.stockStatus]}
                    {listing.archived ? <Badge className="mt-2">Archivado</Badge> : null}
                  </td>
                  <td className="px-4 py-4">{formatArsFromCents(listing.cashArsCents)}</td>
                  <td className="px-4 py-4">{listing.costUsdCents == null ? "Sin costo" : formatUsdFromCents(listing.costUsdCents)}</td>
                  <td className="px-4 py-4">{listing.published && listing.stockStatus !== "oculto" ? <Badge>Visible</Badge> : <Badge>Oculta</Badge>}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      {canSell ? (
                        <Button type="button" size="sm" variant="secondary" disabled={pending} onClick={() => setSoldTarget(listing)}>
                          Vender
                        </Button>
                      ) : null}
                      <Button type="button" size="sm" variant="secondary" asChild>
                        <Link href={`/admin/productos/${listing.id}`}>Abrir</Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <SaleDialog listing={soldTarget} open={Boolean(soldTarget)} onOpenChange={(open) => !open && setSoldTarget(null)} onConfirm={(quantity, price) => void confirmSale(quantity, price)} />
    </div>
  );
}
