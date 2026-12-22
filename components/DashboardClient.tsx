"use client";

import CreateLinkForm from "@/components/CreateLinkForm";
import LinksCard from "@/components/LinksCard";
import { LinksProvider } from "@/components/LinksProvider";
import { useGoogleSignIn } from "@/hooks/use-google-sign-in";
import { authClient } from "@/lib/auth-client";

function DashboardState({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="dashboard-state" role="status">
      <span className="state-icon" aria-hidden="true">
        ↗
      </span>
      <strong>{title}</strong>
      <small>{subtitle}</small>
    </div>
  );
}

function SignInGate() {
  const { signInWithGoogle, isPending } = useGoogleSignIn();

  return (
    <div className="auth-gate">
      <div className="auth-gate-copy">
        <p className="card-label">YOUR LINKS, SYNCED</p>
        <h3>
          Sign in to make it <em>short.</em>
        </h3>
        <p>
          Keep your links and click stats in one place. Your public short links
          work for everyone — no sign-in needed to open them.
        </p>
      </div>

      <div className="auth-gate-action">
        <p className="card-label">SECURE GOOGLE SIGN-IN</p>
        <button
          type="button"
          className="google-btn"
          id="googleSignIn"
          onClick={() => void signInWithGoogle()}
          disabled={isPending}
        >
          <span className="google-mark" aria-hidden="true">
            G
          </span>
          {isPending ? "Connecting to Google…" : "Continue with Google"}
        </button>
        <small>No passwords to remember. Just your Google account.</small>
      </div>
    </div>
  );
}

export default function DashboardClient() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <DashboardState
        title="Checking your session…"
        subtitle="Just a moment."
      />
    );
  }

  if (!session) {
    return <SignInGate />;
  }

  return (
    <LinksProvider>
      <CreateLinkForm />
      <LinksCard />
    </LinksProvider>
  );
}
