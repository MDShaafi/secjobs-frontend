// frontend/src/App.jsx
// Deploy to Vercel. Reads jobs from Supabase — no scanning on the frontend.
// Set these in Vercel env vars:
//   VITE_SUPABASE_URL=https://xxxx.supabase.co
//   VITE_SUPABASE_ANON_KEY=your_anon_key

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const ROLES = ["All","SOC Analyst","Penetration Tester","Cloud Security","AppSec","Malware Analyst","GRC","CISO"];
const LEVELS = ["All","Entry","Mid","Senior","Lead","Executive"];

// ── Icons ────────────────────────────────────────────
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ShieldIcon   = () => <Icon d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
const ExternalIcon = () => <Icon d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" size={14} />;
const SearchIcon   = () => <Icon d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" size={16} />;
const ClockIcon    = () => <Icon d="M12 2a10 10 0 110 20A10 10 0 0112 2zm0 6v4l3 3" size={13} />;

function RefreshIcon({ spinning }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ animation: spinning ? "spin 1s linear infinite" : "none" }}>
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
    </svg>
  );
}

// ── Helpers ───────────────────────────────────────────
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function levelColor(level = "") {
  const l = level.toLowerCase();
  if (l.includes("entry"))     return { bg: "#0f2a1a", border: "#166534", text: "#4ade80" };
  if (l.includes("mid"))       return { bg: "#0f1f2a", border: "#1e3a5f", text: "#60a5fa" };
  if (l.includes("senior"))    return { bg: "#1a0f2a", border: "#4c1d95", text: "#a78bfa" };
  if (l.includes("lead"))      return { bg: "#2a1a0a", border: "#92400e", text: "#fbbf24" };
  if (l.includes("executive")) return { bg: "#2a0a0a", border: "#7f1d1d", text: "#f87171" };
  return { bg: "#0d1220", border: "#1a2744", text: "#64748b" };
}

// ── Job Card ──────────────────────────────────────────
function JobCard({ job, isOpen, onToggle }) {
  const lc = levelColor(job.level);
  const reqs = (job.requirements || "").split(",").map(r => r.trim()).filter(Boolean);

  return (
    <div onClick={onToggle} style={{
      background: isOpen ? "#0f1829" : "#0d1220",
      border: `1px solid ${isOpen ? "#1e3a5f" : "#1a2744"}`,
      borderRadius: "14px", padding: "16px", marginBottom: "10px",
      cursor: "pointer", transition: "all 0.2s ease",
    }}>
      {/* Top row */}
      <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "8px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 600, fontSize: "14px", color: "#e2e8f0", lineHeight: 1.3, marginBottom: "3px" }}>
            {job.title}
          </div>
          <div style={{ fontSize: "12px", color: "#00ff9d", fontWeight: 500 }}>{job.company}</div>
        </div>
        <span style={{ flexShrink: 0, background: lc.bg, border: `1px solid ${lc.border}`, color: lc.text, borderRadius: "6px", padding: "3px 8px", fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em" }}>
          {job.level || "—"}
        </span>
      </div>

      {/* Meta pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "6px" }}>
        {job.location && <span style={{ fontSize: "11px", color: "#64748b" }}>📍 {job.location}</span>}
        {job.job_type && <span style={{ fontSize: "11px", color: "#64748b" }}>⏱ {job.job_type}</span>}
        {job.fetched_at && (
          <span style={{ fontSize: "11px", color: "#334155", display: "flex", alignItems: "center", gap: "3px" }}>
            <ClockIcon /> {timeAgo(job.fetched_at)}
          </span>
        )}
      </div>

      {/* Salary */}
      {job.salary && job.salary !== "Not disclosed" && (
        <div style={{ fontSize: "12px", color: "#a78bfa", marginBottom: "8px" }}>💰 {job.salary}</div>
      )}

      {/* Expanded */}
      {isOpen && (
        <div style={{ borderTop: "1px solid #1a2744", paddingTop: "14px", marginTop: "6px" }} onClick={e => e.stopPropagation()}>
          {job.description && (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ fontSize: "10px", color: "#4a6fa5", letterSpacing: "0.12em", marginBottom: "5px" }}>ABOUT THIS ROLE</div>
              <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: 1.7 }}>{job.description}</div>
            </div>
          )}

          {reqs.length > 0 && (
            <div style={{ marginBottom: "14px" }}>
              <div style={{ fontSize: "10px", color: "#4a6fa5", letterSpacing: "0.12em", marginBottom: "6px" }}>REQUIREMENTS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                {reqs.map((r, i) => (
                  <span key={i} style={{ background: "#0a0e1a", border: "1px solid #1a2744", borderRadius: "5px", padding: "3px 9px", fontSize: "11px", color: "#64748b" }}>
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.apply_url ? (
            <a href={job.apply_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              <button style={{
                width: "100%", background: "#00ff9d", color: "#0a0e1a", border: "none",
                borderRadius: "10px", padding: "12px", fontFamily: "'IBM Plex Mono', monospace",
                fontWeight: 700, fontSize: "13px", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                letterSpacing: "0.03em",
              }}>
                Apply Now <ExternalIcon />
              </button>
            </a>
          ) : (
            <div style={{ textAlign: "center", fontSize: "11px", color: "#334155", padding: "8px" }}>
              No apply link — search "{job.title}" on {job.company}'s careers page
            </div>
          )}
        </div>
      )}

      {!isOpen && (
        <div style={{ fontSize: "10px", color: "#1e3a5f", textAlign: "right", marginTop: "2px" }}>tap to expand ▾</div>
      )}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────
export default function App() {
  const [jobs, setJobs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [openId, setOpenId]       = useState(null);
  const [search, setSearch]       = useState("");
  const [roleFilter, setRole]     = useState("All");
  const [levelFilter, setLevel]   = useState("All");
  const [lastScan, setLastScan]   = useState(null);
  const [totalJobs, setTotalJobs] = useState(0);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Get latest scan time
      const { data: scanData } = await supabase
        .from("scan_log")
        .select("scanned_at, jobs_found")
        .order("scanned_at", { ascending: false })
        .limit(1)
        .single();

      if (scanData) setLastScan(scanData.scanned_at);

      // Get total count
      const { count } = await supabase
        .from("jobs")
        .select("*", { count: "exact", head: true });
      setTotalJobs(count || 0);

      // Fetch jobs with filters
      let query = supabase
        .from("jobs")
        .select("*")
        .order("fetched_at", { ascending: false })
        .limit(100);

      if (levelFilter !== "All") {
        query = query.ilike("level", `%${levelFilter}%`);
      }

      if (roleFilter !== "All") {
        query = query.or(`title.ilike.%${roleFilter}%,requirements.ilike.%${roleFilter}%`);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw new Error(fetchError.message);
      setJobs(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, levelFilter]);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  // Client-side search filter on top of DB results
  const filtered = jobs.filter(j => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      j.title?.toLowerCase().includes(q) ||
      j.company?.toLowerCase().includes(q) ||
      j.location?.toLowerCase().includes(q) ||
      j.requirements?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ fontFamily: "'IBM Plex Mono', monospace", background: "#0a0e1a", minHeight: "100vh", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0e1a; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        input::placeholder { color: #334155; }
        input:focus { outline: none; border-color: #1e3a5f !important; }
        .pill-btn { transition: all .15s ease; cursor: pointer; }
        .pill-btn:active { transform: scale(.95); }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #1a2744; border-radius: 2px; }
      `}</style>

      {/* ── Header ── */}
      <div style={{ background: "#0b1121", borderBottom: "1px solid #1a2744", padding: "14px 16px 0", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ color: "#00ff9d" }}><ShieldIcon /></span>
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#00ff9d", letterSpacing: "0.06em" }}>SECJOBS</div>
              <div style={{ fontSize: "9px", color: "#1e3a5f", letterSpacing: "0.15em" }}>LIVE CYBER FEED</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "11px", color: "#334155" }}>{totalJobs} jobs</span>
            <button onClick={loadJobs} disabled={loading}
              style={{ background: "transparent", border: "1px solid #1a2744", borderRadius: "8px", color: loading ? "#334155" : "#00ff9d", cursor: loading ? "not-allowed" : "pointer", padding: "7px 11px", display: "flex", alignItems: "center", gap: "5px", fontSize: "11px" }}>
              <RefreshIcon spinning={loading} />
              {loading ? "Loading" : "Reload"}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div style={{ position: "relative", marginBottom: "10px" }}>
          <span style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#334155" }}><SearchIcon /></span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search title, company, skill..."
            style={{ width: "100%", background: "#0a0e1a", border: "1px solid #1a2744", borderRadius: "10px", padding: "10px 12px 10px 36px", color: "#e2e8f0", fontSize: "13px", fontFamily: "inherit" }}
          />
        </div>

        {/* Role pills */}
        <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "10px" }}>
          {ROLES.map(r => (
            <button key={r} className="pill-btn" onClick={() => setRole(r)}
              style={{ flexShrink: 0, padding: "5px 11px", borderRadius: "20px", border: `1px solid ${roleFilter === r ? "#00ff9d" : "#1a2744"}`, background: roleFilter === r ? "#00ff9d15" : "transparent", color: roleFilter === r ? "#00ff9d" : "#475569", fontSize: "11px", fontFamily: "inherit" }}>
              {r}
            </button>
          ))}
        </div>

        {/* Level pills */}
        <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "12px" }}>
          {LEVELS.map(l => (
            <button key={l} className="pill-btn" onClick={() => setLevel(l)}
              style={{ flexShrink: 0, padding: "4px 10px", borderRadius: "20px", border: `1px solid ${levelFilter === l ? "#7c3aed" : "#1a2744"}`, background: levelFilter === l ? "#7c3aed15" : "transparent", color: levelFilter === l ? "#a78bfa" : "#475569", fontSize: "11px", fontFamily: "inherit" }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ── Status bar ── */}
      <div style={{ padding: "7px 16px", background: "#080c16", borderBottom: "1px solid #0d1525", display: "flex", alignItems: "center", gap: "10px", fontSize: "10px" }}>
        {loading
          ? <span style={{ color: "#00ff9d", animation: "pulse 1.5s infinite" }}>● LOADING FROM DB…</span>
          : <span style={{ color: "#1e3a5f" }}>● {filtered.length} results</span>
        }
        {lastScan && !loading && (
          <span style={{ color: "#1e2d4a", marginLeft: "auto" }}>
            last scan {timeAgo(lastScan)}
          </span>
        )}
      </div>

      {/* ── Job list ── */}
      <div style={{ padding: "12px 16px 40px", maxWidth: "600px", margin: "0 auto" }}>
        {error && (
          <div style={{ background: "#1a0a0a", border: "1px solid #7f1d1d", borderRadius: "10px", padding: "14px", marginBottom: "14px", fontSize: "12px", color: "#fca5a5" }}>
            <div style={{ color: "#ef4444", marginBottom: "4px" }}>⚠ Error loading jobs</div>
            {error}
            <div style={{ marginTop: "8px", color: "#7f1d1d" }}>Check your Supabase env vars in Vercel.</div>
          </div>
        )}

        {loading && jobs.length === 0 && (
          <div style={{ textAlign: "center", padding: "70px 20px" }}>
            <div style={{ fontSize: "36px", marginBottom: "14px", animation: "pulse 1.5s infinite" }}>⬡</div>
            <div style={{ color: "#1e3a5f", fontSize: "12px" }}>Loading from database…</div>
          </div>
        )}

        {!loading && filtered.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#1e3a5f", fontSize: "13px" }}>
            {jobs.length === 0
              ? "No jobs in DB yet — the scraper will run soon."
              : "No jobs match this filter."
            }
          </div>
        )}

        {filtered.map((job, i) => (
          <div key={job.id} style={{ animation: `fadeUp 0.25s ease ${i * 0.03}s both` }}>
            <JobCard
              job={job}
              isOpen={openId === job.id}
              onToggle={() => setOpenId(openId === job.id ? null : job.id)}
            />
          </div>
        ))}

        {filtered.length > 0 && (
          <div style={{ textAlign: "center", padding: "16px", color: "#1e2d4a", fontSize: "11px" }}>
            Showing {filtered.length} of {totalJobs} jobs · Auto-scans every 6 hrs
          </div>
        )}
      </div>
    </div>
  );
}
