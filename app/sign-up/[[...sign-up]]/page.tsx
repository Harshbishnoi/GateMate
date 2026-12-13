import { SignUp } from "@clerk/nextjs";
import { GraduationCap, Lock } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata = {
  title: "Create Account — Mission IIT GATE 2028",
  description: "Create your personal GATE CSE 2028 preparation account.",
};

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    redirect("/");
  }

  return (
    <div className="app" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <header className="topbar" style={{ justifyContent: "space-between" }}>
        <div className="brand" style={{ margin: 0 }}>
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <strong>Mission IIT</strong>
            <small>GATE CSE 2028</small>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="hero-tag" style={{ margin: 0, padding: "4px 10px", fontSize: "12px" }}>
            <Lock size={12} style={{ marginRight: "4px" }} /> Secure Registration
          </span>
        </div>
      </header>

      <main
        className="content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: 800, margin: "0 0 8px" }}>
            Create Your Account
          </h1>
          <p className="muted" style={{ fontSize: "14px", margin: 0 }}>
            Join Mission IIT to track study hours, habits, and spaced revision for GATE CSE 2028.
          </p>
        </div>

        <Suspense fallback={<div className="panel" style={{ padding: "40px", textAlign: "center" }}>Loading secure registration...</div>}>
          <SignUp />
        </Suspense>
      </main>

      <footer
        style={{
          borderTop: "1px solid var(--line)",
          padding: "16px 20px",
          textAlign: "center",
          fontSize: "12px",
          color: "var(--muted)",
        }}
      >
        Mission IIT — GATE 2028 · Small Habits. Big Results.
      </footer>
    </div>
  );
}
