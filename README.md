# Mundo Apple

Sitio comercial y panel de administración para Mundo Apple, en San Juan. No es una tienda con carrito: la consulta se hace por WhatsApp o Instagram.

El catálogo, los precios, el stock y los textos de la home salen de Cloud Firestore. Las ilustraciones iniciales indican el modelo y el color, y se reemplazan por fotos reales desde el panel.

## Qué necesitás

- Node.js 22 o superior.
- Un proyecto de Firebase creado por vos.
- Una cuenta de Vercel para publicarlo.

## Variables

Copiá `.env.example` a `.env.local`. No inventes estos valores: salen de tu proyecto.

### Sitio

| Variable | Dónde se usa | Origen |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URLs canónicas, sitemap y Open Graph | Tu dominio, sin barra final |

### Firebase Web

Sirven para el inicio de sesión del panel. Son públicas por diseño y no reemplazan a la cuenta de servicio.

| Variable | Origen |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Configuración del proyecto > Tus apps > SDK web |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Igual |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Igual |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Igual |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Igual |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Igual |

### Firebase Admin

Privadas. Solo viven en el servidor y en `.env.local`. No uses el prefijo `NEXT_PUBLIC_`.

| Variable | Origen |
| --- | --- |
| `FIREBASE_PROJECT_ID` | JSON de la cuenta de servicio, campo `project_id` |
| `FIREBASE_CLIENT_EMAIL` | Campo `client_email` |
| `FIREBASE_PRIVATE_KEY` | Campo `private_key`, conservando los `\n` |
| `FIREBASE_STORAGE_BUCKET` | El bucket, normalmente `tu-proyecto.appspot.com` o `tu-proyecto.firebasestorage.app` |

### Opcional

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Si empieza con `G-`, se carga Google Analytics. Si está vacía, no se carga nada. |
| `ADMIN_PASSWORD` | Solo al crear el primer usuario con el script. No la dejes en el repositorio. |
| `FIRESTORE_EMULATOR_HOST` | Si desarrollás contra el emulador, por ejemplo `127.0.0.1:8080`. |

En Vercel cargá las mismas variables en Project Settings > Environment Variables. `FIREBASE_PRIVATE_KEY` tiene que incluir los saltos de línea como `\n`.

## Firebase

1. Creá un proyecto en Firebase Console.
2. Activá Authentication con el proveedor Correo/contraseña. No habilites el registro público desde otra app: este sitio no tiene pantalla de alta.
3. Creá Firestore en modo de producción.
4. Creá Storage.
5. En Configuración > Cuentas de servicio, generá una clave privada y pasá sus datos a las variables de Admin. No subas el JSON.
6. Publicá las reglas:

```bash
npx firebase-tools deploy --only firestore:rules,storage
```

Las reglas están en `firebase/firestore.rules` y `firebase/storage.rules`. La lectura pública alcanza solo a publicaciones visibles. Escribir exige el claim `admin: true`. Los eventos de analítica no se pueden escribir desde el cliente: los registra el servidor.

7. Creá el usuario del dueño y asignale el rol:

```bash
npm run admin:claim -- --email=correo@dominio.com --create
```

`ADMIN_PASSWORD` tiene que estar definida en el entorno de ese comando. Si el usuario ya existe en Authentication, omití `--create`.

Después de asignar el rol, la persona tiene que salir y volver a entrar.

## Carga inicial

Con `.env.local` completo:

```bash
npm run seed
```

Carga las 20 publicaciones de la planilla de noviembre de 2026, la cotización 1 USD = 1555 ARS, el recargo comercial del 21 % y los textos iniciales. Si la ejecutás de nuevo, no pisa lo que ya existe. Para reemplazar esos documentos:

```bash
npm run seed -- --update
```

`--update` sobrescribe la carga inicial. No lo uses después de haber editado fichas si no querés perder esos cambios.

Los usados entran con cantidad provisional 1 y quedan marcados como stock sin validar. Los nuevos sin cantidad confirmada quedan en "Consultar disponibilidad". El iPhone 18 Pro queda como próximo ingreso y sin color, porque la planilla no lo informa.

## Desarrollo

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000`. Sin credenciales, el sitio muestra la estructura y avisa que el catálogo sale de Firestore. No inventa los 20 equipos en la interfaz.

```bash
npm test
npm run build
```

## Panel

`/admin/login`

Desde ahí se administran productos, stock, cotización, cuotas, fotos, contenido, importaciones y la ficha del negocio. Un equipo vendido deja de ofrecerse como disponible. Archivar no borra el documento.

La importación de CSV o Excel muestra una vista previa y permite omitir o actualizar duplicados antes de confirmar. Actualizar no borra fotos ni textos ya cargados.

## Imágenes

No se incorporaron fotografías comerciales de Apple porque no hay una licencia de uso para este sitio. Cada equipo arranca con una ilustración original, identificada como ilustrativa, que respeta la generación y el color. Desde la ficha del producto se suben las fotos reales. Esas fotos se guardan en Firebase Storage, se convierten a WebP y no deben mezclar generaciones.

## Despliegue en Vercel

1. Subí el repositorio.
2. Framework: Next.js. El comando de build es `npm run build`.
3. Cargá todas las variables de `.env.example` que correspondan.
4. `NEXT_PUBLIC_SITE_URL` tiene que ser la URL final, con `https`.
5. Después del primer deploy, ejecutá `npm run seed` desde tu máquina, con las mismas credenciales de Admin apuntando al proyecto de producción.

El sitio público lee Firestore con Firebase Admin en el servidor. Por eso la cuenta de servicio tiene que estar en Vercel, no solo las claves web.

## Cómo probar

1. Corré el seed y abrí `/catalogo`: tienen que verse las 20 publicaciones, con los dos iPhone 17 blancos separados.
2. Entrá a `/proximos-ingresos`: tiene que estar el iPhone 18 Pro, sin un color inventado.
3. Abrí el iPhone 15 Pro Max de 256 GB azul y verificá 3 cuotas de $539.769,66, no el total.
4. En `/admin`, editá un precio y recargá la ficha pública.
5. Marcá un equipo como vendido y confirmá que el catálogo ya no lo ofrece como disponible.
6. Subí una foto en la ficha y comprobá que queda como fotografía del equipo.
7. Intentá guardar sin sesión o con una cuenta sin el claim `admin`: la operación tiene que rechazarse.
8. En el celular, abrí el catálogo, los filtros y una ficha.

## Qué no está inventado

No hay teléfono, domicilio, horarios ni garantía precargados. El Instagram es `https://www.instagram.com/mundoapple_sj/` y la ubicación es San Juan, Argentina. Esos datos se completan en Configuración solo si el negocio los define.
