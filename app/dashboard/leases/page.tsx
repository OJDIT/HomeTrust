import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LeaseForm } from "@/components/lease-form";

export default async function LeasesPage({ searchParams }: { searchParams: Promise<{ organization?: string; created?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: memberships } = await supabase.from("organization_members").select("organization_id,organizations(id,name)");
  const ids = memberships?.map((item) => item.organization_id) ?? [];
  const orgs = (memberships ?? []).map((item) => item.organizations as unknown as {id:string;name:string}|null).filter((org):org is {id:string;name:string}=>Boolean(org));
  const selected = orgs.find((org) => org.id === params.organization) ?? orgs[0];
  const { data: leases } = ids.length ? await supabase.from("leases").select("id,status,rent_kobo,currency,billing_cycle,start_date,end_date,units(unit_number,properties(name))").eq("organization_id", selected?.id ?? ids[0]).order("created_at", { ascending: false }) : { data: [] };
  const { data: rawUnits } = selected ? await supabase.from("units").select("id,unit_number,properties(name)").in("property_id", (await supabase.from("properties").select("id").eq("organization_id", selected.id)).data?.map((p)=>p.id) ?? []).order("unit_number") : { data: [] };
  const units = (rawUnits ?? []).map((unit) => ({id:unit.id,unit_number:unit.unit_number,property_name:(unit.properties as unknown as {name:string}|null)?.name ?? "Property"}));
  const orgLeases = leases;
  return <><div className="dash-title-row"><div><h1>Leases &amp; rent</h1><p>View lease records and their billing terms.</p></div><Link className="button button-outline" href="/dashboard/properties">Manage properties</Link></div>{params.created && <p className="form-success" role="status">Draft lease saved.</p>}{selected && <section className="dash-panel" style={{marginTop:22}}><h2>Create a lease in {selected.name}</h2>{units.length ? <LeaseForm organizationId={selected.id} units={units}/> : <div className="empty-state"><h3>Add a property and units first</h3><p>Lease creation requires a unit that belongs to this organization.</p><Link href={`/dashboard/properties?organization=${selected.id}`} className="button button-outline">Manage properties</Link></div>}</section>}<section className="dash-panel" style={{marginTop:18}}><h2>Leases ({orgLeases?.length ?? 0})</h2>{!orgLeases?.length ? <div className="empty-state"><h3>No lease records yet</h3><p>New leases appear here with their recorded billing terms. No rent or payment data is simulated.</p></div> : <div className="property-list">{orgLeases.map((lease) => {const unit=lease.units as unknown as {unit_number:string;properties:{name:string}|null}|null;return <article className="property-item" key={lease.id}><span><strong>{unit?.properties?.name ?? "Property"} · {unit?.unit_number ?? "Unit"}</strong><small>{lease.status} · {lease.billing_cycle} · {lease.start_date} to {lease.end_date ?? "Ongoing"}</small></span><b>{lease.currency} {(lease.rent_kobo / 100).toLocaleString("en-NG")}</b></article>;})}</div>}</section></>;
}
