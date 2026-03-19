import { useState, useMemo, useRef } from "react";

const NIGHTS = ["Night 1", "Night 2", "Night 3", "Night 4"];
const YEARS = ["Freshman", "Sophomore", "Junior", "Senior"];
const MAJORS = [
  "Accounting","Biology","Business Administration","Chemistry","Civil Engineering",
  "Computer Science","Economics","Education","Electrical Engineering","Finance",
  "History","International Relations","Marketing","Mathematics","Mechanical Engineering",
  "Nursing","Philosophy","Physics","Political Science","Psychology",
  "Public Health","Sociology","Statistics","Undecided","Other"
];

// Generate 80 sample candidates
function generateCandidates() {
  const firstNames = ["Alex","Jordan","Morgan","Taylor","Casey","Riley","Avery","Quinn","Skyler","Dakota","Cameron","Blake","Drew","Reese","Sage","River","Rowan","Finley","Logan","Peyton","Emma","Liam","Olivia","Noah","Ava","Ethan","Sophia","Mason","Isabella","Lucas","Mia","Jackson","Charlotte","Aiden","Amelia","James","Harper","Oliver","Evelyn","Elijah","Abigail","Benjamin","Emily","Sebastian","Elizabeth","Mateo","Sofia","Henry","Avery","Alexander"];
  const lastNames = ["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Martinez","Anderson","Taylor","Thomas","Hernandez","Moore","Martin","Jackson","Thompson","White","Lopez","Lee","Gonzalez","Harris","Clark","Lewis","Robinson","Walker","Hall","Young","Allen","King","Wright","Scott","Torres","Nguyen","Hill","Flores","Green","Adams","Nelson","Baker","Rivera","Mitchell","Carter","Roberts","Turner","Phillips","Campbell","Parker","Evans"];
  const candidates = [];
  for (let i = 0; i < 80; i++) {
    const nights = {};
    NIGHTS.forEach(n => {
      const hasScore = Math.random() > 0.3;
      nights[n] = {
        score: hasScore ? Math.floor(Math.random() * 5) + 1 : 0,
        note: hasScore && Math.random() > 0.4 ? ["Great energy and enthusiasm throughout the night.", "Asked thoughtful questions about our chapter's values.", "Showed strong leadership potential in group conversations.", "Very personable, connected well with the brothers.", "Quiet but genuine — opened up more as the night went on.", "Strong GPA, very driven academically.", "Excellent communicator, clear fit for our chapter culture."][Math.floor(Math.random()*7)] : ""
      };
    });
    candidates.push({
      id: i + 1,
      name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
      major: MAJORS[Math.floor(Math.random() * (MAJORS.length - 3))],
      year: YEARS[Math.floor(Math.random() * YEARS.length)],
      nights,
      status: ["undecided","bid","no-bid"][Math.floor(Math.random()*3)]
    });
  }
  return candidates;
}

function getAvg(candidate) {
  const scored = NIGHTS.filter(n => candidate.nights[n].score > 0);
  if (!scored.length) return null;
  return scored.reduce((s, n) => s + candidate.nights[n].score, 0) / scored.length;
}

function ScoreBar({ score, max = 5 }) {
  const pct = (score / max) * 100;
  const color = score >= 4 ? "#4ade80" : score >= 3 ? "#facc15" : score >= 2 ? "#fb923c" : "#f87171";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div style={{ flex: 1, height: "5px", background: "#1e1e1e", borderRadius: "3px", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: "3px", transition: "width 0.4s ease" }} />
      </div>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color, minWidth: "26px", textAlign: "right" }}>{score.toFixed(1)}</span>
    </div>
  );
}

function StatusBadge({ status, onClick }) {
  const map = {
    undecided: { label: "Undecided", bg: "#1e1e1e", color: "#888", border: "#333" },
    bid: { label: "✓ Bid", bg: "#0d2818", color: "#4ade80", border: "#1a4a2a" },
    "no-bid": { label: "✗ No Bid", bg: "#2a0d0d", color: "#f87171", border: "#4a1a1a" },
  };
  const s = map[status] || map.undecided;
  return (
    <button onClick={onClick} style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: "20px", padding: "3px 10px", fontSize: "11px", fontFamily: "'DM Mono', monospace", cursor: "pointer", transition: "all 0.15s" }}>
      {s.label}
    </button>
  );
}

function MajorTag({ major }) {
  const hash = major.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const hues = [200, 160, 280, 40, 320, 180, 60, 240];
  const hue = hues[hash % hues.length];
  return (
    <span style={{ background: `hsl(${hue}, 30%, 12%)`, color: `hsl(${hue}, 70%, 65%)`, border: `1px solid hsl(${hue}, 30%, 20%)`, padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
      {major}
    </span>
  );
}

const VIEWS = ["roster", "detail", "analytics"];

export default function App() {
  const [candidates, setCandidates] = useState(generateCandidates);
  const [view, setView] = useState("roster");
  const [selectedId, setSelectedId] = useState(null);
  const [activeNight, setActiveNight] = useState("Night 1");
  const [search, setSearch] = useState("");
  const [filterMajor, setFilterMajor] = useState("All");
  const [filterYear, setFilterYear] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({ name: "", major: "Finance", year: "Freshman" });
  const nextId = useRef(1000);

  const selected = candidates.find(c => c.id === selectedId);

  const filtered = useMemo(() => {
    let list = candidates.filter(c => {
      const q = search.toLowerCase();
      if (q && !c.name.toLowerCase().includes(q) && !c.major.toLowerCase().includes(q)) return false;
      if (filterMajor !== "All" && c.major !== filterMajor) return false;
      if (filterYear !== "All" && c.year !== filterYear) return false;
      if (filterStatus !== "All" && c.status !== filterStatus) return false;
      return true;
    });
    list = list.sort((a, b) => {
      let va, vb;
      if (sortBy === "name") { va = a.name; vb = b.name; }
      else if (sortBy === "major") { va = a.major; vb = b.major; }
      else if (sortBy === "score") { va = getAvg(a) ?? -1; vb = getAvg(b) ?? -1; }
      else if (sortBy === "year") { va = YEARS.indexOf(a.year); vb = YEARS.indexOf(b.year); }
      if (typeof va === "string") return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      return sortDir === "asc" ? va - vb : vb - va;
    });
    return list;
  }, [candidates, search, filterMajor, filterYear, filterStatus, sortBy, sortDir]);

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  }

  function updateCandidate(id, fn) {
    setCandidates(prev => prev.map(c => c.id === id ? fn(c) : c));
  }

  function updateNight(field, value) {
    if (!selectedId) return;
    updateCandidate(selectedId, c => ({ ...c, nights: { ...c.nights, [activeNight]: { ...c.nights[activeNight], [field]: value } } }));
  }

  function cycleStatus(id) {
    const order = ["undecided", "bid", "no-bid"];
    updateCandidate(id, c => ({ ...c, status: order[(order.indexOf(c.status) + 1) % order.length] }));
  }

  function addCandidate() {
    if (!newForm.name.trim()) return;
    const nights = {};
    NIGHTS.forEach(n => (nights[n] = { score: 0, note: "" }));
    const nc = { id: nextId.current++, name: newForm.name.trim(), major: newForm.major, year: newForm.year, nights, status: "undecided" };
    setCandidates(p => [...p, nc]);
    setSelectedId(nc.id);
    setView("detail");
    setShowAdd(false);
    setNewForm({ name: "", major: "Finance", year: "Freshman" });
  }

  // Analytics
  const analytics = useMemo(() => {
    const scored = candidates.filter(c => getAvg(c) !== null);
    const overallAvg = scored.length ? scored.reduce((s, c) => s + getAvg(c), 0) / scored.length : 0;
    const byMajor = {};
    candidates.forEach(c => {
      const avg = getAvg(c);
      if (avg === null) return;
      if (!byMajor[c.major]) byMajor[c.major] = [];
      byMajor[c.major].push(avg);
    });
    const majorAvgs = Object.entries(byMajor).map(([major, scores]) => ({ major, avg: scores.reduce((a,b)=>a+b,0)/scores.length, count: scores.length })).sort((a,b)=>b.avg-a.avg);
    const byNight = NIGHTS.map(n => {
      const sc = candidates.filter(c => c.nights[n].score > 0);
      return { night: n, avg: sc.length ? sc.reduce((s,c)=>s+c.nights[n].score,0)/sc.length : 0, count: sc.length };
    });
    const statusCounts = { bid: 0, "no-bid": 0, undecided: 0 };
    candidates.forEach(c => statusCounts[c.status]++);
    const top10 = [...scored].sort((a,b)=>getAvg(b)-getAvg(a)).slice(0,10);
    return { overallAvg, majorAvgs, byNight, statusCounts, top10, scoredCount: scored.length };
  }, [candidates]);

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <span style={{ color: "#333", marginLeft: "4px" }}>⇅</span>;
    return <span style={{ color: "#C9A84C", marginLeft: "4px" }}>{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#080808", color: "#e2ddd5", fontFamily: "'Spectral', Georgia, serif", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }
        input, select, textarea, button { font-family: inherit; }
        input:focus, select:focus, textarea:focus { outline: none; }
        .row-hover:hover { background: #111 !important; }
        .nav-btn { transition: all 0.15s; }
        .nav-btn:hover { color: #e2ddd5 !important; }
      `}</style>

      {/* Top nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", borderBottom: "1px solid #161616", height: "52px", flexShrink: 0, background: "#080808" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", letterSpacing: "0.1em", color: "#C9A84C", textTransform: "uppercase" }}>Rush ATS</div>
          <div style={{ width: "1px", height: "16px", background: "#222" }} />
          {VIEWS.map(v => (
            <button key={v} className="nav-btn" onClick={() => setView(v)} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: view === v ? "#e2ddd5" : "#444", borderBottom: view === v ? "1px solid #C9A84C" : "1px solid transparent", paddingBottom: "2px", transition: "all 0.15s" }}>
              {v === "roster" ? "Roster" : v === "detail" ? "Candidate" : "Analytics"}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#444" }}>{candidates.length} candidates</span>
          <button onClick={() => setShowAdd(true)} style={{ background: "#C9A84C", border: "none", borderRadius: "5px", padding: "6px 14px", color: "#080808", fontFamily: "'DM Mono', monospace", fontSize: "11px", fontWeight: 500, cursor: "pointer", letterSpacing: "0.05em" }}>
            + Add
          </button>
        </div>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#111", border: "1px solid #222", borderRadius: "12px", padding: "28px", width: "360px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ fontSize: "18px", fontWeight: 300, marginBottom: "4px" }}>Add Candidate</div>
            <input placeholder="Full name *" value={newForm.name} onChange={e => setNewForm(f => ({ ...f, name: e.target.value }))}
              style={{ background: "#161616", border: "1px solid #2a2a2a", borderRadius: "6px", padding: "9px 12px", color: "#e2ddd5", fontFamily: "'DM Mono', monospace", fontSize: "12px" }} />
            <select value={newForm.major} onChange={e => setNewForm(f => ({ ...f, major: e.target.value }))}
              style={{ background: "#161616", border: "1px solid #2a2a2a", borderRadius: "6px", padding: "9px 12px", color: "#e2ddd5", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
              {MAJORS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={newForm.year} onChange={e => setNewForm(f => ({ ...f, year: e.target.value }))}
              style={{ background: "#161616", border: "1px solid #2a2a2a", borderRadius: "6px", padding: "9px 12px", color: "#e2ddd5", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
              {YEARS.map(y => <option key={y}>{y}</option>)}
            </select>
            <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
              <button onClick={addCandidate} style={{ flex: 1, background: "#C9A84C", border: "none", borderRadius: "6px", padding: "10px", color: "#080808", fontFamily: "'DM Mono', monospace", fontSize: "12px", fontWeight: 500, cursor: "pointer" }}>Add Candidate</button>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, background: "none", border: "1px solid #2a2a2a", borderRadius: "6px", padding: "10px", color: "#666", fontFamily: "'DM Mono', monospace", fontSize: "12px", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ROSTER VIEW */}
      {view === "roster" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Filters */}
          <div style={{ padding: "12px 28px", borderBottom: "1px solid #161616", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", background: "#0b0b0b", flexShrink: 0 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or major…"
              style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: "6px", padding: "7px 12px", color: "#e2ddd5", fontFamily: "'DM Mono', monospace", fontSize: "12px", width: "220px" }} />
            <select value={filterMajor} onChange={e => setFilterMajor(e.target.value)}
              style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: "6px", padding: "7px 10px", color: filterMajor !== "All" ? "#C9A84C" : "#666", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>
              <option value="All">All Majors</option>
              {MAJORS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={filterYear} onChange={e => setFilterYear(e.target.value)}
              style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: "6px", padding: "7px 10px", color: filterYear !== "All" ? "#C9A84C" : "#666", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>
              <option value="All">All Years</option>
              {YEARS.map(y => <option key={y}>{y}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: "6px", padding: "7px 10px", color: filterStatus !== "All" ? "#C9A84C" : "#666", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>
              <option value="All">All Statuses</option>
              <option value="bid">Bid</option>
              <option value="no-bid">No Bid</option>
              <option value="undecided">Undecided</option>
            </select>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#444", marginLeft: "auto" }}>{filtered.length} shown</span>
          </div>

          {/* Table */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead style={{ position: "sticky", top: 0, background: "#0b0b0b", zIndex: 10 }}>
                <tr>
                  {[["name","Name"], ["major","Major"], ["year","Year"], ["score","Avg Score"]].map(([col, label]) => (
                    <th key={col} onClick={() => toggleSort(col)} style={{ padding: "10px 16px", textAlign: "left", fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: sortBy === col ? "#C9A84C" : "#444", borderBottom: "1px solid #161616", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}>
                      {label}<SortIcon col={col} />
                    </th>
                  ))}
                  <th style={{ padding: "10px 16px", textAlign: "left", fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", borderBottom: "1px solid #161616" }}>Night Scores</th>
                  <th style={{ padding: "10px 16px", textAlign: "left", fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", borderBottom: "1px solid #161616" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => {
                  const avg = getAvg(c);
                  return (
                    <tr key={c.id} className="row-hover" onClick={() => { setSelectedId(c.id); setView("detail"); }}
                      style={{ borderBottom: "1px solid #111", cursor: "pointer", transition: "background 0.1s" }}>
                      <td style={{ padding: "11px 16px", fontSize: "14px", fontWeight: 400, whiteSpace: "nowrap" }}>{c.name}</td>
                      <td style={{ padding: "11px 16px" }}><MajorTag major={c.major} /></td>
                      <td style={{ padding: "11px 16px", fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#555" }}>{c.year}</td>
                      <td style={{ padding: "11px 16px", minWidth: "130px" }}>
                        {avg !== null ? <ScoreBar score={avg} /> : <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#333" }}>—</span>}
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <div style={{ display: "flex", gap: "5px" }}>
                          {NIGHTS.map(n => {
                            const s = c.nights[n].score;
                            const color = s >= 4 ? "#4ade80" : s >= 3 ? "#facc15" : s >= 2 ? "#fb923c" : s >= 1 ? "#f87171" : "#222";
                            return <div key={n} title={`${n}: ${s || "—"}`} style={{ width: "10px", height: "10px", borderRadius: "2px", background: color, flexShrink: 0 }} />;
                          })}
                        </div>
                      </td>
                      <td style={{ padding: "11px 16px" }} onClick={e => e.stopPropagation()}>
                        <StatusBadge status={c.status} onClick={() => cycleStatus(c.id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px", fontFamily: "'DM Mono', monospace", fontSize: "13px", color: "#333" }}>No candidates match your filters</div>
            )}
          </div>
        </div>
      )}

      {/* DETAIL VIEW */}
      {view === "detail" && (
        <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
          {/* Mini list */}
          <div style={{ width: "240px", borderRight: "1px solid #161616", overflowY: "auto", flexShrink: 0 }}>
            {filtered.map(c => {
              const avg = getAvg(c);
              const isSel = c.id === selectedId;
              return (
                <div key={c.id} onClick={() => setSelectedId(c.id)}
                  style={{ padding: "10px 14px", borderBottom: "1px solid #111", cursor: "pointer", background: isSel ? "#111" : "transparent", borderLeft: isSel ? "2px solid #C9A84C" : "2px solid transparent", transition: "all 0.1s" }}>
                  <div style={{ fontSize: "13px", fontWeight: isSel ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "3px", alignItems: "center" }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", color: "#555" }}>{c.major.length > 16 ? c.major.slice(0,16)+"…" : c.major}</span>
                    {avg !== null && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: avg >= 4 ? "#4ade80" : avg >= 3 ? "#facc15" : "#fb923c" }}>{avg.toFixed(1)}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail panel */}
          {selected ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {/* Header */}
              <div style={{ padding: "20px 28px 16px", borderBottom: "1px solid #161616", flexShrink: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h2 style={{ fontSize: "24px", fontWeight: 300, letterSpacing: "-0.02em" }}>{selected.name}</h2>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", marginTop: "6px" }}>
                      <MajorTag major={selected.major} />
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#555" }}>{selected.year}</span>
                      {getAvg(selected) !== null && (
                        <>
                          <span style={{ color: "#2a2a2a" }}>·</span>
                          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#C9A84C" }}>Avg: {getAvg(selected).toFixed(2)} / 5</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <StatusBadge status={selected.status} onClick={() => cycleStatus(selected.id)} />
                    <button onClick={() => { setCandidates(p => p.filter(c => c.id !== selected.id)); setSelectedId(filtered.find(c=>c.id!==selected.id)?.id ?? null); }}
                      style={{ background: "none", border: "1px solid #1e1e1e", borderRadius: "5px", padding: "5px 10px", color: "#444", fontFamily: "'DM Mono', monospace", fontSize: "10px", cursor: "pointer" }}
                      onMouseEnter={e => { e.target.style.color = "#f87171"; e.target.style.borderColor = "#4a1a1a"; }}
                      onMouseLeave={e => { e.target.style.color = "#444"; e.target.style.borderColor = "#1e1e1e"; }}>
                      Remove
                    </button>
                  </div>
                </div>

                {/* Night tabs */}
                <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                  {NIGHTS.map(n => {
                    const s = selected.nights[n].score;
                    const isActive = activeNight === n;
                    const color = s >= 4 ? "#4ade80" : s >= 3 ? "#facc15" : s >= 2 ? "#fb923c" : s >= 1 ? "#f87171" : null;
                    return (
                      <button key={n} onClick={() => setActiveNight(n)}
                        style={{ background: isActive ? "#161616" : "transparent", border: `1px solid ${isActive ? "#C9A84C" : "#1e1e1e"}`, borderRadius: "7px", padding: "8px 16px", cursor: "pointer", color: isActive ? "#e2ddd5" : "#555", fontFamily: "'DM Mono', monospace", fontSize: "11px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", transition: "all 0.15s" }}>
                        <span style={{ letterSpacing: "0.08em" }}>{n}</span>
                        <span style={{ fontSize: "16px", color: color || "#2a2a2a" }}>{"★".repeat(s)}{"☆".repeat(5 - s)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Night scoring + notes */}
              <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignContent: "start" }}>
                {/* Score input */}
                <div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#444", marginBottom: "12px" }}>{activeNight} · Rating</div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[1,2,3,4,5].map(s => {
                      const cur = selected.nights[activeNight].score;
                      const filled = s <= cur;
                      return (
                        <button key={s} onClick={() => updateNight("score", s === cur ? 0 : s)}
                          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "32px", color: filled ? "#C9A84C" : "#252525", padding: "0", lineHeight: 1, transition: "color 0.15s, transform 0.1s" }}
                          onMouseEnter={e => e.target.style.transform = "scale(1.15)"}
                          onMouseLeave={e => e.target.style.transform = "scale(1)"}>
                          ★
                        </button>
                      );
                    })}
                  </div>
                  {selected.nights[activeNight].score > 0 && (
                    <div style={{ marginTop: "8px", fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#C9A84C" }}>
                      {["","Poor","Below Avg","Average","Good","Excellent"][selected.nights[activeNight].score]}
                    </div>
                  )}
                </div>

                {/* Score overview */}
                <div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#444", marginBottom: "12px" }}>All Nights Overview</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {NIGHTS.map(n => {
                      const s = selected.nights[n].score;
                      return (
                        <div key={n} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#444", width: "52px" }}>{n}</span>
                          {s > 0 ? <ScoreBar score={s} /> : <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#2a2a2a" }}>not scored</span>}
                        </div>
                      );
                    })}
                    {getAvg(selected) !== null && (
                      <div style={{ borderTop: "1px solid #1e1e1e", paddingTop: "8px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#C9A84C", width: "52px" }}>Avg</span>
                        <ScoreBar score={getAvg(selected)} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#444", marginBottom: "10px" }}>{activeNight} · Notes</div>
                  <textarea
                    value={selected.nights[activeNight].note}
                    onChange={e => updateNight("note", e.target.value)}
                    placeholder={`Notes about ${selected.name.split(" ")[0]} from ${activeNight}…`}
                    style={{ width: "100%", minHeight: "120px", background: "#0e0e0e", border: "1px solid #1e1e1e", borderRadius: "8px", padding: "14px 16px", color: "#e2ddd5", fontFamily: "'Spectral', Georgia, serif", fontSize: "15px", lineHeight: 1.7, resize: "vertical", transition: "border-color 0.2s" }}
                    onFocus={e => e.target.style.borderColor = "#C9A84C"}
                    onBlur={e => e.target.style.borderColor = "#1e1e1e"}
                  />
                </div>

                {/* All notes summary */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#444", marginBottom: "12px" }}>Notes Across All Nights</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    {NIGHTS.map(n => {
                      const nd = selected.nights[n];
                      const color = nd.score >= 4 ? "#4ade80" : nd.score >= 3 ? "#facc15" : nd.score >= 2 ? "#fb923c" : nd.score >= 1 ? "#f87171" : "#333";
                      return (
                        <div key={n} style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "8px", padding: "14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#555", textTransform: "uppercase", letterSpacing: "0.1em" }}>{n}</span>
                            {nd.score > 0 && <span style={{ color, fontSize: "12px" }}>{"★".repeat(nd.score)}</span>}
                          </div>
                          <div style={{ fontSize: "13px", color: nd.note ? "#999" : "#333", lineHeight: 1.6, fontStyle: nd.note ? "italic" : "normal" }}>
                            {nd.note || "No notes yet"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#2a2a2a", fontFamily: "'DM Mono', monospace", fontSize: "13px" }}>
              Select a candidate from the list
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS VIEW */}
      {view === "analytics" && (
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
          <div style={{ maxWidth: "960px", margin: "0 auto" }}>
            <h2 style={{ fontSize: "26px", fontWeight: 300, marginBottom: "24px", letterSpacing: "-0.02em" }}>Recruitment <em style={{ color: "#C9A84C" }}>Analytics</em></h2>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "28px" }}>
              {[
                { label: "Total Candidates", value: candidates.length },
                { label: "Overall Avg Score", value: analytics.overallAvg > 0 ? analytics.overallAvg.toFixed(2) : "—" },
                { label: "Bids Extended", value: analytics.statusCounts.bid },
                { label: "Scored", value: `${analytics.scoredCount} / ${candidates.length}` },
              ].map(({ label, value }) => (
                <div key={label} style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "10px", padding: "18px 20px" }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", marginBottom: "8px" }}>{label}</div>
                  <div style={{ fontSize: "28px", fontWeight: 300, color: "#C9A84C", letterSpacing: "-0.02em" }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Status breakdown */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
              <div style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "10px", padding: "20px" }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", marginBottom: "16px" }}>Decision Status</div>
                {[["bid","Bid","#4ade80"], ["undecided","Undecided","#facc15"], ["no-bid","No Bid","#f87171"]].map(([key, label, color]) => {
                  const count = analytics.statusCounts[key];
                  const pct = candidates.length ? (count / candidates.length) * 100 : 0;
                  return (
                    <div key={key} style={{ marginBottom: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#888" }}>{label}</span>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color }}>{count}</span>
                      </div>
                      <div style={{ height: "5px", background: "#1a1a1a", borderRadius: "3px" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: "3px", transition: "width 0.5s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Night averages */}
              <div style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "10px", padding: "20px" }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", marginBottom: "16px" }}>Average Score by Night</div>
                {analytics.byNight.map(({ night, avg, count }) => (
                  <div key={night} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#888" }}>{night}</span>
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", color: "#C9A84C" }}>{avg > 0 ? `${avg.toFixed(2)} (${count})` : "—"}</span>
                    </div>
                    {avg > 0 && <ScoreBar score={avg} />}
                  </div>
                ))}
              </div>
            </div>

            {/* Top 10 */}
            <div style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "10px", padding: "20px", marginBottom: "28px" }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", marginBottom: "16px" }}>Top 10 Candidates</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {analytics.top10.map((c, i) => {
                  const avg = getAvg(c);
                  return (
                    <div key={c.id} onClick={() => { setSelectedId(c.id); setView("detail"); }} style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", padding: "8px 10px", borderRadius: "6px", transition: "background 0.1s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#141414"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#333", width: "18px", textAlign: "right" }}>{i+1}</span>
                      <span style={{ flex: 1, fontSize: "14px" }}>{c.name}</span>
                      <MajorTag major={c.major} />
                      <StatusBadge status={c.status} onClick={e => { e.stopPropagation(); cycleStatus(c.id); }} />
                      <div style={{ width: "140px" }}><ScoreBar score={avg} /></div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scores by major */}
            <div style={{ background: "#0e0e0e", border: "1px solid #161616", borderRadius: "10px", padding: "20px" }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#444", marginBottom: "16px" }}>Average Score by Major</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {analytics.majorAvgs.map(({ major, avg, count }) => (
                  <div key={major} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "160px", flexShrink: 0 }}><MajorTag major={major} /></div>
                    <div style={{ flex: 1 }}><ScoreBar score={avg} /></div>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "#444", width: "40px", textAlign: "right" }}>{count}p</span>
                  </div>
                ))}
                {analytics.majorAvgs.length === 0 && <div style={{ color: "#333", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>No scored candidates yet</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
