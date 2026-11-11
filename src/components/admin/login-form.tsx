"use client";

import { signInWithEmailAndPassword } from "firebase/auth";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button, Input, Label } from "@/components/ui";
import { getClientAuth, isClientConfigured } from "@/lib/firebase/client";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState(params.get("error") === "sesion" ? "La sesión expiró. Volvé a ingresar." : "");
  const [pending, setPending] = useState(false);
  const configured = isClientConfigured();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!configured) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      const credential = await signInWithEmailAndPassword(
        getClientAuth(),
        String(data.get("email") ?? ""),
        String(data.get("password") ?? ""),
      );
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(payload.message ?? "No se pudo iniciar la sesión.");
        return;
      }
      router.push(params.get("next") || "/admin");
      router.refresh();
    } catch {
      setError("El correo o la contraseña no son válidos.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-mist px-5">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[32px] bg-white p-8">
        <Image src="/brand/mundo-apple-logo.png" alt="Mundo Apple" width={64} height={64} className="h-16 w-16" />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Administración</h1>
        <p className="mt-2 text-sm text-muted">Acceso exclusivo del negocio. No hay registro público.</p>
        {!configured ? (
          <p className="mt-6 rounded-2xl bg-mist p-4 text-sm">
            Faltan las variables públicas de Firebase. Completalas en `.env.local` para habilitar el ingreso.
          </p>
        ) : null}
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2">
            <Label htmlFor="email">Correo</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required disabled={!configured} />
          </label>
          <label className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required disabled={!configured} />
          </label>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="mt-6 w-full" disabled={!configured || pending}>
          {pending ? "Ingresando..." : "Ingresar"}
        </Button>
      </form>
    </main>
  );
}
