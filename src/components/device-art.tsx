import { useId } from "react";

import { deviceLook } from "@/features/catalog/color";
import { cn } from "@/lib/utils";

function shade(hex: string, amount: number) {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  if (!Number.isFinite(value)) return "#111111";
  const channel = (shift: number) => Math.min(255, Math.max(0, ((value >> shift) & 255) + amount));
  return `#${[channel(16), channel(8), channel(0)].map((item) => item.toString(16).padStart(2, "0")).join("")}`;
}

function Lens({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="13" fill="#2a2a2c" />
      <circle cx={cx} cy={cy} r="8" fill="#0e0e10" />
      <circle cx={cx - 2.5} cy={cy - 2.5} r="2" fill="#6b7280" opacity="0.7" />
    </g>
  );
}

export function DeviceArt({
  modelName,
  colorHex,
  showLegend = false,
  className,
}: {
  modelName: string;
  colorHex: string;
  showLegend?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const look = deviceLook(modelName);
  const dark = shade(colorHex, 0).toLowerCase() < "#888888";
  const button = shade(colorHex, dark ? 36 : -28);
  const glass = "#161618";

  return (
    <div className={cn("relative grid h-full w-full place-items-center", className)}>
      <svg viewBox="0 0 220 420" className="h-64 w-auto max-h-full sm:h-80" role="img" aria-label={`Ilustración de ${modelName}`}>
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="398" rx="70" ry="8" fill="#000000" opacity="0.08" />
        <rect x="58" y="24" width="112" height="352" rx="28" fill={colorHex} />
        <rect x="58" y="24" width="112" height="352" rx="28" fill={`url(#${id})`} />
        <rect x="168" y="108" width="3.5" height="42" rx="1.5" fill={button} />
        <rect x="168" y="162" width="3.5" height="28" rx="1.5" fill={button} />
        {look === "plateau" ? (
          <g>
            <rect x="70" y="42" width="88" height="58" rx="18" fill={glass} />
            <Lens cx={92} cy={71} />
            <Lens cx={126} cy={71} />
            <circle cx="148" cy="58" r="4" fill="#3f3f46" />
          </g>
        ) : null}
        {look === "triple" ? (
          <g>
            <rect x="72" y="42" width="78" height="78" rx="20" fill={glass} />
            <Lens cx={96} cy={66} />
            <Lens cx={126} cy={66} />
            <Lens cx={96} cy={98} />
            <circle cx="132" cy="104" r="4" fill="#3f3f46" />
          </g>
        ) : null}
        {look === "dual-vertical" ? (
          <g>
            <rect x="74" y="44" width="46" height="86" rx="18" fill={glass} />
            <Lens cx={97} cy={70} />
            <Lens cx={97} cy={104} />
          </g>
        ) : null}
        {look === "dual-diagonal" ? (
          <g>
            <rect x="74" y="46" width="70" height="70" rx="22" fill={glass} />
            <Lens cx={96} cy={68} />
            <Lens cx={122} cy={94} />
          </g>
        ) : null}
      </svg>
      {showLegend ? (
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] text-ink">Imagen ilustrativa</span>
      ) : null}
    </div>
  );
}
