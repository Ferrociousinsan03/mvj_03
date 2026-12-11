import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/examguard";
export const Route = createFileRoute("/reset-password")({
  head: () => meta("Reset password"),
  component: Reset,
});
function Reset() {
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    if (!recovery) {
      setError("Open the password recovery link from your email to reset your password.");
      return;
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error || !data.session) setError("This recovery link has expired. Request a new link.");
      else setReady(true);
    });
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form
        className="panel verification-form w-full"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const f = new FormData(e.currentTarget);
          const password = String(f.get("password") ?? "");
          if (password !== f.get("confirm")) {
            setError("The passwords do not match.");
            setBusy(false);
            return;
          }
          const { error } = await supabase.auth.updateUser({ password });
          if (error) setError(error.message);
          else setDone(true);
          setBusy(false);
        }}
      >
        <h1 className="text-2xl font-semibold">Reset your password</h1>
        {done ? (
          <>
            <p role="status">Your password has been updated.</p>
            <Link to="/auth" className="primary-button">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            {ready && (
              <>
                <label className="field">
                  New password
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                </label>
                <label className="field">
                  Confirm new password
                  <input
                    type="password"
                    name="confirm"
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                </label>
                <button disabled={busy} className="primary-button">
                  {busy ? "Updating…" : "Update password"}
                </button>
              </>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <Link to="/auth" className="text-primary text-xs">
              Request a new recovery link
            </Link>
          </>
        )}
      </form>
    </div>
  );
}
