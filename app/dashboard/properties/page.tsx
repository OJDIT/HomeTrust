import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PropertyForm } from "@/components/property-form";

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ organization?: string; created?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: memberships } = await supabase.from("organization_members").select("organization_id, organizations(id,name)").order("created_at", { ascending: false });
  const available = (memberships ?? []).map((m) => m.organizations as unknown as {id:string;name:string}|null).filter((org): org is {id:string;name:string} => Boolean(org));
  const selected = available.find((org) => org.id === params.organization) ?? available[0];
  const { data: properties } = selected ? await supabase.from("properties").select("id,name,address,city,state,units(id)").eq("organization_id", selected.id).order("created_at", { ascending: false }) : { data: [] };
  return <><div className="dash-title-row"><div><h1>Properties &amp; units</h1><p>Property records are visible to members with organization access.</p></div><Link className="button button-outline" href="/dashboard">Workspace overview</Link></div>{params.created && <p className="form-success" role="status">Property saved.</p>}{!selected ? <section className="dash-panel"><h2>No organization yet</h2><p style={{color:"#6d7a87",fontSize:12}}>Create your landlord or agency workspace first.</p><Link className="button button-primary" href="/dashboard">Set up workspace</Link></section> : <><section className="dash-panel" style={{marginTop:20}}><h2>Add a property to {selected.name}</h2><PropertyForm organizationId={selected.id}/></section><section className="dash-panel" style={{marginTop:18}}><h2>Your properties ({properties?.length ?? 0})</h2>{!properties?.length ? <div className="empty-state"><h3>No properties recorded</h3><p>When you add a property, its database record and units will appear here.</p></div> : <div className="property-list">{properties.map((property) => <article className="property-item" key={property.id}><span><strong>{property.name}</strong><small>{property.address}, {property.city}, {property.state}</small></span><b>{property.units?.length ?? 0} units</b></article>)}</div>}</section></>}</>;
}
