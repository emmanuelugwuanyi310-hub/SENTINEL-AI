"use client";

import { useState } from "react";
import { Shield, Activity, Radar, Code2, Globe, FileText, Settings, LockKeyhole, ChevronRight, CircleCheck, AlertTriangle, Terminal, Search, Bell, Plus, Cpu, Network, ScanLine } from "lucide-react";

const modules = [
  { icon: Globe, name: "Web application review", desc: "Review an application you own or are authorized to assess.", tag: "WEB" },
  { icon: Network, name: "API security review", desc: "Inspect API design, authentication boundaries and configuration.", tag: "API" },
  { icon: Code2, name: "Source code analysis", desc: "Identify risky patterns and explain remediation options.", tag: "CODE" },
  { icon: Radar, name: "Asset & exposure inventory", desc: "Organize approved assets and their security posture.", tag: "ASSET" },
];

export default function Home() {
 const [tab,setTab] = useState("Overview");
 const [target,setTarget] = useState("");
 const [authorized,setAuthorized] = useState(false);
 const [notice,setNotice] = useState("Workspace ready. No scans are running.");
 const startReview = () => {
   if (!target.trim()) return setNotice("Enter an authorized asset or project first.");
   if (!authorized) return setNotice("Confirm that you own this asset or have written permission before proceeding.");
   setNotice("Assessment request saved locally. Connect the backend to run approved checks.");
 };
 return <main className="shell">
  <aside className="sidebar"><div className="brand"><div className="brandmark"><Shield size={22}/></div><div><b>SENTINEL<span>AI</span></b><small>SECURITY OPERATIONS</small></div></div>
   <div className="navlabel">WORKSPACE</div>{[["Overview",Activity],["Assessments",ScanLine],["Assets",Globe],["AI Agents",Cpu],["Reports",FileText]].map(([n,I])=><button key={n} onClick={()=>setTab(n)} className={tab===n?"nav active":"nav"}><I size={17}/>{n}{n==="Assessments"&&<span className="count">0</span>}</button>)}
   <div className="navlabel second">SYSTEM</div><button className="nav" onClick={()=>setTab("Settings")}><Settings size={17}/>Settings</button>
   <div className="sidebottom"><div className="secure"><LockKeyhole size={16}/><div><b>Protected workspace</b><small>Authorization-first mode</small></div></div><div className="profile"><div className="avatar">E</div><div><b>Operator</b><small>Community edition</small></div><span className="online"/></div></div>
  </aside>
  <section className="main"><header className="topbar"><div className="crumb">Workspace <ChevronRight size={14}/> <b>{tab}</b></div><div className="topright"><span className="status"><i/> SYSTEM READY</span><button className="iconbtn" aria-label="Search"><Search size={18}/></button><button className="iconbtn" aria-label="Notifications"><Bell size={18}/></button></div></header>
   <div className="content"><div className="heading"><div><div className="eyebrow">SECURITY INTELLIGENCE PLATFORM</div><h1>{tab === "Overview" ? "Command center" : tab}</h1><p>One workspace for authorized security reviews, analysis and reporting.</p></div><div className="datechip"><Activity size={15}/> LIVE WORKSPACE</div></div>
    <div className="hero"><div className="hero-copy"><div className="hero-tag"><span/> SENTINEL CORE / ONLINE</div><h2>See risk clearly.<br/><em>Act with confidence.</em></h2><p>Coordinate security workflows with AI-assisted analysis, evidence-led findings and human approval at every critical step.</p><button className="primary" onClick={()=>document.getElementById("new-review").scrollIntoView({behavior:"smooth"})}><Plus size={17}/> New assessment</button></div><div className="hero-graphic"><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="orbit orbit3"/><div className="core"><Shield size={48}/><span>AI</span></div><div className="orbit-label l1">DETECT</div><div className="orbit-label l2">ANALYZE</div><div className="orbit-label l3">REPORT</div></div></div>
    <div className="stats"><div className="stat"><div className="stathead">ACTIVE ASSESSMENTS <ScanLine size={17}/></div><strong>00</strong><small>No running jobs</small></div><div className="stat"><div className="stathead">REGISTERED ASSETS <Globe size={17}/></div><strong>00</strong><small>Awaiting inventory</small></div><div className="stat"><div className="stathead">VERIFIED FINDINGS <CircleCheck size={17}/></div><strong>00</strong><small>Evidence-based only</small></div><div className="stat"><div className="stathead">SYSTEM HEALTH <Activity size={17}/></div><strong className="healthy">READY</strong><small>Dashboard operational</small></div></div>
    <div className="sectionhead"><div><h3>Security modules</h3><p>Choose a workflow to begin organizing a review.</p></div><span className="muted">04 MODULES</span></div><div className="modules">{modules.map(({icon:I,name,desc,tag})=><button className="module" key={name} onClick={()=>setNotice(name+" selected. Configure an authorized target below.")}><div className="moduletop"><div className="moduleicon"><I size={19}/></div><span>{tag}</span></div><h4>{name}</h4><p>{desc}</p><div className="modulefoot">OPEN WORKFLOW <ChevronRight size={15}/></div></button>)}</div>
    <div className="bottomgrid"><section className="panel" id="new-review"><div className="paneltitle"><div><h3>Start an authorized review</h3><p>Register a target before connecting assessment tools.</p></div><span className="pill">GUARDED MODE</span></div><label htmlFor="target">TARGET / PROJECT URL</label><input id="target" value={target} onChange={e=>setTarget(e.target.value)} placeholder="https://your-domain.example or project name"/><label className="check"><input type="checkbox" checked={authorized} onChange={e=>setAuthorized(e.target.checked)}/> I own this asset or have explicit permission to assess it.</label><button className="primary full" onClick={startReview}><Plus size={16}/> Create assessment request</button><div className="notice"><AlertTriangle size={16}/>{notice}</div></section>
    <section className="panel activitypanel"><div className="paneltitle"><div><h3>Activity stream</h3><p>Latest workspace events</p></div><span className="live">● LIVE</span></div><div className="empty"><div className="emptyicon"><Terminal size={22}/></div><b>No activity yet</b><p>Your assessment events and agent updates will appear here.</p></div></section></div>
    <footer><span> SENTINEL AI <b>v0.1.0</b></span><span><LockKeyhole size={13}/> AUTHORIZATION REQUIRED · HUMAN-APPROVED ACTIONS</span></footer>
   </div>
  </section>
 </main>
}
