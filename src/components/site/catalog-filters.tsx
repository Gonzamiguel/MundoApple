"use client";

import { useState, type ComponentProps } from "react";

import { Button, Dialog, DialogContent, DialogTitle, Input, Select } from "@/components/ui";
import { lineLabel } from "@/lib/text";
import { STATUS_LABEL } from "@/lib/stock";
import type { CatalogFilters } from "@/lib/filters";
import type { ModelLine, StockStatus } from "@/types/domain";

function FilterFields({
  filters,
  options,
  lock,
}: {
  filters: CatalogFilters;
  options: {
    families: string[];
    lines: string[];
    capacities: string[];
    colors: string[];
    statuses: string[];
    hasUsedBattery: boolean;
    hasNew: boolean;
    hasUsed: boolean;
  };
  lock: Partial<CatalogFilters>;
}) {
  return (
    <div className="grid gap-4">
      {lock.estado ? <input type="hidden" name="estado" value={lock.estado} /> : null}
      {lock.disponibilidad ? <input type="hidden" name="disponibilidad" value={lock.disponibilidad} /> : null}
      <label className="grid gap-2 text-sm">
        Buscar
        <Input name="q" defaultValue={filters.q ?? ""} placeholder="Modelo, color o código" />
      </label>
      {options.families.length > 1 ? (
        <label className="grid gap-2 text-sm">
          Familia
          <Select name="familia" defaultValue={filters.familia ?? ""}>
            <option value="">Todas</option>
            {options.families.map((family) => (
              <option key={family}>{family}</option>
            ))}
          </Select>
        </label>
      ) : null}
      {options.lines.length > 1 ? (
        <label className="grid gap-2 text-sm">
          Modelo
          <Select name="linea" defaultValue={filters.linea ?? ""}>
            <option value="">Todos</option>
            {options.lines.map((line) => (
              <option key={line} value={line}>
                {lineLabel(line as ModelLine)}
              </option>
            ))}
          </Select>
        </label>
      ) : null}
      {!lock.estado && (options.hasNew || options.hasUsed) ? (
        <label className="grid gap-2 text-sm">
          Estado
          <Select name="estado" defaultValue={filters.estado ?? ""}>
            <option value="">Nuevos y usados</option>
            {options.hasUsed ? <option value="usado">Usado</option> : null}
            {options.hasNew ? <option value="nuevo">Nuevo</option> : null}
          </Select>
        </label>
      ) : null}
      {options.capacities.length > 1 ? (
        <label className="grid gap-2 text-sm">
          Capacidad
          <Select name="capacidad" defaultValue={filters.capacidad ?? ""}>
            <option value="">Todas</option>
            {options.capacities.map((capacity) => (
              <option key={capacity} value={capacity}>
                {capacity} GB
              </option>
            ))}
          </Select>
        </label>
      ) : null}
      {options.colors.length > 1 ? (
        <label className="grid gap-2 text-sm">
          Color
          <Select name="color" defaultValue={filters.color ?? ""}>
            <option value="">Todos</option>
            {options.colors.map((color) => (
              <option key={color}>{color}</option>
            ))}
          </Select>
        </label>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-2 text-sm">
          Precio mín.
          <Input name="precioMin" inputMode="numeric" defaultValue={filters.precioMin ?? ""} placeholder="ARS" />
        </label>
        <label className="grid gap-2 text-sm">
          Precio máx.
          <Input name="precioMax" inputMode="numeric" defaultValue={filters.precioMax ?? ""} placeholder="ARS" />
        </label>
      </div>
      {options.hasUsedBattery ? (
        <label className="grid gap-2 text-sm">
          Batería mínima en usados
          <Input name="bateriaMin" inputMode="numeric" min={0} max={100} defaultValue={filters.bateriaMin ?? ""} placeholder="Por ejemplo, 85" />
        </label>
      ) : null}
      {!lock.disponibilidad && options.statuses.length > 1 ? (
        <label className="grid gap-2 text-sm">
          Disponibilidad
          <Select name="disponibilidad" defaultValue={filters.disponibilidad ?? ""}>
            <option value="">Todas</option>
            {options.statuses.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status as StockStatus] ?? status}
              </option>
            ))}
          </Select>
        </label>
      ) : null}
      <label className="grid gap-2 text-sm">
        Orden
        <Select name="orden" defaultValue={filters.orden ?? "tienda"}>
          <option value="tienda">Orden de la tienda</option>
          <option value="novedades">Novedades</option>
          <option value="precio_asc">Precio menor</option>
          <option value="precio_desc">Precio mayor</option>
        </Select>
      </label>
    </div>
  );
}

export function CatalogFilters({
  action,
  filters,
  options,
  lock,
}: {
  action: string;
  filters: CatalogFilters;
  options: ComponentProps<typeof FilterFields>["options"];
  lock: Partial<CatalogFilters>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <form action={action} method="get" className="hidden rounded-[28px] border border-line p-5 lg:block">
        <FilterFields filters={filters} options={options} lock={lock} />
        <Button type="submit" className="mt-5 w-full">
          Aplicar filtros
        </Button>
      </form>
      <div className="lg:hidden">
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          Filtros
        </Button>
        {open ? (
          <Dialog open onOpenChange={setOpen}>
            <DialogContent side="right">
              <DialogTitle>Filtros</DialogTitle>
              <form action={action} method="get" className="mt-6">
                <FilterFields filters={filters} options={options} lock={lock} />
                <Button type="submit" className="mt-5 w-full">
                  Ver equipos
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        ) : null}
      </div>
    </>
  );
}
