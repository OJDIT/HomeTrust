import type { Metadata } from "next";
import Link from "next/link";
import { RequestResetForm } from "@/components/password-reset-form";

export const metadata: Metadata = { title: "Password recovery" };
export default function ForgotPasswordPage() {
  return <main className="auth-main" style={{minHeight:"100vh"}}><section className="auth-card"><Link className="brand" href="/"><span className="brand-mark">H</span><span className="brand-name">HomeTrust<span className="brand-sub">by TheArkitecktsHub</span></span></Link><h2 style={{marginTop:32}}>Reset your password</h2><p>Enter the email address on your account. We’ll send instructions if there is a matching account.</p><RequestResetForm/><p className="auth-switch"><Link href="/login">Return to sign in</Link></p></section></main>;
}
