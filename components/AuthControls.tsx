"use client";

import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { useGoogleSignIn } from "@/hooks/use-google-sign-in";
import { authClient } from "@/lib/auth-client";

function getInitial(displayName: string, email: string): string {
  const source = displayName.trim() || email.trim();
  return source ? source.charAt(0).toUpperCase() : "?";
}

export default function AuthControls() {
  const { data: session, isPending } = authClient.useSession();
  const { signInWithGoogle, isPending: isSigningIn } = useGoogleSignIn();
  const { showToast } = useToast();
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (isPending) {
    return (
      <span className="nav-btn nav-btn-pending" aria-hidden="true">
        Sign in
      </span>
    );
  }

  if (!session) {
    return (
      <button
        type="button"
        className="nav-btn"
        id="navSignIn"
        onClick={() => void signInWithGoogle()}
        disabled={isSigningIn}
      >
        {isSigningIn ? "Connecting…" : "Sign in ↗"}
      </button>
    );
  }

  const user = session.user;
  const displayName = user.name?.trim() || user.email;

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        showToast("Couldn't sign out. Please try again.");
        return;
      }

      showToast("Signed out.");
    } catch {
      showToast("Couldn't sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="nav-account">
      <span className="nav-avatar" aria-hidden="true">
        {getInitial(displayName, user.email)}
      </span>
      <span className="nav-user-name" title={user.email}>
        {displayName}
      </span>
      <button
        type="button"
        className="nav-signout"
        onClick={() => void handleSignOut()}
        disabled={isSigningOut}
      >
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}
