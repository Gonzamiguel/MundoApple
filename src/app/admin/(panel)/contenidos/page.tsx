import { ContentEditor } from "@/components/admin/editors";
import { getAboutContent, getConditionsContent, getFaqContent, getHomeContent } from "@/lib/firebase/store";

export default async function ContentPage() {
  const [home, about, faq, conditions] = await Promise.all([
    getHomeContent(),
    getAboutContent(),
    getFaqContent(),
    getConditionsContent(),
  ]);
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Contenido web</h1>
        <p className="mt-2 text-sm text-muted">Estos textos reemplazan lo que se ve en la home y en las páginas institucionales.</p>
      </div>
      <ContentEditor home={home.data} about={about.data} faq={faq.data.items} conditions={conditions.data} />
    </div>
  );
}
