import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Brand } from "@/components/brand";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!isSupabaseConfigured) return <div className="container" style={{paddingTop:80}}><div className="dash-panel"><h2>Workspace setup required</h2><p>Connect a Supabase project by adding its URL and publishable key to <code>.env.local</code>, then apply the migrations in <code>supabase/migrations</code>.</p><Link className="button button-outline" href="/">Back to HomeTrust</Link></div></div>;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <div className="dashboard-shell"><header className="dash-header"><Brand/><div className="nav-actions"><span style={{fontSize:12,color:"#647280"}}>{user.email}</span><form action={signOut}><button className="button button-outline">Sign out</button></form></div></header><div className="dash-layout"><nav className="sidebar" aria-label="Workspace navigation"><Link className="active" href="/dashboard">Overview</Link><Link href="/dashboard/properties">Properties &amp; units</Link><Link href="/dashboard/leases">Leases</Link><Link href="/dashboard/settings">Settings</Link></nav><main className="dash-main">{children}</main></div></div>;
}
