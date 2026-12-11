import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LockKeyhole, ClipboardCheck, BookOpen, ArrowLeft } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/examguard";
import { GhostMark, BrandWordmark } from "@/components/examguard/logo";
import { ThemeToggle } from "@/components/examguard/theme-toggle";

const AUTH_BG = "/__l5e/assets-v1/6ac3bafa-a065-43c7-8c92-038357cba8e0/auth-bg.jpg";
export const Route = createFileRoute("/auth")({ head: () => meta("Sign in"), component: Auth });
function Auth() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin"),
    [notice, setNotice] = useState("");
  const navigate = Route.useNavigate();
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user)
        navigate({ to: "/workspace/$section", params: { section: "dashboard" }, replace: true });
    });
  }, [navigate]);
  async function signIn(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin + "/auth",
      });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (!result.redirected)
        await navigate({
          to: "/workspace/$section",
          params: { section: "dashboard" },
          replace: true,
        });
    } catch {
      setError("Sign-in could not complete. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function emailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const f = new FormData(e.currentTarget),
      email = String(f.get("email") ?? ""),
      password = String(f.get("password") ?? "");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        setNotice("If this email has an account, a password reset link will arrive shortly.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/auth" },
        });
        if (error) throw error;
        if (data.session)
          await navigate({
            to: "/workspace/$section",
            params: { section: "dashboard" },
            replace: true,
          });
        else
          setNotice(
            "Check your email to confirm your account. Then sign in and choose Administrator or Exam Applicant.",
          );
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({
          to: "/workspace/$section",
          params: { section: "dashboard" },
          replace: true,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to complete your request.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page" style={{ backgroundImage: `url(${AUTH_BG})` }}>
      <ThemeToggle className="icon-button auth-theme" />
      <section className="auth-story">
        <Link to="/" className="brand" aria-label="Ghost Paper home">
          <GhostMark size={40} />
          <BrandWordmark />
        </Link>
        <div className="eyebrow">SECURE. DISTRIBUTE. VERIFY. INVESTIGATE.</div>
        <h1>
          Examinations built
          <br />
          on a chain of trust.
        </h1>
        <p>
          One accountable workspace for your question bank, examination papers and independent
          trustee reviews.
        </p>
        <div className="auth-points">
          <div>
            <BookOpen size={20} /> A centralized, institution-owned question bank
          </div>
          <div>
            <ClipboardCheck size={20} /> Version-specific, multi-authority approvals
          </div>
          <div>
            <LockKeyhole size={20} /> Access isolated to your institution
          </div>
        </div>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-form">
          <span className="brand-mark">
            <GhostMark size={44} />
          </span>
          <h2>Welcome to Ghost Paper</h2>
          <p>
            Sign in or create your account. You’ll then choose Administrator or Exam Applicant to
            customize your workspace.
          </p>
          <form className="grid gap-4" onSubmit={emailSubmit}>
            <label className="field">
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@institution.edu"
              />
            </label>
            {mode !== "forgot" && (
              <label className="field">
                Password
                <input
                  type="password"
                  name="password"
                  required
                  minLength={8}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="At least 8 characters"
                />
              </label>
            )}
            <button className="primary-button provider-button" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}
            </button>
            <div className="flex justify-between gap-3 text-xs text-primary">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signup" ? "signin" : "signup");
                  setNotice("");
                  setError("");
                }}
              >
                {mode === "signup" ? "Already have an account? Sign in" : "Create an account"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "forgot" ? "signin" : "forgot");
                  setNotice("");
                  setError("");
                }}
              >
                {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
              </button>
            </div>
          </form>
          {notice && (
            <p className="form-note" role="status">
              {notice}
            </p>
          )}
          <div className="text-center text-xs text-muted-foreground">or continue with</div>
          <button
            className="secondary-button provider-button google-button"
            disabled={busy}
            onClick={() => signIn("google")}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Continue with Google
          </button>
          <button
            className="secondary-button provider-button"
            disabled={busy}
            onClick={() => signIn("lovable")}
          >
            <LovableMark className="size-[18px]" />
            Continue with Lovable
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <p className="form-note">
            Creating an Administrator account creates a separate institution workspace. It never
            gives access to existing institutions. No additional profile data is stored.
          </p>
          <p className="auth-caption">
            <Link to="/preview/$section" params={{ section: "dashboard" }}>
              <ArrowLeft size={12} className="inline mr-1" /> Explore the sample workspace
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
