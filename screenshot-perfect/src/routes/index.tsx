import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight, CircleHelp, Code2, Compass, FileText, GitBranch, Github, Layers3, Menu, Search, ShieldCheck, Sparkles, Target, WandSparkles, Zap } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { useAuth } from "@/components/careerforge/auth-provider";
import { getPostAuthPath } from "@/components/careerforge/profile";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareerForge AI — Build a portfolio for the role you want" },
      { name: "description", content: "Discover the skills and projects that help you demonstrate your fit for your next role." },
      { property: "og:title", content: "CareerForge AI — Build a portfolio for the role you want" },
      { property: "og:description", content: "Discover the skills and projects that help you demonstrate your fit for your next role." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const features = [
  { icon: Search, title: "Understand the brief", text: "Turn a long job description into a clear map of the skills and work that matter." },
  { icon: Github, title: "Find work worth studying", text: "Explore relevant public GitHub repositories—always credited to their original owners." },
  { icon: WandSparkles, title: "Build with intention", text: "Shape original project ideas around the role you want, not a generic portfolio template." },
  { icon: Target, title: "See where you stand", text: "Compare what a role asks for with the skills and project work you have actually declared." },
  { icon: FileText, title: "Write honestly", text: "Get resume guidance grounded in work you have truly completed or contributed to." },
  { icon: GitBranch, title: "Make a plan", text: "Turn a project idea into approachable stages, from setup to documentation." },
];

const steps = [
  { number: "01", title: "Bring the job", text: "Paste the description from a role that caught your attention." },
  { number: "02", title: "See what matters", text: "Pull the key languages, tools, responsibilities, and qualifications into focus." },
  { number: "03", title: "Find your direction", text: "Explore related open-source work and project concepts made for the opportunity." },
  { number: "04", title: "Build proof", text: "Follow a practical roadmap and describe your contributions truthfully." },
];

function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    void getPostAuthPath(user)
      .then((to) => navigate({ to, replace: true }))
      .catch(() => undefined);
  }, [user, navigate]);

  const startHref = user ? "/dashboard" : "/login";

  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <header className="relative z-20 border-b border-border/70 bg-background/90">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="CareerForge AI home"><Brand /></Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#how-it-works">How it works</a>
            <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#features">Features</a>
            <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#pricing">Pricing</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link to={user ? "/dashboard" : "/login"}>{user ? "Dashboard" : "Sign in"}</Link>
            </Button>
            <Button asChild size="default" className="px-3 sm:px-4">
              <Link to={startHref}>{user ? "Open dashboard" : "Get started"}<ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 careerforge-grid opacity-55 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[0.94fr_1.06fr] lg:gap-8 lg:pb-24 lg:pt-24">
          <div className="max-w-[560px]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <span className="size-1.5 rounded-full bg-ember" />
              Make your next project count
              <ArrowUpRight aria-hidden="true" className="size-3.5 text-primary" />
            </div>
            <h1 className="font-display text-[42px] font-semibold leading-[1.06] text-foreground sm:text-[52px] lg:text-[58px]">
              Stop applying with generic projects.<br /><span className="text-primary">Build what they need.</span>
            </h1>
            <p className="mt-6 max-w-[490px] text-base leading-7 text-muted-foreground sm:text-lg">
              Paste a job description. Find the skills, open-source work, and project ideas that can help you show your fit.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 px-5">
                <Link to={startHref}>Analyse a job description <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-5">
                <a href="#features">Explore features <ArrowDownRight aria-hidden="true" /></a>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-primary" /> Your profile stays yours</span>
              <span className="inline-flex items-center gap-1.5"><Github className="size-4" /> Public projects, credited</span>
              <span className="inline-flex items-center gap-1.5"><Check className="size-4" /> No invented experience</span>
            </div>
            {loading && <span className="sr-only">Checking your account</span>}
          </div>

          <ProductPreview />
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase text-primary">A clearer path forward</p>
            <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">From job brief to work that speaks.</h2>
          </div>
          <p className="max-w-[400px] text-sm leading-6 text-muted-foreground">A practical workflow for turning a role you want into the skills and projects you can demonstrate.</p>
        </div>
        <div className="grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article key={step.number} className={`relative py-7 sm:px-6 ${index > 0 ? "border-t border-border sm:border-l" : ""} ${index > 1 ? "lg:border-t-0" : ""}`}>
              <div className="mb-7 flex items-center justify-between">
                <span className="font-mono text-xs text-primary">{step.number}</span>
                {index < steps.length - 1 && <ChevronRight aria-hidden="true" className="hidden size-4 text-muted-foreground lg:block" />}
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="features" className="scroll-mt-20 border-y border-border bg-secondary/55">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="mb-11 max-w-[650px]">
            <p className="mb-3 text-xs font-semibold uppercase text-primary">Tools for the whole journey</p>
            <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">Less guessing. More evidence.</h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Keep your next move grounded in the actual work you want to do.</p>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title} className="border-t border-border py-6">
                <span className="mb-5 flex size-10 items-center justify-center rounded-md border border-border bg-card text-primary"><Icon aria-hidden="true" className="size-[18px]" /></span>
                <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
                <p className="mt-2 max-w-[340px] text-sm leading-6 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase text-primary">Pricing</p>
            <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">A plan for your next step.</h2>
          </div>
          <p className="max-w-[390px] text-sm leading-6 text-muted-foreground">Plans and pricing are placeholders while CareerForge AI is being built. No payments are collected.</p>
        </div>
        <div className="grid border-y border-border md:grid-cols-3">
          {[{ name: "Free", note: "Get started", price: "$0", items: ["Create your career profile", "Explore the workspace", "Save your direction"] }, { name: "Pro", note: "For active builders", price: "Coming soon", items: ["Job analysis tools", "Project planning", "Skills and progress"] }, { name: "Premium", note: "For ambitious moves", price: "Coming soon", items: ["Advanced career insights", "Deeper project guidance", "Resume alignment"] }].map((plan, index) => (
            <article key={plan.name} className={`py-7 sm:px-7 ${index > 0 ? "border-t border-border md:border-l md:border-t-0" : ""}`}>
              <p className="text-sm font-semibold text-foreground">{plan.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{plan.note}</p>
              <p className="mt-7 font-display text-3xl font-semibold text-foreground">{plan.price}</p>
              <Button asChild variant={index === 0 ? "default" : "outline"} className="mt-5 w-full">
                <Link to={user ? "/dashboard" : "/login"}>{index === 0 ? "Get started" : "Join the waitlist"}</Link>
              </Button>
              <ul className="mt-6 space-y-3">
                {plan.items.map((item) => <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-5 py-12 sm:flex-row sm:items-center sm:px-8 sm:py-14">
          <div><p className="text-xs font-medium text-primary-foreground/75">A more focused next step</p><h2 className="mt-2 font-display text-2xl font-semibold">Make your next project count.</h2></div>
          <Button asChild variant="secondary" size="lg"><Link to={startHref}>Get started <ArrowUpRight aria-hidden="true" /></Link></Button>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1240px] flex-col gap-7 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link to="/" aria-label="CareerForge AI home"><Brand /></Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3 text-xs text-muted-foreground">
          <a href="#how-it-works" className="hover:text-foreground">About</a><a href="#features" className="hover:text-foreground">Features</a><a href="#pricing" className="hover:text-foreground">Pricing</a><a href="mailto:hello@careerforge.ai" className="hover:text-foreground">Contact</a>
        </nav>
        <span className="text-xs text-muted-foreground">© 2026 CareerForge AI</span>
      </footer>
    </main>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
      <div className="absolute -right-4 top-8 z-10 hidden items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium shadow-md sm:flex"><Sparkles className="size-4 text-primary" /> Tailored to your next move</div>
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-[0_24px_90px_-32px_color-mix(in_oklab,var(--primary)_25%,transparent)]">
        <div className="flex h-12 items-center justify-between border-b border-border bg-secondary/50 px-4">
          <div className="flex items-center gap-2"><Brand compact /><span className="text-xs font-medium text-muted-foreground">Workspace</span></div>
          <span className="flex size-7 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">JD</span>
        </div>
        <div className="grid min-h-[376px] sm:grid-cols-[136px_1fr]">
          <aside className="hidden border-r border-border bg-secondary/30 p-3 sm:block">
            <div className="mb-5 px-2 text-[9px] font-semibold uppercase text-muted-foreground">Workspace</div>
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center gap-2 rounded-md bg-accent px-2 py-2 font-medium text-accent-foreground"><Compass className="size-3.5" /> Overview</div>
              <div className="flex items-center gap-2 px-2 py-2 text-muted-foreground"><BriefcaseBusiness className="size-3.5" /> Analyse job</div>
              <div className="flex items-center gap-2 px-2 py-2 text-muted-foreground"><Layers3 className="size-3.5" /> My projects</div>
              <div className="flex items-center gap-2 px-2 py-2 text-muted-foreground"><Code2 className="size-3.5" /> Skill gaps</div>
            </div>
            <div className="mt-6 border-t border-border pt-4 text-[9px] font-semibold uppercase text-muted-foreground">Your profile</div>
            <div className="mt-3 h-1.5 rounded-full bg-muted"><div className="h-1.5 w-[68%] rounded-full bg-primary" /></div>
            <div className="mt-2 text-[10px] text-muted-foreground">Ready to personalize</div>
          </aside>
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-[10px] text-muted-foreground">MONDAY, 09:41 AM</p><h3 className="mt-1 font-display text-xl font-semibold text-foreground">Find your next opportunity.</h3><p className="mt-1 text-[11px] text-muted-foreground">A workspace for purposeful portfolio building.</p></div>
              <span className="rounded-md border border-border bg-secondary/65 px-2 py-1 text-[9px] font-medium text-muted-foreground">Preview</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[{ label: "Roles explored", value: "—", icon: Search }, { label: "Projects mapped", value: "—", icon: Layers3 }, { label: "Skills tracked", value: "—", icon: Zap }].map(({ label, value, icon: Icon }) => <div key={label} className="border-t border-border py-2.5"><div className="flex items-center gap-1 text-muted-foreground"><Icon className="size-3" /><span className="text-[9px]">{label}</span></div><div className="mt-1 font-display text-xl font-semibold text-foreground">{value}</div></div>)}
            </div>
            <div className="mt-4 border border-border bg-secondary/30 p-3.5">
              <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-medium uppercase text-primary">Start with a role</p><h4 className="mt-1 font-display text-[15px] font-semibold text-foreground">What are you working toward?</h4><p className="mt-1 max-w-[300px] text-[10px] leading-4 text-muted-foreground">Bring a job description. Leave with a clearer portfolio plan.</p></div><div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground"><Target className="size-4" /></div></div>
              <div className="mt-3 flex items-center justify-between border border-border bg-card px-2.5 py-2 text-[10px] text-muted-foreground"><span>Paste a job description to begin...</span><span className="flex size-6 items-center justify-center rounded bg-primary text-primary-foreground"><ArrowUpRight className="size-3.5" /></span></div>
            </div>
            <div className="mt-4 flex items-center justify-between"><span className="text-[11px] font-semibold text-foreground">A thoughtful process</span><span className="inline-flex items-center gap-1 text-[9px] text-muted-foreground">See how it works <ChevronRight className="size-3" /></span></div>
            <div className="mt-2 flex gap-2">
              {[{ icon: Search, title: "Understand", text: "Read the role" }, { icon: Github, title: "Discover", text: "Explore real work" }, { icon: WandSparkles, title: "Build", text: "Plan your project" }].map(({ icon: Icon, title, text }, index) => <div key={title} className="flex min-w-0 flex-1 items-center gap-2 border-t border-border py-2"><span className="flex size-6 shrink-0 items-center justify-center rounded bg-secondary text-primary"><Icon className="size-3" /></span><div className="min-w-0"><div className="truncate text-[9px] font-semibold text-foreground">0{index + 1} · {title}</div><div className="truncate text-[8px] text-muted-foreground">{text}</div></div></div>)}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-4 left-8 hidden items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium shadow-md sm:flex"><span className="flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground"><Check className="size-3" /></span> Projects rooted in real work</div>
    </div>
  );
}
