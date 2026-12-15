"use client";

import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth/callback" } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) return setMessage(result.error.message);
    if (mode === "signup" && !result.data.session) {
      setMessage("Account created. Check your email to confirm it, then return here to sign in.");
      return;
    }
    window.location.href = "/";
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#090d12",color:"#edf2f7",fontFamily:"Arial,sans-serif"}}>
      <section style={{width:"100%",maxWidth:420,border:"1px solid #27313a",borderRadius:18,padding:28,background:"#111820",boxShadow:"0 24px 80px #0008"}}>
        <div style={{fontSize:12,letterSpacing:3,color:"#b7e66b",fontWeight:700}}>SENTINEL AI</div>
        <h1 style={{fontSize:28,margin:"18px 0 8px"}}>{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
        <p style={{color:"#9aa8b5",fontSize:14,lineHeight:1.6}}>Sign in to your private security workspace. Use an email you can access.</p>
        <form onSubmit={submit} style={{display:"grid",gap:14,marginTop:24}}>
          <label style={{fontSize:12,color:"#aeb9c4"}}>EMAIL<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} style={fieldStyle}/></label>
          <label style={{fontSize:12,color:"#aeb9c4"}}>PASSWORD<input required minLength={8} type="password" autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} style={fieldStyle}/></label>
          <button disabled={busy} style={{border:0,borderRadius:9,padding:14,background:"#b7e66b",color:"#10170a",fontWeight:700,fontSize:14,marginTop:4}}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"}</button>
        </form>
        <button onClick={()=>{setMode(mode==="signup"?"signin":"signup");setMessage("");}} style={{background:"transparent",border:0,color:"#b7e66b",marginTop:18,padding:0}}>{mode==="signup"?"Already have an account? Sign in":"New here? Create an account"}</button>
        {message && <p role="status" style={{fontSize:13,color:"#f0c674",lineHeight:1.5,marginTop:18}}>{message}</p>}
        <p style={{fontSize:11,color:"#71808d",lineHeight:1.5,marginTop:24}}>Authorized defensive security use only. Never assess systems without permission.</p>
      </section>
    </main>
  );
}

const fieldStyle = {display:"block",boxSizing:"border-box",width:"100%",marginTop:8,padding:13,borderRadius:8,border:"1px solid #34414c",background:"#0b1117",color:"#fff",fontSize:15,outline:"none"};
