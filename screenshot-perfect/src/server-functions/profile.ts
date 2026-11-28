"use server";

import { db } from "@/db/client";
import { profiles } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export async function getProfile(userId: string) {
  const result = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return result[0] ?? null;
}

export async function upsertProfile(
  userId: string,
  data: {
    email?: string | null;
    fullName?: string;
    educationLevel?: string | null;
    graduationYear?: number | null;
    targetJobRole?: string | null;
    technicalSkills?: string[];
    githubProfileUrl?: string | null;
    experienceLevel?: string | null;
    onboardingCompleted?: boolean;
  }
) {
  await db
    .insert(profiles)
    .values({ id: userId, ...data })
    .onConflictDoUpdate({
      target: profiles.id,
      set: { ...data, updatedAt: new Date() },
    });
  return true;
}