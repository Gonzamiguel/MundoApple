export function stripAccents(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function slugify(value: string) {
  return stripAccents(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function listingSlug(model: string, storageGb: number, color: string | null, id: string) {
  const colorPart = color ? slugify(color) : "color-a-confirmar";
  return `${slugify(model)}-${storageGb}gb-${colorPart}-${slugify(id)}`;
}

export function parseModelIdentity(modelName: string): {
  family: string;
  line: "standard" | "plus" | "pro" | "pro_max";
} {
  const cleaned = modelName.trim().replace(/\s+/g, " ");
  let line: "standard" | "plus" | "pro" | "pro_max" = "standard";
  let family = cleaned;

  if (/pro max/i.test(cleaned)) {
    line = "pro_max";
    family = cleaned.replace(/\s+pro max/i, "").trim();
  } else if (/\bpro\b/i.test(cleaned)) {
    line = "pro";
    family = cleaned.replace(/\s+pro\b/i, "").trim();
  } else if (/\bplus\b/i.test(cleaned)) {
    line = "plus";
    family = cleaned.replace(/\s+plus\b/i, "").trim();
  }

  return { family, line };
}

export function lineLabel(line: "standard" | "plus" | "pro" | "pro_max") {
  if (line === "pro_max") return "Pro Max";
  if (line === "pro") return "Pro";
  if (line === "plus") return "Plus";
  return "Estándar";
}
