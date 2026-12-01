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

const categoryPhotos: Record<string, { src: string; alt: string }> = {
  usados: { src: "/home/usados.webp", alt: "Imagen ilustrativa de un iPhone usado" },
  nuevos: { src: "/home/nuevos.webp", alt: "Imagen ilustrativa de un iPhone nuevo" },
  proximos: { src: "/home/ingresos.webp", alt: "Imagen ilustrativa de un próximo ingreso" },
};

function IllustrativePhoto({
  src,
  alt,
  sizes,
  priority = false,
  compact = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  compact?: boolean;
}) {
  return (
    <>
      <Image src={src} alt={alt} fill className={compact ? "object-contain p-2 md:p-6" : "object-contain p-6"} sizes={sizes} priority={priority} />
      <span className={compact ? "absolute bottom-2 left-2 hidden rounded-full bg-white px-2 py-0.5 text-[10px] md:bottom-4 md:left-4 md:inline md:px-3 md:py-1 md:text-[11px]" : "absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-[11px]"}>
        Imagen ilustrativa
      </span>
    </>
  );
}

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
        <section className="mx-auto grid max-w-6xl items-center gap-5 px-4 py-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-5 lg:py-20">
          <FadeIn>
            <p className="text-xs uppercase tracking-[0.22em] text-muted">{business.location}</p>
            <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight lg:mt-4 lg:text-6xl">{home.hero.title}</h1>
            <p className="mt-3 max-w-lg text-base leading-6 text-muted lg:mt-6 lg:text-lg lg:leading-8">{home.hero.subtitle}</p>
            <div className="mt-5 flex gap-2 lg:mt-8">
              <Link href={home.hero.primaryCtaHref} className={buttonClass("primary", "min-h-11 flex-1 px-3 lg:flex-none lg:px-5")}>
                <span className="lg:hidden">Catálogo</span>
                <span className="hidden lg:inline">{home.hero.primaryCtaLabel}</span>
              </Link>
              <ConsultLink href={href} channel={channel} className={buttonClass("secondary", "min-h-11 flex-1 px-3 lg:flex-none lg:px-5")}>
                <span className="lg:hidden">{channel === "whatsapp" ? "WhatsApp" : "Instagram"}</span>
                <span className="hidden lg:inline">{channel === "whatsapp" ? home.hero.secondaryCtaLabel : "Consultar por Instagram"}</span>
              </ConsultLink>
            </div>
          </FadeIn>
          <div className="relative hidden h-52 items-center justify-center overflow-hidden rounded-[28px] bg-mist sm:h-72 lg:flex lg:h-[32rem] lg:rounded-[32px]">
            {home.hero.imageUrl ? (
              <Image src={home.hero.imageUrl} alt={home.hero.imageAlt} fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" priority />
            ) : (
              <IllustrativePhoto src="/home/hero.webp" alt="Imagen ilustrativa de un iPhone" sizes="(min-width: 1024px) 50vw, 100vw" priority />
            )}
          </div>
        </section>
      ) : null}

      {home.categoriesEnabled ? (
        <section className="mx-auto grid max-w-6xl grid-cols-3 gap-2 px-4 pb-4 md:gap-4 md:px-5 md:pb-8">
          {home.categories.map((category) => (
            <Link key={category.key} href={category.href} className="overflow-hidden rounded-2xl border border-line md:rounded-[28px]">
              <div className="relative flex h-24 items-center justify-center bg-mist md:h-80">
                {categoryPhotos[category.key] ? (
                  <IllustrativePhoto src={categoryPhotos[category.key].src} alt={categoryPhotos[category.key].alt} sizes="(min-width: 768px) 33vw, 33vw" compact />
                ) : (
                  <DeviceArt modelName={category.illustrativeModel} colorHex={category.illustrativeColorHex} />
                )}
              </div>
              <div className="p-2 md:p-5">
                <h2 className="text-sm font-semibold leading-5 tracking-tight md:text-xl">{category.title}</h2>
                <p className="mt-2 hidden text-sm leading-6 text-muted md:block">{category.description}</p>
              </div>
            </Link>
          ))}
        </section>
      ) : null}

      {home.featuredEnabled ? (
        <section className="mx-auto max-w-6xl px-4 py-8 lg:px-5 lg:py-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight lg:text-3xl">{home.featuredTitle}</h2>
            <p className="mt-2 text-sm text-muted lg:mt-3 lg:text-base">{home.featuredSubtitle}</p>
          </div>
          {featured.length > 0 ? (
            <>
              <div className="mt-4 grid grid-cols-2 gap-3 md:mt-8 md:gap-5 xl:grid-cols-3">
                {featured.map((listing, index) => (
                  <div key={listing.id} className={index >= 4 ? "hidden lg:contents" : "contents"}>
                    <ProductCard item={toProductCard(listing, business)} />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-center">
                <Link href="/catalogo" className={buttonClass("secondary")}>
                  Ver más
                </Link>
              </div>
            </>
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
          <div className="mx-auto max-w-6xl px-4 py-10 lg:px-5 lg:py-16">
            <h2 className="text-2xl font-semibold tracking-tight lg:text-3xl">{home.benefitsTitle}</h2>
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
        <section className="mx-auto max-w-6xl px-4 py-10 lg:px-5 lg:py-16">
          <h2 className="text-2xl font-semibold tracking-tight lg:text-3xl">{home.incomingTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted lg:mt-3 lg:text-base">{home.incomingSubtitle}</p>
          {incoming.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 md:mt-8 md:gap-5 xl:grid-cols-3">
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
        <section className="mx-auto max-w-6xl px-4 pb-10 lg:px-5 lg:pb-16">
          <div className="rounded-[28px] bg-ink px-5 py-8 text-center text-white lg:rounded-[32px] lg:px-12 lg:py-14">
            <h2 className="text-2xl font-semibold tracking-tight lg:text-5xl">{home.finalCtaTitle}</h2>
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
