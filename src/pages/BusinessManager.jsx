import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Calculator } from "lucide-react";

export default function BusinessManager() {
  const [sales, setSales] = useState("0");
  const [expenses, setExpenses] = useState("0");
  const profit = useMemo(() => Number(sales || 0) - Number(expenses || 0), [sales, expenses]);
  return (
    <main className="form-page">
      <Link to="/" className="back-link"><ArrowLeft size={18}/> Dashboard</Link>
      <section className="profile-form">
        <span className="eyebrow">BUSINESS MANAGER</span>
        <h1>Quick profit calculator</h1>
        <p className="muted">A simple local calculator. This first version does not save transactions yet.</p>
        <label>Total sales (₹)<input type="number" min="0" value={sales} onChange={(e) => setSales(e.target.value)}/></label>
        <label>Total expenses (₹)<input type="number" min="0" value={expenses} onChange={(e) => setExpenses(e.target.value)}/></label>
        <div className="profit-result"><Calculator size={21}/><span>Estimated profit / loss<strong>₹{profit.toLocaleString("en-IN")}</strong></span></div>
        <p className="fine-print">Profit = sales − expenses. Add all relevant costs for a more meaningful estimate.</p>
      </section>
    </main>
  );
}