import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
export const metadata: Metadata = { title: "Sign in" };
export default function LoginPage() {
  return <main className="auth-shell"><aside className="auth-aside"><Brand inverse/><div><span className="eyebrow">Welcome back</span><h1>Your home, all in one place.</h1><p>Sign in to manage your property, rent, and home services from one secure workspace.</p></div><small>Find a Home. Manage Rent. Hire with Confidence.</small></aside><section className="auth-main"><div className="auth-card"><h2>Sign in</h2><p>Welcome back. Enter the details linked to your HomeTrust account.</p><AuthForm mode="login"/><p className="auth-switch">New to HomeTrust? <Link href="/signup">Create an account</Link></p></div></section></main>;
}
