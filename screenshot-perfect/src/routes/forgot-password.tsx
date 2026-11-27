import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset your password — CareerForge AI" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setSent(false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    setLoading(false);
    if (resetError) return setError(getResetErrorMessage(resetError.message));
    setSent(true);
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-secondary/30 px-5 py-10"><div className="pointer-events-none absolute inset-0 careerforge-grid opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" /><div className="relative w-full max-w-[430px] rounded-xl border border-border bg-background/95 p-6 shadow-[0_24px_80px_-48px_color-mix(in_oklab,var(--primary)_35%,transparent)] sm:p-8"><Link to="/" aria-label="CareerForge AI home"><Brand /></Link><div className="mt-12"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Account recovery</p><h1 className="font-display text-3xl font-semibold text-foreground">Reset your password.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">We’ll send a secure link to the email connected to your account.</p></div><form className="mt-8 space-y-4" onSubmit={submit}>{error && <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">{error}</div>}{sent && <div className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm text-primary" role="status">Check your inbox for a password reset link.</div>}<label className="block space-y-2" htmlFor="reset-email"><span className="text-sm font-medium text-foreground">Email address</span><Input id="reset-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-11 bg-background" /></label><Button className="h-11 w-full" size="lg" disabled={loading}>{loading ? <><Loader2 className="animate-spin" /> Sending...</> : "Send reset link"}</Button></form><p className="mt-8 text-center text-sm text-muted-foreground"><Link className="text-primary hover:underline" to="/login">Back to sign in</Link></p></div></main>;
}

function getResetErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) return "Too many reset requests. Please wait a moment and try again.";
  return message || "We could not send the reset email. Please try again.";
}
