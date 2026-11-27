import type { User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export async function getPostAuthPath(user: User) {
  const { data, error } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;
  return data?.onboarding_completed ? "/dashboard" : "/onboarding";
}