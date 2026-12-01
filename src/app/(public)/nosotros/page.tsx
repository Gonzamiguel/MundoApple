import type { Metadata } from "next";

import { getAboutContent, getBusiness } from "@/lib/firebase/store";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Mundo Apple comercializa equipos iPhone en San Juan, Argentina.",
  alternates: { canonical: "/nosotros" },
};

export default async function AboutPage() {
  const [about, business] = await Promise.all([getAboutContent(), getBusiness()]);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 lg:px-5 lg:py-14">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">{business.data.location}</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight lg:text-4xl">{about.data.title}</h1>
      <div className="mt-8 grid gap-5 text-base leading-8 text-ink/80">
        {about.data.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {business.data.paymentsInfo ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Pagos</h2>
          <p className="mt-3 leading-7 text-muted">{business.data.paymentsInfo}</p>
        </section>
      ) : null}
      {business.data.warrantyInfo ? (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Garantía</h2>
          <p className="mt-3 leading-7 text-muted">{business.data.warrantyInfo}</p>
        </section>
      ) : null}
    </article>
  );
}
