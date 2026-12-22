"use client";

import { useCallback, useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { authClient } from "@/lib/auth-client";

export function useGoogleSignIn() {
  const { showToast } = useToast();
  const [isPending, setIsPending] = useState(false);

  const signInWithGoogle = useCallback(async () => {
    if (isPending) return;

    setIsPending(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        setIsPending(false);
        showToast(
          "Couldn't start Google sign-in. Make sure Google OAuth credentials are configured.",
        );
      }
    } catch {
      setIsPending(false);
      showToast("Couldn't start Google sign-in. Please try again.");
    }
  }, [isPending, showToast]);

  return { signInWithGoogle, isPending };
}
