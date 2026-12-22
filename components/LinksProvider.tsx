"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  LinkActionResponse,
  LinkField,
  LinkMutationResult,
  ShortLink,
} from "@/lib/links";

type LinksContextValue = {
  links: ShortLink[];
  isLoading: boolean;
  error: string | null;
  refreshLinks: () => Promise<void>;
  createLink: (input: {
    url: string;
    customCode?: string;
  }) => Promise<LinkMutationResult>;
  deleteLink: (code: string) => Promise<LinkActionResponse>;
  clearLinks: () => Promise<LinkActionResponse>;
};

type ErrorPayload = {
  error?: string;
  field?: LinkField;
};

type LinksPayload = ErrorPayload & {
  links?: ShortLink[];
};

type LinkPayload = ErrorPayload & {
  link?: ShortLink;
};

const LinksContext = createContext<LinksContextValue | null>(null);

export function useLinks(): LinksContextValue {
  const context = useContext(LinksContext);

  if (!context) {
    throw new Error("useLinks must be used inside a LinksProvider.");
  }

  return context;
}

async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function LinksProvider({ children }: { children: ReactNode }) {
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshLinks = useCallback(async () => {
    const requestId = ++requestRef.current;

    try {
      const response = await fetch("/api/links", { cache: "no-store" });
      const data = await readJson<LinksPayload>(response);

      if (!mountedRef.current || requestId !== requestRef.current) return;

      if (!response.ok) {
        if (response.status === 401) {
          setLinks([]);
        }
        setError(data?.error ?? "Couldn't load your links. Please try again.");
        setIsLoading(false);
        return;
      }

      setLinks(Array.isArray(data?.links) ? data.links : []);
      setError(null);
      setIsLoading(false);
    } catch {
      if (!mountedRef.current || requestId !== requestRef.current) return;

      setError("Couldn't load your links. Check your connection and try again.");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the fetch so the initial render stays free of cascading updates.
    const timer = setTimeout(() => {
      void refreshLinks();
    }, 0);

    return () => clearTimeout(timer);
  }, [refreshLinks]);

  useEffect(() => {
    const handleFocus = () => {
      void refreshLinks();
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refreshLinks]);

  const createLink = useCallback(
    async (input: {
      url: string;
      customCode?: string;
    }): Promise<LinkMutationResult> => {
      try {
        const response = await fetch("/api/links", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await readJson<LinkPayload>(response);

        if (!response.ok || !data?.link) {
          const message =
            data?.error ?? "Couldn't create your link. Please try again.";

          if (response.status === 401 && mountedRef.current) {
            setError("Your session expired. Please sign in again.");
          }

          return {
            ok: false,
            error: message,
            field: data?.field,
            status: response.status,
          };
        }

        const link = data.link;

        if (mountedRef.current) {
          setLinks((current) => [
            link,
            ...current.filter(
              (item) => item.code.toLowerCase() !== link.code.toLowerCase(),
            ),
          ]);
          setError(null);
        }

        return { ok: true, link };
      } catch {
        return {
          ok: false,
          error:
            "Couldn't create your link. Check your connection and try again.",
        };
      }
    },
    [],
  );

  const deleteLink = useCallback(
    async (code: string): Promise<LinkActionResponse> => {
      try {
        const response = await fetch(
          `/api/links/${encodeURIComponent(code)}`,
          { method: "DELETE" },
        );
        const data = await readJson<ErrorPayload>(response);

        if (!response.ok) {
          if (response.status === 404 && mountedRef.current) {
            setLinks((current) =>
              current.filter(
                (item) => item.code.toLowerCase() !== code.toLowerCase(),
              ),
            );
          }

          return {
            ok: false,
            error: data?.error ?? "Couldn't delete that link. Please try again.",
            status: response.status,
          };
        }

        if (mountedRef.current) {
          setLinks((current) =>
            current.filter(
              (item) => item.code.toLowerCase() !== code.toLowerCase(),
            ),
          );
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Couldn't delete that link. Check your connection and try again.",
        };
      }
    },
    [],
  );

  const clearLinks = useCallback(async (): Promise<LinkActionResponse> => {
    try {
      const response = await fetch("/api/links", { method: "DELETE" });
      const data = await readJson<ErrorPayload>(response);

      if (!response.ok) {
        return {
          ok: false,
          error: data?.error ?? "Couldn't clear your links. Please try again.",
          status: response.status,
        };
      }

      if (mountedRef.current) {
        setLinks([]);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Couldn't clear your links. Check your connection and try again.",
      };
    }
  }, []);

  const value = useMemo<LinksContextValue>(
    () => ({
      links,
      isLoading,
      error,
      refreshLinks,
      createLink,
      deleteLink,
      clearLinks,
    }),
    [
      links,
      isLoading,
      error,
      refreshLinks,
      createLink,
      deleteLink,
      clearLinks,
    ],
  );

  return <LinksContext.Provider value={value}>{children}</LinksContext.Provider>;
}
