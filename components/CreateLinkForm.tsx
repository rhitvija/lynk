"use client";

import { useState, type FormEvent } from "react";
import { useLinks } from "@/components/LinksProvider";
import { useToast } from "@/components/ToastProvider";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import {
  CODE_PATTERN,
  MAX_CUSTOM_CODE_LENGTH,
  MAX_URL_LENGTH,
  getShortUrl,
  normalizeHttpUrl,
} from "@/lib/links";

export default function CreateLinkForm() {
  const { links, createLink } = useLinks();
  const { showToast } = useToast();
  const copy = useCopyToClipboard();
  const [longUrl, setLongUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setFormMessage("");

    if (longUrl.trim().length > MAX_URL_LENGTH) {
      setFormMessage("That URL is too long. Keep it under 4,096 characters.");
      return;
    }

    const originalUrl = normalizeHttpUrl(longUrl);

    if (!originalUrl) {
      setFormMessage("Please enter a valid URL.");
      return;
    }

    const code = customCode.trim();

    if (code && !CODE_PATTERN.test(code)) {
      setFormMessage("Use only letters, numbers, hyphens and underscores.");
      return;
    }

    if (
      code &&
      links.some(
        (link) => link.code.toLowerCase() === code.toLowerCase(),
      )
    ) {
      setFormMessage("This custom ending is already taken.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createLink({
        url: originalUrl,
        customCode: code || undefined,
      });

      if (!result.ok) {
        setFormMessage(result.error);
        return;
      }

      const { link } = result;

      setLongUrl("");
      setCustomCode("");
      setFormMessage(`Created: lynk.to/${link.code}`);
      showToast("Your LYNK is ready!");
      void copy(getShortUrl(link.code), "Link copied successfully!");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="create-card">
      <p className="card-label">CREATE A LINK</p>
      <h3>What are we sharing?</h3>

      <form id="shortenForm" onSubmit={handleSubmit} noValidate>
        <label htmlFor="longUrl">Your long URL</label>

        <input
          type="url"
          id="longUrl"
          name="longUrl"
          placeholder="https://example.com/your-long-link..."
          value={longUrl}
          onChange={(event) => setLongUrl(event.target.value)}
          autoComplete="off"
          maxLength={MAX_URL_LENGTH}
          disabled={isSubmitting}
          required
        />

        <label htmlFor="customCode">
          Custom ending <span>(optional)</span>
        </label>

        <div className="custom-input">
          <span>lynk.to/</span>
          <input
            type="text"
            id="customCode"
            name="customCode"
            placeholder="your-name"
            maxLength={MAX_CUSTOM_CODE_LENGTH}
            pattern="[A-Za-z0-9_-]+"
            value={customCode}
            onChange={(event) => setCustomCode(event.target.value)}
            autoComplete="off"
            disabled={isSubmitting}
          />
        </div>

        <small>Letters, numbers, hyphens and underscores only.</small>

        <button
          type="submit"
          className="submit-btn"
          id="submitBtn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating…" : "Create my short link ↗"}
        </button>

        <p id="formMessage" role="status" aria-live="polite">
          {formMessage}
        </p>
      </form>
    </div>
  );
}
