"use client";

import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge, Button, Input } from "@/components/ui";
import { saveImagesAction } from "@/server/actions";
import type { Listing, ListingImage } from "@/types/domain";

/* dnd-kit expone el nodo y la transformación durante el render. Es el uso previsto de useSortable. */
/* eslint-disable react-hooks/refs */
function SortableImage({
  image,
  onChange,
}: {
  image: ListingImage;
  onChange: (image: ListingImage) => void;
}) {
  const sortable = useSortable({ id: image.id });
  return (
    <article
      ref={sortable.setNodeRef}
      style={{ transform: CSS.Transform.toString(sortable.transform), transition: sortable.transition }}
      className="rounded-3xl border border-line bg-mist p-3"
    >
      <button type="button" className="mb-3 cursor-grab text-xs text-muted" {...sortable.attributes} {...sortable.listeners}>
        Arrastrar para reordenar
      </button>
      <div className="flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-white">
        {image.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt={image.alt} className="h-full w-full object-contain" />
        ) : (
          <span className="text-xs text-muted">Ilustración del sitio</span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge>{image.kind === "actual" ? "Foto del equipo" : "Imagen ilustrativa"}</Badge>
        {image.isCover ? <Badge>Portada</Badge> : null}
      </div>
      <Input className="mt-3" value={image.alt} onChange={(event) => onChange({ ...image, alt: event.target.value })} />
    </article>
  );
}
/* eslint-enable react-hooks/refs */

export function ImageManager({ listing }: { listing: Listing }) {
  const router = useRouter();
  const [images, setImages] = useState(listing.images);
  const [pending, setPending] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = images.findIndex((image) => image.id === active.id);
    const newIndex = images.findIndex((image) => image.id === over.id);
    setImages(arrayMove(images, oldIndex, newIndex).map((image, index) => ({ ...image, order: index })));
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setPending(true);
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.set("file", file);
      body.set("listingId", listing.id);
      body.set("alt", `Fotografía de ${listing.modelName}`);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        toast.error(payload.message ?? "No se pudo subir la imagen.");
        setPending(false);
        return;
      }
    }
    setPending(false);
    toast.success("Imágenes cargadas.");
    router.refresh();
  }

  async function save() {
    setPending(true);
    const result = await saveImagesAction(listing.id, images);
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else toast.success(result.message);
    router.refresh();
  }

  return (
    <section className="rounded-[28px] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Fotos de esta unidad</h2>
          <p className="mt-1 text-xs text-muted">
            Subí las fotos de {listing.modelName} ({listing.internalCode}). Podés cambiarlas cuando quieras. La portada es la que se ve en la web. JPG, PNG o WebP de hasta 8 MB.
          </p>
        </div>
        <label className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm">
          Subir fotos
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(event) => void upload(event.target.files)}
          />
        </label>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={images.map((image) => image.id)} strategy={rectSortingStrategy}>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {images.map((image) => (
              <div key={image.id}>
                <SortableImage image={image} onChange={(next) => setImages(images.map((item) => (item.id === next.id ? next : item)))} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setImages(images.map((item) => ({ ...item, isCover: item.id === image.id })))}
                  >
                    Portada
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setImages(
                        images.map((item) =>
                          item.id === image.id ? { ...item, kind: item.kind === "actual" ? "illustrative" : "actual" } : item,
                        ),
                      )
                    }
                  >
                    {image.kind === "actual" ? "Marcar ilustrativa" : "Marcar foto real"}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setImages(images.filter((item) => item.id !== image.id).map((item, index) => ({ ...item, order: index })))}>
                    Quitar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button type="button" className="mt-5" disabled={pending} onClick={() => void save()}>
        {pending ? "Guardando..." : "Guardar orden y textos"}
      </Button>
    </section>
  );
}
