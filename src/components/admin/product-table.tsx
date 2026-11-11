"use client";

import Link from "next/link";
import { useState } from "react";

import { ListControls } from "@/components/admin/list-controls";
import { Badge } from "@/components/ui";
import { formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import { matchesListingQuery, pageOf, sortNewest } from "@/lib/paging";
import { STATUS_LABEL } from "@/lib/stock";
import type { Listing } from "@/types/domain";

export function ProductTable({ listings }: { listings: Listing[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const filtered = sortNewest(listings.filter((item) => matchesListingQuery(item, query)));
  const view = pageOf(filtered, page);

  return (
    <div className="grid gap-4">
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
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Equipo</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Costo USD</th>
              <th className="px-4 py-3">Web</th>
            </tr>
          </thead>
          <tbody>
            {view.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-muted">No hay equipos con ese código o modelo.</td>
              </tr>
            ) : null}
            {view.items.map((listing) => (
              <tr key={listing.id} className="border-t border-line">
                <td className="px-4 py-4">
                  <Link href={`/admin/productos/${listing.id}`} className="font-medium hover:underline">
                    {listing.modelName}
                  </Link>
                  <p className="text-muted">{listing.internalCode} · {listing.storageGb} GB · {listing.colorName ?? "Color a confirmar"}</p>
                </td>
                <td className="px-4 py-4">{STATUS_LABEL[listing.stockStatus]}</td>
                <td className="px-4 py-4">{formatArsFromCents(listing.cashArsCents)}</td>
                <td className="px-4 py-4">{listing.costUsdCents == null ? "Sin costo" : formatUsdFromCents(listing.costUsdCents)}</td>
                <td className="px-4 py-4">{listing.published ? <Badge>Visible</Badge> : <Badge>Oculta</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
