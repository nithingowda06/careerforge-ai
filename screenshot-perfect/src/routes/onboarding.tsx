import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, ExternalLink, Github, Loader2, Plus, Save, Search, X } from "lucide-react";

import { Brand } from "@/components/careerforge/brand";
import { useAuth } from "@/components/careerforge/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { requireAuth } from "@/lib/require-auth";
import { getProfile, upsertProfile } from "@/server-functions/profile";

export const Route = createFileRoute("/onboarding")({ beforeLoad: requireAuth, component: OnboardingPage });

const steps = [
  { title: "About you", description: "Help us understand where you are starting from." },
  { title: "Education", description: "Tell us about your academic background." },
  { title: "Your direction", description: "Tell us what kind of opportunity you want next." },
  { title: "Technical skills", description: "Choose the skills you want CareerForge to match you with." },
  { title: "GitHub profile", description: "Give CareerForge context about the work you have already made." },
  { title: "Review", description: "Make sure everything looks right before entering your workspace." },
];

type FormState = { fullName: string; phoneNumber: string; currentLocation: string; linkedinProfileUrl: string; educationLevel: string; collegeName: string; degreeSpecialization: string; graduationYear: string; educationStatus: string; academicScore: string; targetJobRole: string; preferredJobType: string; preferredWorkMode: string; preferredJobLocations: string; expectedSalary: string; experienceLevel: string; technicalSkills: string; skillProficiency: Record<string, string>; githubProfileUrl: string; githubUsername: string; portfolioWebsiteUrl: string };
const initialForm: FormState = { fullName: "", phoneNumber: "", currentLocation: "", linkedinProfileUrl: "", educationLevel: "", collegeName: "", degreeSpecialization: "", graduationYear: "", educationStatus: "", academicScore: "", targetJobRole: "", preferredJobType: "", preferredWorkMode: "", preferredJobLocations: "", expectedSalary: "", experienceLevel: "", technicalSkills: "", skillProficiency: {}, githubProfileUrl: "", githubUsername: "", portfolioWebsiteUrl: "" };

function OnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const currentStep = steps[step] ?? steps[0]!;

  useEffect(() => {
    if (authLoading || !user) return;
    void getProfile(user.id).then((data) => {
      if (!data) { setLoading(false); return; }
      setForm({
        fullName: data.fullName ?? "",
        phoneNumber: String(user.user_metadata?.["phone_number"] ?? ""),
        currentLocation: String(user.user_metadata?.["current_location"] ?? ""),
        linkedinProfileUrl: String(user.user_metadata?.["linkedin_profile_url"] ?? ""),
        educationLevel: data.educationLevel ?? "",
        collegeName: String(user.user_metadata?.["college_name"] ?? ""),
        degreeSpecialization: String(user.user_metadata?.["degree_specialization"] ?? ""),
        graduationYear: data.graduationYear?.toString() ?? "",
        educationStatus: String(user.user_metadata?.["education_status"] ?? ""),
        academicScore: String(user.user_metadata?.["academic_score"] ?? ""),
        targetJobRole: data.targetJobRole ?? "",
        preferredJobType: String(user.user_metadata?.["preferred_job_type"] ?? ""),
        preferredWorkMode: String(user.user_metadata?.["preferred_work_mode"] ?? ""),
        preferredJobLocations: String(user.user_metadata?.["preferred_job_locations"] ?? ""),
        expectedSalary: String(user.user_metadata?.["expected_salary"] ?? ""),
        experienceLevel: data.experienceLevel ?? "",
        technicalSkills: data.technicalSkills?.join(", ") ?? "",
        skillProficiency: parseSkillProficiency(user.user_metadata?.["skill_proficiency"]),
        githubProfileUrl: data.githubProfileUrl ?? "",
        githubUsername: String(user.user_metadata?.["github_username"] ?? ""),
        portfolioWebsiteUrl: String(user.user_metadata?.["portfolio_website_url"] ?? ""),
      });
      setLoading(false);
    }).catch(() => {
      setError("We could not load your saved progress. You can still continue and try saving again.");
      setLoading(false);
    });
  }, [authLoading, user]);

  function updateField(field: keyof FormState, value: string) { setForm((current) => ({ ...current, [field]: value })); setError(null); setMessage(null); }
  function updateProficiency(skill: string, level: string) { setForm((current) => ({ ...current, skillProficiency: { ...current.skillProficiency, [skill]: level } })); setError(null); setMessage(null); }
  function validateStep(stepIndex = step) {
    if (stepIndex === 0 && form.fullName.trim().length < 2) return "Tell us your full name.";
    if (stepIndex === 0 && !user?.email || stepIndex === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user?.email ?? "")) return "Your account email is invalid. Please sign in again.";
    if (stepIndex === 0 && form.linkedinProfileUrl && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/i.test(form.linkedinProfileUrl.trim())) return "Enter a valid LinkedIn profile URL.";
    if (stepIndex === 1 && !form.educationLevel) return "Select your highest education level.";
    if (stepIndex === 1 && !form.collegeName.trim()) return "Enter your college or university name.";
    if (stepIndex === 1 && !form.degreeSpecialization.trim()) return "Enter your degree or specialization.";
    if (stepIndex === 1 && !/^\d{4}$/.test(form.graduationYear)) return "Enter a valid four-digit graduation year.";
    if (stepIndex === 1 && !form.educationStatus) return "Select your current education status.";
    if (stepIndex === 1 && form.academicScore && (Number.isNaN(Number(form.academicScore)) || Number(form.academicScore) < 0 || Number(form.academicScore) > 100)) return "Enter a percentage or CGPA between 0 and 100.";
    if (stepIndex === 2 && !form.targetJobRole) return "Select your target job role.";
    if (stepIndex === 2 && !form.preferredJobType) return "Select your preferred job type.";
    if (stepIndex === 2 && !form.preferredWorkMode) return "Select your preferred work mode.";
    if (stepIndex === 2 && !form.preferredJobLocations.trim()) return "Enter at least one preferred job location.";
    if (stepIndex === 2 && !form.experienceLevel) return "Select your experience level.";
    if (stepIndex === 4 && form.githubProfileUrl && !isGithubUrl(form.githubProfileUrl)) return "Enter a valid GitHub profile URL.";
    if (stepIndex === 4 && form.portfolioWebsiteUrl && !isWebsiteUrl(form.portfolioWebsiteUrl)) return "Enter a valid portfolio website URL.";
    if (form.graduationYear && !/^\d{4}$/.test(form.graduationYear)) return "Enter a valid four-digit graduation year.";
    if (form.githubProfileUrl && !/^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/i.test(form.githubProfileUrl.trim())) return "Enter a valid GitHub profile URL.";
    return null;
  }
  function validateAll() {
    for (const stepIndex of [0, 1, 2, 3, 4]) {
      const validationError = validateStep(stepIndex);
      if (validationError) return validationError;
    }
    return null;
  }
  const profilePayload = useMemo(() => ({ full_name: form.fullName.trim(), education_level: form.educationLevel || null, graduation_year: form.graduationYear ? Number(form.graduationYear) : null, target_job_role: form.targetJobRole.trim() || null, experience_level: form.experienceLevel || null, technical_skills: form.technicalSkills.split(",").map((skill) => skill.trim()).filter(Boolean), github_profile_url: form.githubProfileUrl.trim() || null }), [form]);
  async function saveProgress(completed = false) {
    if (!user) return false;
    setSaving(true); setError(null);
    const { error: metadataError } = await supabase.auth.updateUser({ data: { phone_number: form.phoneNumber.trim() || null, current_location: form.currentLocation.trim() || null, linkedin_profile_url: form.linkedinProfileUrl.trim() || null, college_name: form.collegeName.trim() || null, degree_specialization: form.degreeSpecialization.trim() || null, education_status: form.educationStatus || null, academic_score: form.academicScore.trim() || null, preferred_job_type: form.preferredJobType || null, preferred_work_mode: form.preferredWorkMode || null, preferred_job_locations: form.preferredJobLocations.trim() || null, expected_salary: form.expectedSalary.trim() || null, skill_proficiency: form.skillProficiency, github_username: form.githubUsername.trim() || null, portfolio_website_url: form.portfolioWebsiteUrl.trim() || null } });
    if (metadataError) { setSaving(false); setError("We could not save your personal information. Please try again."); return false; }
    await upsertProfile(user.id, { email: user.email ?? null, ...profilePayload, onboardingCompleted: completed });
    setSaving(false);
    return true;
  }
  async function saveAndContinue() {
    const validationError = validateStep();
    if (validationError) return setError(validationError);
    if (step === steps.length - 1) {
      if (!confirmed) return setError("Confirm that the information provided is accurate before completing your profile.");
      const allFieldsError = validateAll();
      if (allFieldsError) return setError(allFieldsError);
      if (await saveProgress(true)) { setMessage("Your profile is complete. Taking you to your dashboard..."); window.setTimeout(() => void navigate({ to: "/dashboard", replace: true }), 900); }
      return;
    }
    if (await saveProgress(false)) setStep((current) => current + 1);
  }
  async function saveForLater() { if (await saveProgress(false)) setMessage("Your progress has been saved."); }
  async function logout() { await supabase.auth.signOut(); void navigate({ to: "/login", replace: true }); }
  if (loading || authLoading) return <LoadingScreen />;

  return <main className="min-h-screen bg-secondary/30 px-5 py-6 sm:px-8 sm:py-10"><div className="mx-auto max-w-[980px]"><header className="flex items-center justify-between"><Brand /><button type="button" onClick={logout} className="text-sm text-muted-foreground hover:text-foreground">Sign out</button></header><div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-14"><aside><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Your setup</p><h1 className="mt-3 font-display text-3xl font-semibold text-foreground">Make it yours.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">A few honest details help CareerForge tailor roles, projects, and next steps to you.</p><div className="mt-8 hidden space-y-4 lg:block">{steps.map((item, index) => <div key={item.title} className="flex items-start gap-3"><span className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${index < step ? "border-primary bg-primary text-primary-foreground" : index === step ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{index < step ? <Check className="size-3.5" /> : index + 1}</span><div><p className={`text-sm font-medium ${index === step ? "text-foreground" : "text-muted-foreground"}`}>{item.title}</p>{index === step && <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>}</div></div>)}</div></aside><section className="rounded-xl border border-border bg-background p-5 shadow-[0_24px_80px_-48px_color-mix(in_oklab,var(--primary)_35%,transparent)] sm:p-8"><div className="mb-8"><div className="mb-3 flex items-center justify-between text-xs text-muted-foreground"><span>Step {step + 1} of {steps.length}</span><span>{Math.round(((step + 1) / steps.length) * 100)}% complete</span></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div></div>{error && <div className="mb-5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">{error}</div>}{message && <div className="mb-5 rounded-md border border-primary/30 bg-primary/10 px-3 py-2.5 text-sm text-primary" role="status">{message}</div>}<div className="mb-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{currentStep.title}</p><h2 className="mt-2 font-display text-2xl font-semibold text-foreground">{currentStep.description}</h2></div>{step === 0 && <AboutStep form={form} email={user?.email ?? ""} updateField={updateField} />}{step === 1 && <EducationStep form={form} updateField={updateField} />}{step === 2 && <DirectionStep form={form} updateField={updateField} />}{step === 3 && <ProofStep form={form} updateField={updateField} updateProficiency={updateProficiency} />}{step === 4 && <GithubStep form={form} updateField={updateField} />}{step === 5 && <ReviewStep form={form} email={user?.email ?? ""} confirmed={confirmed} onConfirm={setConfirmed} onEdit={setStep} />}<div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5"><Button type="button" variant="ghost" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0 || saving}><ArrowLeft /> Back</Button><div className="flex items-center gap-2"><Button type="button" variant="outline" onClick={saveForLater} disabled={saving}><Save /> Save progress</Button><Button type="button" onClick={saveAndContinue} disabled={saving}>{saving ? <><Loader2 className="animate-spin" /> Saving...</> : step === steps.length - 1 ? <>Complete My Profile <Check /></> : <>Continue <ArrowRight /></>}</Button></div></div></section></div></div></main>;
}

function AboutStep({ form, email, updateField }: { form: FormState; email: string; updateField: (field: keyof FormState, value: string) => void }) { return <div className="grid gap-5 sm:grid-cols-2"><Field label="Full name" value={form.fullName} onChange={(value) => updateField("fullName", value)} placeholder="Your name" /><label className="block space-y-2"><span className="text-sm font-medium text-foreground">Email address</span><Input type="email" value={email} readOnly aria-readonly="true" className="h-11 bg-muted text-muted-foreground" /></label><Field label="Phone number (optional)" value={form.phoneNumber} onChange={(value) => updateField("phoneNumber", value)} placeholder="+1 555 000 0000" type="tel" /><Field label="Current location (optional)" value={form.currentLocation} onChange={(value) => updateField("currentLocation", value)} placeholder="City, Country" /><Field label="LinkedIn profile (optional)" value={form.linkedinProfileUrl} onChange={(value) => updateField("linkedinProfileUrl", value)} placeholder="https://linkedin.com/in/username" /></div>; }
function EducationStep({ form, updateField }: { form: FormState; updateField: (field: keyof FormState, value: string) => void }) { return <div className="grid gap-5 sm:grid-cols-2"><SelectField label="Highest education level" value={form.educationLevel} onChange={(value) => updateField("educationLevel", value)} options={["Diploma", "Bachelor's Degree", "Master's Degree", "PhD", "Other"]} /><Field label="College / university name" value={form.collegeName} onChange={(value) => updateField("collegeName", value)} placeholder="Institution name" /><Field label="Degree / specialization" value={form.degreeSpecialization} onChange={(value) => updateField("degreeSpecialization", value)} placeholder="e.g. Computer Science" /><Field label="Graduation year" value={form.graduationYear} onChange={(value) => updateField("graduationYear", value)} placeholder="e.g. 2026" type="number" /><SelectField label="Current education status" value={form.educationStatus} onChange={(value) => updateField("educationStatus", value)} options={["Currently Studying", "Recently Graduated", "Experienced Professional"]} /><Field label="Academic percentage / CGPA (optional)" value={form.academicScore} onChange={(value) => updateField("academicScore", value)} placeholder="e.g. 8.5 or 85" type="number" hint="Enter a value between 0 and 100." /></div>; }
function DirectionStep({ form, updateField }: { form: FormState; updateField: (field: keyof FormState, value: string) => void }) { return <div className="grid gap-5 sm:grid-cols-2"><SelectField label="Target job role" value={form.targetJobRole} onChange={(value) => updateField("targetJobRole", value)} options={["Software Engineer", "Backend Developer", "Frontend Developer", "Full Stack Developer", "AI Engineer", "Machine Learning Engineer", "Data Analyst", "Data Scientist", "DevOps Engineer", "QA Engineer", "Cloud Engineer", "Other"]} /><SelectField label="Preferred job type" value={form.preferredJobType} onChange={(value) => updateField("preferredJobType", value)} options={["Full Time", "Internship", "Contract", "Freelance"]} /><SelectField label="Preferred work mode" value={form.preferredWorkMode} onChange={(value) => updateField("preferredWorkMode", value)} options={["Remote", "Hybrid", "On-site", "Any"]} /><Field label="Preferred job locations" value={form.preferredJobLocations} onChange={(value) => updateField("preferredJobLocations", value)} placeholder="e.g. Bengaluru, Remote" hint="Separate multiple locations with commas." /><SelectField label="Experience level" value={form.experienceLevel} onChange={(value) => updateField("experienceLevel", value)} options={["Fresher", "0–1 Years", "1–2 Years", "2–5 Years", "5+ Years"]} /><Field label="Expected salary (optional)" value={form.expectedSalary} onChange={(value) => updateField("expectedSalary", value)} placeholder="e.g. 12 LPA" /></div>; }
function ProofStep({ form, updateField, updateProficiency }: { form: FormState; updateField: (field: keyof FormState, value: string) => void; updateProficiency: (skill: string, level: string) => void }) { return <SkillPicker value={form.technicalSkills} proficiency={form.skillProficiency} onChange={(value) => updateField("technicalSkills", value)} onProficiencyChange={updateProficiency} />; }

function GithubStep({ form, updateField }: { form: FormState; updateField: (field: keyof FormState, value: string) => void }) { return <div className="space-y-6"><div className="rounded-lg border border-border bg-secondary/35 p-4"><div className="flex items-start gap-3"><Github className="mt-0.5 size-5 text-primary" /><p className="text-sm leading-6 text-muted-foreground">Connect your GitHub profile so CareerForge AI can understand your existing projects and recommend relevant opportunities to improve your portfolio.</p></div></div><Field label="GitHub profile URL (optional)" value={form.githubProfileUrl} onChange={(value) => { updateField("githubProfileUrl", value); updateField("githubUsername", extractGithubUsername(value)); }} placeholder="https://github.com/username" /><Field label="GitHub username" value={form.githubUsername} onChange={(value) => updateField("githubUsername", value)} placeholder="Extracted from your profile URL" /><Field label="Portfolio website URL (optional)" value={form.portfolioWebsiteUrl} onChange={(value) => updateField("portfolioWebsiteUrl", value)} placeholder="https://yourportfolio.com" /><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><ExternalLink className="size-3.5" /> Public profile URLs are enough for now. GitHub authentication is not required.</p></div>; }
const skillCategories: Record<string, string[]> = {
  "Programming Languages": ["Python", "Java", "JavaScript", "TypeScript", "C", "C++", "C#", "PHP", "Go", "Rust"],
  "Frontend Technologies": ["React", "Angular", "Vue.js", "HTML", "CSS", "Tailwind CSS", "Next.js"],
  "Backend Technologies": ["Node.js", "Express.js", "FastAPI", "Django", "Flask", "Spring Boot", "REST APIs", "GraphQL"],
  Databases: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "Supabase"],
  "AI and Machine Learning": ["Machine Learning", "Deep Learning", "Generative AI", "NLP", "Computer Vision", "TensorFlow", "PyTorch", "LangChain"],
  "Cloud and DevOps": ["AWS", "Google Cloud", "Azure", "Docker", "Kubernetes", "GitHub Actions", "CI/CD"],
  Tools: ["Git", "GitHub", "Postman", "Figma", "Linux", "VS Code"],
};

function SkillPicker({ value, proficiency, onChange, onProficiencyChange }: { value: string; proficiency: Record<string, string>; onChange: (value: string) => void; onProficiencyChange: (skill: string, level: string) => void }) {
  const [search, setSearch] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const selected = value.split(",").map((skill) => skill.trim()).filter(Boolean);
  const normalizedSearch = search.trim().toLowerCase();
  const toggleSkill = (skill: string) => onChange(selected.includes(skill) ? selected.filter((item) => item !== skill).join(", ") : [...selected, skill].join(", "));
  const addCustomSkill = () => { const skill = customSkill.trim(); if (skill && !selected.some((item) => item.toLowerCase() === skill.toLowerCase())) onChange([...selected, skill].join(", ")); setCustomSkill(""); };
  return <div className="space-y-4"><div><label className="text-sm font-medium text-foreground" htmlFor="skill-search">Technical skills</label><p className="mt-1 text-xs text-muted-foreground">Select only skills you know. You can leave this empty.</p><div className="relative mt-2"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="skill-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search skills..." className="h-11 bg-background pl-9" /></div></div>{selected.length > 0 && <div className="flex flex-wrap gap-2 rounded-md border border-border bg-secondary/30 p-3">{selected.map((skill) => <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs text-primary-foreground">{skill}<button type="button" aria-label={`Remove ${skill}`} onClick={() => toggleSkill(skill)}><X className="size-3" /></button></span>)}</div>}{Object.entries(skillCategories).map(([category, skills]) => { const visible = skills.filter((skill) => !normalizedSearch || skill.toLowerCase().includes(normalizedSearch)); if (!visible.length) return null; return <div key={category}><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</p><div className="flex flex-wrap gap-2">{visible.map((skill) => <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${selected.includes(skill) ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"}`}>{selected.includes(skill) && <Check className="mr-1 inline size-3" />}{skill}</button>)}</div></div>; })}<div className="flex gap-2"><Input value={customSkill} onChange={(event) => setCustomSkill(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addCustomSkill(); } }} placeholder="Add a custom skill" className="h-10 bg-background" /><Button type="button" variant="outline" size="sm" onClick={addCustomSkill}><Plus /> Add</Button></div>{selected.length > 0 && <div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Proficiency (optional)</p>{selected.map((skill) => <div key={skill} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"><span className="text-sm text-foreground">{skill}</span><select value={proficiency[skill] ?? ""} onChange={(event) => onProficiencyChange(skill, event.target.value)} className="h-8 rounded-md border border-input bg-background px-2 text-xs"><option value="">Not specified</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>)}</div>}</div>;
}

function parseSkillProficiency(value: unknown): Record<string, string> { if (!value || typeof value !== "object" || Array.isArray(value)) return {}; return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string")); }
function isGithubUrl(value: string) { return /^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/i.test(value.trim()); }
function isWebsiteUrl(value: string) { try { const url = new URL(value.trim()); return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname); } catch { return false; } }
function extractGithubUsername(value: string) { const match = value.trim().match(/^https?:\/\/(?:www\.)?github\.com\/([\w-]+)\/?$/i); return match?.[1] ?? ""; }
function ReviewStep({ form, email, confirmed, onConfirm, onEdit }: { form: FormState; email: string; confirmed: boolean; onConfirm: (value: boolean) => void; onEdit: (step: number) => void }) { const section = (title: string, step: number, rows: string[][]) => <div className="rounded-lg border border-border"><div className="flex items-center justify-between border-b border-border px-4 py-3"><h3 className="font-display font-semibold text-foreground">{title}</h3><button type="button" className="text-xs font-medium text-primary hover:underline" onClick={() => onEdit(step)}>Edit</button></div><div className="divide-y divide-border">{rows.map(([label, value]) => <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[150px_1fr] sm:gap-4"><span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span><span className="text-sm text-foreground">{value || "Not provided"}</span></div>)}</div></div>; return <div className="space-y-4"><div className="grid gap-4">{section("Personal Information", 0, [["Name", form.fullName], ["Email", email], ["Phone", form.phoneNumber || "Not added"], ["Location", form.currentLocation || "Not added"], ["LinkedIn", form.linkedinProfileUrl || "Not added"]])}{section("Education", 1, [["Level", form.educationLevel], ["College", form.collegeName], ["Degree", form.degreeSpecialization], ["Graduation", form.graduationYear], ["Status", form.educationStatus], ["Score", form.academicScore || "Not added"]])}{section("Career Preferences", 2, [["Target role", form.targetJobRole], ["Job type", form.preferredJobType], ["Work mode", form.preferredWorkMode], ["Locations", form.preferredJobLocations], ["Salary", form.expectedSalary || "Not added"], ["Experience", form.experienceLevel]])}{section("Technical Skills", 3, [["Selected skills", form.technicalSkills || "None selected"], ["Proficiency", Object.entries(form.skillProficiency).map(([skill, level]) => `${skill}: ${level}`).join(", ") || "Not specified"]])}{section("GitHub Profile", 4, [["Profile URL", form.githubProfileUrl || "Not added"], ["Username", form.githubUsername || "Not added"], ["Portfolio", form.portfolioWebsiteUrl || "Not added"]])}</div><label className="flex items-start gap-2 rounded-md border border-border bg-secondary/30 p-3 text-sm text-foreground"><input type="checkbox" checked={confirmed} onChange={(event) => onConfirm(event.target.checked)} className="mt-0.5 size-4 accent-primary" /> <span>I confirm that the information provided is accurate.</span></label></div>; }
function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) { return <label className="space-y-2"><span className="text-sm font-medium text-foreground">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-1 focus:ring-ring"><option value="">Select one</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>; }
function Field({ label, value, onChange, placeholder, type = "text", hint }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; type?: string; hint?: string }) { return <label className="block space-y-2"><span className="text-sm font-medium text-foreground">{label}</span><Input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-11 bg-background" />{hint && <span className="block text-xs text-muted-foreground">{hint}</span>}</label>; }
function LoadingScreen() { return <main className="flex min-h-screen items-center justify-center bg-background"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin" /> Loading your saved progress...</div></main>; }
