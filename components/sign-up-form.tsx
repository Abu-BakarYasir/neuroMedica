"use client";

import { createClient } from "@/lib/supabase/client";
import { Field, FormError, PasswordField } from "@/components/auth-fields";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleIcon } from "@/components/icons/google-icon";
import { joinName } from "@/lib/auth/user-display";
import {
  friendlyOAuthError,
  GOOGLE_LOGIN_ENABLED,
} from "@/lib/auth/oauth-error";

export function SignUpForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (!agreeToTerms) {
      setError("Please agree to the terms of use and privacy notice.");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/protected/doctors`,
          data: {
            first_name: firstName,
            last_name: lastName,
            // Persist a combined display name so the UI shows the doctor's
            // chosen name instead of defaulting to their email address.
            full_name: joinName(firstName, lastName),
          },
        },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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
      <h1>Create your account</h1>
      <p className="au-lead">For clinicians, students, educators and researchers.</p>
      <form onSubmit={handleSignUp}>
        {GOOGLE_LOGIN_ENABLED && (
          <>
            <button type="button" className="btn" onClick={handleGoogleSignUp} disabled={isLoading}>
              <GoogleIcon className="w-4 h-4" />
              Continue with Google
            </button>
            <div className="au-or">or</div>
          </>
        )}
        <div className="au-two">
          <Field label="First name" name="given-name" autoComplete="given-name" required value={firstName} onChange={setFirstName} />
          <Field label="Last name" name="family-name" autoComplete="family-name" required value={lastName} onChange={setLastName} />
        </div>
        <Field label="Email" type="email" name="email" autoComplete="email" required value={email} onChange={setEmail} />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          hint="At least 6 characters."
          minLength={6}
          required
          value={password}
          onChange={setPassword}
        />
        <div className="au-check">
          <input
            id="terms"
            type="checkbox"
            checked={agreeToTerms}
            onChange={(event) => setAgreeToTerms(event.target.checked)}
          />
          <label htmlFor="terms">
            I agree to the{" "}
            <Link href="/terms" target="_blank">
              terms of use
            </Link>{" "}
            and have read the{" "}
            <Link href="/privacy" target="_blank">
              privacy notice
            </Link>
            .
          </label>
        </div>
        <FormError message={error} />
        <button type="submit" className="btn k" disabled={isLoading}>
          {isLoading ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="au-alt">
        Already have an account? <Link href="/auth/login">Log in</Link>
      </p>
    </>
  );
}
