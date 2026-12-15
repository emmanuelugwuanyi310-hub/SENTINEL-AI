"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function AssessmentWorkspace() {
  const supabase = createClient();
  const [projects, setProjects] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [targets, setTargets] = useState("");
  const [basis, setBasis] = useState("owner");
  const [evidence, setEvidence] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const [p, a] = await Promise.all([
      supabase.from("sentinel_projects").select("id,name,status").order("created_at", {ascending:false}),
      supabase.from("sentinel_assessments").select("id,project_id,status,assessment_type,summary,created_at").order("created_at", {ascending:false}).limit(20)
    ]);
    if (p.error) setMessage("Could not load projects: " + p.error.message);
    else {
      setProjects(p.data || []);
      if (!projectId && p.data?.length) setProjectId(p.data[0].id);
    }
    if (a.error) setMessage("Could not load assessment requests: " + a.error.message);
    else setAssessments(a.data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    if (!projectId) return setMessage("Create a project in Assets before requesting an assessment.");
    const allowedTargets = targets.split(/[\\n,]/).map(v => v.trim()).filter(Boolean);
    if (!allowedTargets.length) return setMessage("Enter at least one exact authorized target.");
    if (basis === "written_permission" && !evidence.trim()) return setMessage("Add a short note describing the written permission.");
    if (!authorized) return setMessage("Confirm that you own these targets or have written permission.");
    setSaving(true);
    const { data, error } = await supabase.rpc("sentinel_create_assessment", {
      p_project_id: projectId,
      p_allowed_targets: allowedTargets,
      p_permission_basis: basis,
      p_evidence_note: evidence.trim() || null
    });
    if (error) setMessage("Request not saved: " + error.message);
    else {
      setTargets("");
      setEvidence("");
      setAuthorized(false);
      setMessage("Assessment request saved. It is queued for review; no scan has started.");
      await load();
    }
    setSaving(false);
  }

  const projectName = id => projects.find(p => p.id === id)?.name || "Project";

  return <div style={{display:"grid",gap:22}}>
    <form onSubmit={submit} style={{display:"grid",gap:14,maxWidth:680}}>
      <div style={{padding:14,border:"1px solid #34414c",borderRadius:10,background:"#10171e"}}>
        <h4 style={{margin:"0 0 6px",color:"#edf2f7",fontSize:14}}>Create an authorized assessment request</h4>
        <p style={{margin:0,color:"#93a2af",fontSize:12,lineHeight:1.6}}>This records the target scope and permission basis. It does not perform a scan.</p>
      </div>
      <label style={labelStyle}>PROJECT
        <select value={projectId} onChange={e=>setProjectId(e.target.value)} style={inputStyle}>
          <option value="">Choose a project</option>
          {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label style={labelStyle}>EXACT AUTHORIZED TARGETS
        <textarea required rows={3} maxLength={3000} value={targets} onChange={e=>setTargets(e.target.value)} placeholder={"https://your-domain.example\napi.your-domain.example"} style={{...inputStyle,resize:"vertical"}}/>
        <small style={{display:"block",marginTop:6,color:"#71808d",fontSize:11}}>One target per line, or separate targets with commas. Only include assets covered by your permission.</small>
      </label>
      <label style={labelStyle}>PERMISSION BASIS
        <select value={basis} onChange={e=>setBasis(e.target.value)} style={inputStyle}>
          <option value="owner">I own these assets</option>
          <option value="written_permission">I have written permission</option>
        </select>
      </label>
      {basis === "written_permission" && <label style={labelStyle}>PERMISSION NOTE
        <textarea required rows={2} maxLength={1000} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="Briefly describe who authorized the review and its scope." style={{...inputStyle,resize:"vertical"}}/>
      </label>}
      <label style={{display:"flex",gap:10,alignItems:"flex-start",fontSize:12,color:"#c2ccd4",lineHeight:1.5}}>
        <input type="checkbox" checked={authorized} onChange={e=>setAuthorized(e.target.checked)} style={{marginTop:2}}/>
        I confirm I own these targets or have explicit written permission to assess them.
      </label>
      <div style={{display:"flex",gap:9,alignItems:"flex-start",padding:12,borderRadius:8,background:"#211e16",color:"#d7c18d",fontSize:12,lineHeight:1.5}}>
        <span>⚠</span><span>Submission creates a database record only. Active testing and automated scanning are not enabled.</span>
      </div>
      <div><button type="submit" disabled={saving || loading || !projects.length} style={buttonStyle}>{saving?"Saving request…":"Save assessment request"}</button></div>
    </form>
    {message && <p role="status" style={{margin:0,color:"#c7dc9a",fontSize:13,lineHeight:1.5}}>{message}</p>}
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:12}}>
        <h4 style={{margin:0,color:"#e8edf2",fontSize:14}}>Recent assessment requests</h4>
        <button onClick={load} style={{...buttonStyle,padding:"7px 10px",fontSize:11}}>Refresh</button>
      </div>
      {loading ? <p style={mutedStyle}>Loading requests…</p> : assessments.length === 0 ? <p style={mutedStyle}>No assessment requests yet.</p> :
        <div style={{display:"grid",gap:9}}>{assessments.map(a=><article key={a.id} style={itemStyle}>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}>
            <b style={{color:"#edf2f7",fontSize:13}}>{projectName(a.project_id)}</b>
            <span style={{fontSize:10,letterSpacing:1,color:a.status==="queued"?"#e5c477":"#b7e66b"}}>{a.status.toUpperCase()}</span>
          </div>
          <p style={{margin:"7px 0 0",fontSize:12,color:"#91a0ac"}}>{a.summary || "Assessment request recorded."}</p>
          <small style={{display:"block",marginTop:7,color:"#657481",fontSize:10}}>{new Date(a.created_at).toLocaleString()}</small>
        </article>)}</div>}
    </div>
    <p style={{margin:0,fontSize:11,color:"#71808d",lineHeight:1.5}}>Requests are private to your account. An approval record is stored alongside each request, and no network activity is initiated.</p>
  </div>;
}

const labelStyle = {display:"block",fontSize:11,letterSpacing:1,color:"#9eacb8"};
const inputStyle = {display:"block",boxSizing:"border-box",width:"100%",marginTop:7,padding:12,borderRadius:8,border:"1px solid #34414c",background:"#0b1117",color:"#fff",fontSize:14};
const buttonStyle = {border:0,borderRadius:8,padding:"11px 16px",background:"#b7e66b",color:"#10170a",fontWeight:700,cursor:"pointer"};
const mutedStyle = {color:"#8d9ba7",fontSize:13};
const itemStyle = {border:"1px solid #2b3742",borderRadius:10,padding:13,background:"#10171e"};
