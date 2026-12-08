import { supabase } from "@/lib/supabase";
import type { User as AuthUser } from "@supabase/supabase-js";

const MAX_ATTEMPTS = 5;

// Names are public on the leaderboard, so a social login never uses the
// person's real name or full email. Nickname = first 5 letters/digits of the
// email + 3 random digits, e.g. "joao.silva@gmail.com" -> "joaos482".
function nicknameBase(authUser: AuthUser) {
  const emailPrefix = authUser.email?.split("@")[0] ?? "";
  return emailPrefix.replace(/[^A-Za-z0-9]/g, "").slice(0, 5).toLowerCase() || "player";
}

function randomDigits() {
  return String(Math.floor(100 + Math.random() * 900)); // 100-999
}

// Creates the game profile row in `users` for a first-time social login,
// or returns the existing one (matched by auth_id).
export async function ensureUserRow(authUser: AuthUser) {
  const { data: existing } = await supabase.from("users").select().eq("auth_id", authUser.id).single();
  if (existing?.id) return existing;

  const base = nicknameBase(authUser);

  // Names must stay unique (legacy password login looks users up by name),
  // so pick new digits if the nickname is already taken.
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const name = `${base}${randomDigits()}`;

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
