import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({ component: SignupPage });

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (fullName.trim().length < 2) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Your password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Your passwords do not match.");
    if (!termsAccepted) return setError("Accept the terms and conditions to create your account.");

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() } },
    });
    setLoading(false);
    if (signUpError) return setError(getSignupErrorMessage(signUpError.message));
    if (data.session) return void navigate({ to: "/onboarding", replace: true });
    setMessage("Account created. Check your email to confirm your account, then sign in.");
  }

  async function signupWithGoogle() {
    setError(null);
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (oauthError) {
      setLoading(false);
      setError(getSignupErrorMessage(oauthError.message));
    }
  }

  return <AuthShell eyebrow="Start with intention" title="Create your CareerForge workspace." footer={<span>Already have an account? <Link className="text-primary hover:underline" to="/login">Sign in</Link></span>}>
    <form className="space-y-4" onSubmit={submit}>
      {error && <Alert>{error}</Alert>}{message && <div className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm text-primary">{message}</div>}
      <Field id="full-name" label="Full name" type="text" value={fullName} onChange={setFullName} placeholder="Your name" />
      <Field id="signup-email" label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
      <Field id="signup-password" label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
      <Field id="confirm-password" label="Confirm password" type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Repeat your password" />
      <label className="flex items-start gap-2 text-sm leading-5 text-muted-foreground"><input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} className="mt-1 size-4 shrink-0 rounded border-input accent-primary" /> <span>I agree to the CareerForge AI <a className="text-primary hover:underline" href="#terms">terms and conditions</a>.</span></label>
      <Button className="h-11 w-full" size="lg" disabled={loading}>{loading ? <><Loader2 className="animate-spin" /> Creating account...</> : "Create account"}</Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <Button type="button" variant="outline" className="h-11 w-full" onClick={signupWithGoogle} disabled={loading}><span className="font-semibold text-[#4285f4]">G</span> Continue with Google</Button>
    </form>
  </AuthShell>;
}

function AuthShell({ eyebrow, title, footer, children }: { eyebrow: string; title: string; footer: ReactNode; children: ReactNode }) {
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-secondary/30 px-5 py-10"><div className="pointer-events-none absolute inset-0 careerforge-grid opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" /><div className="relative w-full max-w-[430px] rounded-xl border border-border bg-background/95 p-6 shadow-[0_24px_80px_-48px_color-mix(in_oklab,var(--primary)_35%,transparent)] sm:p-8"><Link to="/" aria-label="CareerForge AI home"><Brand /></Link><div className="mt-12"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p><h1 className="font-display text-3xl font-semibold text-foreground">{title}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Build a focused path toward the role you want.</p></div><div className="mt-8">{children}</div><p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p></div></main>;
}

function Field({ id, label, type, value, onChange, placeholder }: { id: string; label: string; type: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return <div className="space-y-2"><label className="text-sm font-medium text-foreground" htmlFor={id}>{label}</label><Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-11 bg-background" /></div>;
}

function Alert({ children }: { children: ReactNode }) { return <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">{children}</div>; }

function getSignupErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("already registered") || normalized.includes("already exists") || normalized.includes("user already") || normalized.includes("duplicate")) return "An account with this email already exists. Try signing in instead.";
  if (normalized.includes("password")) return "That password does not meet the security requirements.";
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) return "Too many attempts. Please wait a moment and try again.";
  return message || "We could not create your account. Please try again.";
}
