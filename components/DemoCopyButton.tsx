"use client";

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

export default function DemoCopyButton() {
  const copy = useCopyToClipboard();

  return (
    <button
      type="button"
      id="demoCopy"
      aria-label="Copy demo link"
      title="Copy demo link"
      onClick={() => {
        void copy("https://lynk.to/hello24", "Demo link copied!");
      }}
    >
      ▢
    </button>
  );
}
