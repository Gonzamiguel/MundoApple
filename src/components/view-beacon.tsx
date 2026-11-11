"use client";

import { useEffect } from "react";

export function ViewBeacon({ listingId }: { listingId: string }) {
  useEffect(() => {
    void fetch("/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "product_view", listingId, path: window.location.pathname }),
    });
  }, [listingId]);
  return null;
}
