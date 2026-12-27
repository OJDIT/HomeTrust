"use client";

import { useActionState } from "react";
import { updateProfile } from "@/features/auth/actions";

export function ProfileForm({ fullName, phone }: { fullName: string; phone: string | null }) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return <form action={action} className="form-stack"><label>Full name<input name="fullName" defaultValue={fullName} autoComplete="name" required minLength={2} maxLength={100}/></label><label>Phone number (optional)<input name="phone" defaultValue={phone ?? ""} autoComplete="tel" maxLength={25} placeholder="+234…"/></label>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.success && <p className="form-success" role="status">{state.success}</p>}<button className="button button-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button></form>;
}
