"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { DeviceArt } from "@/components/device-art";
import { Button, Input, Select, Switch, Textarea } from "@/components/ui";
import { colorHexFor } from "@/features/catalog/color";
import { saveListingAction } from "@/server/actions";
import { centsToFormAmount, computeAutomaticPrices, formatArsFromCents, parseLooseDecimalToCents } from "@/lib/money";
import { listingSlug, parseModelIdentity } from "@/lib/text";
import { listingFormSchema, type ListingFormValues } from "@/lib/validation/listing";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {error ? <span className="text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

export function ListingForm({
  values,
  editing,
  nextCodes,
  pricing,
}: {
  values: ListingFormValues;
  editing: boolean;
  nextCodes?: { usado: string; nuevo: string };
  pricing: { usdRateScaled: number; surchargeBps: number };
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema) as Resolver<ListingFormValues>,
    defaultValues: values,
  });
  const watched = useWatch({ control: form.control });
  const automatic = watched.priceMode !== "manual";
  useEffect(() => {
    if (!automatic) return;
    const usdCents = parseLooseDecimalToCents(watched.priceUsd || "");
    if (usdCents == null) return;
    const prices = computeAutomaticPrices(usdCents, pricing.usdRateScaled, pricing.surchargeBps);
    form.setValue("cashArs", centsToFormAmount(prices.cashArsCents));
    form.setValue("listArs", centsToFormAmount(prices.listArsCents));
  }, [automatic, watched.priceUsd, pricing.usdRateScaled, pricing.surchargeBps, form]);
  const previewCents = parseLooseDecimalToCents(watched.cashArs || "0") ?? 0;
  const previewColor = colorHexFor(watched.modelName || "iPhone", watched.colorPending ? null : watched.colorName ?? null);

  function fillIdentity() {
    const name = form.getValues("modelName").trim();
    if (!name) return;
    const identity = parseModelIdentity(name);
    if (!form.getValues("family")) form.setValue("family", identity.family);
    form.setValue("line", identity.line);
    if (!form.getValues("title")) form.setValue("title", name);
    const summary = `${name} publicado por Mundo Apple en San Juan. Consultá disponibilidad y medios de pago.`;
    if (!form.getValues("shortDescription")) form.setValue("shortDescription", summary);
    if (!form.getValues("description")) form.setValue("description", summary);
    if (!form.getValues("seoTitle")) form.setValue("seoTitle", `${name} en San Juan`);
    if (!form.getValues("seoDescription")) form.setValue("seoDescription", summary);
    const id = form.getValues("id");
    if (id && !form.getValues("slug")) {
      form.setValue(
        "slug",
        listingSlug(name, Number(form.getValues("storageGb")) || 128, form.getValues("colorPending") ? null : form.getValues("colorName"), id),
      );
    }
  }

  async function onSubmit(input: ListingFormValues) {
    setPending(true);
    const result = await saveListingAction(input);
    setPending(false);
    if (!result.ok) {
      if (result.message.includes("parecida")) setNeedsConfirm(true);
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    router.push(`/admin/productos/${input.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid gap-8">
        <section className="rounded-[28px] bg-white p-5">
          <h2 className="text-lg font-semibold">Identificación</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Código interno" error={form.formState.errors.id?.message}>
              <Input {...form.register("id")} disabled={editing} />
              {editing ? null : (
                <span className="text-xs text-muted">
                  Se asigna solo: U para usados y N para sellados. Anotalo en la caja. Podés cambiarlo si el equipo ya tenía etiqueta.
                </span>
              )}
            </Field>
            <Field label="Modelo" error={form.formState.errors.modelName?.message}>
              <Input {...form.register("modelName")} onBlur={fillIdentity} />
            </Field>
            <Field label="Familia" error={form.formState.errors.family?.message}>
              <Input {...form.register("family")} />
            </Field>
            <Field label="Línea">
              <Select {...form.register("line")}>
                <option value="standard">Estándar</option>
                <option value="plus">Plus</option>
                <option value="pro">Pro</option>
                <option value="pro_max">Pro Max</option>
              </Select>
            </Field>
            <Field label="Capacidad (GB)" error={form.formState.errors.storageGb?.message}>
              <Input type="number" {...form.register("storageGb")} />
            </Field>
            <Field label="Color" error={form.formState.errors.colorName?.message}>
              <Input {...form.register("colorName")} disabled={watched.colorPending} />
            </Field>
            <label className="flex items-center gap-3 text-sm">
              <Controller name="colorPending" control={form.control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
              Color pendiente
            </label>
            <Field label="Condición">
              <Select
                {...form.register("condition")}
                onChange={(event) => {
                  void form.register("condition").onChange(event);
                  if (editing || !nextCodes) return;
                  const next = event.target.value === "nuevo" ? "nuevo" : "usado";
                  const current = form.getValues("id");
                  if (!current || current === nextCodes.usado || current === nextCodes.nuevo) {
                    form.setValue("id", nextCodes[next]);
                  }
                }}
              >
                <option value="usado">Usado</option>
                <option value="nuevo">Nuevo sellado</option>
              </Select>
            </Field>
            <Field label="Slug" error={form.formState.errors.slug?.message}>
              <Input {...form.register("slug")} />
            </Field>
            <div className="flex items-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  form.setValue(
                    "slug",
                    listingSlug(
                      form.getValues("modelName"),
                      Number(form.getValues("storageGb")) || 128,
                      form.getValues("colorPending") ? null : form.getValues("colorName"),
                      form.getValues("id") || "unidad",
                    ),
                  )
                }
              >
                Generar slug
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-5">
          <h2 className="text-lg font-semibold">Estado y stock</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Batería %" error={form.formState.errors.batteryPercent?.message}>
              <Input {...form.register("batteryPercent")} disabled={watched.condition === "nuevo"} placeholder={watched.condition === "nuevo" ? "No aplica" : "88"} />
            </Field>
            <Field label="Condición estética" error={form.formState.errors.aestheticCondition?.message}>
              <Input {...form.register("aestheticCondition")} />
            </Field>
            <Field label="Disponibilidad">
              <Select {...form.register("stockStatus")}>
                <option value="disponible">Disponible</option>
                <option value="reservado">Reservado</option>
                {watched.stockStatus === "vendido" ? <option value="vendido">Vendido</option> : null}
                <option value="proximo_ingreso">Próximo ingreso</option>
                <option value="consultar">Consultar disponibilidad</option>
                <option value="oculto">Oculto</option>
              </Select>
              <span className="text-xs text-muted">Para dejarlo vendido usá Anotar venta, así se guarda el precio cobrado.</span>
            </Field>
            <Field label="Cantidad" error={form.formState.errors.quantity?.message}>
              <Input type="number" min={0} {...form.register("quantity")} />
            </Field>
            <Field label="Observaciones">
              <Textarea {...form.register("observations")} className="md:col-span-2" />
            </Field>
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-5">
          <h2 className="text-lg font-semibold">Contenido</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Título" error={form.formState.errors.title?.message}>
              <Input {...form.register("title")} />
            </Field>
            <Field label="Descripción corta" error={form.formState.errors.shortDescription?.message}>
              <Textarea {...form.register("shortDescription")} />
            </Field>
            <Field label="Descripción" error={form.formState.errors.description?.message}>
              <Textarea {...form.register("description")} />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Pantalla"><Textarea {...form.register("display")} /></Field>
              <Field label="Procesador"><Textarea {...form.register("processor")} /></Field>
              <Field label="Cámaras"><Textarea {...form.register("cameras")} /></Field>
              <Field label="Almacenamiento"><Textarea {...form.register("storageNote")} /></Field>
              <Field label="Conectividad"><Textarea {...form.register("connectivity")} /></Field>
              <Field label="Puerto"><Input {...form.register("port")} /></Field>
              <Field label="Sistema operativo"><Textarea {...form.register("os")} /></Field>
              <Field label="Extras, uno por línea"><Textarea {...form.register("extras")} /></Field>
              <Field label="Fuente"><Input {...form.register("sourceUrl")} /></Field>
              <Field label="Nota de fuente"><Textarea {...form.register("sourceNote")} /></Field>
              <Field label="SEO título" error={form.formState.errors.seoTitle?.message}><Input {...form.register("seoTitle")} /></Field>
              <Field label="SEO descripción" error={form.formState.errors.seoDescription?.message}><Textarea {...form.register("seoDescription")} /></Field>
            </div>
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-5">
          <h2 className="text-lg font-semibold">Comercial</h2>
          <p className="mt-2 text-xs text-muted">
            Cargá los dólares. Con la cotización de {formatArsFromCents(pricing.usdRateScaled)} por dólar y el recargo del {pricing.surchargeBps / 100} %, el efectivo y la lista se completan solos. El costo es lo que pagaste vos: no se publica y después entra en Ganancia.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Costo USD" error={form.formState.errors.costUsd?.message}>
              <Input {...form.register("costUsd")} placeholder="Lo que pagaste por esta unidad" />
            </Field>
            <Field label="Precio de venta USD" error={form.formState.errors.priceUsd?.message}><Input {...form.register("priceUsd")} /></Field>
            <Field label="Modo de precio">
              <Select {...form.register("priceMode")}>
                <option value="automatico">Automático, según cotización</option>
                <option value="manual">Manual, pesos escritos a mano</option>
              </Select>
            </Field>
            <Field label="Efectivo ARS" error={form.formState.errors.cashArs?.message}>
              <Input {...form.register("cashArs")} readOnly={automatic} className={automatic ? "bg-mist" : undefined} />
            </Field>
            <Field label="Precio de lista ARS" error={form.formState.errors.listArs?.message}>
              <Input {...form.register("listArs")} readOnly={automatic} className={automatic ? "bg-mist" : undefined} />
            </Field>
            <p className="text-xs text-muted md:col-span-2">
              Las cuotas siguen siendo el importe de cada cuota que ya está cargado. No se recalculan al cambiar el dólar.
            </p>
            {([3, 6, 9, 12] as const).map((count) => (
              <div key={count} className="grid gap-2">
                <Field label={`Cuota ${count}`} error={form.formState.errors[`cuota${count}`]?.message}>
                  <Input {...form.register(`cuota${count}`)} />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <Controller name={`cuota${count}Enabled`} control={form.control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
                  Publicar plan de {count}
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-5">
          <h2 className="text-lg font-semibold">Publicación</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="flex items-center gap-3 text-sm">
              <Controller name="published" control={form.control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
              Visible en la web
            </label>
            <label className="flex items-center gap-3 text-sm">
              <Controller name="featured" control={form.control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
              Destacado
            </label>
            <Field label="Orden del destacado"><Input type="number" {...form.register("featureOrder")} /></Field>
            <Field label="Prioridad"><Input type="number" {...form.register("priority")} /></Field>
          </div>
          {needsConfirm ? (
            <label className="mt-4 flex items-center gap-3 text-sm">
              <Controller name="confirmSimilar" control={form.control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
              Confirmo que es otra unidad y no un duplicado.
            </label>
          ) : null}
          <Button type="submit" className="mt-6" disabled={pending}>
            {pending ? "Guardando..." : "Guardar publicación"}
          </Button>
        </section>
      </div>
      <aside className="h-fit rounded-[28px] border border-line bg-white p-4 xl:sticky xl:top-6">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Vista previa</p>
        <div className="mt-3 h-64 overflow-hidden rounded-[24px] bg-mist">
          <DeviceArt modelName={watched.modelName || "iPhone"} colorHex={previewColor} showLegend />
        </div>
        <h3 className="mt-4 text-xl font-semibold">{watched.modelName || "Modelo"}</h3>
        <p className="text-sm text-muted">
          {watched.storageGb || "—"} GB · {watched.colorPending || !watched.colorName ? "Color a confirmar" : watched.colorName}
        </p>
        <p className="mt-3 text-2xl font-semibold">{formatArsFromCents(previewCents)}</p>
        <p className="mt-2 text-xs text-muted">
          {editing
            ? "La vista previa usa el dibujo. La foto real de esta unidad está arriba y es la que se publica."
            : "Guardá la ficha. En la pantalla siguiente subís las fotos de esta unidad."}
        </p>
      </aside>
    </form>
  );
}
