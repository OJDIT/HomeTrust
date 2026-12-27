"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { organizationSchema, propertySchema } from "@/features/rent/schemas";
import { leaseSchema } from "@/features/rent/lease-schemas";
import { nairaToKobo } from "@/lib/format";

export type ActionState = { error?: string; success?: string };

export async function createOrganization(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = organizationSchema.safeParse({ name: formData.get("name"), kind: formData.get("kind") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the organization details." };
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to create an organization." };
  const { data, error } = await supabase.rpc("create_organization", { org_name: parsed.data.name, org_kind: parsed.data.kind });
  if (error) return { error: "Could not create the organization. Please try again." };
  redirect(`/dashboard/properties?organization=${data}`);
}

export async function createProperty(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = propertySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the property details." };
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to add a property." };
  const { organizationId, units, ...details } = parsed.data;
  const { data, error } = await supabase.rpc("create_property_with_units", {
    org_id: organizationId,
    property_name: details.name,
    property_address: details.address,
    property_state: details.state,
    property_city: details.city,
    property_lga: details.lga,
    unit_count: units,
  });
  if (error) return { error: "Could not save this property. Confirm your organization access and try again." };
  redirect(`/dashboard/properties?organization=${organizationId}&created=${data}`);
}

export async function createLease(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = leaseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the lease details." };
  if (parsed.data.endDate && parsed.data.endDate < parsed.data.startDate) return { error: "Lease end date must be on or after its start date." };
  let rentKobo: number;
  try { rentKobo = nairaToKobo(parsed.data.rentNaira); }
  catch (error) { return { error: error instanceof Error ? error.message : "Enter a valid rent amount." }; }
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to create a lease." };
  const { error } = await supabase.rpc("create_lease", {
    org_id: parsed.data.organizationId,
    target_unit: parsed.data.unitId,
    lease_rent_kobo: rentKobo,
    lease_billing_cycle: parsed.data.billingCycle,
    lease_start_date: parsed.data.startDate,
    lease_end_date: parsed.data.endDate || null,
    lease_due_day: parsed.data.dueDay,
  });
  if (error) return { error: "Could not create this lease. Confirm the unit and organization access, then try again." };
  redirect(`/dashboard/leases?organization=${parsed.data.organizationId}&created=1`);
}
