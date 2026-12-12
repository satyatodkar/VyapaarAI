import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, Bot, BriefcaseBusiness, ChartNoAxesCombined,
  FileText, Landmark, Lightbulb, LogOut, Megaphone, Plus, Store
} from "lucide-react";
import { logoutUser } from "../services/authService";
import { getBusinesses } from "../services/businessService";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";

const modules = [
  { title: "AI Co-Founder", detail: "Ask business questions and get practical next steps.", icon: Bot, href: "/ai", tag: "GenAI" },
  { title: "Idea Validator", detail: "Explore customers, costs, risks and assumptions.", icon: Lightbulb, href: "/ai?task=idea", tag: "Plan" },
  { title: "Business Planner", detail: "Turn an idea into a structured launch plan.", icon: FileText, href: "/ai?task=plan", tag: "Create" },
  { title: "Funding & Schemes", detail: "Understand funding routes and scheme requirements.", icon: Landmark, href: "/ai?task=schemes", tag: "Discover" },
  { title: "Business Manager", detail: "Track basic sales, costs and stock.", icon: ChartNoAxesCombined, href: "/manager", tag: "Manage" },
  { title: "Marketing Studio", detail: "Create product descriptions and promotions.", icon: Megaphone, href: "/ai?task=marketing", tag: "Create" }
];

export default function Dashboard() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [businesses, setBusinesses] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!user) return;
    getBusinesses(user.uid)
      .then(setBusinesses)
      .catch(() => setLoadError("Business profiles could not be loaded yet."));
  }, [user]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="sidebar-brand" to="/"><span className="sidebar-logo"><Store size={21}/></span><span>VyapaarAI<small>BUSINESS CO-FOUNDER</small></span></Link>
        <div className="sidebar-label">WORKSPACE</div>
        <Link className="nav-item active" to="/"><BriefcaseBusiness size={18}/> Overview</Link>
        <Link className="nav-item" to="/ai"><Bot size={18}/> AI Co-Founder</Link>
        <Link className="nav-item" to="/manager"><ChartNoAxesCombined size={18}/> Business Manager</Link>
        <div className="sidebar-bottom">
          <div className="user-mini"><span className="avatar">{(user?.displayName || user?.email || "V")[0].toUpperCase()}</span><span>{user?.displayName || user?.email}<small>Entrepreneur</small></span></div>
          <button className="logout-button" onClick={logoutUser}><LogOut size={17}/> Sign out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">YOUR ENTREPRENEUR WORKSPACE</span><h2>Overview</h2></div>
          <LanguageSelector />
        </header>

        <section className="hero-card">
          <div className="hero-copy">
            <span className="hero-kicker">IDEATE. PLAN. FUND. GROW.</span>
            <h1>Every big business starts with one idea.</h1>
            <p>Tell VyapaarAI what you want to build. Get a practical plan, useful guidance and clear next steps.</p>
            <Link to="/ai" className="hero-button">Talk to your AI co-founder <ArrowUpRight size={17}/></Link>
          </div>
          <div className="hero-symbol"><Bot size={76} strokeWidth={1.1}/><span>AI BUSINESS PARTNER</span></div>
        </section>

        <section className="section-heading">
          <div><h3>Your business toolkit</h3><p>One workspace for your entrepreneurial journey.</p></div>
        </section>

        <section className="module-grid">
          {modules.map(({ title, detail, icon: Icon, href, tag }) => (
            <Link to={href} className="module-card" key={title}>
              <div className="module-card-top"><span className="module-icon"><Icon size={21}/></span><span className="module-tag">{tag}</span></div>
              <h3>{title}</h3><p>{detail}</p><span className="module-open">Open module <ArrowUpRight size={15}/></span>
            </Link>
          ))}
        </section>

        <section className="section-heading business-heading">
          <div><h3>Your businesses</h3><p>Keep your business context together.</p></div>
          <Link to="/business/new" className="secondary-button"><Plus size={16}/> Add business</Link>
        </section>
        {loadError && <p className="muted">{loadError}</p>}
        {businesses.length === 0 ? (
          <div className="empty-business"><div className="empty-icon"><Store size={24}/></div><div><strong>No business profile yet</strong><p>Create a profile so the AI can tailor its suggestions to your idea, budget and goals.</p></div><Link to="/business/new" className="text-link">Create profile <ArrowUpRight size={15}/></Link></div>
        ) : (
          <div className="business-list">{businesses.map((business) => <div className="business-row" key={business.id}><Store size={19}/><span><strong>{business.name}</strong><small>{business.category || "Business"} · {business.stage || "idea"} · {business.location?.state || ""}</small></span></div>)}</div>
        )}
        <footer className="footer-note">VyapaarAI provides decision support. Validate important financial, legal and scheme details with official sources.</footer>
      </main>
    </div>
  );
}