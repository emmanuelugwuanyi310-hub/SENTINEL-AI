"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function AssetWorkspace() {
  const supabase = createClient();
  const [projects, setProjects] = useState([]);
  const [assets, setAssets] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [assetType, setAssetType] = useState("web_app");
  const [identifier, setIdentifier] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadProjects() {
    setLoading(true);
    const { data, error } = await supabase.from("sentinel_projects")
      .select("id,name,description,status,created_at")
      .order("created_at", { ascending: false });
    if (error) setMessage("Could not load projects: " + error.message);
    else {
      const rows = data || [];
      setProjects(rows);
      setSelectedProject(current => current && rows.some(p => p.id === current) ? current : (rows[0]?.id || ""));
    }
    setLoading(false);
  }

  async function loadAssets(projectId) {
    if (!projectId) {
      setAssets([]);
      return;
    }
    setAssetsLoading(true);
    const { data, error } = await supabase.from("sentinel_assets")
      .select("id,project_id,asset_type,identifier,notes,created_at")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) setMessage("Could not load assets: " + error.message);
    else setAssets(data || []);
    setAssetsLoading(false);
  }

  useEffect(() => { loadProjects(); }, []);
  useEffect(() => { loadAssets(selectedProject); }, [selectedProject]);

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
    const { data, error } = await supabase.from("sentinel_projects").insert({
      owner_id: authData.user.id,
      name: name.trim(),
      description: description.trim() || null,
      status: "draft"
    }).select("id").single();
    if (error) setMessage("Could not save project: " + error.message);
    else {
      setName("");
      setDescription("");
      setSelectedProject(data.id);
      setMessage("Project saved to your private workspace.");
      await loadProjects();
    }
    setSaving(false);
  }

  async function createAsset(event) {
    event.preventDefault();
    if (!selectedProject || !identifier.trim()) return;
    setSaving(true);
    setMessage("");
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setMessage("Your session expired. Sign in again.");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("sentinel_assets").insert({
      project_id: selectedProject,
      owner_id: authData.user.id,
      asset_type: assetType,
      identifier: identifier.trim(),
      notes: notes.trim() || null
    });
    if (error) setMessage("Could not save asset: " + error.message);
    else {
      setIdentifier("");
      setNotes("");
      setMessage("Asset added to this project. No connection or scan was attempted.");
      await loadAssets(selectedProject);
    }
    setSaving(false);
  }

  const typeLabel = value => ({
    web_app: "Web application",
    api: "API",
    domain: "Domain",
    ip: "IP address",
    repository: "Code repository",
    other: "Other"
  }[value] || value);

  return <div style={{display:"grid",gap:22}}>
    <section style={{display:"grid",gap:12}}>
      <h4 style={sectionTitle}>Create a project</h4>
      <form onSubmit={createProject} style={{display:"grid",gap:12,maxWidth:620}}>
        <label style={labelStyle}>PROJECT NAME<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. My portfolio website" style={inputStyle}/></label>
        <label style={labelStyle}>DESCRIPTION (OPTIONAL)<textarea maxLength={500} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What does this project include?" rows={2} style={{...inputStyle,resize:"vertical"}}/></label>
        <div><button disabled={saving} style={buttonStyle}>{saving?"Saving…":"Create project"}</button></div>
      </form>
    </section>

    <section style={{display:"grid",gap:12}}>
      <div>
        <h4 style={sectionTitle}>Asset inventory</h4>
        <p style={mutedStyle}>Choose a project, then register assets that you own or are authorized to review.</p>
      </div>
      {loading ? <p style={mutedStyle}>Loading private projects…</p> : projects.length === 0 ? <p style={mutedStyle}>Create a project above before adding assets.</p> : <>
        <label style={labelStyle}>SELECT PROJECT
          <select value={selectedProject} onChange={e=>setSelectedProject(e.target.value)} style={inputStyle}>
            {projects.map(project=><option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </label>
        <form onSubmit={createAsset} style={{display:"grid",gap:12,maxWidth:620}}>
          <label style={labelStyle}>ASSET TYPE
            <select value={assetType} onChange={e=>setAssetType(e.target.value)} style={inputStyle}>
              <option value="web_app">Web application</option>
              <option value="api">API</option>
              <option value="domain">Domain</option>
              <option value="ip">IP address</option>
              <option value="repository">Code repository</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label style={labelStyle}>ASSET IDENTIFIER
            <input required maxLength={500} value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="https://your-site.example or github.com/you/project" style={inputStyle}/>
          </label>
          <label style={labelStyle}>NOTES (OPTIONAL)
            <textarea maxLength={1000} rows={2} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Ownership or scope notes (do not enter passwords or API keys)." style={{...inputStyle,resize:"vertical"}}/>
          </label>
          <div><button disabled={saving || !selectedProject} style={buttonStyle}>{saving?"Saving…":"Add asset to project"}</button></div>
        </form>
        <div style={{display:"grid",gap:10}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <h4 style={sectionTitle}>Registered assets</h4>
            <span style={mutedStyle}>{assets.length} listed</span>
          </div>
          {assetsLoading ? <p style={mutedStyle}>Loading assets…</p> : assets.length === 0 ? <p style={mutedStyle}>No assets registered for this project yet.</p> :
            assets.map(asset=><article key={asset.id} style={itemStyle}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}>
                <b style={{color:"#edf2f7",fontSize:13,overflowWrap:"anywhere"}}>{asset.identifier}</b>
                <span style={typeStyle}>{typeLabel(asset.asset_type)}</span>
              </div>
              {asset.notes && <p style={{fontSize:12,color:"#98a6b2",margin:"8px 0 0"}}>{asset.notes}</p>}
            </article>)}
        </div>
      </>}
    </section>
    {message && <p role="status" style={{color:"#c7dc9a",fontSize:13,lineHeight:1.5}}>{message}</p>}
    <p style={{fontSize:11,color:"#71808d",lineHeight:1.5}}>Projects and assets are isolated by Supabase Row Level Security. Registration only stores the details you enter. SENTINEL does not connect to, probe or scan these assets.</p>
  </div>;
}

const labelStyle = {display:"block",fontSize:11,letterSpacing:1,color:"#9eacb8"};
const inputStyle = {display:"block",boxSizing:"border-box",width:"100%",marginTop:7,padding:12,borderRadius:8,border:"1px solid #34414c",background:"#0b1117",color:"#fff",fontSize:14};
const buttonStyle = {border:0,borderRadius:8,padding:"11px 16px",background:"#b7e66b",color:"#10170a",fontWeight:700,cursor:"pointer"};
const mutedStyle = {color:"#8d9ba7",fontSize:13,lineHeight:1.5};
const sectionTitle = {color:"#e8edf2",fontSize:14,margin:0};
const itemStyle = {border:"1px solid #2b3742",borderRadius:10,padding:14,background:"#10171e"};
const typeStyle = {fontSize:10,color:"#b7e66b",letterSpacing:.5,whiteSpace:"nowrap"};
