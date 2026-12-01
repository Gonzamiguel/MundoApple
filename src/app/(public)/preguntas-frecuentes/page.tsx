import type { Metadata } from "next";

import { getFaqContent } from "@/lib/firebase/store";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Cómo consultar un iPhone en Mundo Apple, San Juan.",
  alternates: { canonical: "/preguntas-frecuentes" },
};

export default async function FaqPage() {
  const faq = await getFaqContent();
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 lg:px-5 lg:py-14">
      <h1 className="text-2xl font-semibold tracking-tight lg:text-4xl">Preguntas frecuentes</h1>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {faq.data.items.map((item) => (
          <details key={item.question} className="py-4">
            <summary className="cursor-pointer text-lg font-medium">{item.question}</summary>
            <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </article>
  );
}
