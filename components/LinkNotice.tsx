"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ToastProvider";

const LINK_NOTICES: Record<string, string> = {
  missing: "This short link was not found.",
  error: "This short link couldn't be opened right now. Please try again.",
};

export default function LinkNotice() {
  const { showToast } = useToast();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("link");

    if (!reason) return;

    const message = LINK_NOTICES[reason];

    if (!message) return;

    // Defer the toast so the initial render stays free of cascading updates.
    const timer = setTimeout(() => {
      showToast(message);
      params.delete("link");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
    }, 0);

    return () => clearTimeout(timer);
  }, [showToast]);

  return null;
}
