"use client";

import { createClient } from "@/lib/supabase/client";
import { FormError, PasswordField } from "@/components/auth-fields";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Where the user lands after a successful password change. */
const REDIRECT_AFTER_SUCCESS = "/protected/doctors";

/** Supabase's default minimum password length. */
const MIN_PASSWORD_LENGTH = 6;

export function UpdatePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  // Someone who followed a "forgot password" link has already proved who they
  // are and can't be asked for the password they forgot.
  const [fromResetLink, setFromResetLink] = useState(false);

  useEffect(() => {
    // Reset links come back with a one-time code. The Supabase client reports that
    // as a plain sign-in and clears the address, so look before creating it.
    if (new URLSearchParams(window.location.search).has("code")) setFromResetLink(true);
    const { data } = createClient().auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setFromResetLink(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setError(null);

    // --- client-side validation -------------------------------------------
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (currentPassword && currentPassword === password) {
      setError("New password must be different from your current password.");
      return;
    }

    setIsLoading(true);
    try {
      // 1. Confirm the user's identity.
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error(
          "Could not verify your account. Please open the reset link from your email again."
        );
      }

      if (!fromResetLink) {
        const { error: verifyError } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        });
        if (verifyError) {
          throw new Error("Current password is incorrect.");
        }
      }

      // 2. Set the new password on the now-confirmed session.
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;

      // 3. Confirm, with a way back to the dashboard.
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
        <h1>Password changed</h1>
        <p className="au-lead">Use your new password the next time you log in.</p>
        <div className="au-actions">
          <Link className="btn k" href={REDIRECT_AFTER_SUCCESS}>
            Go to the dashboard
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Choose a new password</h1>
      <p className="au-lead">
        {fromResetLink ? "Enter it twice so we know it's right." : "Confirm your current password first."}
      </p>
      <form onSubmit={handleUpdatePassword}>
        {!fromResetLink && (
          <PasswordField
            label="Current password"
            name="current-password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={setCurrentPassword}
          />
        )}
        <PasswordField
          label="New password"
          name="new-password"
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          required
          value={password}
          onChange={setPassword}
        />
        <PasswordField
          label="New password again"
          name="confirm-password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        <FormError message={error} />
        <button type="submit" className="btn k" disabled={isLoading}>
          {isLoading ? "Saving…" : "Save new password"}
        </button>
      </form>
    </>
  );
}
