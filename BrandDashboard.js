// src/BrandDashboard.js
import React, { useEffect, useMemo, useState } from "react";
import api from "./api"; // axios instance with baseURL + withCredentials=true

/** Helpers */
const currency = (n, digits = 0) =>
  typeof n === "number"
    ? n.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : "-";

const percent = (n) => (typeof n === "number" ? `${(n * 100).toFixed(1)}%` : "-");

const statusBadge = (s) => {
  const map = {
    Active: { bg: "var(--green-100)", fg: "var(--green-700)" },
    Draft: { bg: "var(--gray-100)", fg: "var(--gray-700)" },
    Paused: { bg: "var(--amber-100)", fg: "var(--amber-800)" },
    Completed: { bg: "var(--blue-100)", fg: "var(--blue-800)" },
    Negotiating: { bg: "var(--amber-100)", fg: "var(--amber-800)" },
    Shortlisted: { bg: "var(--blue-100)", fg: "var(--blue-800)" },
    Invited: { bg: "var(--gray-100)", fg: "var(--gray-700)" },
  };
  const c = map[s] || map.Draft;
  return (
    <span
      style={{
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        background: c.bg,
        color: c.fg,
      }}
    >
      {s}
    </span>
  );
};

function Card({ title, action, children, style }) {
  return (
    <section className="card" style={style}>
      <header className="card-header">
        <h3>{title}</h3>
        {action}
      </header>
      <div className="card-body">{children}</div>
    </section>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

function BarTrend({ data = [] }) {
  // data: [{label, value}] with value 0..1 scaled
  const safe = Array.isArray(data) ? data : [];
  const max = Math.max(...safe.map((d) => Number(d.value) || 0), 1);
  return (
    <div className="bartrend">
      {safe.map((d, i) => {
        const h = ((Number(d.value) || 0) / max) * 100;
        return (
          <div key={`${d.label}-${i}`} className="bartrend-item">
            <div className="bartrend-bar" style={{ height: `${h}%` }} />
            <div className="bartrend-label">{d.label}</div>
          </div>
        );
      })}
    </div>
  );
}

function Progress({ value }) {
  return (
    <div className="progress">
      <div
        className="progress-fill"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export default function BrandDashboard() {
  const [me, setMe] = useState(null);
  const [kpis, setKpis] = useState(null);
  const [trend, setTrend] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fallback mock data (used if API calls fail)
  const mock = useMemo(
    () => ({
      me: {
        loggedIn: true,
        user: { name: "Acme Brand", email: "brand@acme.co", role: "brand" },
      },
      kpis: { spend: 128000, ctr: 0.042, cpa: 18.7, activeCampaigns: 6 },
      trend: [
        { label: "M", value: 0.22 },
        { label: "T", value: 0.38 },
        { label: "W", value: 0.57 },
        { label: "T", value: 0.44 },
        { label: "F", value: 0.7 },
        { label: "S", value: 0.63 },
        { label: "S", value: 0.52 },
      ],
      campaigns: [
        {
          id: "c1",
          name: "Holiday Awareness",
          status: "Active",
          budget: 60000,
          spent: 41000,
          ctr: 0.048,
          startDate: "2025-10-01",
          endDate: "2025-12-31",
        },
        {
          id: "c2",
          name: "Micro Creator UGC",
          status: "Paused",
          budget: 25000,
          spent: 9000,
          ctr: 0.031,
          startDate: "2025-09-10",
          endDate: "2025-11-15",
        },
        {
          id: "c3",
          name: "App Launch Wave 2",
          status: "Draft",
          budget: 40000,
          spent: 0,
          ctr: 0.0,
          startDate: "2025-11-20",
          endDate: "2026-01-05",
        },
      ],
      influencers: [
        { id: "i1", name: "Aarav Shah", niche: "Tech", reach: 320000, status: "Invited" },
        { id: "i2", name: "Meera Kapoor", niche: "Lifestyle", reach: 180000, status: "Negotiating" },
        { id: "i3", name: "Karthik Rao", niche: "Gaming", reach: 520000, status: "Active" },
        { id: "i4", name: "Isha Verma", niche: "Beauty", reach: 240000, status: "Shortlisted" },
      ],
    }),
    []
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [meRes, kpiRes, cmpRes, infRes] = await Promise.allSettled([
          api.get("/me"),
          api.get("/brand/overview"),
          api.get("/brand/campaigns"),
          api.get("/brand/influencers"),
        ]);

        if (!mounted) return;

        setMe(meRes.status === "fulfilled" ? meRes.value.data : mock.me);

        const k = kpiRes.status === "fulfilled" ? kpiRes.value.data?.kpis : mock.kpis;
        setKpis(k);
        setTrend(
          kpiRes.status === "fulfilled" ? kpiRes.value.data?.trend || [] : mock.trend
        );

        setCampaigns(
          cmpRes.status === "fulfilled" ? cmpRes.value.data || [] : mock.campaigns
        );
        setInfluencers(
          infRes.status === "fulfilled" ? infRes.value.data || [] : mock.influencers
        );
      } catch {
        if (!mounted) return;
        setMe(mock.me);
        setKpis(mock.kpis);
        setTrend(mock.trend);
        setCampaigns(mock.campaigns);
        setInfluencers(mock.influencers);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [mock]);

  const brandName = me?.user?.name || "Brand";

  return (
    <div className="wrap">
      <style>{styles}</style>

      <nav className="topbar">
        <div className="brand">
          <div className="logo">B</div>
          <div className="brand-meta">
            <strong>{brandName}</strong>
            <span className="brand-sub">Brand Dashboard</span>
          </div>
        </div>
        <div className="actions">
          <a
            className="btn ghost"
            href={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/auth/logout`}
          >
            Logout
          </a>
        </div>
      </nav>

      <main className="content">
        {/* KPI Row */}
        <div className="grid kpi">
          <Card title="Total Spend">
            {loading ? (
              <Skeleton height={28} />
            ) : (
              <Stat label="This Quarter" value={currency(kpis?.spend, 0)} sub="All campaigns" />
            )}
          </Card>
          <Card title="Click-Through Rate">
            {loading ? (
              <Skeleton height={28} />
            ) : (
              <Stat label="Average CTR" value={percent(kpis?.ctr)} sub="Weighted by impressions" />
            )}
          </Card>
          <Card title="Cost per Acquisition">
            {loading ? (
              <Skeleton height={28} />
            ) : (
              <Stat label="Avg. CPA" value={currency(kpis?.cpa, 2)} sub="Across paid + organic" />
            )}
          </Card>
          <Card title="Active Campaigns">
            {loading ? (
              <Skeleton height={28} />
            ) : (
              <Stat label="Running Now" value={kpis?.activeCampaigns ?? "-"} sub="Includes testing" />
            )}
          </Card>
        </div>

        {/* Trend + Pipeline */}
        <div className="grid two">
          <Card title="Weekly Performance" action={<span className="pill">Last 7 days</span>}>
            {loading ? (
              <Skeleton height={180} />
            ) : trend?.length ? (
              <BarTrend data={trend} />
            ) : (
              <Empty>Not enough data yet</Empty>
            )}
          </Card>

          <Card title="Influencer Pipeline" action={<a href="#" className="link">View all</a>}>
            {loading ? (
              <Skeleton height={20} count={4} />
            ) : influencers.length ? (
              <ul className="list">
                {influencers.map((i) => (
                  <li key={i.id} className="list-item">
                    <div className="avatar">{i.name.slice(0, 1)}</div>
                    <div className="li-main">
                      <div className="li-title">
                        {i.name} <span className="li-niche">• {i.niche}</span>
                      </div>
                      <div className="li-sub">{i.reach.toLocaleString()} reach</div>
                    </div>
                    <div className="li-status">{statusBadge(mapInfluencerStatus(i.status))}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No influencers yet</Empty>
            )}
          </Card>
        </div>

        {/* Campaigns table */}
        <Card title="Campaigns" action={<a href="#" className="btn">New Campaign</a>}>
          {loading ? (
            <Skeleton height={180} />
          ) : campaigns.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Campaign</th>
                    <th>Status</th>
                    <th>Budget</th>
                    <th>Spent</th>
                    <th>Progress</th>
                    <th>CTR</th>
                    <th>Dates</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => {
                    const progress = c.budget ? Math.round((c.spent / c.budget) * 100) : 0;
                    return (
                      <tr key={c.id}>
                        <td className="td-title">
                          <div className="td-strong">{c.name}</div>
                          <div className="td-sub">#{c.id}</div>
                        </td>
                        <td>{statusBadge(mapCampaignStatus(c.status))}</td>
                        <td>{currency(c.budget, 0)}</td>
                        <td>{currency(c.spent, 0)}</td>
                        <td style={{ minWidth: 160 }}>
                          <Progress value={progress} />
                          <span className="td-sub">{progress}%</span>
                        </td>
                        <td>{percent(c.ctr)}</td>
                        <td>
                          <div className="td-strong">
                            {formatDate(c.startDate)} → {formatDate(c.endDate)}
                          </div>
                          <div className="td-sub">{daysLeftLabel(c.endDate)}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>No campaigns yet</Empty>
          )}
        </Card>
      </main>
    </div>
  );
}

/* ---------- Small helpers ---------- */
function formatDate(s) {
  if (!s) return "-";
  const d = new Date(s);
  return isNaN(d) ? "-" : d.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
}

// Return a user-facing label instead of "Ended left"
function daysLeftLabel(end) {
  if (!end) return "-";
  const ms = new Date(end) - new Date();
  const d = Math.ceil(ms / (1000 * 60 * 60 * 24));
  if (isNaN(d)) return "-";
  return d > 0 ? `${d} days left` : "Ended";
}

function mapCampaignStatus(s) {
  const x = (s || "").toLowerCase();
  if (x.startsWith("act")) return "Active";
  if (x.startsWith("pau")) return "Paused";
  if (x.startsWith("comp")) return "Completed";
  return "Draft";
}
function mapInfluencerStatus(s) {
  const x = (s || "").toLowerCase();
  if (x.includes("active")) return "Active";
  if (x.includes("negoti")) return "Negotiating";
  if (x.includes("short")) return "Shortlisted";
  if (x.includes("invite")) return "Invited";
  return "Invited";
}

/* ---------- Simple UI primitives ---------- */
function Skeleton({ height = 16, count = 1 }) {
  return (
    <div aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            borderRadius: 8,
            background: "var(--skeleton)",
            margin: "10px 0",
          }}
        />
      ))}
    </div>
  );
}
function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

/* ---------- Styles (scoped) ---------- */
const styles = `
:root{
  --bg:#0b0f1a;
  --panel:#111827;
  --panel-2:#0f172a;
  --text:#e5e7eb;
  --muted:#9ca3af;
  --brand:#7c3aed;
  --brand-2:#a78bfa;
  --skeleton: linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 37%, rgba(255,255,255,0.06) 63%);
  --border: rgba(255,255,255,0.06);
  --green-100:#dcfce7; --green-700:#166534;
  --gray-100:#f3f4f6; --gray-700:#374151;
  --amber-100:#fef3c7; --amber-800:#92400e;
  --blue-100:#dbeafe; --blue-800:#1e40af;
}

*{ box-sizing: border-box; }
body { margin: 0; }

.wrap{
  min-height:100vh;
  background: radial-gradient(1000px 600px at 10% -10%, rgba(124,58,237,0.15), transparent 60%),
              radial-gradient(1000px 600px at 90% -20%, rgba(167,139,250,0.12), transparent 60%),
              var(--bg);
  color:var(--text);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
}

.topbar{
  display:flex; align-items:center; justify-content:space-between;
  padding:18px 24px; border-bottom:1px solid var(--border);
  position: sticky; top:0; backdrop-filter: blur(8px);
  background: rgba(11,15,26,0.65);
}
.brand{display:flex; gap:12px; align-items:center;}
.logo{
  width:36px; height:36px; display:grid; place-items:center;
  border-radius:10px; background: linear-gradient(135deg, var(--brand), var(--brand-2));
  font-weight:800; color:white;
}
.brand-meta{display:flex; flex-direction:column; line-height:1;}
.brand-sub{color:var(--muted); font-size:12px; margin-top:4px;}
.actions{display:flex; gap:10px;}

.btn{
  padding:10px 14px; background:var(--brand); color:white; border:none; border-radius:10px; font-weight:600; text-decoration:none;
  box-shadow: 0 8px 24px rgba(124,58,237,0.25);
}
.btn:hover{opacity:0.95;}
.btn.ghost{background:transparent; border:1px solid var(--border); color:var(--text); box-shadow:none;}
.link{color:var(--brand-2); text-decoration:none;}
.link:hover{text-decoration:underline;}
.pill{padding:6px 10px; border-radius:999px; background:rgba(255,255,255,0.06); color:var(--text); font-size:12px;}

.content{padding:24px; max-width:1200px; margin:0 auto; display:flex; flex-direction:column; gap:24px;}
.grid.kpi{display:grid; grid-template-columns: repeat(4, 1fr); gap:18px;}
.grid.two{display:grid; grid-template-columns: 1fr 1fr; gap:18px;}

.card{
  background: linear-gradient(180deg, rgba(255,255,255,0.02), transparent), var(--panel);
  border:1px solid var(--border); border-radius:16px; overflow:hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.25);
}
.card-header{display:flex; justify-content:space-between; align-items:center; padding:16px 16px 8px 16px; border-bottom:1px solid rgba(255,255,255,0.04);}
.card-header h3{margin:0; font-size:16px; letter-spacing:0.2px;}
.card-body{padding:16px;}

.stat{display:flex; flex-direction:column; gap:6px;}
.stat-label{color:var(--muted); font-size:12px;}
.stat-value{font-size:24px; font-weight:800;}
.stat-sub{color:var(--muted); font-size:12px;}

.bartrend{display:flex; align-items:flex-end; gap:10px; height:200px; padding:6px;}
.bartrend-item{flex:1; display:flex; flex-direction:column; align-items:center; gap:8px;}
.bartrend-bar{
  width:22px; background:linear-gradient(180deg, var(--brand-2), var(--brand));
  border-radius:8px 8px 4px 4px; box-shadow:0 6px 18px rgba(124,58,237,0.35);
}
.bartrend-label{color:var(--muted); font-size:12px;}

.list{display:flex; flex-direction:column; gap:12px; margin:0; padding:0; list-style:none;}
.list-item{display:flex; align-items:center; gap:12px; padding:10px; border-radius:12px; background:var(--panel-2); border:1px solid var(--border);}
.avatar{width:34px; height:34px; border-radius:10px; background:linear-gradient(135deg, var(--brand), var(--brand-2)); display:grid; place-items:center; font-weight:800;}
.li-main{flex:1; min-width:0;}
.li-title{font-weight:700}
.li-niche{color:var(--muted); font-weight:400;}
.li-sub{color:var(--muted); font-size:12px;}
.li-status{white-space:nowrap;}

.table-wrap{overflow:auto;}
.table{width:100%; border-collapse:separate; border-spacing:0 10px;}
.table thead th{font-size:12px; text-align:left; color:var(--muted); font-weight:600; padding:0 12px;}
.table tbody td{background:var(--panel-2); border-top:1px solid var(--border); border-bottom:1px solid var(--border); padding:12px;}
.table tbody tr td:first-child{border-left:1px solid var(--border); border-top-left-radius:12px; border-bottom-left-radius:12px;}
.table tbody tr td:last-child{border-right:1px solid var(--border); border-top-right-radius:12px; border-bottom-right-radius:12px;}
.td-title .td-strong{font-weight:700;}
.td-sub{color:var(--muted); font-size:12px; margin-top:6px;}
.td-strong{font-weight:700;}

.progress{height:8px; background:rgba(255,255,255,0.08); border-radius:999px; overflow:hidden;}
.progress-fill{height:100%; background:linear-gradient(90deg, var(--brand), var(--brand-2));}

.empty{padding:24px; color:var(--muted);}

@media (max-width:1080px){
  .grid.kpi{grid-template-columns: repeat(2, 1fr);}
  .grid.two{grid-template-columns: 1fr;}
}

@media (max-width:640px){
  .content{padding:14px;}
  .grid.kpi{grid-template-columns: 1fr;}
}
`;
