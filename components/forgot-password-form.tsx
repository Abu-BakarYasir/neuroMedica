"use client";

import { createClient } from "@/lib/supabase/client";
import { Field, FormError } from "@/components/auth-fields";
import Link from "next/link";
import { useState } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      // The url which will be included in the email. This URL needs to be configured in your redirect URLs in the Supabase dashboard at https://supabase.com/dashboard/project/_/auth/url-configuration
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <>
        <h1>Check your email</h1>
        <p className="au-lead">
          If there is an account for {email}, a link to reset the password is on its way. It can take a few minutes to
          arrive.
        </p>
        <div className="au-actions">
          <Link className="btn" href="/auth/login">
            Back to log in
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Reset your password</h1>
      <p className="au-lead">Enter your email and we&apos;ll send you a link.</p>
      <form onSubmit={handleForgotPassword}>
        <Field label="Email" type="email" name="email" autoComplete="email" required value={email} onChange={setEmail} />
        <FormError message={error} />
        <button type="submit" className="btn k" disabled={isLoading}>
          {isLoading ? "Sending…" : "Send the link"}
        </button>
      </form>
      <p className="au-alt">
        Remembered it? <Link href="/auth/login">Log in</Link>
      </p>
    </>
  );
}
