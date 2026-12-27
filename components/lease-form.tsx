"use client";

import { useActionState } from "react";
import { createLease } from "@/features/rent/actions";

type UnitOption = { id: string; unit_number: string; property_name: string };

export function LeaseForm({ organizationId, units }: { organizationId: string; units: UnitOption[] }) {
  const [state, action, pending] = useActionState(createLease, {});
  return <form action={action} className="form-grid">
    <input type="hidden" name="organizationId" value={organizationId} />
    <label>Property unit<select name="unitId" required defaultValue=""><option value="" disabled>Select a unit</option>{units.map((unit) => <option value={unit.id} key={unit.id}>{unit.property_name} · {unit.unit_number}</option>)}</select></label>
    <label>Rent per billing period (₦)<input name="rentNaira" inputMode="decimal" placeholder="350000" pattern="\d+(\.\d{1,2})?" required /></label>
    <label>Billing cycle<select name="billingCycle" defaultValue="monthly"><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="biannual">Every six months</option><option value="annual">Annual</option></select></label>
    <label>Rent due day<input name="dueDay" type="number" min="1" max="28" defaultValue="1" required /></label>
    <label>Lease starts<input name="startDate" type="date" required /></label>
    <label>Lease ends (optional)<input name="endDate" type="date" /></label>
    <p className="form-note form-span" style={{textAlign:"left"}}>This creates a draft lease record. Tenant invitations and automatic invoice generation are not enabled yet.</p>
    {state.error && <p className="form-error form-span" role="alert">{state.error}</p>}
    <button className="button button-primary form-span" disabled={pending || units.length === 0}>{pending ? "Saving lease…" : "Create draft lease"}</button>
  </form>;
}
