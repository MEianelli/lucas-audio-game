import { createHash, randomBytes } from "crypto";
import { serializeCookieHeader } from "@supabase/ssr";
import type { ServerResponse } from "http";

// Direct Google OAuth (instead of going through Supabase's hosted callback),
// so Google's consent screen shows our own domain rather than *.supabase.co.
// The resulting ID token is handed to Supabase via signInWithIdToken.

export const STATE_COOKIE = "g_oauth_state";
export const NONCE_COOKIE = "g_oauth_nonce";

export const googleClientId = process.env.GOOGLE_CLIENT_ID;
export const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export function isDirectGoogleEnabled() {
  return Boolean(googleClientId && googleClientSecret);
}

// Google requires an exact match with the URI registered in Google Cloud, so
// strip any trailing slash from the base URL (production has one) to avoid "//api".
export function googleRedirectUri() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "");
  return `${baseUrl}/api/auth/google/callback`;
}

export function randomToken() {
  return randomBytes(32).toString("hex");
}

// Google receives the SHA-256 of the nonce; Supabase gets the raw value
// and hashes it itself to compare against the token's `nonce` claim.
export function hashNonce(rawNonce: string) {
  return createHash("sha256").update(rawNonce).digest("hex");
}

export function buildGoogleAuthUrl(state: string, hashedNonce: string) {
  const params = new URLSearchParams({
    client_id: googleClientId as string,
    redirect_uri: googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce: hashedNonce,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCodeForIdToken(code: string): Promise<string | null> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: googleClientId as string,
      client_secret: googleClientSecret as string,
      redirect_uri: googleRedirectUri(),
      grant_type: "authorization_code",
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.id_token) {
    console.log("google token error :", JSON.stringify(data, null, 2));
    return null;
  }
  return data.id_token as string;
}

const tempCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth/google",
};

export function tempCookie(name: string, value: string) {
  return serializeCookieHeader(name, value, { ...tempCookieOptions, maxAge: 600 });
}

export function clearTempCookie(name: string) {
  return serializeCookieHeader(name, "", { ...tempCookieOptions, maxAge: 0 });
}

// Supabase's cookie adapter replaces the Set-Cookie header, so extra cookies
// must be appended after it has run.
export function appendSetCookie(res: ServerResponse, cookies: string[]) {
  const current = res.getHeader("Set-Cookie");
  const existing = current === undefined ? [] : Array.isArray(current) ? current : [String(current)];
  res.setHeader("Set-Cookie", [...existing, ...cookies]);
}
