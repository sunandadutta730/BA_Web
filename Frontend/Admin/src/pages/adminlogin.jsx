import { useState } from "react";
import { supabase, supabaseConfigured } from "../services/supabase.js";

function Brand() {
  return (
    <div className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-white">
      <span className="size-[27px] rotate-45 border border-white" aria-hidden="true" />
      <span>Fieldstore</span>
      <span className="ml-1 bg-white px-2 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#191916]">ADMIN</span>
    </div>
  );
}

export default function AdminLogin({ onAuthenticated, initialMessage = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(initialMessage);
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    if (!supabaseConfigured || !supabase) {
      setMessage("Supabase is not configured. Add the project URL and publishable key to .env.local.");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();
      if (profileError) throw profileError;
      if (profile.role !== "admin") {
        await supabase.auth.signOut();
        throw new Error("This account does not have admin access.");
      }
      onAuthenticated(data.user);
    } catch (authError) {
      setMessage(authError.message || "Admin sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f8f7f3] md:grid-cols-[42%_58%]">
      <section className="flex min-h-[300px] flex-col justify-between bg-[#191916] px-6 py-7 text-white sm:px-10 sm:py-9 md:min-h-screen md:px-[7%]" aria-label="Fieldstore admin">
        <Brand />
        <div className="my-12 max-w-[470px] md:my-0">
          <h1 className="text-[32px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[40px]">Manage your nursery catalog.</h1>
          <p className="mt-5 max-w-[390px] text-sm leading-6 text-[#d2cec4]">Add new plants, update prices, sizes and weights, and keep the store up to date.</p>
        </div>
        <p className="text-xs text-[#c9c4b8]">Staff only</p>
      </section>

      <section className="flex min-h-[480px] items-center justify-center px-5 py-12 sm:px-10 md:min-h-screen md:px-8">
        <div className="w-full max-w-[450px]">
          <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.025em]">Admin sign in</h2>
          <p className="mt-2 text-sm text-[#77746e]">Sign in with an authorized admin account.</p>

          <form onSubmit={submit} className="mt-8">
            <label htmlFor="admin-email" className="block text-xs text-[#77746e]">Email</label>
            <input id="admin-email" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setMessage(""); }} required autoComplete="username" placeholder="admin@yourstore.com" className="mt-2 h-[50px] w-full border border-[#d7d2c8] bg-white px-4 text-sm outline-none focus:border-[#77746e]" />
            <label htmlFor="admin-password" className="mt-4 block text-xs text-[#77746e]">Password</label>
            <div className="mt-2 flex h-[50px] items-center border border-[#d7d2c8] bg-white px-4 focus-within:border-[#77746e]">
              <input id="admin-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); setMessage(""); }} required autoComplete="current-password" placeholder="Enter admin password" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#191916] outline-none placeholder:text-[#88847c]" />
              <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"} className="ml-3 shrink-0 text-[11px] text-[#77746e] underline underline-offset-2">{showPassword ? "Hide" : "Show"}</button>
            </div>

            {message && <p role="alert" className="mt-3 border border-[#e1ded6] bg-white px-3 py-2.5 text-xs leading-5 text-[#625f58]">{message}</p>}
            <button type="submit" disabled={loading} className="mt-5 flex min-h-[50px] w-full items-center justify-center bg-[#191916] px-4 text-sm font-medium text-white transition hover:bg-[#383831] disabled:cursor-wait disabled:opacity-70">{loading ? "Signing in…" : "Sign in"}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
