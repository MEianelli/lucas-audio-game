import { NextApiRequest, NextApiResponse } from "next";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { ensureUserRow } from "@/lib/auth/ensureUserRow";

// GET /api/auth/callback?code=...
// Fallback flow (Supabase-hosted OAuth). The direct Google flow uses /api/auth/google/callback.
// OAuth redirect target: exchanges the code for a session (sets cookies),
// provisions the game profile, then sends the user back to the app.
async function Callback(req: NextApiRequest, res: NextApiResponse) {
  const code = req.query.code as string | undefined;

  if (!code) {
    return res.redirect("/?auth_error=missing_code");
  }

  const supabaseAuth = createSupabaseServerClient(req, res);

  const { data, error } = await supabaseAuth.auth.exchangeCodeForSession(code);

  if (error || !data?.user) {
    console.log("callback error :", JSON.stringify(error, null, 2));
    return res.redirect("/?auth_error=exchange_failed");
  }

  const userRow = await ensureUserRow(data.user);

  if (!userRow) {
    return res.redirect("/?auth_error=profile_failed");
  }

  return res.redirect("/");
}

export default Callback;
