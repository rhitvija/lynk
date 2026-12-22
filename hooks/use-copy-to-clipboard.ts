"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ToastProvider";
import { copyToClipboard } from "@/lib/clipboard";

export function useCopyToClipboard() {
  const { showToast } = useToast();

  return useCallback(
    async (text: string, successMessage: string) => {
      const copied = await copyToClipboard(text);
      showToast(copied ? successMessage : "Couldn't copy the link.");
    },
    [showToast],
  );
}
