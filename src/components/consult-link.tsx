"use client";

export function ConsultLink({
  href,
  listingId,
  channel,
  className,
  children,
}: {
  href: string;
  listingId?: string | null;
  channel: "whatsapp" | "instagram";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        const payload = JSON.stringify({
          type: channel === "whatsapp" ? "whatsapp_click" : "instagram_click",
          listingId: listingId ?? null,
          path: window.location.pathname,
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/events", new Blob([payload], { type: "application/json" }));
        }
      }}
    >
      {children}
    </a>
  );
}
