"use client";

import { useActionState } from "react";
import { createProperty } from "@/features/rent/actions";

export function PropertyForm({ organizationId }: { organizationId: string }) {
  const [state, action, pending] = useActionState(createProperty, {});
  return <form action={action} className="form-grid">
    <input type="hidden" name="organizationId" value={organizationId} />
    <label>Property name<input name="name" required minLength={2} maxLength={120} placeholder="e.g. Palm Court" /></label>
    <label>Street address<input name="address" required minLength={5} maxLength={240} placeholder="Street and neighborhood" /></label>
    <label>State<input name="state" required placeholder="Lagos" /></label>
    <label>City<input name="city" required placeholder="Ikeja" /></label>
    <label>Local government area<input name="lga" required placeholder="Ikeja" /></label>
    <label>Number of units<input name="units" type="number" min="1" max="1000" defaultValue="1" required /></label>
    {state.error && <p className="form-error form-span" role="alert">{state.error}</p>}
    <button className="button button-primary form-span" disabled={pending}>{pending ? "Saving property…" : "Save property and units"}</button>
  </form>;
}
