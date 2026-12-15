"use client";

import { useMemo, useState } from "react";
import AssetWorkspace from "./assets/AssetWorkspace";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, Bot, Bug,
  ChevronDown, ChevronRight, CircleHelp, Command, Database, FileCode2,
  FileText, Fingerprint, Globe2, LayoutDashboard, LockKeyhole, Menu,
  Network, Plus, Radar, Search, Settings2, Shield, ShieldAlert,
  ShieldCheck, SlidersHorizontal, TerminalSquare, X
} from "lucide-react";

const navGroups = [
  { label: "OPERATIONS", items: [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Assessments", icon: Radar, count: "0" },
    { name: "Assets", icon: Globe2 },
    { name: "Findings", icon: Bug, count: "0" },
    { name: "Reports", icon: FileText }
  ]},
  { label: "INTELLIGENCE", items: [
    { name: "AI agents", icon: Bot },
    { name: "Code analysis", icon: FileCode2 },
    { name: "Activity log", icon: TerminalSquare }
  ]}
];

const workflows = [
  { name: "Web application", desc: "Review application security posture, headers and exposed configuration.", icon: Globe2, type: "WEB", state: "Available" },
  { name: "API security", desc: "Review API structure, authentication boundaries and access patterns.", icon: Network, type: "API", state: "Available" },
  { name: "Source code", desc: "Analyze code for risky patterns, secrets and common weaknesses.", icon: FileCode2, type: "CODE", state: "Available" },
  { name: "Asset inventory", desc: "Keep approved domains, applications and services organized.", icon: Database, type: "ASSETS", state: "Available" }
];

const agents = [
  { name: "Code Analyst", detail: "Static source review", icon: FileCode2, status: "Not connected" },
  { name: "Web Auditor", detail: "Web configuration review", icon: Globe2, status: "Not connected" },
  { name: "API Reviewer", detail: "API design and access review", icon: Network, status: "Not connected" },
  { name: "Report Writer", detail: "Evidence and remediation summaries", icon: FileText, status: "Not connected" }
];

function EmptyState({ icon: Icon, title, detail }) {
  return <div className="empty-state"><div className="empty-symbol"><Icon size={19}/></div><strong>{title}</strong><p>{detail}</p></div>;
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [target, setTarget] = useState("");
  const [scope, setScope] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const filteredWorkflows = useMemo(() => workflows.filter(w => (w.name + " " + w.desc).toLowerCase().includes(query.toLowerCase())), [query]);

  function submitAssessment(e) {
    e.preventDefault();
    if (!target.trim()) return setNotice("Add a target or project name to continue.");
    if (!scope.trim()) return setNotice("Define the exact assets included in the assessment.");
    if (!authorized) return setNotice("Confirm ownership or written authorization first.");
    setNotice("Your details passed the local form checks. Assessment submission is not connected to a backend yet, so nothing has been saved or scanned.");
  }

  function navigate(name) {
    setActive(name);
    setMobileOpen(false);
    setNotice("");
  }

  const pageDescriptions = {
    Overview: "A clear view of your security workspace.",
    Assessments: "Plan and track authorized security reviews.",
    Assets: "Manage the systems you own or are approved to assess.",
    Findings: "Review verified issues and remediation status.",
    Reports: "Turn evidence into clear security decisions.",
    "AI agents": "Specialist analysis agents and model connections.",
    "Code analysis": "Review source code for security weaknesses.",
    "Activity log": "A traceable record of workspace actions.",
  };

  return (
    <main className="app-shell">
      <aside className={"sidebar " + (mobileOpen ? "sidebar-open" : "")}>
        <div className="brand-row">
          <div className="brand-mark"><Shield size={21} strokeWidth={1.8}/></div>
          <div className="brand-copy"><b>SENTINEL<span>AI</span></b><small>SECURITY INTELLIGENCE</small></div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className="workspace-switch"><div className="workspace-avatar">E</div><span><b>Personal workspace</b><small>Community edition</small></span><ChevronDown size={14}/></button>
        <div className="nav-scroll">
          {navGroups.map(group => <div className="nav-group" key={group.label}>
            <div className="nav-caption">{group.label}</div>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.name} className={"nav-item " + (active === item.name ? "selected" : "")} onClick={() => navigate(item.name)}>
                <Icon size={17} strokeWidth={1.8}/><span>{item.name}</span>{item.count && <small>{item.count}</small>}
              </button>;
            })}
          </div>)}
        </div>
        <div className="sidebar-bottom">
          <div className="guard-card"><div className="guard-icon"><LockKeyhole size={16}/></div><div><b>Guardrails enabled</b><small>Authorization-first workspace</small></div><span className="guard-dot"/></div>
          <button className="nav-item" onClick={() => navigate("Settings")}><Settings2 size={17}/><span>Settings</span></button>
          <div className="operator-row"><div className="operator-avatar">E</div><div><b>Operator</b><small>Signed-in workspace</small></div><form action="/auth/signout" method="post"><button aria-label="Sign out" title="Sign out"><LockKeyhole size={16}/></button></form></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)}/>}

      <section className="main-area">
        <header className="topbar">
          <div className="top-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={13}/><b>{active}</b></div></div>
          <div className="top-actions"><div className="connection-state"><i/> SECURE SESSION</div><button className="top-icon" aria-label="Search" onClick={() => document.getElementById("workspace-search")?.focus()}><Search size={17}/></button><button className="top-icon" aria-label="Notifications" onClick={() => setNotice("There are no workspace notifications yet.")}><Bell size={17}/></button><div className="top-avatar">E</div></div>
        </header>

        <div className="page-content">
          <div className="page-heading"><div><div className="overline">SENTINEL / WORKSPACE</div><h1>{active === "Overview" ? "Command center" : active}</h1><p>{pageDescriptions[active] || "Workspace configuration and controls."}</p></div><div className="heading-actions"><button className="button button-quiet" onClick={() => setNotice("Help documentation will be available when the documentation section is connected.")}><BookOpen size={15}/> Docs</button><button className="button button-primary" onClick={() => {setShowForm(true); setActive("Assessments");}}><Plus size={16}/> New assessment</button></div></div>

          {active === "Overview" && <>
            <section className="welcome-panel">
              <div className="welcome-content"><div className="eyebrow-chip"><span/> DEFENSIVE SECURITY WORKSPACE</div><h2>Know your exposure.<br/><em>Reduce your risk.</em></h2><p>Bring approved assets, AI-assisted analysis and evidence-led security reviews into one controlled workspace.</p><div className="welcome-actions"><button className="button button-primary" onClick={() => {setActive("Assessments");setShowForm(true);}}><Plus size={16}/> Create assessment</button><button className="button button-outline" onClick={() => navigate("AI agents")}><Bot size={16}/> Explore AI agents</button></div></div>
              <div className="welcome-art" aria-hidden="true"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-ring ring-c"/><div className="art-core"><ShieldCheck size={38}/><span>CONTROL</span></div><div className="art-node node-a"><Fingerprint size={15}/></div><div className="art-node node-b"><Radar size={15}/></div><div className="art-node node-c"><Activity size={15}/></div></div>
              <div className="welcome-foot"><span><LockKeyhole size={13}/> Scope-first operations</span><span><ShieldCheck size={13}/> Human approval required</span><span><Activity size={13}/> No active scans running</span></div>
            </section>

            <div className="section-title-row"><div><h3>Workspace overview</h3><p>Real workspace counts. No demo activity is being displayed.</p></div><span className="section-meta">CURRENT STATE</span></div>
            <section className="metric-grid">
              <div className="metric-card"><div className="metric-label">ASSESSMENTS <Radar size={16}/></div><div className="metric-value">—</div><div className="metric-foot"><span className="neutral-dot"/> Backend not connected</div></div>
              <div className="metric-card"><div className="metric-label">PROJECTS <Globe2 size={16}/></div><div className="metric-value">—</div><div className="metric-foot"><span className="neutral-dot"/> Project storage connected</div></div>
              <div className="metric-card"><div className="metric-label">VERIFIED FINDINGS <Bug size={16}/></div><div className="metric-value">—</div><div className="metric-foot"><span className="neutral-dot"/> No findings loaded</div></div>
              <div className="metric-card"><div className="metric-label">AI PROVIDERS <Bot size={16}/></div><div className="metric-value">0<span className="metric-unit"> connected</span></div><div className="metric-foot"><span className="neutral-dot"/> Provider setup required</div></div>
            </section>

            <div className="section-title-row workflow-heading"><div><h3>Security workflows</h3><p>Choose a review type to plan your next authorized assessment.</p></div><button className="text-button" onClick={() => navigate("Assessments")}>View assessments <ChevronRight size={14}/></button></div>
            <section className="workflow-grid">{workflows.map((w, i) => {const Icon=w.icon;return <button className="workflow-card" key={w.name} onClick={() => {setActive("Assessments");setShowForm(true);setNotice(w.name + " selected. Add your target and exact scope below.");}}><div className="workflow-card-top"><div className="workflow-icon"><Icon size={19}/></div><span className="workflow-code">{w.type}</span></div><h4>{w.name}</h4><p>{w.desc}</p><div className="workflow-link">CONFIGURE REVIEW <ArrowUpRight size={14}/></div></button>;})}</section>

            <section className="lower-grid"><div className="surface-card"><div className="surface-heading"><div><h3>Agent availability</h3><p>Provider integrations are not configured yet.</p></div><button className="text-button" onClick={() => navigate("AI agents")}>Manage agents <ChevronRight size={14}/></button></div><div className="agent-preview">{agents.slice(0,3).map(a=>{const Icon=a.icon;return <div className="agent-line" key={a.name}><div className="agent-mini-icon"><Icon size={16}/></div><div className="agent-info"><b>{a.name}</b><small>{a.detail}</small></div><span className="status-off">{a.status}</span></div>;})}</div></div><div className="surface-card activity-card"><div className="surface-heading"><div><h3>Recent activity</h3><p>Workspace event stream</p></div><span className="live-label">● EMPTY</span></div><EmptyState icon={TerminalSquare} title="Nothing recorded yet" detail="When real workspace actions are connected, they will appear here."/></div></section>
          </>}

          {active === "Assessments" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Assessment workspace</h3><p>Create a scoped request for an asset you own or have permission to assess.</p></div><button className="button button-primary" onClick={() => setShowForm(v=>!v)}><Plus size={15}/> {showForm ? "Close form" : "New assessment"}</button></div>{showForm ? <form className="assessment-form" onSubmit={submitAssessment}><div className="form-grid"><label>ASSESSMENT NAME OR TARGET<input value={target} onChange={e=>setTarget(e.target.value)} placeholder="e.g. My business website or project name"/></label><label>EXACT AUTHORIZED SCOPE<input value={scope} onChange={e=>setScope(e.target.value)} placeholder="e.g. https://example.com and /api/v1"/></label></div><label className="authorization-check"><input type="checkbox" checked={authorized} onChange={e=>setAuthorized(e.target.checked)}/> I own these assets or have explicit written permission to assess them.</label><div className="form-warning"><ShieldAlert size={16}/><span>Only list assets covered by your permission. This preview does not submit, store or scan the target.</span></div><button className="button button-primary" type="submit"><ShieldCheck size={15}/> Validate request details</button>{notice && <div className="inline-notice">{notice}</div>}</form> : <EmptyState icon={Radar} title="No assessments yet" detail="Create an assessment request to define a target and its authorized scope."/>}</section>}

          {active === "Assets" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Projects & asset inventory</h3><p>Projects are saved to your private SENTINEL workspace.</p></div><span className="soft-tag">SUPABASE CONNECTED</span></div><AssetWorkspace /></section>}

          {active === "Findings" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Security findings</h3><p>Only evidence-backed issues should appear in this queue.</p></div><span className="soft-tag">0 LOADED</span></div><EmptyState icon={Bug} title="No findings to review" detail="Connect an analysis workflow to collect, validate and prioritize findings."/></section>}

          {active === "Reports" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Reports library</h3><p>Assessment summaries, evidence and remediation guidance.</p></div></div><EmptyState icon={FileText} title="No reports generated" detail="Reports will be available after assessment records and evidence storage are connected."/></section>}

          {active === "AI agents" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Specialist agents</h3><p>Agent roles are mapped. Runtime orchestration and model providers are not connected.</p></div><span className="soft-tag">PLANNED</span></div><div className="agent-grid">{agents.map(a=>{const Icon=a.icon;return <div className="agent-card" key={a.name}><div className="agent-mini-icon"><Icon size={18}/></div><h4>{a.name}</h4><p>{a.detail}</p><span className="status-off">{a.status}</span></div>;})}</div><div className="integration-note"><Bot size={17}/><div><b>Model connections</b><p>Provider keys must be stored server-side. No API key is requested or exposed in this dashboard.</p></div></div></section>}

          {active === "Code analysis" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Source code review</h3><p>Plan static analysis for repositories you own or are authorized to review.</p></div><span className="soft-tag">ENGINE NOT CONNECTED</span></div><EmptyState icon={FileCode2} title="Analysis engine not connected" detail="The next implementation step is a safe repository intake and static analysis pipeline."/></section>}

          {active === "Activity log" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Activity log</h3><p>Auditable events across your workspace.</p></div></div><EmptyState icon={TerminalSquare} title="No events recorded" detail="Audit logging will become available when backend persistence is implemented."/></section>}

          {active === "Settings" && <section className="surface-card page-surface"><div className="surface-heading"><div><h3>Workspace settings</h3><p>Security and integration configuration.</p></div></div><div className="settings-row"><div className="settings-symbol"><LockKeyhole size={17}/></div><div><b>Authorization controls</b><small>Scope confirmation is required in the assessment form.</small></div><span className="soft-tag">ON</span></div><div className="settings-row"><div className="settings-symbol"><Bot size={17}/></div><div><b>AI provider</b><small>No provider connected. API keys must remain server-side.</small></div><span className="soft-tag">NOT SET</span></div><div className="settings-row"><div className="settings-symbol"><Database size={17}/></div><div><b>Persistent storage</b><small>Private SENTINEL tables are connected through Supabase.</small></div><span className="soft-tag">CONNECTED</span></div></section>}

          {notice && active !== "Assessments" && <div className="global-notice">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
          <footer className="app-footer"><span><b>SENTINEL AI</b> <i>COMMUNITY BUILD / 0.2.0</i></span><span><LockKeyhole size={12}/> AUTHORIZED USE ONLY <span className="footer-sep">·</span> NO SCANS RUNNING</span></footer>
        </div>
      </section>
    </main>
  );
}
