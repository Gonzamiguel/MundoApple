"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button, Input, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from "@/components/ui";
import { saveBusinessAction, saveContentAction, savePricingAction } from "@/server/actions";
import type { AboutContent, BusinessSettings, ConditionsContent, FaqItem, HomeContent, PricingSettings } from "@/types/domain";

function rateLabel(cents: number) {
  const whole = Math.floor(Math.abs(cents) / 100);
  const fraction = Math.abs(cents) % 100;
  return fraction ? `${whole},${String(fraction).padStart(2, "0")}` : String(whole);
}

export function BusinessEditor({ business }: { business: BusinessSettings }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const result = await saveBusinessAction({
      name: data.get("name"),
      description: data.get("description"),
      instagramUrl: data.get("instagramUrl"),
      whatsappPhone: data.get("whatsappPhone"),
      location: data.get("location"),
      address: data.get("address"),
      hours: data.get("hours"),
      paymentsInfo: data.get("paymentsInfo"),
      warrantyInfo: data.get("warrantyInfo"),
      seoTitle: data.get("seoTitle"),
      seoDescription: data.get("seoDescription"),
    });
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else {
      toast.success(result.message);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-[28px] bg-white p-5">
      <label className="grid gap-2 text-sm">Nombre<Input name="name" defaultValue={business.name} /></label>
      <label className="grid gap-2 text-sm">Descripción<Textarea name="description" defaultValue={business.description} /></label>
      <label className="grid gap-2 text-sm">Instagram<Input name="instagramUrl" defaultValue={business.instagramUrl} /></label>
      <label className="grid gap-2 text-sm">WhatsApp, con código de país y sin espacios<Input name="whatsappPhone" defaultValue={business.whatsappPhone ?? ""} placeholder="549264..." /></label>
      <label className="grid gap-2 text-sm">Ubicación<Input name="location" defaultValue={business.location} /></label>
      <label className="grid gap-2 text-sm">Dirección, si querés publicarla<Input name="address" defaultValue={business.address ?? ""} /></label>
      <label className="grid gap-2 text-sm">Horarios, si querés publicarlos<Input name="hours" defaultValue={business.hours ?? ""} /></label>
      <label className="grid gap-2 text-sm">Medios de pago<Textarea name="paymentsInfo" defaultValue={business.paymentsInfo ?? ""} /></label>
      <label className="grid gap-2 text-sm">Garantía, solo si la vas a informar<Textarea name="warrantyInfo" defaultValue={business.warrantyInfo ?? ""} /></label>
      <label className="grid gap-2 text-sm">Título SEO<Input name="seoTitle" defaultValue={business.seoTitle} /></label>
      <label className="grid gap-2 text-sm">Descripción SEO<Textarea name="seoDescription" defaultValue={business.seoDescription} /></label>
      <Button type="submit" disabled={pending}>{pending ? "Guardando..." : "Guardar configuración"}</Button>
    </form>
  );
}

export function PricingEditor({ pricing }: { pricing: PricingSettings }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const plan = (count: 3 | 6 | 9 | 12) => pricing.plans.find((item) => item.count === count);

  async function submit(event: React.FormEvent<HTMLFormElement>, recalculate: boolean) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const result = await savePricingAction(
      {
        usdRate: data.get("usdRate"),
        surchargePercent: data.get("surchargePercent"),
        priceDisclaimer: data.get("priceDisclaimer"),
        plan3: data.get("plan3") === "on",
        plan6: data.get("plan6") === "on",
        plan9: data.get("plan9") === "on",
        plan12: data.get("plan12") === "on",
        rate3: data.get("rate3"),
        rate6: data.get("rate6"),
        rate9: data.get("rate9"),
        rate12: data.get("rate12"),
      },
      recalculate,
    );
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else {
      toast.success(result.message);
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event, (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "recalculate")}
      className="grid gap-4 rounded-[28px] bg-white p-5"
    >
      <p className="text-sm text-muted">La cotización de referencia de la planilla es 1555. No es una tasa en tiempo real. El recargo no se publica como IVA.</p>
      <label className="grid gap-2 text-sm">1 USD en ARS<Input name="usdRate" defaultValue={rateLabel(pricing.usdRateScaled)} /></label>
      <label className="grid gap-2 text-sm">Recargo comercial %<Input name="surchargePercent" defaultValue={rateLabel(pricing.surchargeBps)} /></label>
      <label className="grid gap-2 text-sm">Aclaración pública<Textarea name="priceDisclaimer" defaultValue={pricing.priceDisclaimer} /></label>
      <div className="grid gap-3 md:grid-cols-2">
        {([3, 6, 9, 12] as const).map((count) => (
          <div key={count} className="rounded-3xl border border-line p-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name={`plan${count}`} defaultChecked={plan(count)?.enabled ?? true} /> Plan de {count}
            </label>
            <label className="mt-3 grid gap-2 text-sm">
              Tasa global opcional %
              <Input name={`rate${count}`} defaultValue={plan(count)?.globalRateBps == null ? "" : rateLabel(plan(count)!.globalRateBps!)} placeholder="Vacío: no recalcular" />
            </label>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" value="save" disabled={pending}>Guardar</Button>
        <Button type="submit" value="recalculate" variant="secondary" disabled={pending}>Guardar y recalcular automáticos</Button>
      </div>
      <p className="text-xs text-muted">Recalcular no cambia las cuotas manuales de cada equipo ni los precios marcados como manuales.</p>
    </form>
  );
}

export function ContentEditor({
  home,
  about,
  faq,
  conditions,
}: {
  home: HomeContent;
  about: AboutContent;
  faq: FaqItem[];
  conditions: ConditionsContent;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [draftHome, setDraftHome] = useState(home);
  const [draftAbout, setDraftAbout] = useState(about);
  const [draftFaq, setDraftFaq] = useState(faq);
  const [draftConditions, setDraftConditions] = useState(conditions.body);

  async function save() {
    setPending(true);
    const result = await saveContentAction({
      home: draftHome,
      about: { ...draftAbout, paragraphs: draftAbout.paragraphs.map((item) => item.trim()).filter(Boolean) },
      faq: draftFaq,
      conditions: { body: draftConditions },
    });
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else {
      toast.success(result.message);
      router.refresh();
    }
  }

  return (
    <div className="grid gap-4">
      <Tabs defaultValue="inicio">
        <TabsList>
          <TabsTrigger value="inicio">Inicio</TabsTrigger>
          <TabsTrigger value="nosotros">Nosotros</TabsTrigger>
          <TabsTrigger value="faq">Preguntas</TabsTrigger>
          <TabsTrigger value="condiciones">Condiciones</TabsTrigger>
        </TabsList>
        <TabsContent value="inicio" className="mt-4 grid gap-4 rounded-[28px] bg-white p-5">
          <label className="flex items-center gap-3 text-sm"><Switch checked={draftHome.hero.enabled} onCheckedChange={(checked) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, enabled: checked } })} /> Hero</label>
          <Input value={draftHome.hero.title} onChange={(event) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, title: event.target.value } })} />
          <Textarea value={draftHome.hero.subtitle} onChange={(event) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, subtitle: event.target.value } })} />
          <div className="grid gap-3 md:grid-cols-2">
            <Input value={draftHome.hero.primaryCtaLabel} onChange={(event) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, primaryCtaLabel: event.target.value } })} />
            <Input value={draftHome.hero.secondaryCtaLabel} onChange={(event) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, secondaryCtaLabel: event.target.value } })} />
          </div>
          <label className="grid gap-2 text-sm">URL de imagen del hero, si ya la subiste<Input value={draftHome.hero.imageUrl ?? ""} onChange={(event) => setDraftHome({ ...draftHome, hero: { ...draftHome.hero, imageUrl: event.target.value || null } })} /></label>
          {draftHome.categories.map((category, index) => (
            <div key={category.key} className="grid gap-2 rounded-3xl border border-line p-4">
              <Input value={category.title} onChange={(event) => {
                const categories = [...draftHome.categories];
                categories[index] = { ...category, title: event.target.value };
                setDraftHome({ ...draftHome, categories });
              }} />
              <Textarea value={category.description} onChange={(event) => {
                const categories = [...draftHome.categories];
                categories[index] = { ...category, description: event.target.value };
                setDraftHome({ ...draftHome, categories });
              }} />
            </div>
          ))}
          <Input value={draftHome.featuredTitle} onChange={(event) => setDraftHome({ ...draftHome, featuredTitle: event.target.value })} />
          <Textarea value={draftHome.featuredSubtitle} onChange={(event) => setDraftHome({ ...draftHome, featuredSubtitle: event.target.value })} />
          <Input value={draftHome.benefitsTitle} onChange={(event) => setDraftHome({ ...draftHome, benefitsTitle: event.target.value })} />
          {draftHome.benefits.map((benefit, index) => (
            <div key={`${benefit.title}-${index}`} className="grid gap-2">
              <Input value={benefit.title} onChange={(event) => {
                const benefits = [...draftHome.benefits];
                benefits[index] = { ...benefit, title: event.target.value };
                setDraftHome({ ...draftHome, benefits });
              }} />
              <Textarea value={benefit.description} onChange={(event) => {
                const benefits = [...draftHome.benefits];
                benefits[index] = { ...benefit, description: event.target.value };
                setDraftHome({ ...draftHome, benefits });
              }} />
            </div>
          ))}
          <Input value={draftHome.incomingTitle} onChange={(event) => setDraftHome({ ...draftHome, incomingTitle: event.target.value })} />
          <Textarea value={draftHome.incomingSubtitle} onChange={(event) => setDraftHome({ ...draftHome, incomingSubtitle: event.target.value })} />
          <Input value={draftHome.finalCtaTitle} onChange={(event) => setDraftHome({ ...draftHome, finalCtaTitle: event.target.value })} />
          <Textarea value={draftHome.finalCtaSubtitle} onChange={(event) => setDraftHome({ ...draftHome, finalCtaSubtitle: event.target.value })} />
          <Input value={draftHome.finalCtaLabel} onChange={(event) => setDraftHome({ ...draftHome, finalCtaLabel: event.target.value })} />
          <div className="rounded-3xl border border-line p-4">
            <p className="text-sm font-medium">Testimonios</p>
            <p className="mt-1 text-xs text-muted">Solo se publican si están autorizados y tienen texto real.</p>
            {draftHome.testimonials.map((item, index) => (
              <div key={item.id} className="mt-3 grid gap-2">
                <Textarea value={item.quote} onChange={(event) => {
                  const testimonials = [...draftHome.testimonials];
                  testimonials[index] = { ...item, quote: event.target.value };
                  setDraftHome({ ...draftHome, testimonials });
                }} />
                <Input value={item.author} onChange={(event) => {
                  const testimonials = [...draftHome.testimonials];
                  testimonials[index] = { ...item, author: event.target.value };
                  setDraftHome({ ...draftHome, testimonials });
                }} />
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={item.authorized} onCheckedChange={(checked) => {
                    const testimonials = [...draftHome.testimonials];
                    testimonials[index] = { ...item, authorized: checked };
                    setDraftHome({ ...draftHome, testimonials });
                  }} />
                  Autorizado para publicarse
                </label>
              </div>
            ))}
            <Button type="button" variant="secondary" className="mt-3" onClick={() => setDraftHome({ ...draftHome, testimonials: [...draftHome.testimonials, { id: crypto.randomUUID(), quote: "", author: "", authorized: false }] })}>
              Agregar testimonio
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="nosotros" className="mt-4 grid gap-4 rounded-[28px] bg-white p-5">
          <Input value={draftAbout.title} onChange={(event) => setDraftAbout({ ...draftAbout, title: event.target.value })} />
          <Textarea className="min-h-64" value={draftAbout.paragraphs.join("\n\n")} onChange={(event) => setDraftAbout({ ...draftAbout, paragraphs: event.target.value.split(/\n\n/) })} />
        </TabsContent>
        <TabsContent value="faq" className="mt-4 grid gap-4 rounded-[28px] bg-white p-5">
          {draftFaq.map((item, index) => (
            <div key={`${item.question}-${index}`} className="grid gap-2">
              <Input value={item.question} onChange={(event) => {
                const next = [...draftFaq];
                next[index] = { ...item, question: event.target.value };
                setDraftFaq(next);
              }} />
              <Textarea value={item.answer} onChange={(event) => {
                const next = [...draftFaq];
                next[index] = { ...item, answer: event.target.value };
                setDraftFaq(next);
              }} />
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => setDraftFaq([...draftFaq, { question: "", answer: "" }])}>Agregar pregunta</Button>
        </TabsContent>
        <TabsContent value="condiciones" className="mt-4 rounded-[28px] bg-white p-5">
          <Textarea className="min-h-48" value={draftConditions} onChange={(event) => setDraftConditions(event.target.value)} />
        </TabsContent>
      </Tabs>
      <Button type="button" disabled={pending} onClick={() => void save()}>{pending ? "Guardando..." : "Guardar contenido"}</Button>
    </div>
  );
}
