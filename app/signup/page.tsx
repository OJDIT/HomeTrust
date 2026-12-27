import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
export const metadata: Metadata = { title: "Create account" };
export default function SignupPage() {
  return <main className="auth-shell"><aside className="auth-aside"><Brand inverse/><div><span className="eyebrow">A trusted start</span><h1>Make home management feel simpler.</h1><p>Create your account to find property tools, keep your rent details organized, and connect with local services.</p></div><small>Your data is protected by secure account controls.</small></aside><section className="auth-main"><div className="auth-card"><h2>Create your account</h2><p>Get started with HomeTrust. You can set up your landlord or tenant workspace after signing in.</p><AuthForm mode="signup"/><p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p></div></section></main>;
}
