import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { getPostAuthPath } from "@/components/careerforge/profile";
import { useAuth } from "@/components/careerforge/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — CareerForge AI" },
      { name: "description", content: "Sign in to continue building a portfolio for the role you want." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user || authLoading || isSubmitting) return;

    void getPostAuthPath(user)
      .then((to) => navigate({ to, replace: true }))
      .catch(() => setErrorMessage("We could not load your profile. Please try again."));
  }, [authLoading, isSubmitting, navigate, user]);

  function validateForm() {
    if (!email.trim() || !password) return "Enter your email and password to continue.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMessage(getAuthErrorMessage(error.message));
      return;
    }

    // Supabase persists sessions by default. Remove the stored token when the user
    // explicitly chooses a session-only sign-in; the in-memory session remains active.
    if (!rememberMe) {
      const authClient = supabase.auth as unknown as {
        storage?: { removeItem: (key: string) => Promise<void> | void };
        storageKey?: string;
      };
      if (authClient.storage && authClient.storageKey) {
        await authClient.storage.removeItem(authClient.storageKey);
      }
    }
    setIsSubmitting(false);
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null);
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMessage(getAuthErrorMessage(error.message));
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden border-r border-border bg-secondary/45 px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="pointer-events-none absolute inset-0 careerforge-grid opacity-55 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
          <Link className="relative w-fit" to="/" aria-label="CareerForge AI home"><Brand /></Link>
          <div className="relative max-w-[480px] pb-12">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Make your next project count</p>
            <h1 className="font-display text-5xl font-semibold leading-[1.06] text-foreground xl:text-6xl">
              Build work that makes your fit obvious.
            </h1>
            <p className="mt-6 max-w-[410px] text-base leading-7 text-muted-foreground">
              CareerForge AI helps you turn the role you want into focused skills, meaningful projects, and honest proof.
            </p>
            <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" /> Your profile stays yours.
            </div>
          </div>
          <p className="relative text-xs text-muted-foreground">A clearer path from job brief to work that speaks.</p>
        </section>

        <section className="flex min-h-screen flex-col px-5 py-8 sm:px-8 lg:px-16">
          <div className="flex items-center justify-between lg:justify-end">
            <Link className="lg:hidden" to="/" aria-label="CareerForge AI home"><Brand /></Link>
            <p className="text-sm text-muted-foreground">New to CareerForge? <Link className="font-medium text-primary hover:underline" to="/signup">Create an account</Link></p>
          </div>

          <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-12">
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Welcome back</p>
              <h2 className="font-display text-3xl font-semibold text-foreground">Sign in to your workspace.</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Pick up where you left off and keep moving toward the role you want.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              {errorMessage && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">
                  {errorMessage}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground" htmlFor="email">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-11 bg-background pl-10 pr-3 text-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between"><label className="text-sm font-medium text-foreground" htmlFor="password">Password</label><Link className="text-xs font-medium text-primary hover:underline" to="/forgot-password">Forgot password?</Link></div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="h-11 bg-background px-10 text-foreground" />
                  <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"><span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="size-4 rounded border-input accent-primary" /> Remember me</label>

              <Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting || authLoading}>{isSubmitting ? <><Loader2 className="animate-spin" /> Signing in...</> : "Sign in"}</Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <Button type="button" variant="outline" size="lg" className="h-11 w-full" onClick={handleGoogleSignIn} disabled={isSubmitting || authLoading}><span className="font-semibold text-[#4285f4]">G</span> Continue with Google</Button>
            <p className="mt-8 text-center text-xs leading-5 text-muted-foreground">By continuing, you agree to use CareerForge AI honestly and represent only work you have completed or contributed to.</p>
          </div>
        </section>
      </div>
    </main>
  );
}

function getAuthErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "The email or password is incorrect.";
  if (normalized.includes("email not confirmed")) return "Please confirm your email address before signing in.";
  if (normalized.includes("too many requests")) return "Too many attempts. Please wait a moment and try again.";
  return message || "We could not sign you in. Please try again.";
}
