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

  if (url.searchParams.has("error") || !code) {
    const failure = new URL("/login", url.origin);
    failure.searchParams.set("next", next);
    failure.searchParams.set("auth_error", url.searchParams.get("error_description") || url.searchParams.get("error") || "The sign-in callback did not include an authorization code.");
    return NextResponse.redirect(failure);
  }

  const supabase = await getUserClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const failure = new URL("/login", url.origin);
    failure.searchParams.set("next", next);
    failure.searchParams.set("auth_error", error.message);
    return NextResponse.redirect(failure);
  }
  return NextResponse.redirect(destination);
}
