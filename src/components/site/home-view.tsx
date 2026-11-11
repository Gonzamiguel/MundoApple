import { Compass, MessageCircle, Smartphone, WalletCards } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ConsultLink } from "@/components/consult-link";
import { DeviceArt } from "@/components/device-art";
import { FadeIn } from "@/components/fade-in";
import { ProductCard } from "@/components/site/product-card";
import { contactChannel, contactHref } from "@/lib/contact";
import { buttonClass } from "@/components/button-styles";
import { toProductCard } from "@/features/catalog/present";
import type { BusinessSettings, DataStatus, HomeContent, Listing, PricingSettings } from "@/types/domain";

const benefitIcons = [Smartphone, Compass, WalletCards, MessageCircle];

export function HomeView({
  home,
  listings,
  business,
  pricing,
  status,
}: {
  home: HomeContent;
  listings: Listing[];
  business: BusinessSettings;
  pricing: PricingSettings;
  status: DataStatus;
}) {
  const featured = listings
    .filter((item) => item.featured)
    .sort((a, b) => a.featureOrder - b.featureOrder)
    .slice(0, 8);
  const incoming = listings.filter((item) => item.stockStatus === "proximo_ingreso");
  const href = contactHref(business);
  const channel = contactChannel(business);
  const testimonials = home.testimonials.filter((item) => item.authorized && item.quote.trim() && item.author.trim());

  return (
    <div>
      {home.hero.enabled ? (
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <FadeIn>
            <p className="text-xs uppercase tracking-[0.22em] text-muted">{business.location}</p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-6xl">{home.hero.title}</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-muted">{home.hero.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={home.hero.primaryCtaHref} className={buttonClass("primary", "min-h-12")}>
                {home.hero.primaryCtaLabel}
              </Link>
              <ConsultLink href={href} channel={channel} className={buttonClass("secondary", "min-h-12")}>
                {channel === "whatsapp" ? home.hero.secondaryCtaLabel : "Consultar por Instagram"}
              </ConsultLink>
            </div>
          </FadeIn>
          <div className="relative flex h-[28rem] items-center justify-center overflow-hidden rounded-[32px] bg-mist sm:h-[32rem]">
            {home.hero.imageUrl ? (
              <Image src={home.hero.imageUrl} alt={home.hero.imageAlt} fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" priority />
            ) : (
              <DeviceArt modelName={home.hero.illustrativeModel} colorHex={home.hero.illustrativeColorHex} showLegend />
            )}
          </div>
        </section>
      ) : null}

      {home.categoriesEnabled ? (
        <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-8 md:grid-cols-3">
          {home.categories.map((category) => (
            <Link key={category.key} href={category.href} className="overflow-hidden rounded-[28px] border border-line">
              <div className="flex h-80 items-center justify-center bg-mist">
                <DeviceArt modelName={category.illustrativeModel} colorHex={category.illustrativeColorHex} />
              </div>
              <div className="p-5">
                <h2 className="text-xl font-semibold tracking-tight">{category.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{category.description}</p>
              </div>
            </Link>
          ))}
        </section>
      ) : null}

      {home.featuredEnabled ? (
        <section className="mx-auto max-w-6xl px-5 py-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">{home.featuredTitle}</h2>
            <p className="mt-3 text-muted">{home.featuredSubtitle}</p>
          </div>
          {featured.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((listing) => (
                <ProductCard key={listing.id} item={toProductCard(listing, business)} />
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-[28px] border border-dashed border-line px-6 py-10 text-sm text-muted">
              {status === "ok"
                ? "Todavía no hay equipos destacados. Se eligen desde el panel."
                : "Los destacados se van a mostrar cuando el catálogo esté conectado a Firestore."}
            </p>
          )}
          <p className="mt-6 max-w-3xl text-xs leading-5 text-muted">{pricing.priceDisclaimer}</p>
        </section>
      ) : null}

      {home.benefitsEnabled ? (
        <section className="bg-mist">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="text-3xl font-semibold tracking-tight">{home.benefitsTitle}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {home.benefits.map((benefit, index) => {
                const Icon = benefitIcons[index % benefitIcons.length];
                return (
                  <article key={benefit.title} className="rounded-[28px] bg-white p-6">
                    <Icon className="size-5" />
                    <h3 className="mt-4 text-lg font-semibold">{benefit.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{benefit.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {home.incomingEnabled ? (
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold tracking-tight">{home.incomingTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted">{home.incomingSubtitle}</p>
          {incoming.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {incoming.map((listing) => (
                <ProductCard key={listing.id} item={toProductCard(listing, business)} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted">No hay próximos ingresos publicados.</p>
          )}
        </section>
      ) : null}

      {home.testimonialsEnabled && testimonials.length > 0 ? (
        <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote key={item.id} className="rounded-[28px] border border-line p-6">
              <p className="text-lg leading-7">“{item.quote}”</p>
              <footer className="mt-4 text-sm text-muted">{item.author}</footer>
            </blockquote>
          ))}
        </section>
      ) : null}

      {home.finalCtaEnabled ? (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <div className="rounded-[32px] bg-ink px-6 py-14 text-center text-white sm:px-12">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">{home.finalCtaTitle}</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/75">{home.finalCtaSubtitle}</p>
            <ConsultLink href={href} channel={channel} className={buttonClass("inverse", "mt-8 min-h-12")}>
              {home.finalCtaLabel}
            </ConsultLink>
          </div>
        </section>
      ) : null}
    </div>
  );
}
