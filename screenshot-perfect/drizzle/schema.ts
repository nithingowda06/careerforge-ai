import { pgTable, uuid, text, integer, boolean, timestamp, textArray } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().references(() => authUsers.id, { onDelete: "cascade" }),
  email: text("email"),
  fullName: text("full_name").notNull().default(""),
  educationLevel: text("education_level"),
  graduationYear: integer("graduation_year"),
  targetJobRole: text("target_job_role"),
  technicalSkills: text("technical_skills").array().notNull().default([]),
  githubProfileUrl: text("github_profile_url"),
  experienceLevel: text("experience_level"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Reference to auth.users table (managed by Supabase Auth)
export const authUsers = pgTable("users", {
  id: uuid("id").primaryKey(),
}, { schema: "auth" });