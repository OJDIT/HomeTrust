"use client";

import { useActionState } from "react";
import { requestPasswordReset, updatePassword } from "@/features/auth/actions";

export function RequestResetForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  return <form action={action} className="form-stack"><label>Email address<input name="email" type="email" autoComplete="email" required /></label>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">{state.success}</p>}<button className="button button-primary button-wide" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button></form>;
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, {});
  return <form action={action} className="form-stack"><label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>{state.error && <p className="form-error" role="alert">{state.error}</p>}<button className="button button-primary button-wide" disabled={pending}>{pending ? "Updating…" : "Update password"}</button></form>;
}
