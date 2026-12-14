import { NextResponse } from "next/server";
import { getUserClient } from "../../lib/firebase-admin";

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));
  const destination = new URL(next, url.origin);

  if (url.searchParams.has("error")) {
    destination.searchParams.set("auth_error", url.searchParams.get("error_description") || url.searchParams.get("error") || "Google sign-in was cancelled.");
    return NextResponse.redirect(destination);
  }
  if (!code) {
    destination.searchParams.set("auth_error", "The sign-in callback did not include an authorization code.");
    return NextResponse.redirect(destination);
  }

  const supabase = await getUserClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.searchParams.set("auth_error", error.message);
    return NextResponse.redirect(destination);
  }
  return NextResponse.redirect(destination);
}
