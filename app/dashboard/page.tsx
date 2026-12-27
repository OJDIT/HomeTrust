import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { OrganizationForm } from "@/components/organization-form";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: organizations } = await supabase.from("organization_members").select("organization_id, role, organizations(id,name,kind)").order("created_at", { ascending: false });
  const organizationCount = organizations?.length ?? 0;
  let propertyCount = 0;
  let leaseCount = 0;
  if (organizations?.length) {
    const ids = organizations.map((membership) => membership.organization_id);
    const [{ count: properties }, { count: leases }] = await Promise.all([
      supabase.from("properties").select("id", { count: "exact", head: true }).in("organization_id", ids),
      supabase.from("leases").select("id", { count: "exact", head: true }).in("organization_id", ids),
    ]);
    propertyCount = properties ?? 0;
    leaseCount = leases ?? 0;
  }
  return <><div className="dash-title-row"><div><h1>Your workspace</h1><p>Manage properties and rent records connected to your account.</p></div><Link className="button button-primary" href="/dashboard/properties">Manage properties</Link></div><div className="stats-grid"><div className="stat-card"><span>Organizations</span><strong>{organizationCount}</strong></div><div className="stat-card"><span>Properties</span><strong>{propertyCount}</strong></div><div className="stat-card"><span>Leases</span><strong>{leaseCount}</strong></div></div>{organizationCount === 0 ? <section className="dash-panel"><h2>Set up your property workspace</h2><p style={{color:"#6d7a87",fontSize:12,lineHeight:1.7}}>Create a landlord or agency organization to start recording properties and units. Membership controls access to the data you add.</p><OrganizationForm/></section> : <section className="dash-panel"><h2>Your organizations</h2><div className="property-list">{organizations?.map((membership) => { const org = membership.organizations as unknown as {id:string;name:string;kind:string}|null; return org ? <Link className="property-item" key={membership.organization_id} href={`/dashboard/properties?organization=${org.id}`}><span><strong>{org.name}</strong><small>{org.kind === "agency" ? "Property agency" : "Landlord"} · Your role: {membership.role}</small></span><b>Open →</b></Link> : null; })}</div></section>}</>;
}
