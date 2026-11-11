import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/shell";
import { isAdminConfigured } from "@/lib/firebase/admin-app";
import { readAdminSession } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminConfigured()) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Falta conectar Firebase</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          En el servidor hacen falta FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY y FIREBASE_STORAGE_BUCKET.
          Después ejecutá la carga inicial y asigná el rol de administración. El detalle está en el README.
        </p>
      </main>
    );
  }
  const session = await readAdminSession();
  if (!session) redirect("/admin/login?error=sesion");
  return <AdminShell email={session.email ?? "Administrador"}>{children}</AdminShell>;
}
