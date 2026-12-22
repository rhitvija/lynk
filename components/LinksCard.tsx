"use client";

import { useState } from "react";
import { useLinks } from "@/components/LinksProvider";
import { useToast } from "@/components/ToastProvider";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { formatDate, getShortPath, getShortUrl } from "@/lib/links";

export default function LinksCard() {
  const {
    links,
    isLoading,
    error,
    refreshLinks,
    deleteLink,
    clearLinks,
  } = useLinks();
  const { showToast } = useToast();
  const copy = useCopyToClipboard();
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);

  async function handleDelete(code: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete lynk.to/${code}?`,
    );

    if (!confirmed) return;

    setBusyCode(code);

    try {
      const result = await deleteLink(code);

      if (!result.ok) {
        showToast(
          result.error ?? "Couldn't delete that link. Please try again.",
        );
        return;
      }

      showToast("Link deleted!");
    } finally {
      setBusyCode(null);
    }
  }

  async function handleClearAll() {
    if (links.length === 0) {
      showToast("There are no links to delete.");
      return;
    }

    if (!window.confirm("Delete all your saved links?")) return;

    setIsClearing(true);

    try {
      const result = await clearLinks();

      if (!result.ok) {
        showToast(
          result.error ?? "Couldn't clear your links. Please try again.",
        );
        return;
      }

      showToast("All links cleared!");
    } finally {
      setIsClearing(false);
    }
  }

  function refreshAfterVisit() {
    window.setTimeout(() => {
      void refreshLinks();
    }, 1000);
  }

  return (
    <div className="links-card">
      <div className="links-heading">
        <div>
          <p className="card-label">YOUR COLLECTION</p>
          <h3>
            Recent links <span id="linkCount">{links.length}</span>
          </h3>
        </div>

        <button
          type="button"
          id="clearAll"
          onClick={() => void handleClearAll()}
          disabled={isClearing || busyCode !== null}
        >
          Clear all
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th scope="col">LINK</th>
              <th scope="col">CLICKS</th>
              <th scope="col">LAST CLICKED</th>
              <th scope="col">ACTIONS</th>
            </tr>
          </thead>

          <tbody id="linksTable">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <span>↗</span>
                  <strong>Loading your links…</strong>
                  <small>Just a moment.</small>
                </td>
              </tr>
            ) : error && links.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <span>↗</span>
                  <strong>Couldn&apos;t load your links.</strong>
                  <small>{error}</small>
                  <button
                    type="button"
                    className="table-retry"
                    onClick={() => void refreshLinks()}
                  >
                    Try again
                  </button>
                </td>
              </tr>
            ) : links.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <span>↗</span>
                  <strong>Your links will live here.</strong>
                  <small>Create your first short link to get started.</small>
                </td>
              </tr>
            ) : (
              links.map((link) => (
                <tr key={link.code}>
                  <td>
                    <a
                      href={getShortPath(link.code)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="short-link"
                      onClick={refreshAfterVisit}
                    >
                      lynk.to/{link.code}
                    </a>

                    <span className="original-link" title={link.original}>
                      {link.original}
                    </span>
                  </td>

                  <td className="click-count">{link.clicks || 0}</td>

                  <td className="last-clicked">
                    {formatDate(link.lastClicked)}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="action-btn"
                      title="Copy link"
                      aria-label={`Copy link lynk.to/${link.code}`}
                      onClick={() => {
                        void copy(
                          getShortUrl(link.code),
                          "Link copied successfully!",
                        );
                      }}
                    >
                      ↗
                    </button>

                    <button
                      type="button"
                      className="action-btn delete-btn"
                      title="Delete link"
                      aria-label={`Delete link lynk.to/${link.code}`}
                      onClick={() => void handleDelete(link.code)}
                      disabled={busyCode === link.code || isClearing}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>● Synced to your account</span>
        <span>Your links are ready when you are.</span>
      </div>
    </div>
  );
}
