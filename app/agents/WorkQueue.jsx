"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function WorkQueue() {
  const supabase = createClient();
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [assets, setAssets] = useState([]);
  const [items, setItems] = useState([]);
  const [kind, setKind] = useState("asset_metadata_validation");
  const [assetId, setAssetId] = useState("");
  const [title, setTitle] = useState("SENTINEL assessment report");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadProjects() {
    const { data, error } = await supabase.from("sentinel_projects")
      .select("id,name").order("created_at", { ascending: false });
    if (error) setMessage("Could not load projects: " + error.message);
    else {
      setProjects(data || []);
      setProjectId(current => current && (data || []).some(p => p.id === current) ? current : (data?.[0]?.id || ""));
    }
    setLoading(false);
  }

  async function loadProjectWork(project) {
    if (!project) {
      setAssets([]);
      setItems([]);
      return;
    }
    const [assetResult, workResult] = await Promise.all([
      supabase.from("sentinel_assets").select("id,asset_type,identifier").eq("project_id", project).order("created_at", { ascending: false }),
      supabase.from("sentinel_work_items").select("id,kind,status,attempts,max_attempts,result,error_message,created_at,completed_at").eq("project_id", project).order("created_at", { ascending: false }).limit(20)
    ]);
    if (assetResult.error) setMessage("Could not load assets: " + assetResult.error.message);
    else {
      setAssets(assetResult.data || []);
      setAssetId(current => current && (assetResult.data || []).some(a => a.id === current) ? current : (assetResult.data?.[0]?.id || ""));
    }
    if (workResult.error) setMessage("Could not load work queue: " + workResult.error.message);
    else setItems(workResult.data || []);
  }

  useEffect(() => { loadProjects(); }, []);
  useEffect(() => { loadProjectWork(projectId); }, [projectId]);

  async function enqueue(event) {
    event.preventDefault();
    setMessage("");
    if (!projectId) return setMessage("Create a project in Assets first.");
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) return setMessage("Your session expired. Sign in again.");

    let payload;
    if (kind === "asset_metadata_validation") {
      const asset = assets.find(item => item.id === assetId);
      if (!asset) return setMessage("Choose a registered asset first.");
      payload = { asset_type: asset.asset_type, identifier: asset.identifier };
    } else {
      if (!title.trim()) return setMessage("Enter a report title.");
      payload = { title: title.trim(), summary: summary.trim(), findings: [] };
    }

    setSaving(true);
    const { error } = await supabase.from("sentinel_work_items").insert({
      owner_id: authData.user.id,
      project_id: projectId,
      kind,
      payload
    });
    if (error) setMessage("Could not queue work: " + error.message);
    else {
      setMessage("Work item queued. It will run when the separate worker is online.");
      await loadProjectWork(projectId);
    }
    setSaving(false);
  }

  return <section style={{marginTop:22,paddingTop:20,borderTop:"1px solid #2a3540",display:"grid",gap:13}}>
    <div>
      <h3 style={{margin:"0 0 5px",fontSize:14,color:"#e8edf2"}}>Persistent work queue</h3>
      <p style={{margin:0,fontSize:11,color:"#8d9ba7",lineHeight:1.6}}>Queue safe background jobs that remain saved if you close the app. The separate worker must be deployed before jobs can execute.</p>
    </div>
    {loading ? <p style={{color:"#8d9ba7",fontSize:12}}>Loading projects…</p> : projects.length === 0 ? <p style={{color:"#8d9ba7",fontSize:12}}>Create a project in Assets before queueing work.</p> : <>
      <label style={labelStyle}>PROJECT
        <select value={projectId} onChange={e=>setProjectId(e.target.value)} style={inputStyle}>
          {projects.map(project=><option key={project.id} value={project.id}>{project.name}</option>)}
        </select>
      </label>
      <form onSubmit={enqueue} style={{display:"grid",gap:11,maxWidth:620}}>
        <label style={labelStyle}>TASK TYPE
          <select value={kind} onChange={e=>setKind(e.target.value)} style={inputStyle}>
            <option value="asset_metadata_validation">Validate registered asset details</option>
            <option value="report_generation">Create report draft from supplied summary</option>
          </select>
        </label>
        {kind === "asset_metadata_validation" ? <label style={labelStyle}>REGISTERED ASSET
          <select value={assetId} onChange={e=>setAssetId(e.target.value)} style={inputStyle}>
            <option value="">Choose an asset</option>
            {assets.map(asset=><option key={asset.id} value={asset.id}>{asset.identifier}</option>)}
          </select>
        </label> : <>
          <label style={labelStyle}>REPORT TITLE
            <input maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} style={inputStyle}/>
          </label>
          <label style={labelStyle}>SUMMARY / SOURCE NOTES
            <textarea maxLength={4000} rows={3} value={summary} onChange={e=>setSummary(e.target.value)} placeholder="Add supplied notes. The worker will not invent findings." style={{...inputStyle,resize:"vertical"}}/>
          </label>
        </>}
        <div><button disabled={saving || (kind === "asset_metadata_validation" && !assets.length)} style={buttonStyle}>{saving ? "Queueing…" : "Add to background queue"}</button></div>
      </form>
      {message && <p role="status" style={{margin:0,color:"#c7dc9a",fontSize:12,lineHeight:1.5}}>{message}</p>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginTop:6}}>
        <b style={{fontSize:12,color:"#e8edf2"}}>Recent work items</b>
        <button onClick={()=>loadProjectWork(projectId)} style={{...buttonStyle,padding:"7px 10px",fontSize:10}}>Refresh status</button>
      </div>
      {items.length === 0 ? <p style={{margin:0,color:"#8d9ba7",fontSize:12}}>No background work has been queued for this project.</p> : <div style={{display:"grid",gap:8}}>
        {items.map(item=><article key={item.id} style={itemStyle}>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}>
            <b style={{fontSize:11,color:"#e8edf2"}}>{item.kind === "asset_metadata_validation" ? "Asset metadata validation" : "Report generation"}</b>
            <span style={{fontSize:9,letterSpacing:.7,color:item.status==="completed"?"#b7e66b":item.status==="failed"?"#f28b82":"#d7c18d"}}>{item.status.toUpperCase()}</span>
          </div>
          <small style={{display:"block",marginTop:6,color:"#71808d",fontSize:10}}>Attempts: {item.attempts}/{item.max_attempts} · {new Date(item.created_at).toLocaleString()}</small>
          {item.error_message && <p style={{margin:"7px 0 0",fontSize:11,color:"#f28b82"}}>{item.error_message}</p>}
          {item.result && <p style={{margin:"7px 0 0",fontSize:11,color:"#aab7c3"}}>{item.result.note || (item.result.valid ? "Metadata check completed; no network activity." : "Task result saved.")}</p>}
        </article>)}
      </div>}
    </>}
    <p style={{margin:0,fontSize:10,color:"#71808d",lineHeight:1.5}}>Current task handlers only process stored metadata and supplied report notes. They do not contact targets, run scans, or execute code.</p>
  </section>;
}

const labelStyle = {display:"block",fontSize:10,letterSpacing:1,color:"#9eacb8"};
const inputStyle = {display:"block",boxSizing:"border-box",width:"100%",marginTop:7,padding:11,borderRadius:8,border:"1px solid #34414c",background:"#0b1117",color:"#fff",fontSize:13};
const buttonStyle = {border:0,borderRadius:8,padding:"10px 14px",background:"#b7e66b",color:"#10170a",fontWeight:700,cursor:"pointer",fontSize:11};
const itemStyle = {border:"1px solid #2b3742",borderRadius:9,padding:11,background:"#10171e"};
