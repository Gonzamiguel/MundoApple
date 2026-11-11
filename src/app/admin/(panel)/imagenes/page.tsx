import Link from "next/link";

import { listListings } from "@/lib/firebase/store";

export default async function ImagesPage() {
  const listings = await listListings("admin");
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Imágenes</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Cada publicación se edita por separado para no mezclar generaciones. Las ilustraciones siguen visibles hasta que subas una foto y la marques como portada.
      </p>
      <ul className="mt-6 grid gap-3">
        {listings.data.filter((item) => !item.archived).map((item) => {
          const photos = item.images.filter((image) => image.kind === "actual" && image.url).length;
          return (
            <li key={item.id} className="flex items-center justify-between rounded-[28px] bg-white px-5 py-4 text-sm">
              <div>
                <p className="font-medium">{item.modelName}</p>
                <p className="text-muted">{item.internalCode} · {photos > 0 ? `${photos} foto${photos === 1 ? "" : "s"} real${photos === 1 ? "" : "es"}` : "Pendiente de fotografía"}</p>
              </div>
              <Link href={`/admin/productos/${item.id}`} className="underline">Editar</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
