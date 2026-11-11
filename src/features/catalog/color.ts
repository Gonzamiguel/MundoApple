export function colorHexFor(modelName: string, colorName: string | null) {
  if (!colorName) return "#E5E7EB";
  const model = modelName.toLowerCase();
  const color = colorName.toLocaleLowerCase("es-AR");

  if (color === "azul" && model.includes("12") && !model.includes("pro")) return "#1F4E79";
  if (color === "blanco" && model.includes("12")) return "#F4F4F2";
  if (color === "verde") return "#5C6B56";
  if (color === "dorado") return "#E6D3AE";
  if (color === "negro" && (model.includes("15") || model.includes("14"))) return "#2C2C2E";
  if (color === "negro") return "#1C1C1E";
  if (color === "azul" && (model.includes("pro"))) return "#3E5164";
  if (color === "azul") return "#A9C7DC";
  if (color === "natural") return "#C4B8A5";
  if (color === "desert") return "#C4A27A";
  if (color === "naranja") return "#D86A32";
  if (color === "glaciar") return "#D5E4EC";
  if (color === "blanco") return "#F7F7F5";
  return "#D1D5DB";
}

export type DeviceLook = "dual-vertical" | "dual-diagonal" | "triple" | "plateau";

export function deviceLook(modelName: string): DeviceLook {
  const name = modelName.toLowerCase();
  const pro = name.includes("pro");
  if (name.includes("18") || name.includes("17 pro")) return "plateau";
  if (name.includes("15") && !pro) return "dual-diagonal";
  if (pro || name.includes("16")) return "triple";
  return "dual-vertical";
}
