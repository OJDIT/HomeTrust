import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile-form";

export default async function SettingsPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("full_name,phone").eq("id", user!.id).single();
  return <><h1>Profile settings</h1><p>Update the contact details on your HomeTrust account.</p><section className="dash-panel" style={{marginTop:22,maxWidth:620}}><h2>Personal details</h2><p style={{fontSize:12,color:"#6d7a87"}}>Account email: {user!.email}</p><ProfileForm fullName={profile?.full_name ?? ""} phone={profile?.phone ?? null}/></section></>;
}
