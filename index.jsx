import { useState, useEffect, useRef } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, Legend, AreaChart, Area,
  PieChart, Pie
} from "recharts";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  bg:        "#08090d",
  surface:   "#0e1018",
  elevated:  "#13161f",
  border:    "#1e2230",
  borderHi:  "#2a3045",
  text:      "#e2e8f8",
  muted:     "#5a6480",
  accent:    "#00d4ff",
  accentDim: "#004f60",
  green:     "#00ff88",
  greenDim:  "#003d20",
  amber:     "#ffb520",
  amberDim:  "#3d2a00",
  red:       "#ff3b5c",
  redDim:    "#3d0010",
  purple:    "#a855f7",
  purpleDim: "#2d1060",
  conf:      "#00d4ff",
  integ:     "#00ff88",
  avail:     "#ffb520",
};

// ─── SAMPLE DATA ──────────────────────────────────────────────────────────────
const ASSETS = [
  { id:1, name:"Auth Service",        unit:"Platform",    owner:"J. Marsh",   c:82, i:78, a:91, lastAssessed:"2025-03-01", status:"Active", controls:14, controlsPassed:13 },
  { id:2, name:"Customer DB",         unit:"Data",        owner:"A. Chen",    c:61, i:74, a:55, lastAssessed:"2025-02-18", status:"Active", controls:18, controlsPassed:11 },
  { id:3, name:"Payment Gateway",     unit:"Finance",     owner:"R. Okafor",  c:43, i:50, a:68, lastAssessed:"2025-02-25", status:"Active", controls:22, controlsPassed:10 },
  { id:4, name:"API Gateway",         unit:"Platform",    owner:"S. Patel",   c:76, i:82, a:79, lastAssessed:"2025-03-03", status:"Active", controls:12, controlsPassed:10 },
  { id:5, name:"File Storage",        unit:"Infra",       owner:"L. Torres",  c:29, i:65, a:88, lastAssessed:"2025-02-10", status:"Review", controls:16, controlsPassed:7  },
  { id:6, name:"Internal Wiki",       unit:"Ops",         owner:"M. Yip",     c:88, i:90, a:72, lastAssessed:"2025-03-05", status:"Active", controls:10, controlsPassed:9  },
  { id:7, name:"SIEM Platform",       unit:"Security",    owner:"D. Kovacs",  c:93, i:88, a:84, lastAssessed:"2025-03-06", status:"Active", controls:20, controlsPassed:19 },
  { id:8, name:"Legacy ERP",          unit:"Finance",     owner:"C. Nguyen",  c:22, i:38, a:45, lastAssessed:"2025-01-15", status:"Critical",controls:30, controlsPassed:9 },
  { id:9, name:"Dev Environment",     unit:"Engineering", owner:"T. Blake",   c:55, i:60, a:70, lastAssessed:"2025-02-28", status:"Active", controls:8,  controlsPassed:5  },
  { id:10,name:"Email Server",        unit:"Ops",         owner:"P. Russo",   c:67, i:71, a:63, lastAssessed:"2025-03-02", status:"Active", controls:14, controlsPassed:10 },
];

const TREND_DATA = [
  { month:"Oct",  conf:58, integ:62, avail:70 },
  { month:"Nov",  conf:61, integ:65, avail:68 },
  { month:"Dec",  conf:55, integ:60, avail:65 },
  { month:"Jan",  conf:63, integ:67, avail:72 },
  { month:"Feb",  conf:68, integ:71, avail:75 },
  { month:"Mar",  conf:66, integ:73, avail:74 },
];

const DEPT_DATA = [
  { dept:"Security",   score:88 },
  { dept:"Platform",   score:78 },
  { dept:"Ops",        score:74 },
  { dept:"Data",       score:63 },
  { dept:"Engineering",score:62 },
  { dept:"Finance",    score:47 },
  { dept:"Infra",      score:61 },
];

const QUESTIONS = [
  { id:1, cat:"Confidentiality", q:"Is sensitive data encrypted at rest (AES-256 or equivalent)?", weight:0.2 },
  { id:2, cat:"Confidentiality", q:"Are access controls role-based (RBAC)?", weight:0.2 },
  { id:3, cat:"Confidentiality", q:"Is data masked in non-production environments?", weight:0.15 },
  { id:4, cat:"Confidentiality", q:"Are DLP tools deployed and actively monitored?", weight:0.15 },
  { id:5, cat:"Confidentiality", q:"Is data classification enforced?", weight:0.15 },
  { id:6, cat:"Confidentiality", q:"Are third-party data sharing agreements reviewed annually?", weight:0.15 },
  { id:7, cat:"Integrity",       q:"Are logs immutable and tamper-evident?", weight:0.25 },
  { id:8, cat:"Integrity",       q:"Is data validation enforced at all input points?", weight:0.2  },
  { id:9, cat:"Integrity",       q:"Are checksums or hashes used for data integrity checks?", weight:0.2  },
  { id:10,cat:"Integrity",       q:"Is change management enforced with approval workflows?", weight:0.2  },
  { id:11,cat:"Integrity",       q:"Are database backups verified for integrity?", weight:0.15 },
  { id:12,cat:"Availability",    q:"Are backups automated and tested regularly?", weight:0.25 },
  { id:13,cat:"Availability",    q:"Is failover infrastructure implemented?", weight:0.25 },
  { id:14,cat:"Availability",    q:"Is uptime SLA >= 99.9%?", weight:0.2  },
  { id:15,cat:"Availability",    q:"Are DDoS protections in place?", weight:0.15 },
  { id:16,cat:"Availability",    q:"Is there a tested DR/BCP plan?", weight:0.15 },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function ciaScore(c, i, a) { return Math.round(c * 0.4 + i * 0.3 + a * 0.3); }
function riskLevel(score) {
  if (score >= 76) return { label:"Low",      color:C.green,  bg:C.greenDim };
  if (score >= 51) return { label:"Medium",   color:C.amber,  bg:C.amberDim };
  if (score >= 26) return { label:"High",     color:"#ff7a00",bg:"#3d1800"  };
  return               { label:"Critical",  color:C.red,    bg:C.redDim   };
}
function fmt(n) { return n.toString().padStart(2,"0"); }

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────
function Badge({ score, size = "sm" }) {
  const r = riskLevel(score);
  const pad = size === "lg" ? "6px 14px" : "3px 8px";
  const fs  = size === "lg" ? 13 : 11;
  return (
    <span style={{
      background: r.bg, color: r.color, border: `1px solid ${r.color}40`,
      borderRadius: 4, padding: pad, fontSize: fs, fontFamily:"'JetBrains Mono',monospace",
      fontWeight:700, letterSpacing:"0.05em", textTransform:"uppercase",
    }}>{r.label}</span>
  );
}

function ScoreBar({ value, color, label }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
      <span style={{ color:C.muted, fontSize:11, width:24, fontFamily:"mono" }}>{label}</span>
      <div style={{ flex:1, background:C.border, borderRadius:2, height:6, overflow:"hidden" }}>
        <div style={{ width:`${value}%`, background:color, height:"100%", borderRadius:2,
          boxShadow:`0 0 8px ${color}80`, transition:"width 0.8s cubic-bezier(.4,0,.2,1)" }} />
      </div>
      <span style={{ color, fontSize:11, width:28, textAlign:"right", fontFamily:"'JetBrains Mono',monospace" }}>{value}</span>
    </div>
  );
}

function StatCard({ label, value, sub, color = C.accent, icon }) {
  return (
    <div style={{
      background:C.surface, border:`1px solid ${C.border}`, borderRadius:8,
      padding:"20px 22px", flex:1, minWidth:140, position:"relative", overflow:"hidden",
    }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:color, opacity:0.8 }} />
      <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:32, fontWeight:900, color, fontFamily:"'JetBrains Mono',monospace", lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:12, color:C.muted, marginTop:6 }}>{sub}</div>}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
      <div style={{ width:3, height:18, background:C.accent, borderRadius:2 }} />
      <span style={{ fontSize:13, fontWeight:700, color:C.text, textTransform:"uppercase", letterSpacing:"0.1em" }}>{children}</span>
    </div>
  );
}

// ─── HEATMAP ──────────────────────────────────────────────────────────────────
function Heatmap({ assets }) {
  const units = [...new Set(assets.map(a => a.unit))];
  const dims  = ["Confidentiality","Integrity","Availability"];
  function getScore(unit, dim) {
    const items = assets.filter(a => a.unit === unit);
    if (!items.length) return 0;
    const key = { Confidentiality:"c", Integrity:"i", Availability:"a" }[dim];
    return Math.round(items.reduce((s,a) => s + a[key], 0) / items.length);
  }
  function cellColor(v) {
    if (v >= 76) return C.green;
    if (v >= 51) return C.amber;
    if (v >= 26) return "#ff7a00";
    return C.red;
  }
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ borderCollapse:"collapse", width:"100%", fontSize:12 }}>
        <thead>
          <tr>
            <th style={{ padding:"8px 12px", textAlign:"left", color:C.muted, fontWeight:500 }}>Dept</th>
            {dims.map(d => (
              <th key={d} style={{ padding:"8px 12px", color:C.muted, fontWeight:500, textAlign:"center" }}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {units.map(u => (
            <tr key={u}>
              <td style={{ padding:"8px 12px", color:C.text, fontWeight:600 }}>{u}</td>
              {dims.map(d => {
                const v = getScore(u, d);
                const col = cellColor(v);
                return (
                  <td key={d} style={{ padding:"6px 12px", textAlign:"center" }}>
                    <div style={{
                      background:`${col}18`, border:`1px solid ${col}40`, borderRadius:6,
                      padding:"8px 0", color:col, fontFamily:"'JetBrains Mono',monospace",
                      fontWeight:700, fontSize:14,
                    }}>{v}</div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── RADAR CHART ──────────────────────────────────────────────────────────────
function AssetRadar({ asset }) {
  const data = [
    { subject:"Confidentiality", value:asset.c, fullMark:100 },
    { subject:"Integrity",       value:asset.i, fullMark:100 },
    { subject:"Availability",    value:asset.a, fullMark:100 },
  ];
  return (
    <ResponsiveContainer width="100%" height={180}>
      <RadarChart data={data}>
        <PolarGrid stroke={C.border} />
        <PolarAngleAxis dataKey="subject" tick={{ fill:C.muted, fontSize:10 }} />
        <PolarRadiusAxis angle={30} domain={[0,100]} tick={{ fill:C.muted, fontSize:9 }} />
        <Radar name="CIA" dataKey="value" stroke={C.accent} fill={C.accent} fillOpacity={0.12} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

// ─── QUESTIONNAIRE ────────────────────────────────────────────────────────────
function QuestionnaireView() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0].name);

  const OPTS = [
    { label:"Yes – Fully implemented", value:100 },
    { label:"Partial – In progress",   value:50  },
    { label:"No – Not implemented",    value:0   },
    { label:"N/A",                     value:null },
  ];

  function calcScores() {
    const cats = { Confidentiality:[], Integrity:[], Availability:[] };
    QUESTIONS.forEach(q => {
      const a = answers[q.id];
      if (a !== undefined && a !== null) cats[q.cat].push({ val:a, w:q.weight });
    });
    function catScore(items) {
      if (!items.length) return 0;
      const total = items.reduce((s, x) => s + x.w, 0);
      const weighted = items.reduce((s, x) => s + x.val * x.w, 0);
      return total ? Math.round(weighted / total) : 0;
    }
    const c = catScore(cats.Confidentiality);
    const i = catScore(cats.Integrity);
    const a = catScore(cats.Availability);
    return { c, i, a, overall: ciaScore(c,i,a) };
  }

  const cats = ["Confidentiality","Integrity","Availability"];
  const catColors = { Confidentiality:C.conf, Integrity:C.integ, Availability:C.avail };
  const progress = Object.keys(answers).length;
  const total = QUESTIONS.filter(q => answers[q.id] !== null).length || QUESTIONS.length;
  const scores = calcScores();

  if (submitted) {
    return (
      <div style={{ padding:32, maxWidth:700, margin:"0 auto" }}>
        <div style={{ background:C.surface, border:`1px solid ${C.green}40`, borderRadius:12, padding:32, textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>✓</div>
          <div style={{ fontSize:20, color:C.green, fontWeight:700, marginBottom:8 }}>Assessment Submitted</div>
          <div style={{ color:C.muted, marginBottom:24 }}>Results for <strong style={{color:C.text}}>{selectedAsset}</strong></div>
          <div style={{ display:"flex", gap:16, justifyContent:"center", marginBottom:24 }}>
            {[["Confidentiality",scores.c,C.conf],["Integrity",scores.i,C.integ],["Availability",scores.a,C.avail]].map(([l,v,col])=>(
              <div key={l} style={{ background:C.elevated, border:`1px solid ${C.border}`, borderRadius:8, padding:"16px 24px" }}>
                <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>{l}</div>
                <div style={{ fontSize:28, fontWeight:900, color:col, fontFamily:"mono" }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize:40, fontWeight:900, color:C.accent, fontFamily:"mono", marginBottom:8 }}>{scores.overall}</div>
          <Badge score={scores.overall} size="lg" />
          <div style={{ marginTop:24 }}>
            <button onClick={() => { setSubmitted(false); setAnswers({}); }}
              style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.text,
                padding:"10px 24px", borderRadius:6, cursor:"pointer", fontSize:13 }}>
              New Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding:"24px 32px", maxWidth:800, margin:"0 auto" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 }}>
        <div>
          <SectionTitle>Security Assessment</SectionTitle>
          <div style={{ color:C.muted, fontSize:13 }}>CIA Triad questionnaire for asset risk scoring</div>
        </div>
        <select value={selectedAsset} onChange={e=>setSelectedAsset(e.target.value)}
          style={{ background:C.elevated, border:`1px solid ${C.border}`, color:C.text,
            padding:"8px 12px", borderRadius:6, fontSize:13, outline:"none" }}>
          {ASSETS.map(a=><option key={a.id}>{a.name}</option>)}
        </select>
      </div>

      {/* Progress */}
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"12px 16px", marginBottom:24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
          <span style={{ fontSize:12, color:C.muted }}>{progress} of {QUESTIONS.length} answered</span>
          <span style={{ fontSize:12, color:C.accent, fontFamily:"mono" }}>{Math.round(progress/QUESTIONS.length*100)}%</span>
        </div>
        <div style={{ background:C.border, borderRadius:2, height:4 }}>
          <div style={{ width:`${progress/QUESTIONS.length*100}%`, background:C.accent, height:"100%", borderRadius:2, transition:"width 0.3s" }} />
        </div>
      </div>

      {cats.map(cat => (
        <div key={cat} style={{ marginBottom:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:catColors[cat] }} />
            <span style={{ fontSize:13, fontWeight:700, color:catColors[cat], textTransform:"uppercase", letterSpacing:"0.08em" }}>{cat}</span>
          </div>
          {QUESTIONS.filter(q=>q.cat===cat).map((q,qi) => (
            <div key={q.id} style={{ background:C.surface, border:`1px solid ${answers[q.id]!==undefined?catColors[cat]+"30":C.border}`,
              borderRadius:8, padding:"14px 16px", marginBottom:8, transition:"border-color 0.2s" }}>
              <div style={{ color:C.text, fontSize:13, marginBottom:10, lineHeight:1.5 }}>
                <span style={{ color:C.muted, fontFamily:"mono", fontSize:11 }}>Q{qi+1}. </span>{q.q}
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                {OPTS.map(opt => (
                  <button key={opt.label} onClick={()=>setAnswers(p=>({...p,[q.id]:opt.value}))}
                    style={{
                      padding:"6px 12px", borderRadius:5, fontSize:12, cursor:"pointer",
                      border:`1px solid ${answers[q.id]===opt.value?catColors[cat]:C.border}`,
                      background:answers[q.id]===opt.value?`${catColors[cat]}18`:C.elevated,
                      color:answers[q.id]===opt.value?catColors[cat]:C.muted,
                      transition:"all 0.15s",
                    }}>{opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      <button onClick={()=>setSubmitted(true)}
        disabled={progress < 8}
        style={{
          background: progress >= 8 ? C.accent : C.border,
          color: progress >= 8 ? C.bg : C.muted,
          border:"none", padding:"12px 32px", borderRadius:7, cursor: progress>=8?"pointer":"not-allowed",
          fontSize:14, fontWeight:700, width:"100%", transition:"all 0.2s",
        }}>
        Submit Assessment {progress < 8 && `(${8-progress} more required)`}
      </button>
    </div>
  );
}

// ─── ASSET DETAIL ─────────────────────────────────────────────────────────────
function AssetDetail({ asset, onClose }) {
  const score = ciaScore(asset.c, asset.i, asset.a);
  const r = riskLevel(score);
  return (
    <div style={{ position:"fixed", inset:0, background:"#000000cc", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}
      onClick={onClose}>
      <div style={{ background:C.surface, border:`1px solid ${C.borderHi}`, borderRadius:12, padding:32, maxWidth:540, width:"100%", position:"relative" }}
        onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{ position:"absolute", top:16, right:16, background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:18 }}>✕</button>
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:20, fontWeight:800, color:C.text, marginBottom:4 }}>{asset.name}</div>
          <div style={{ fontSize:13, color:C.muted }}>{asset.unit} · {asset.owner}</div>
        </div>
        <div style={{ display:"flex", gap:12, marginBottom:20 }}>
          <div style={{ flex:1, background:C.elevated, borderRadius:8, padding:"12px 16px" }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>CIA Score</div>
            <div style={{ fontSize:32, fontWeight:900, color:r.color, fontFamily:"mono" }}>{score}</div>
          </div>
          <div style={{ flex:1, background:C.elevated, borderRadius:8, padding:"12px 16px" }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>Risk Level</div>
            <Badge score={score} size="lg" />
          </div>
          <div style={{ flex:1, background:C.elevated, borderRadius:8, padding:"12px 16px" }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>Controls</div>
            <div style={{ fontSize:22, fontWeight:800, color:C.text, fontFamily:"mono" }}>{asset.controlsPassed}/{asset.controls}</div>
          </div>
        </div>
        <div style={{ marginBottom:20 }}>
          <ScoreBar value={asset.c} color={C.conf}  label="C" />
          <ScoreBar value={asset.i} color={C.integ} label="I" />
          <ScoreBar value={asset.a} color={C.avail} label="A" />
        </div>
        <AssetRadar asset={asset} />
        <div style={{ marginTop:12, display:"flex", gap:8 }}>
          <div style={{ background:C.elevated, borderRadius:6, padding:"8px 12px", flex:1 }}>
            <div style={{ fontSize:10, color:C.muted }}>Last Assessed</div>
            <div style={{ fontSize:12, color:C.text, fontFamily:"mono" }}>{asset.lastAssessed}</div>
          </div>
          <div style={{ background:C.elevated, borderRadius:6, padding:"8px 12px", flex:1 }}>
            <div style={{ fontSize:10, color:C.muted }}>Status</div>
            <div style={{ fontSize:12, color: asset.status==="Critical"?C.red:asset.status==="Review"?C.amber:C.green }}>{asset.status}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ASSET INVENTORY ──────────────────────────────────────────────────────────
function AssetInventory() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [detail, setDetail] = useState(null);
  const [sort, setSort]     = useState({ key:"score", dir:-1 });

  const scored = ASSETS.map(a => ({ ...a, score: ciaScore(a.c,a.i,a.a) }));
  const filters = ["All","Critical","High","Medium","Low"];

  const filtered = scored
    .filter(a => filter === "All" || riskLevel(a.score).label === filter)
    .filter(a => a.name.toLowerCase().includes(search.toLowerCase()) ||
                 a.unit.toLowerCase().includes(search.toLowerCase()))
    .sort((x,y) => {
      const v = k => k==="score"?x.score-y.score : (x[k]||"").localeCompare(y[k]||"");
      return sort.dir * (sort.key === "score" ? x.score - y.score : (x[sort.key]||"").localeCompare(y[sort.key]||""));
    });

  function Th({ k, children }) {
    return (
      <th onClick={()=>setSort(s=>({key:k, dir:s.key===k?-s.dir:1}))}
        style={{ padding:"10px 14px", textAlign:"left", color:C.muted, fontSize:11,
          cursor:"pointer", userSelect:"none", textTransform:"uppercase", letterSpacing:"0.08em",
          background:sort.key===k?C.elevated:"transparent", whiteSpace:"nowrap" }}>
        {children} {sort.key===k?(sort.dir>0?"↑":"↓"):""}
      </th>
    );
  }

  return (
    <div style={{ padding:"24px 32px" }}>
      {detail && <AssetDetail asset={detail} onClose={()=>setDetail(null)} />}
      <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap", alignItems:"center" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assets..."
          style={{ flex:1, minWidth:200, background:C.surface, border:`1px solid ${C.border}`, color:C.text,
            padding:"9px 14px", borderRadius:7, fontSize:13, outline:"none" }} />
        {filters.map(f => (
          <button key={f} onClick={()=>setFilter(f)}
            style={{ padding:"8px 14px", borderRadius:6, fontSize:12, cursor:"pointer",
              border:`1px solid ${filter===f?C.accent:C.border}`,
              background:filter===f?`${C.accent}15`:C.surface, color:filter===f?C.accent:C.muted }}>
            {f}
          </button>
        ))}
      </div>

      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead style={{ borderBottom:`1px solid ${C.border}` }}>
            <tr>
              <Th k="name">Asset</Th>
              <Th k="unit">Unit</Th>
              <Th k="owner">Owner</Th>
              <Th k="c">Conf</Th>
              <Th k="i">Integ</Th>
              <Th k="a">Avail</Th>
              <Th k="score">Score</Th>
              <th style={{ padding:"10px 14px", textAlign:"left", color:C.muted, fontSize:11, textTransform:"uppercase", letterSpacing:"0.08em" }}>Risk</th>
              <Th k="lastAssessed">Assessed</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a, idx) => {
              const r = riskLevel(a.score);
              return (
                <tr key={a.id} onClick={()=>setDetail(a)}
                  style={{ borderBottom:`1px solid ${C.border}`, cursor:"pointer",
                    background:idx%2===0?"transparent":C.elevated,
                    transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background=C.elevated}
                  onMouseLeave={e=>e.currentTarget.style.background=idx%2===0?"transparent":C.elevated}>
                  <td style={{ padding:"11px 14px", color:C.text, fontWeight:600 }}>{a.name}</td>
                  <td style={{ padding:"11px 14px", color:C.muted }}>{a.unit}</td>
                  <td style={{ padding:"11px 14px", color:C.muted }}>{a.owner}</td>
                  {[["c",C.conf],["i",C.integ],["a",C.avail]].map(([k,col])=>(
                    <td key={k} style={{ padding:"11px 14px", color:col, fontFamily:"mono", fontWeight:700 }}>{a[k]}</td>
                  ))}
                  <td style={{ padding:"11px 14px", color:r.color, fontFamily:"mono", fontWeight:800, fontSize:15 }}>{a.score}</td>
                  <td style={{ padding:"11px 14px" }}><Badge score={a.score} /></td>
                  <td style={{ padding:"11px 14px", color:C.muted, fontFamily:"mono", fontSize:12 }}>{a.lastAssessed}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filtered.length && (
          <div style={{ padding:40, textAlign:"center", color:C.muted }}>No assets match your filters.</div>
        )}
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard() {
  const scored = ASSETS.map(a => ({ ...a, score: ciaScore(a.c,a.i,a.a) }));
  const avgScore = Math.round(scored.reduce((s,a)=>s+a.score,0)/scored.length);
  const critical = scored.filter(a=>riskLevel(a.score).label==="Critical").length;
  const high     = scored.filter(a=>riskLevel(a.score).label==="High").length;
  const avgC     = Math.round(scored.reduce((s,a)=>s+a.c,0)/scored.length);
  const avgI     = Math.round(scored.reduce((s,a)=>s+a.i,0)/scored.length);
  const avgA     = Math.round(scored.reduce((s,a)=>s+a.a,0)/scored.length);

  const riskDist = [
    { name:"Critical", value:scored.filter(a=>riskLevel(a.score).label==="Critical").length, color:C.red   },
    { name:"High",     value:scored.filter(a=>riskLevel(a.score).label==="High").length,     color:"#ff7a00"},
    { name:"Medium",   value:scored.filter(a=>riskLevel(a.score).label==="Medium").length,   color:C.amber  },
    { name:"Low",      value:scored.filter(a=>riskLevel(a.score).label==="Low").length,      color:C.green  },
  ];

  const topRisk = [...scored].sort((a,b)=>a.score-b.score).slice(0,5);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background:C.elevated, border:`1px solid ${C.border}`, borderRadius:7, padding:"10px 14px", fontSize:12 }}>
        <div style={{ color:C.muted, marginBottom:6 }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ color:p.color, fontFamily:"mono" }}>{p.name}: {p.value}</div>)}
      </div>
    );
  };

  return (
    <div style={{ padding:"24px 32px" }}>
      {/* Stats row */}
      <div style={{ display:"flex", gap:12, marginBottom:24, flexWrap:"wrap" }}>
        <StatCard label="Avg CIA Score"    value={avgScore} sub={`${scored.length} assets tracked`} color={riskLevel(avgScore).color} />
        <StatCard label="Critical Assets"  value={critical} sub="Require immediate action"          color={C.red}   />
        <StatCard label="High Risk"        value={high}     sub="Need attention"                    color="#ff7a00" />
        <StatCard label="Avg Confidentiality" value={avgC} sub="Across all assets"                 color={C.conf}  />
        <StatCard label="Avg Integrity"    value={avgI}     sub="Across all assets"                 color={C.integ} />
        <StatCard label="Avg Availability" value={avgA}     sub="Across all assets"                 color={C.avail} />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
        {/* Trend */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>CIA Score Trends</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={TREND_DATA} margin={{ top:5, right:5, bottom:0, left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="month" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40,100]} tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="conf"  stroke={C.conf}  fill={C.conf}  fillOpacity={0.05} strokeWidth={2} name="Confidentiality" dot={false} />
              <Area type="monotone" dataKey="integ" stroke={C.integ} fill={C.integ} fillOpacity={0.05} strokeWidth={2} name="Integrity"        dot={false} />
              <Area type="monotone" dataKey="avail" stroke={C.avail} fill={C.avail} fillOpacity={0.05} strokeWidth={2} name="Availability"     dot={false} />
              <Legend wrapperStyle={{ fontSize:11, color:C.muted }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Dept bar */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>Department Risk Scores</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DEPT_DATA} layout="vertical" margin={{ top:0, right:5, bottom:0, left:10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
              <XAxis type="number" domain={[0,100]} tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="dept" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} width={72} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" name="Score" radius={[0,3,3,0]}>
                {DEPT_DATA.map(d => <Cell key={d.dept} fill={riskLevel(d.score).color} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
        {/* Risk distribution pie */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>Risk Distribution</SectionTitle>
          <div style={{ display:"flex", alignItems:"center" }}>
            <ResponsiveContainer width="60%" height={180}>
              <PieChart>
                <Pie data={riskDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="value" stroke="none">
                  {riskDist.map(d => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1 }}>
              {riskDist.map(d => (
                <div key={d.name} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                  <div style={{ width:10, height:10, borderRadius:2, background:d.color }} />
                  <span style={{ fontSize:12, color:C.muted, flex:1 }}>{d.name}</span>
                  <span style={{ fontSize:14, fontWeight:700, color:d.color, fontFamily:"mono" }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top risk table */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>Top 5 High-Risk Assets</SectionTitle>
          {topRisk.map((a, idx) => {
            const r = riskLevel(a.score);
            return (
              <div key={a.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10,
                background:C.elevated, borderRadius:7, padding:"10px 12px" }}>
                <span style={{ color:C.muted, fontFamily:"mono", fontSize:12, width:18 }}>#{idx+1}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:C.text, fontWeight:600 }}>{a.name}</div>
                  <div style={{ fontSize:11, color:C.muted }}>{a.unit}</div>
                </div>
                <div style={{ fontFamily:"mono", fontWeight:800, fontSize:16, color:r.color }}>{a.score}</div>
                <Badge score={a.score} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Heatmap */}
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
        <SectionTitle>CIA Risk Heatmap by Department</SectionTitle>
        <Heatmap assets={ASSETS} />
      </div>
    </div>
  );
}

// ─── RISK ANALYTICS ───────────────────────────────────────────────────────────
function RiskAnalytics() {
  const scored = ASSETS.map(a => ({ ...a, score: ciaScore(a.c,a.i,a.a) }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background:C.elevated, border:`1px solid ${C.border}`, borderRadius:7, padding:"10px 14px", fontSize:12 }}>
        <div style={{ color:C.muted, marginBottom:6 }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ color:p.color||C.text, fontFamily:"mono" }}>{p.name}: {p.value}</div>)}
      </div>
    );
  };

  const controlData = ASSETS.map(a => ({
    name: a.name.split(" ")[0],
    passed: a.controlsPassed,
    failed: a.controls - a.controlsPassed,
    pct: Math.round(a.controlsPassed/a.controls*100),
  }));

  const radarData = ASSETS.slice(0,5).map(a => ({
    subject: a.name.split(" ")[0],
    C: a.c, I: a.i, A: a.a,
  }));

  return (
    <div style={{ padding:"24px 32px" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
        {/* Control compliance */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>Control Compliance by Asset</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={controlData} margin={{ top:5, right:5, bottom:20, left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
              <YAxis tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="passed" name="Passed" stackId="a" fill={C.green}  radius={[0,0,0,0]} />
              <Bar dataKey="failed" name="Failed" stackId="a" fill={C.red}    radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* CIA profile line chart */}
        <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20 }}>
          <SectionTitle>Trend: 6-Month CIA History</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={TREND_DATA} margin={{ top:5, right:5, bottom:0, left:-20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="month" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40,100]} tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11, color:C.muted }} />
              <Line type="monotone" dataKey="conf"  stroke={C.conf}  strokeWidth={2} dot={{ r:3, fill:C.conf  }} name="Confidentiality" />
              <Line type="monotone" dataKey="integ" stroke={C.integ} strokeWidth={2} dot={{ r:3, fill:C.integ }} name="Integrity"        />
              <Line type="monotone" dataKey="avail" stroke={C.avail} strokeWidth={2} dot={{ r:3, fill:C.avail }} name="Availability"     />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full-width CIA profile per asset radar */}
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:20, marginBottom:16 }}>
        <SectionTitle>CIA Profile — All Assets (C/I/A Breakdown)</SectionTitle>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:12 }}>
          {scored.map(a => {
            const r = riskLevel(a.score);
            return (
              <div key={a.id} style={{ background:C.elevated, border:`1px solid ${C.border}`, borderRadius:8, padding:14 }}>
                <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:4 }}>{a.name}</div>
                <div style={{ fontSize:11, color:C.muted, marginBottom:8 }}>{a.unit}</div>
                <ScoreBar value={a.c} color={C.conf}  label="C" />
                <ScoreBar value={a.i} color={C.integ} label="I" />
                <ScoreBar value={a.a} color={C.avail} label="A" />
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
                  <span style={{ fontSize:11, color:C.muted }}>Score</span>
                  <span style={{ fontSize:15, fontWeight:800, color:r.color, fontFamily:"mono" }}>{a.score}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── ARCHITECTURE VIEW ────────────────────────────────────────────────────────
function Architecture() {
  const boxes = [
    { x:30,  y:10,  w:160, h:50,  label:"React Frontend",       sub:"Dashboard / Forms / Reports",   color:C.accent },
    { x:280, y:10,  w:160, h:50,  label:"FastAPI Backend",       sub:"REST API / Auth / Scoring",     color:C.integ  },
    { x:530, y:10,  w:160, h:50,  label:"PostgreSQL",            sub:"Assets / Scores / Responses",   color:C.purple },
    { x:30,  y:130, w:160, h:50,  label:"Google Sheets API",     sub:"Scheduled sync / Push results", color:C.amber  },
    { x:280, y:130, w:160, h:50,  label:"Risk Scoring Engine",   sub:"CIA Formula / Weighted Calc",   color:C.conf   },
    { x:530, y:130, w:160, h:50,  label:"Automation Worker",     sub:"Cron / Alerts / Reports",       color:"#a855f7"},
    { x:180, y:240, w:160, h:50,  label:"JWT Auth",              sub:"Roles: Admin / Analyst / User", color:C.muted  },
    { x:400, y:240, w:160, h:50,  label:"Email / Slack",         sub:"Critical risk alerts",          color:C.red    },
  ];
  return (
    <div style={{ padding:"24px 32px" }}>
      <SectionTitle>System Architecture</SectionTitle>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:24, marginBottom:24 }}>
        <svg viewBox="0 0 730 310" style={{ width:"100%", maxHeight:320 }}>
          <defs>
            <marker id="arr" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill={C.muted} />
            </marker>
          </defs>
          {/* Connections */}
          {[
            [110,60, 280,35],   // frontend->backend
            [440,35, 530,35],   // backend->db
            [190,60, 280,155],  // sheets->scoring
            [360,60, 360,130],  // backend->scoring
            [440,155,530,155],  // scoring->worker
            [280,165,260,240],  // scoring->auth
            [530,165,480,240],  // worker->alerts
          ].map(([x1,y1,x2,y2],i)=>(
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={C.border} strokeWidth={1.5} strokeDasharray="4 3"
              markerEnd="url(#arr)" />
          ))}
          {boxes.map(b => (
            <g key={b.label}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={7}
                fill={`${b.color}10`} stroke={`${b.color}50`} strokeWidth={1.5} />
              <text x={b.x+b.w/2} y={b.y+20} textAnchor="middle" fill={b.color} fontSize={11} fontWeight="bold">{b.label}</text>
              <text x={b.x+b.w/2} y={b.y+35} textAnchor="middle" fill={C.muted} fontSize={9}>{b.sub}</text>
            </g>
          ))}
        </svg>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {[
          { title:"Database Schema", color:C.purple, items:[
            "assets (id, name, unit, owner, status)",
            "assessments (id, asset_id, date, scored_by)",
            "questions (id, category, text, weight)",
            "responses (id, assessment_id, question_id, value)",
            "cia_scores (id, asset_id, c_score, i_score, a_score, overall)",
            "risk_history (id, asset_id, score, recorded_at)",
            "users (id, email, role, created_at)",
          ]},
          { title:"API Endpoints", color:C.accent, items:[
            "GET  /assets — list all assets",
            "POST /assets — create asset",
            "GET  /assets/:id/scores — CIA history",
            "GET  /assessments — list assessments",
            "POST /assessments/:id/submit — submit answers",
            "GET  /analytics/heatmap — dept heatmap",
            "GET  /analytics/trends — score trends",
            "POST /integrations/sheets/sync — manual sync",
          ]},
          { title:"User Roles", color:C.integ, items:[
            "Admin — manage assets, questionnaires, scoring config",
            "Security Analyst — view analytics, export reports",
            "Contributor — fill questionnaires, submit evidence",
            "JWT-based auth with role claims",
            "OAuth2 supported (Google SSO)",
          ]},
          { title:"Automation Workflows", color:C.amber, items:[
            "Cron: sync Google Sheets every 6h",
            "Cron: weekly PDF risk summary email",
            "Trigger: Slack/email on score < 25 (Critical)",
            "Trigger: reassessment reminder after 30 days",
            "Cron: daily risk history snapshot",
          ]},
        ].map(sec => (
          <div key={sec.title} style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:18 }}>
            <div style={{ fontSize:12, fontWeight:700, color:sec.color, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:10 }}>{sec.title}</div>
            {sec.items.map((it,i) => (
              <div key={i} style={{ display:"flex", gap:8, marginBottom:5, alignItems:"flex-start" }}>
                <div style={{ width:4, height:4, borderRadius:"50%", background:sec.color, marginTop:6, flexShrink:0 }} />
                <span style={{ fontSize:12, color:C.muted, fontFamily:"'JetBrains Mono',monospace", lineHeight:1.5 }}>{it}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
const NAVITEMS = [
  { id:"dashboard",     label:"Dashboard",    icon:"▦" },
  { id:"assets",        label:"Assets",       icon:"◈" },
  { id:"analytics",     label:"Analytics",    icon:"◎" },
  { id:"questionnaire", label:"Assess",       icon:"✎" },
  { id:"architecture",  label:"Architecture", icon:"⬡" },
];

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const scored = ASSETS.map(a => ({ ...a, score: ciaScore(a.c,a.i,a.a) }));
  const critCount = scored.filter(a=>riskLevel(a.score).label==="Critical").length;

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'Syne','Space Grotesk',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:${C.bg}; }
        ::-webkit-scrollbar-thumb { background:${C.border}; border-radius:3px; }
        select option { background:${C.elevated}; }
      `}</style>

      {/* Header */}
      <header style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 28px",
        display:"flex", alignItems:"center", gap:16, height:56, position:"sticky", top:0, zIndex:50 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:10, marginRight:12 }}>
          <div style={{ width:30, height:30, borderRadius:7, background:`linear-gradient(135deg,${C.conf},${C.avail})`,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, color:C.bg }}>C</div>
          <div>
            <div style={{ fontSize:14, fontWeight:800, color:C.text, lineHeight:1, letterSpacing:"0.05em" }}>CIA TRACKER</div>
            <div style={{ fontSize:9, color:C.muted, letterSpacing:"0.15em" }}>SECURITY POSTURE PLATFORM</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display:"flex", gap:2, flex:1 }}>
          {NAVITEMS.map(n => (
            <button key={n.id} onClick={()=>setView(n.id)}
              style={{ padding:"6px 14px", borderRadius:6, border:"none", cursor:"pointer", fontSize:13,
                fontFamily:"inherit", fontWeight:600,
                background: view===n.id ? `${C.accent}18` : "transparent",
                color:       view===n.id ? C.accent : C.muted,
                transition:"all 0.15s",
              }}>
              <span style={{ marginRight:6, fontSize:11 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>

        {/* Status bar */}
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          {critCount > 0 && (
            <div style={{ display:"flex", alignItems:"center", gap:6, background:C.redDim,
              border:`1px solid ${C.red}40`, borderRadius:6, padding:"4px 10px" }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:C.red,
                animation:"pulse 1.5s infinite", boxShadow:`0 0 6px ${C.red}` }} />
              <span style={{ fontSize:11, color:C.red, fontWeight:700 }}>{critCount} CRITICAL</span>
            </div>
          )}
          <div style={{ fontSize:11, color:C.muted, fontFamily:"'JetBrains Mono',monospace" }}>
            {time.toLocaleTimeString()}
          </div>
          <div style={{ width:30, height:30, borderRadius:"50%", background:`${C.accent}20`,
            border:`1px solid ${C.accentDim}`, display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:12, color:C.accent, fontWeight:700 }}>A</div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div style={{ background:C.elevated, borderBottom:`1px solid ${C.border}`, padding:"8px 28px",
        display:"flex", alignItems:"center", gap:6, fontSize:12, color:C.muted }}>
        <span>CIA Tracker</span>
        <span>›</span>
        <span style={{ color:C.text }}>{NAVITEMS.find(n=>n.id===view)?.label}</span>
      </div>

      {/* Content */}
      <main style={{ minHeight:"calc(100vh - 90px)" }}>
        {view === "dashboard"     && <Dashboard />}
        {view === "assets"        && <AssetInventory />}
        {view === "analytics"     && <RiskAnalytics />}
        {view === "questionnaire" && <QuestionnaireView />}
        {view === "architecture"  && <Architecture />}
      </main>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </div>
  );
}
