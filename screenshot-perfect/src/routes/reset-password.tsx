import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({ component: ResetPasswordPage });

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    if (password.length < 8) return setError("Your password must be at least 8 characters.");
    if (password !== confirmation) return setError("Your passwords do not match.");
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) return setError(updateError.message);
    await supabase.auth.signOut();
    void navigate({ to: "/login", replace: true });
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-secondary/30 px-5 py-10"><div className="pointer-events-none absolute inset-0 careerforge-grid opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" /><div className="relative w-full max-w-[430px] rounded-xl border border-border bg-background/95 p-6 shadow-[0_24px_80px_-48px_color-mix(in_oklab,var(--primary)_35%,transparent)] sm:p-8"><Link to="/" aria-label="CareerForge AI home"><Brand /></Link><div className="mt-12"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Account recovery</p><h1 className="font-display text-3xl font-semibold text-foreground">Choose a new password.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Use at least eight characters to keep your account secure.</p></div><form className="mt-8 space-y-4" onSubmit={submit}>{error && <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">{error}</div>}<label className="block space-y-2"><span className="text-sm font-medium text-foreground">New password</span><Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 bg-background" /></label><label className="block space-y-2"><span className="text-sm font-medium text-foreground">Confirm password</span><Input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-11 bg-background" /></label><Button className="h-11 w-full" size="lg" disabled={loading}>{loading ? <><Loader2 className="animate-spin" /> Updating...</> : "Update password"}</Button></form></div></main>;
}
