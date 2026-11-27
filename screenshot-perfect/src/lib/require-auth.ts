import { redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

/** Protects a route before it renders, including direct URL visits and refreshes. */
export async function requireAuth() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw redirect({ to: "/login" });
  }
  return { user: data.user };
}
