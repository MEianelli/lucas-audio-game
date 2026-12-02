import { supabase } from "@/lib/supabase";
import type { User as AuthUser } from "@supabase/supabase-js";

// Creates the game profile row in `users` for a first-time social login,
// or returns the existing one (matched by auth_id).
export async function ensureUserRow(authUser: AuthUser) {
  const { data: existing } = await supabase.from("users").select().eq("auth_id", authUser.id).single();
  if (existing?.id) return existing;

  const meta = authUser.user_metadata ?? {};
  const rawName: string = meta.full_name || meta.name || authUser.email?.split("@")[0] || "player";
  const base = rawName.replace(/[^A-Za-z0-9]/g, "").slice(0, 16) || "player";

  for (let attempt = 0; attempt < 3; attempt++) {
    const name = attempt === 0 ? base : `${base}${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: taken } = await supabase.from("users").select("id").eq("name", name).single();
    if (taken?.id) continue;

    const { data: created, error } = await supabase
      .from("users")
      .insert({ name, auth_id: authUser.id })
      .select()
      .single();

    if (created?.id) return created;
    if (error) console.log("ensureUserRow error :", JSON.stringify(error, null, 2));
  }

  return null;
}
