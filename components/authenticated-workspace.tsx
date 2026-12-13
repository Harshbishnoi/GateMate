import { cloudDatabaseEnabled, cloudEnabled, getCurrentUserSession, isAuthorizedEmail } from "@/lib/auth";
import Dashboard from "@/components/dashboard";
import { PublicLanding } from "@/components/public-landing";
import { SignInButton, SignOutButton, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";

type WorkspaceView =
  | "Overview"
  | "Daily Routine"
  | "Study Planner"
  | "Study Timer"
  | "Mock Tests"
  | "Resources & Backlog"
  | "Roadmap"
  | "Syllabus"
  | "Practice & PYQs"
  | "Revisions"
  | "Analytics"
  | "Settings";

export async function AuthenticatedWorkspace({
  initialView = "Overview",
}: {
  initialView?: WorkspaceView;
}) {
  const session = cloudEnabled ? await getCurrentUserSession() : null;

  const signInButton = (
    <SignInButton mode="modal">
      <button className="button primary" type="button">
        Sign in to Workspace
      </button>
    </SignInButton>
  );

  const signOutControl = (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <UserButton />
      <SignOutButton>
        <button className="button outline" type="button">
          Sign out
        </button>
      </SignOutButton>
    </div>
  );

  if (cloudEnabled && !session) {
    return (
      <Suspense>
        <PublicLanding signInControl={signInButton} />
      </Suspense>
    );
  }

  if (cloudEnabled && session && !isAuthorizedEmail(session.email)) {
    return (
      <div className="app" style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div className="panel" style={{ maxWidth: "480px", padding: "32px", textAlign: "center" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 780, color: "#dc2626" }}>Access Restricted</h2>
          <p className="muted" style={{ margin: "12px 0 20px", fontSize: "14px" }}>
            This is a private personal preparation workspace. The signed-in account ({session.email ?? "Unknown"}) is not authorized for access.
          </p>
          <SignOutButton>
            <button className="button outline" type="button">
              Sign out
            </button>
          </SignOutButton>
        </div>
      </div>
    );
  }

  return (
    <Suspense>
      <Dashboard
        initialView={initialView}
        account={session?.name ?? (session ? "Student" : null)}
        cloudDatabase={cloudDatabaseEnabled}
        accountControl={cloudEnabled ? signOutControl : null}
      />
    </Suspense>
  );
}
