"use client";

import { createClient } from "@/lib/supabase/client";
import { Field, FormError, PasswordField } from "@/components/auth-fields";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleIcon } from "@/components/icons/google-icon";
import {
  getRememberedEmail,
  setRememberedEmail,
} from "@/lib/auth/remember-me";
import {
  friendlyOAuthError,
  GOOGLE_LOGIN_ENABLED,
} from "@/lib/auth/oauth-error";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Pre-fill the remembered email so users don't re-enter it every time.
  useEffect(() => {
    const remembered = getRememberedEmail();
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setRememberedEmail(email, rememberMe);
      router.push("/protected/doctors");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/protected/doctors`,
        },
      });
      if (error) throw error;
    } catch (error: unknown) {
      setError(friendlyOAuthError(error, "Google"));
      setIsLoading(false);
    }
  };

  return (
    <>
      <h1>Welcome back</h1>
      <p className="au-lead">Log in to your workspace.</p>
      <form onSubmit={handleLogin}>
        {GOOGLE_LOGIN_ENABLED && (
          <>
            <button type="button" className="btn" onClick={handleGoogleLogin} disabled={isLoading}>
              <GoogleIcon className="w-4 h-4" />
              Continue with Google
            </button>
            <div className="au-or">or</div>
          </>
        )}
        <Field label="Email" type="email" name="email" autoComplete="email" required value={email} onChange={setEmail} />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={setPassword}
        />
        <div className="au-row">
          <span className="au-check">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <label htmlFor="remember-me">Remember me</label>
          </span>
          <Link href="/auth/forgot-password">Forgot password?</Link>
        </div>
        <FormError message={error} />
        <button type="submit" className="btn k" disabled={isLoading}>
          {isLoading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="au-alt">
        New to NeuroMedica? <Link href="/auth/sign-up">Create an account</Link>
      </p>
    </>
  );
}
