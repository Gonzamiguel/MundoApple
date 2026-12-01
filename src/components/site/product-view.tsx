import Link from "next/link";

import { ConsultLink } from "@/components/consult-link";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import { ProductGallery } from "@/components/site/gallery";
import { ProductCard } from "@/components/site/product-card";
import { SpecsSection } from "@/components/site/specs-section";
import { ViewBeacon } from "@/components/view-beacon";
import { buttonClass } from "@/components/button-styles";
import { consultTarget, schemaAvailability, specEntries, toProductCard, visibleFinancing } from "@/features/catalog/present";
import { buildInstallmentInquiry, buildWhatsAppUrl } from "@/lib/whatsapp";
import { centsToDecimalString, formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import { publicAvailability } from "@/lib/stock";
import { siteUrl } from "@/lib/utils";
import type { BusinessSettings, Listing } from "@/types/domain";

export function ProductView({
  listing,
  related,
  business,
  conditions,
}: {
  listing: Listing;
  related: Listing[];
  business: BusinessSettings;
  conditions: string;
}) {
  const consult = consultTarget(listing, business);
  const availability = publicAvailability(listing);
  const plans = visibleFinancing(listing);
  const specs = specEntries(listing.specs);
  const actualPhotos = listing.images.filter((image) => image.kind === "actual" && image.url);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${listing.modelName} ${listing.storageGb} GB${listing.colorName ? ` ${listing.colorName}` : ""}`,
    sku: listing.internalCode,
    brand: { "@type": "Brand", name: "Apple" },
    description: listing.shortDescription,
    itemCondition: listing.condition === "nuevo" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      priceCurrency: "ARS",
      price: centsToDecimalString(listing.cashArsCents),
      availability: schemaAvailability(listing),
      url: `${siteUrl()}/producto/${listing.slug}`,
      seller: { "@type": "Organization", name: business.name },
    },
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-5 lg:px-5 lg:py-14">
      <ViewBeacon listingId={listing.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted" aria-label="Miga de pan">
        <Link href="/">Inicio</Link>
        <span> / </span>
        <Link href="/catalogo">Catálogo</Link>
        <span> / </span>
        <span className="text-ink">{listing.modelName}</span>
      </nav>
      <div className="mt-4 grid gap-5 lg:mt-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-10">
        <ProductGallery images={listing.images} modelName={listing.modelName} colorHex={listing.colorHex} />
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            {listing.brand} · {listing.condition === "nuevo" ? "Nuevo" : "Usado"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight lg:mt-3 lg:text-5xl">{listing.title}</h1>
          <p className="mt-2 text-base text-muted lg:mt-4 lg:text-lg">
            {listing.storageGb} GB
            {listing.colorName ? ` · ${listing.colorName}` : " · Color a confirmar"}
          </p>
          {listing.stockStatus === "vendido" ? (
            <p className="mt-4 rounded-2xl bg-mist px-4 py-3 text-sm">Este equipo ya fue vendido y no está disponible.</p>
          ) : (
            <p className="mt-4 text-sm">{availability.label}</p>
          )}
          <p className="mt-5 text-3xl font-semibold tracking-tight lg:mt-8 lg:text-4xl">{formatArsFromCents(listing.cashArsCents)}</p>
          <p className="mt-1 text-sm text-muted">Precio efectivo</p>
          {listing.listArsCents > 0 ? (
            <p className="mt-3 text-sm text-muted">Precio de lista {formatArsFromCents(listing.listArsCents)}</p>
          ) : null}
          {listing.priceUsdCents > 0 ? <p className="text-sm text-muted">{formatUsdFromCents(listing.priceUsdCents)}</p> : null}
          <p className="mt-2 text-xs text-muted">Unidad {listing.internalCode}</p>
          {listing.stockStatus !== "vendido" ? (
            <ConsultLink href={consult.href} listingId={listing.id} channel={consult.channel} className={buttonClass("primary", "mt-6 min-h-12 w-full sm:w-auto")}>
              {consult.label}
            </ConsultLink>
          ) : null}
          <p className="mt-6 text-sm leading-7">{listing.shortDescription}</p>
        </div>
      </div>

      {listing.condition === "usado" ? (
        <section className="mt-8 rounded-[28px] bg-mist p-5 lg:mt-14 lg:rounded-[32px] lg:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">Estado del equipo</h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Batería</dt>
              <dd className="text-lg">{listing.batteryPercent != null ? `${listing.batteryPercent}%` : "No informada"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Condición</dt>
              <dd className="text-lg">{listing.aestheticCondition}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Color</dt>
              <dd className="text-lg">{listing.colorName ?? "A confirmar"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Capacidad</dt>
              <dd className="text-lg">{listing.storageGb} GB</dd>
            </div>
          </dl>
          {listing.observations ? <p className="mt-6 max-w-3xl text-sm leading-7">{listing.observations}</p> : null}
          {actualPhotos.length > 0 ? (
            <p className="mt-4 text-sm text-muted">Las fotografías marcadas como del equipo corresponden a esta unidad.</p>
          ) : (
            <p className="mt-4 text-sm text-muted">Todavía no hay fotografías reales de esta unidad. La ilustración no muestra el estado estético.</p>
          )}
        </section>
      ) : null}

      <section className="mt-8 grid gap-8 lg:mt-14 lg:grid-cols-2 lg:gap-10">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Descripción</h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{listing.description}</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Cuotas</h2>
          {plans.length > 0 ? (
            <ul className="mt-4 grid gap-3">
              {plans.map((plan) => {
                const message = buildInstallmentInquiry(listing, plan.count, formatArsFromCents(plan.amountCents));
                const href = buildWhatsAppUrl(business.whatsappPhone, message) ?? business.instagramUrl;
                const channel = href.includes("wa.me") ? "whatsapp" : "instagram";
                return (
                  <li key={plan.count} className="flex items-center justify-between gap-3 rounded-3xl border border-line px-4 py-4">
                    <div>
                      <p className="text-lg font-medium">{plan.label}</p>
                      <p className="mt-1 text-sm text-muted">Total financiado {plan.totalLabel}</p>
                      {plan.differenceCents !== 0 ? (
                        <p className="text-sm text-muted">Diferencia respecto del precio efectivo: {plan.differenceLabel}</p>
                      ) : null}
                    </div>
                    {listing.stockStatus === "vendido" ? null : (
                      <ConsultLink
                        href={href}
                        listingId={listing.id}
                        channel={channel}
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white"
                      >
                        <WhatsAppMark className="size-5" />
                        <span className="sr-only">Consultar en {plan.count} cuotas</span>
                      </ConsultLink>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">Las cuotas no están publicadas para este equipo.</p>
          )}
          {conditions ? <p className="mt-4 text-xs leading-5 text-muted">{conditions}</p> : null}
        </div>
      </section>

      {specs.length > 0 ? (
        <SpecsSection rows={specs} extras={listing.specs.extras} sourceUrl={listing.specs.sourceUrl} sourceNote={listing.specs.sourceNote} />
      ) : null}

      {related.length > 0 ? (
        <section className="mt-8 lg:mt-16">
          <h2 className="text-2xl font-semibold tracking-tight">También podés mirar</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:gap-5 xl:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} item={toProductCard(item, business)} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
