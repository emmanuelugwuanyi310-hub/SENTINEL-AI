"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function AssetWorkspace() {
  const supabase = createClient();
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadProjects() {
    setLoading(true);
    const { data, error } = await supabase.from("sentinel_projects")
      .select("id,name,description,status,created_at")
      .order("created_at", { ascending: false });
    if (error) setMessage("Could not load projects: " + error.message);
    else setProjects(data || []);
    setLoading(false);
  }

  useEffect(() => { loadProjects(); }, []);

  async function createProject(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setMessage("");
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setMessage("Your session expired. Sign in again.");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("sentinel_projects").insert({
      owner_id: authData.user.id,
      name: name.trim(),
      description: description.trim() || null,
      status: "draft"
    });
    if (error) setMessage("Could not save project: " + error.message);
    else {
      setName("");
      setDescription("");
      setMessage("Project saved to your private workspace.");
      await loadProjects();
    }
    setSaving(false);
  }

  return <div style={{display:"grid",gap:20}}>
    <form onSubmit={createProject} style={{display:"grid",gap:12,maxWidth:620}}>
      <label style={labelStyle}>PROJECT NAME<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. My portfolio website" style={inputStyle}/></label>
      <label style={labelStyle}>DESCRIPTION (OPTIONAL)<textarea maxLength={500} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What does this project include?" rows={3} style={{...inputStyle,resize:"vertical"}}/></label>
      <div><button disabled={saving} style={buttonStyle}>{saving?"Saving…":"Create project"}</button></div>
    </form>
    {message && <p role="status" style={{color:"#c7dc9a",fontSize:13}}>{message}</p>}
    <div>
      <h4 style={{color:"#e8edf2",fontSize:14,marginBottom:12}}>Your projects</h4>
      {loading ? <p style={mutedStyle}>Loading private projects…</p> : projects.length === 0 ? <p style={mutedStyle}>No projects yet. Create one above to begin organizing approved assets.</p> :
        <div style={{display:"grid",gap:10}}>{projects.map(project=><article key={project.id} style={{border:"1px solid #2b3742",borderRadius:10,padding:14,background:"#10171e"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}><b style={{color:"#edf2f7"}}>{project.name}</b><span style={{fontSize:10,color:"#b7e66b",letterSpacing:1}}>{project.status.toUpperCase()}</span></div>
          {project.description && <p style={{fontSize:13,color:"#98a6b2",margin:"8px 0 0"}}>{project.description}</p>}
        </article>)}</div>}
    </div>
    <p style={{fontSize:11,color:"#71808d",lineHeight:1.5}}>Projects are isolated by Supabase Row Level Security. This screen does not scan assets or initiate network requests.</p>
  </div>;
}

const labelStyle = {display:"block",fontSize:11,letterSpacing:1,color:"#9eacb8"};
const inputStyle = {display:"block",boxSizing:"border-box",width:"100%",marginTop:7,padding:12,borderRadius:8,border:"1px solid #34414c",background:"#0b1117",color:"#fff",fontSize:14};
const buttonStyle = {border:0,borderRadius:8,padding:"11px 16px",background:"#b7e66b",color:"#10170a",fontWeight:700};
const mutedStyle = {color:"#8d9ba7",fontSize:13};
