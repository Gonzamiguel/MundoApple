"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge, Button, Select, Textarea } from "@/components/ui";
import { parseInventoryCsv } from "@/lib/csv";
import { classifyImport } from "@/lib/duplicates";
import { formatArsFromCents } from "@/lib/money";
import { importInventoryAction } from "@/server/actions";

export function ImportWizard({ existingIds }: { existingIds: string[] }) {
  const router = useRouter();
  const [csv, setCsv] = useState("");
  const [strategy, setStrategy] = useState<"skip" | "update">("skip");
  const [pending, setPending] = useState(false);
  const preview = useMemo(() => (csv.trim() ? parseInventoryCsv(csv) : { rows: [], invalid: [] }), [csv]);
  const plan = useMemo(() => classifyImport(preview.rows, existingIds), [preview.rows, existingIds]);

  async function loadFile(file: File) {
    if (file.name.endsWith(".xlsx")) {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/import/xlsx", { method: "POST", body });
      const payload = (await response.json()) as { csv?: string; message?: string };
      if (!response.ok || !payload.csv) {
        toast.error(payload.message ?? "No se pudo leer el Excel.");
        return;
      }
      setCsv(payload.csv);
      return;
    }
    setCsv(await file.text());
  }

  async function confirm() {
    setPending(true);
    const result = await importInventoryAction(csv, strategy);
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else {
      toast.success(result.message);
      router.refresh();
    }
  }

  return (
    <div className="grid gap-5">
      <label className="grid gap-2 text-sm">
        Archivo CSV o Excel
        <input
          type="file"
          accept=".csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void loadFile(file);
          }}
        />
      </label>
      <label className="grid gap-2 text-sm">
        O pegá el CSV
        <Textarea className="min-h-40 font-mono text-xs" value={csv} onChange={(event) => setCsv(event.target.value)} />
      </label>
      <label className="grid max-w-sm gap-2 text-sm">
        Si el código ya existe
        <Select value={strategy} onChange={(event) => setStrategy(event.target.value as "skip" | "update")}>
          <option value="skip">Omitir y conservar lo editado</option>
          <option value="update">Actualizar precios y disponibilidad, sin borrar fotos ni textos</option>
        </Select>
      </label>
      {preview.invalid.length > 0 ? (
        <div className="rounded-3xl border border-line bg-white p-4 text-sm">
          <p className="font-medium">Filas omitidas</p>
          <ul className="mt-2 grid gap-1 text-muted">
            {preview.invalid.map((row) => (
              <li key={`${row.lineNumber}-${row.reason}`}>Línea {row.lineNumber}: {row.reason}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {plan.length > 0 ? (
        <div className="overflow-x-auto rounded-[28px] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Equipo</th>
                <th className="px-4 py-3">Efectivo</th>
                <th className="px-4 py-3">Acción</th>
              </tr>
            </thead>
            <tbody>
              {plan.map((item) => (
                <tr key={item.row.id} className="border-t border-line">
                  <td className="px-4 py-3">{item.row.id}</td>
                  <td className="px-4 py-3">
                    {item.row.model} · {item.row.storageGb} GB · {item.row.color ?? "Color a confirmar"}
                    {item.row.batteryPercent != null ? ` · ${item.row.batteryPercent}%` : ""}
                  </td>
                  <td className="px-4 py-3">{formatArsFromCents(item.row.cashArsCents)}</td>
                  <td className="px-4 py-3">
                    <Badge>{item.action === "create" ? "Nueva" : item.action === "duplicate" ? (strategy === "skip" ? "Se omite" : "Se actualiza") : "Inválida"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <Button type="button" disabled={pending || plan.length === 0} onClick={() => void confirm()}>
        {pending ? "Importando..." : "Confirmar importación"}
      </Button>
    </div>
  );
}
