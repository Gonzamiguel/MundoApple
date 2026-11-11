import { getAuth } from "firebase-admin/auth";

import { getAdminApp, isAdminConfigured } from "../src/lib/firebase/admin-app";

async function main() {
  const email = process.argv.find((arg) => arg.startsWith("--email="))?.split("=")[1]?.trim();
  const create = process.argv.includes("--create");
  if (!email) {
    console.error("Indicá el correo con --email=correo@dominio.com");
    process.exit(1);
  }
  if (!isAdminConfigured()) {
    console.error("Falta la configuración de Firebase Admin.");
    process.exit(1);
  }

  const auth = getAuth(getAdminApp());
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch {
    if (!create) {
      console.error("Ese usuario no existe. Creálo en Authentication o volvé a ejecutar con --create y ADMIN_PASSWORD.");
      process.exit(1);
    }
    const password = process.env.ADMIN_PASSWORD ?? "";
    if (password.length < 8) {
      console.error("Definí ADMIN_PASSWORD con al menos 8 caracteres. No la guardes en el repositorio.");
      process.exit(1);
    }
    user = await auth.createUser({ email, password, emailVerified: true });
  }

  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });
  console.log(`Rol admin asignado a ${email}. Tiene que cerrar sesión y volver a entrar para renovar el token.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
