"use client";

import {
  BarChart3,
  BadgeDollarSign,
  TrendingUp,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Sparkles,
  Upload,
  Warehouse,
  FileText,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils";

const links = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/productos", "Productos", Package],
  ["/admin/inventario", "Inventario", Warehouse],
  ["/admin/precios", "Precios y financiación", BadgeDollarSign],
  ["/admin/ganancia", "Ganancia", TrendingUp],
  ["/admin/proximos", "Próximos ingresos", Sparkles],
  ["/admin/contenidos", "Contenido web", FileText],
  ["/admin/imagenes", "Imágenes", ImageIcon],
  ["/admin/consultas", "Consultas", BarChart3],
  ["/admin/importar", "Importar lista", Upload],
  ["/admin/configuracion", "Configuración", Settings],
] as const;

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="grid gap-1" aria-label="Administración">
      {links.map(([href, label, Icon]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn("flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm", active ? "bg-ink text-white" : "hover:bg-mist")}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-mist lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className="hidden border-r border-line bg-white p-5 lg:block">
        <Link href="/admin" className="mb-8 flex items-center gap-3">
          <Image src="/brand/mundo-apple-logo.png" alt="Mundo Apple" width={44} height={44} className="h-11 w-11" />
          <span className="text-sm font-medium">Administración</span>
        </Link>
        {nav}
      </aside>
      <div>
        <header className="flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
          <button type="button" className="grid size-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Abrir menú" onClick={() => setOpen(true)}>
            <Menu className="size-4" />
          </button>
          <p className="truncate text-sm text-muted">{email}</p>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <Link href="/" className="hover:underline">
              Ver sitio
            </Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="inline-flex items-center gap-2">
                <LogOut className="size-4" /> Salir
              </button>
            </form>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6">{children}</div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 bg-white p-5 lg:hidden">
          <div className="mb-6 flex items-center justify-between">
            <Image src="/brand/mundo-apple-logo.png" alt="" width={44} height={44} className="h-11 w-11" />
            <button type="button" onClick={() => setOpen(false)} className="text-sm">
              Cerrar
            </button>
          </div>
          {nav}
        </div>
      ) : null}
    </div>
  );
}
