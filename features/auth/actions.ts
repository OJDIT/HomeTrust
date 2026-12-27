"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const credentials = z.object({ email: z.string().trim().email(), password: z.string().min(8).max(128) });
const profileInput = z.object({ fullName: z.string().trim().min(2).max(100), phone: z.string().trim().max(25) });
export type AuthState = { error?: string; success?: string };

export async function signIn(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password of at least 8 characters." };
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: "We could not sign you in with those details." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Authentication is temporarily unavailable." };
  }
  redirect("/dashboard");
}

export async function signUp(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const fullName = z.string().trim().min(2).max(100).safeParse(formData.get("fullName"));
  if (!parsed.success || !fullName.success) return { error: "Enter your name, a valid email, and a password of at least 8 characters." };
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: { data: { full_name: fullName.data }, emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback` },
    });
    if (error) return { error: error.message };
    if (!data.session) return { success: "Check your email to verify your account, then sign in." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Registration is temporarily unavailable." };
  }
  redirect("/dashboard");
}

export async function requestPasswordReset(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.string().trim().email().safeParse(formData.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback?next=/reset-password`,
    });
    if (error) return { error: "We could not send a reset link right now. Please try again." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Password recovery is temporarily unavailable." };
  }
  return { success: "If an account exists for that email, a password reset link has been sent." };
}

export async function updatePassword(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const password = z.string().min(8).max(128).safeParse(formData.get("password"));
  if (!password.success) return { error: "Use a password between 8 and 128 characters." };
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Open the password reset link from your email first." };
    const { error } = await supabase.auth.updateUser({ password: password.data });
    if (error) return { error: "We could not update the password. Please request a new reset link." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Password update is temporarily unavailable." };
  }
  redirect("/dashboard");
}

export async function updateProfile(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = profileInput.safeParse({ fullName: formData.get("fullName"), phone: formData.get("phone") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your profile details." };
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to edit your profile." };
  const { error } = await supabase.from("profiles").update({ full_name: parsed.data.fullName, phone: parsed.data.phone || null, updated_at: new Date().toISOString() }).eq("id", user.id);
  if (error) return { error: "Could not save your profile. Please try again." };
  return { success: "Profile updated." };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
