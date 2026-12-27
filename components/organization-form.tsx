"use client";

import { useActionState } from "react";
import { createOrganization } from "@/features/rent/actions";

export function OrganizationForm() {
  const [state, action, pending] = useActionState(createOrganization, {});
  return <form action={action} className="form-stack">
    <label>Organization name<input name="name" required minLength={2} maxLength={100} placeholder="e.g. Cedar Homes" /></label>
    <label>Organization type<select name="kind"><option value="landlord">Landlord</option><option value="agency">Property agency</option></select></label>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    <button className="button button-primary" disabled={pending}>{pending ? "Creating…" : "Create organization"}</button>
  </form>;
}
