import { NextApiRequest, NextApiResponse } from "next";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import type { Provider } from "@supabase/supabase-js";
import {
  NONCE_COOKIE,
  STATE_COOKIE,
  buildGoogleAuthUrl,
  hashNonce,
  isDirectGoogleEnabled,
  randomToken,
  tempCookie,
} from "@/lib/auth/google";

const ALLOWED_PROVIDERS: Provider[] = ["google"];

// GET /api/auth/signin?provider=google
// Starts the OAuth flow server-side and redirects the browser to the provider.
async function SignIn(req: NextApiRequest, res: NextApiResponse) {
  const provider = req.query.provider as Provider;

  if (!ALLOWED_PROVIDERS.includes(provider)) {
    return res.redirect("/?auth_error=invalid_provider");
  }

  // Direct flow: Google redirects back to our own domain, so the consent
  // screen shows filmguess.com instead of the Supabase project URL.
  if (provider === "google" && isDirectGoogleEnabled()) {
    const state = randomToken();
    const rawNonce = randomToken();
    res.setHeader("Set-Cookie", [tempCookie(STATE_COOKIE, state), tempCookie(NONCE_COOKIE, rawNonce)]);
    return res.redirect(buildGoogleAuthUrl(state, hashNonce(rawNonce)));
  }

  // Fallback: Supabase-hosted OAuth (used when GOOGLE_CLIENT_ID/SECRET are not set).
  const supabase = createSupabaseServerClient(req, res);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    },
  });

  if (error || !data?.url) {
    console.log("signin error :", JSON.stringify(error, null, 2));
    return res.redirect("/?auth_error=oauth_failed");
  }

  return res.redirect(data.url);
}

export default SignIn;
