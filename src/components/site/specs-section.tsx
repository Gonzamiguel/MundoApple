"use client";

import { useState } from "react";

import { buttonClass } from "@/components/button-styles";

export function SpecsSection({
  rows,
  extras,
  sourceUrl,
  sourceNote,
}: {
  rows: [string, string][];
  extras: string[];
  sourceUrl: string | null;
  sourceNote: string | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-8 lg:mt-14">
      <h2 className="text-2xl font-semibold tracking-tight">Ficha técnica</h2>
      <p className="mt-3 max-w-3xl text-sm text-muted">
        Los datos generales corresponden al modelo publicado por Apple. La batería, el color, el estado y el precio corresponden a esta unidad.
      </p>
      <div className={open ? "" : "relative max-h-28 overflow-hidden"}>
        <dl className="mt-6 divide-y divide-line border-y border-line">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-sm leading-6">{value}</dd>
            </div>
          ))}
          {extras.length > 0 ? (
            <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
              <dt className="text-sm text-muted">Características adicionales</dt>
              <dd className="text-sm leading-6">{extras.join(" · ")}</dd>
            </div>
          ) : null}
        </dl>
        {open ? null : <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />}
      </div>
      <button type="button" className={buttonClass("secondary", "mt-4")} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? "Ocultar ficha técnica" : "Ver ficha técnica"}
      </button>
      {open && sourceUrl ? (
        <p className="mt-4 text-xs text-muted">
          Fuente:{" "}
          <a href={sourceUrl} className="underline" target="_blank" rel="noopener noreferrer">
            ficha de Apple
          </a>
          . {sourceNote}
        </p>
      ) : null}
    </section>
  );
}
