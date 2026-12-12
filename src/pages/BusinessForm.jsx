import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createBusiness } from "../services/businessService";

export default function BusinessForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", category: "", stage: "idea", budget: "", city: "", state: "Maharashtra" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await createBusiness(user.uid, {
        name: form.name.trim(),
        category: form.category.trim(),
        stage: form.stage,
        budget: Number(form.budget || 0),
        location: { city: form.city.trim(), state: form.state.trim() }
      });
      navigate("/");
    } catch (err) {
      setError(err?.message || "Could not save the business profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="form-page">
      <Link to="/" className="back-link"><ArrowLeft size={18}/> Dashboard</Link>
      <form className="profile-form" onSubmit={submit}>
        <span className="eyebrow">BUSINESS TWIN</span>
        <h1>Create your business profile</h1>
        <p className="muted">This helps VyapaarAI make its guidance more relevant.</p>
        <label>Business name<input required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Asha Homemade Foods"/></label>
        <label>Business category<input required value={form.category} onChange={(e) => update("category", e.target.value)} placeholder="e.g. Food, retail, services"/></label>
        <label>Current stage<select value={form.stage} onChange={(e) => update("stage", e.target.value)}><option value="idea">I have an idea</option><option value="starting">Preparing to launch</option><option value="operating">Already operating</option></select></label>
        <label>Available budget (INR)<input type="number" min="0" value={form.budget} onChange={(e) => update("budget", e.target.value)} placeholder="15000"/></label>
        <div className="two-fields"><label>City / town<input value={form.city} onChange={(e) => update("city", e.target.value)}/></label><label>State<input value={form.state} onChange={(e) => update("state", e.target.value)}/></label></div>
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save business profile"} <Save size={17}/></button>
      </form>
    </main>
  );
}