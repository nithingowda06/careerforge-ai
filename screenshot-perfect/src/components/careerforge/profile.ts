import type { User } from "@supabase/supabase-js";

import { db } from "@/db/client";
import { profiles } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export async function getPostAuthPath(user: User) {
  const result = await db
    .select({ onboardingCompleted: profiles.onboardingCompleted })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  return result[0]?.onboardingCompleted ? "/dashboard" : "/onboarding";
}