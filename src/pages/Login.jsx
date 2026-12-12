import { useState } from "react";
import { Navigate } from "react-router-dom";
import { ArrowRight, Store } from "lucide-react";
import { loginUser, registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") {
        await registerUser({ name, email, password });
      } else {
        await loginUser(email, password);
      }
    } catch (err) {
      setError(err?.message || "Unable to continue. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-brand-panel">
        <div className="brand-mark"><Store size={30} /></div>
        <p className="eyebrow">YOUR BUSINESS, WITH A CO-FOUNDER</p>
        <h1>Good ideas deserve a fair chance.</h1>
        <p>Plan, understand and grow your business with practical GenAI assistance.</p>
        <div className="brand-points">
          <span>01 / Ideate</span><span>02 / Plan</span><span>03 / Grow</span>
        </div>
      </section>
      <section className="auth-form-panel">
        <form className="auth-card" onSubmit={submit}>
          <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
          <h2>{mode === "login" ? "Sign in to VyapaarAI" : "Create your account"}</h2>
          <p className="muted">Your AI-powered business co-founder.</p>
          {mode === "register" && (
            <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
          )}
          <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button full-button" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={17} />
          </button>
          <p className="form-switch">
            {mode === "login" ? "New to VyapaarAI?" : "Already have an account?"}
            <button type="button" className="link-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
          <p className="fine-print">By continuing, you agree to use business estimates as guidance, not guarantees.</p>
        </form>
      </section>
    </main>
  );
}