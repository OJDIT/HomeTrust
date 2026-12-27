"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/features/auth/actions";

const initial: AuthState = {};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initial);
  return (
    <form action={formAction} className="form-stack">
      {mode === "signup" && <label>Full name<input name="fullName" autoComplete="name" required minLength={2} maxLength={100} /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} maxLength={128} required /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">{state.success}</p>}
      <button className="button button-primary button-wide" disabled={pending}>{pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
      {mode === "login" ? <p className="form-note"><a href="/forgot-password">Forgot your password?</a></p> : <p className="form-note">Your password is handled securely by Supabase Auth.</p>}
    </form>
  );
}
