import type { Metadata } from "next";
import Link from "next/link";
import { NewPasswordForm } from "@/components/password-reset-form";

export const metadata: Metadata = { title: "Choose a new password" };
export default function ResetPasswordPage() {
  return <main className="auth-main" style={{minHeight:"100vh"}}><section className="auth-card"><Link className="brand" href="/"><span className="brand-mark">H</span><span className="brand-name">HomeTrust<span className="brand-sub">by TheArkitecktsHub</span></span></Link><h2 style={{marginTop:32}}>Choose a new password</h2><p>Use at least 8 characters for your new password.</p><NewPasswordForm/><p className="auth-switch"><Link href="/login">Return to sign in</Link></p></section></main>;
}
