import { NextApiRequest, NextApiResponse } from "next";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { ensureUserRow } from "@/lib/auth/ensureUserRow";
import {
  NONCE_COOKIE,
  STATE_COOKIE,
  appendSetCookie,
  clearTempCookie,
  exchangeCodeForIdToken,
} from "@/lib/auth/google";

// GET /api/auth/google/callback?code=...&state=...
// Google redirects here directly. Verifies state, trades the code for an ID
// token, signs into Supabase with it (sets sb-* cookies), provisions the profile.
async function GoogleCallback(req: NextApiRequest, res: NextApiResponse) {
  const code = req.query.code as string | undefined;
  const state = req.query.state as string | undefined;
  const savedState = req.cookies[STATE_COOKIE];
  const rawNonce = req.cookies[NONCE_COOKIE];

  const clearCookies = [clearTempCookie(STATE_COOKIE), clearTempCookie(NONCE_COOKIE)];

  if (req.query.error) {
    res.setHeader("Set-Cookie", clearCookies);
    return res.redirect("/?auth_error=cancelled");
  }

  if (!code || !state || !savedState || state !== savedState || !rawNonce) {
    res.setHeader("Set-Cookie", clearCookies);
    return res.redirect("/?auth_error=invalid_state");
  }

  const idToken = await exchangeCodeForIdToken(code);
  if (!idToken) {
    res.setHeader("Set-Cookie", clearCookies);
    return res.redirect("/?auth_error=exchange_failed");
  }

  const supabaseAuth = createSupabaseServerClient(req, res);
  const { data, error } = await supabaseAuth.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
    nonce: rawNonce,
  });

  appendSetCookie(res, clearCookies);

  if (error || !data?.user) {
    console.log("google signInWithIdToken error :", JSON.stringify(error, null, 2));
    return res.redirect("/?auth_error=exchange_failed");
  }

  const userRow = await ensureUserRow(data.user);
  if (!userRow) {
    return res.redirect("/?auth_error=profile_failed");
  }

  return res.redirect("/");
}

export default GoogleCallback;
