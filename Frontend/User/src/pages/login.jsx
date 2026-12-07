import { useState } from "react";
import { supabase, supabaseConfigured } from "../services/supabase.js";

function Brand({ onHome }) {
  return (
    <button type="button" onClick={onHome} className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-white" aria-label="Fieldstore home">
      <span className="size-[24px] rotate-45 border border-white" aria-hidden="true" />
      Fieldstore
    </button>
  );
}

function EmailIcon() {
  return <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m4 7 8 6 8-6" /></svg>;
}

function LockIcon() {
  return <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11" rx="1" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></svg>;
}

function GoogleMark() {
  return <span aria-hidden="true" className="font-bold text-[#4285f4]">G</span>;
}

export default function Login({ onHome, onSignedIn }) {
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitForm(event) {
    event.preventDefault();
    setMessage("");
    if (!supabaseConfigured || !supabase) {
      setMessage("Supabase is not configured. Add the URL and publishable key to .env.local.");
      return;
    }
    setIsSubmitting(true);
    try {
      if (isCreatingAccount) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (data.session) {
          onSignedIn?.(data.user);
        } else {
          setMessage("Check your email to confirm your account, then sign in.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onSignedIn?.(data.user);
      }
    } catch (error) {
      setMessage(error.message || "Authentication failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function continueWithGoogle() {
    if (!supabaseConfigured || !supabase) {
      setMessage("Supabase is not configured. Add the URL and publishable key to .env.local.");
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setMessage(error.message);
  }

  function switchMode() {
    setIsCreatingAccount((creating) => !creating);
    setMessage("");
  }

  return (
    <main className="grid min-h-screen bg-[#f8f7f3] md:grid-cols-[42%_58%]">
      <section className="relative flex min-h-[300px] flex-col justify-between bg-[#191916] px-6 py-7 text-white sm:px-10 sm:py-9 md:min-h-screen md:px-[7%] lg:px-[7%]" aria-label="About Fieldstore">
        <Brand onHome={onHome} />
        <div className="my-12 max-w-[470px] md:my-0">
          <h1 className="text-[32px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[40px]">Everyday objects,<br className="hidden sm:block" /> made to be used for a long time.</h1>
          <p className="mt-5 max-w-[390px] text-sm leading-6 text-[#d2cec4]">Indoor plants and succulents — a small nursery catalog worth growing.</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs text-[#c9c4b8]">
          <span>Free returns, 30 days</span>
          <span>Ships in 2–4 days</span>
        </div>
      </section>

      <section className="flex min-h-[560px] items-center justify-center px-5 py-12 sm:px-10 md:min-h-screen md:px-8">
        <div className="w-full max-w-[450px]">
          <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.025em]">{isCreatingAccount ? "Create account" : "Sign in"}</h2>
          <p className="mt-2 text-sm text-[#77746e]">{isCreatingAccount ? "Join Fieldstore and find things worth keeping." : "Welcome back to Fieldstore."}</p>

          <button type="button" onClick={continueWithGoogle} className="mt-8 flex h-[50px] w-full items-center justify-center gap-3 border border-[#d7d2c8] bg-transparent text-sm font-medium transition hover:bg-white">
            <GoogleMark /> Continue with Google
          </button>

          <div className="my-6 flex items-center gap-4 text-xs text-[#77746e]" aria-hidden="true">
            <span className="h-px flex-1 bg-[#e3e0d8]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#e3e0d8]" />
          </div>

          <form onSubmit={submitForm} className="space-y-4">
            {isCreatingAccount && (
              <label className="block text-xs text-[#77746e]">
                Full name
                <input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" placeholder="Your name" className="mt-2 h-[50px] w-full border border-[#d7d2c8] bg-white px-4 text-sm text-[#191916] outline-none placeholder:text-[#88847c] focus:border-[#77746e]" />
              </label>
            )}

            <label className="block text-xs text-[#77746e]">
              Email
              <span className="mt-2 flex h-[50px] items-center gap-3 border border-[#d7d2c8] bg-white px-4 focus-within:border-[#77746e]">
                <span className="text-[#77746e]"><EmailIcon /></span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="you@email.com" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#191916] outline-none placeholder:text-[#88847c]" />
              </span>
            </label>

            <div>
              <label htmlFor="login-password" className="block text-xs text-[#77746e]">Password</label>
              <div className="mt-2 flex h-[50px] items-center gap-3 border border-[#d7d2c8] bg-white px-4 focus-within:border-[#77746e]">
                <span className="text-[#77746e]"><LockIcon /></span>
                <input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete={isCreatingAccount ? "new-password" : "current-password"} placeholder="At least 8 characters" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#191916] outline-none placeholder:text-[#88847c]" />
                <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="shrink-0 text-[11px] text-[#77746e] underline underline-offset-2" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
              </div>
            </div>

            {message && <p role="status" aria-live="polite" className="border border-[#e1ded6] bg-white px-3 py-2.5 text-xs leading-5 text-[#625f58]">{message}</p>}

            <button type="submit" disabled={isSubmitting} className="flex min-h-[50px] w-full items-center justify-center gap-2 bg-[#191916] px-4 text-sm font-medium text-white transition hover:bg-[#383831] disabled:cursor-wait disabled:opacity-70">
              {isSubmitting ? "Please wait…" : isCreatingAccount ? "Create account" : "Sign in"}<span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77746e]">
            {isCreatingAccount ? "Already have an account?" : "New to Fieldstore?"}{" "}
            <button type="button" onClick={switchMode} className="font-medium text-[#191916] underline underline-offset-2">
              {isCreatingAccount ? "Sign in" : "Create one"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
