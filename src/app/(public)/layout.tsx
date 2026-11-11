import { SiteFooter, SiteHeader, FloatingContact } from "@/components/site/shell";
import { getBusiness } from "@/lib/firebase/store";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const business = await getBusiness();
  return (
    <>
      <SiteHeader business={business.data} status={business.status} />
      <main id="contenido">{children}</main>
      <SiteFooter business={business.data} />
      <FloatingContact business={business.data} />
    </>
  );
}
