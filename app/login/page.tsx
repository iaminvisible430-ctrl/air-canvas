'use client';
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../lib/firebase-client";

function getNextPath() {
  const value = new URLSearchParams(window.location.search).get("next") || "/";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { const message = new URLSearchParams(window.location.search).get("auth_error"); if (message) setError(message); }, []);

  const continueWithGoogle = async () => {
    setBusy(true); setError(""); setNotice("");
    try {
      const redirectTo = new URL("/auth/callback", window.location.origin);
      redirectTo.searchParams.set("next", getNextPath());
      const { error } = await getSupabaseBrowserClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectTo.toString(), queryParams: { prompt: "select_account" } }
      });
      if (error) throw error;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in could not start.");
      setBusy(false);
    }
  };

  const requestCode = async () => {
    setBusy(true); setError(""); setNotice("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true }
      });
      if (error) throw error;
      setStep("code");
      setNotice("A verification code has been sent if email delivery is configured. Check your inbox and spam folder.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the verification code.");
    } finally { setBusy(false); }
  };

  const sendCode = async (e: React.FormEvent) => { e.preventDefault(); await requestCode(); };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.verifyOtp({
        email: email.trim(), token: code.trim(), type: "email"
      });
      if (error) throw error;
      window.location.replace(getNextPath());
    } catch (e) {
      setError(e instanceof Error ? e.message : "That code could not be verified.");
      setBusy(false);
    }
  };

  return <main className="auth-page">
    <section className="auth-card">
      <div className="brand-lockup"><span className="brand-symbol"><i /></span><b>aircanvas</b></div>
      <small className="eyebrow">YOUR CREATIVE WORKSPACE</small>
      <h1>{step === "email" ? "Welcome to AirCanvas." : "Check your email."}</h1>
      <p>{step === "email" ? "Sign in securely to save projects and authorize connected AI clients." : <>Enter the verification code sent to <b>{email}</b>.</>}</p>
      {step === "email" ? <>
        <button type="button" onClick={() => void continueWithGoogle()} disabled={busy}
          style={{width:"100%",minHeight:48,border:"1px solid var(--border, #d8d8d8)",borderRadius:12,background:"transparent",color:"inherit",fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,margin:"20px 0 16px"}}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"/></svg>
          Continue with Google
        </button>
        <div style={{display:"flex",alignItems:"center",gap:12,margin:"16px 0",color:"var(--muted-foreground, #888)",fontSize:12}}>
          <span style={{height:1,background:"var(--border, #ddd)",flex:1}} /> OR USE EMAIL <span style={{height:1,background:"var(--border, #ddd)",flex:1}} />
        </div>
        <form onSubmit={sendCode}>
          <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label>
          {error && <div className="auth-error">{error}</div>}
          {notice && <div role="status" style={{fontSize:13,margin:"12px 0"}}>{notice}</div>}
          <button className="primary-button" disabled={busy}>{busy ? "Sending code…" : "Send verification code"}</button>
        </form>
      </> : <form onSubmit={verifyCode}>
        <label>Verification code<input required type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={12} value={code} onChange={e=>setCode(e.target.value)} placeholder="Enter your code" /></label>
        {error && <div className="auth-error">{error}</div>}
        {notice && <div role="status" style={{fontSize:13,margin:"12px 0"}}>{notice}</div>}
        <button className="primary-button" disabled={busy || !code.trim()}>{busy ? "Verifying…" : "Verify and continue"}</button>
        <button type="button" className="auth-switch" disabled={busy} onClick={()=>{setStep("email");setCode("");setError("");setNotice("");}}>Use a different email</button>
        <button type="button" className="auth-switch" disabled={busy} onClick={()=>void requestCode()}>Resend code</button>
      </form>}
    </section>
  </main>;
}
