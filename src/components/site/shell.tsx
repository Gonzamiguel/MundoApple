"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { ConsultLink } from "@/components/consult-link";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import { buttonClass } from "@/components/button-styles";
import { contactChannel, contactHref } from "@/lib/contact";
import type { BusinessSettings, DataStatus } from "@/types/domain";

function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

const links = [
  ["Inicio", "/"],
  ["Catálogo", "/catalogo"],
  ["Usados", "/usados"],
  ["Nuevos", "/nuevos"],
  ["Próximos ingresos", "/proximos-ingresos"],
  ["Nosotros", "/nosotros"],
];

export function SiteHeader({ business, status }: { business: BusinessSettings; status: DataStatus }) {
  const [open, setOpen] = useState(false);
  const href = contactHref(business);
  const channel = contactChannel(business);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:h-[4.5rem] lg:gap-6 lg:px-5">
        <Link href="/" className="shrink-0" aria-label="Mundo Apple">
          <Image src="/brand/mundo-apple-logo.png" alt="Mundo Apple" width={56} height={56} className="h-9 w-9 lg:h-12 lg:w-12" priority />
        </Link>
        <nav className="hidden items-center gap-5 text-sm lg:flex" aria-label="Principal">
          {links.map(([label, hrefItem]) => (
            <Link key={hrefItem} href={hrefItem} className="text-ink/80 hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ConsultLink href={href} channel={channel} className={buttonClass("primary", "hidden sm:inline-flex")}>
            Consultar
          </ConsultLink>
          <button type="button" className="grid size-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Abrir menú" onClick={() => setOpen(true)}>
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      {status !== "ok" ? (
        <p className="border-t border-line bg-mist px-5 py-2 text-center text-xs text-muted">
          {status === "unconfigured"
            ? "El catálogo se publica desde Firestore. Cuando Firebase esté configurado y se ejecute la carga inicial, los equipos van a aparecer acá."
            : "No se pudo leer la información del negocio. Reintentá en unos minutos."}
        </p>
      ) : null}
      {open ? (
        <div className="fixed inset-0 z-50 bg-white lg:hidden">
          <div className="flex h-[4.5rem] items-center justify-between px-5">
            <Image src="/brand/mundo-apple-logo.png" alt="" width={48} height={48} className="h-11 w-11" />
            <button type="button" className="grid size-11 place-items-center rounded-full border border-line" aria-label="Cerrar menú" onClick={() => setOpen(false)}>
              <X className="size-5" />
            </button>
          </div>
          <nav className="grid px-5" aria-label="Móvil">
            {links.map(([label, hrefItem]) => (
              <Link key={hrefItem} href={hrefItem} className="border-b border-line py-3 text-base" onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
            <ConsultLink href={href} channel={channel} className={buttonClass("primary", "mt-6")}>
              Consultar
            </ConsultLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter({ business }: { business: BusinessSettings }) {
  const href = contactHref(business);
  const channel = contactChannel(business);
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[1.3fr_1fr_1fr] md:px-5 md:py-14">
        <div>
          <Image src="/brand/mundo-apple-logo.png" alt="Mundo Apple" width={64} height={64} className="h-12 w-12 md:h-16 md:w-16" />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">{business.description}</p>
        </div>
        <div>
          <p className="text-sm font-medium">Navegación</p>
          <ul className="mt-4 grid gap-2 text-sm text-muted">
            {links.map(([label, hrefItem]) => (
              <li key={hrefItem}>
                <Link href={hrefItem} className="hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/preguntas-frecuentes" className="hover:text-ink">
                Preguntas frecuentes
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm text-muted">
          <p className="font-medium text-ink">Contacto</p>
          <ul className="mt-4 grid gap-3">
            <li>
              <a href={business.instagramUrl} className="inline-flex items-center gap-2 hover:text-ink" target="_blank" rel="noopener noreferrer">
                <InstagramMark /> Instagram
              </a>
            </li>
            <li>
              <ConsultLink href={href} channel={channel} className="inline-flex items-center gap-2 hover:text-ink">
                <WhatsAppMark className="size-4" /> WhatsApp
              </ConsultLink>
            </li>
            <li>{business.location}</li>
            {business.address ? <li>{business.address}</li> : null}
            {business.hours ? <li>{business.hours}</li> : null}
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-line px-5 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {business.name}. San Juan, Argentina.</p>
        <Link href="/admin" className="hover:text-ink">
          Administración
        </Link>
      </div>
    </footer>
  );
}

export function FloatingContact({ business }: { business: BusinessSettings }) {
  const href = contactHref(business);
  const channel = contactChannel(business);
  return (
    <ConsultLink
      href={href}
      channel={channel}
      className="fixed bottom-4 right-4 z-40 grid size-12 place-items-center rounded-full bg-ink text-white shadow-lg md:bottom-6 md:size-14"
    >
      <WhatsAppMark className="size-7" />
      <span className="sr-only">Consultar por WhatsApp</span>
    </ConsultLink>
  );
}
