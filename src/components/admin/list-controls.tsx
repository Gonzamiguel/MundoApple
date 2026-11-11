"use client";

import { Button, Input } from "@/components/ui";

export function ListControls({
  query,
  onQuery,
  page,
  pages,
  total,
  onPage,
}: {
  query: string;
  onQuery: (value: string) => void;
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder="Buscar por código o modelo"
        className="max-w-sm"
        aria-label="Buscar por código o modelo"
      />
      <p className="text-sm text-muted">{total} {total === 1 ? "resultado" : "resultados"}</p>
      {pages > 1 ? (
        <div className="ml-auto flex items-center gap-2">
          <Button type="button" size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Anterior
          </Button>
          <span className="text-sm">{page} / {pages}</span>
          <Button type="button" size="sm" variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            Siguiente
          </Button>
        </div>
      ) : null}
    </div>
  );
}
