import { useState, useEffect, useRef } from "react";

const SK = "kz-v2";
const AK = "kz-apikey-openai";
const load = () => { try { const r = localStorage.getItem(SK); return r ? JSON.parse(r) : null; } catch { return null; } };
const save = (d) => { try { localStorage.setItem(SK, JSON.stringify(d)); } catch {} };
const loadKey = () => { try { return localStorage.getItem(AK) || ""; } catch { return ""; } };
const saveKey = (k) => { try { localStorage.setItem(AK, k); } catch {} };
const todayKey = () => new Date().toISOString().split("T")[0];

// ─── API Key Gate ─────────────────────────────────────────────────────────────
function ApiKeyGate({ onKey }) {
  const [val, setVal] = useState("");
  return (
    <div style={{minHeight:"100vh",background:"#0a0a0d",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Cormorant Garamond',Georgia,serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inconsolata:wght@300;400;500&display=swap');*{box-sizing:border-box;margin:0;padding:0}`}</style>
      <div style={{background:"#111115",border:"1px solid #1e1e24",borderRadius:18,padding:28,width:"100%",maxWidth:400}}>
        <div style={{fontSize:36,textAlign:"center",marginBottom:12}}>🔑</div>
        <h2 style={{fontSize:24,fontStyle:"italic",fontWeight:300,color:"#e8e0d4",marginBottom:8,textAlign:"center"}}>Anthropic API-Key</h2>
        <p style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#666",lineHeight:1.6,marginBottom:20,textAlign:"center"}}>
          Für die KI-Funktionen benötigst du einen API-Key von OpenAI (ChatGPT).
        </p>
        <p style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#c8a96e",lineHeight:1.6,marginBottom:20,textAlign:"center"}}>
          → <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{color:"#c8a96e"}}>platform.openai.com/api-keys</a> → Create new secret key
        </p>
        <input type="password" placeholder="sk-..." value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==="Enter"&&val.startsWith("sk-")&&onKey(val)}
          style={{width:"100%",background:"#0f0f12",border:"1px solid #2a2a30",borderRadius:10,color:"#d4cfc8",fontFamily:"'Inconsolata',monospace",fontSize:14,padding:"12px 14px",outline:"none",marginBottom:12}}/>
        <button onClick={()=>val.startsWith("sk-")&&onKey(val)} disabled={!val.startsWith("sk-")}
          style={{width:"100%",padding:14,borderRadius:10,border:"none",background:val.startsWith("sk-")?"#c8a96e":"#333",color:val.startsWith("sk-")?"#0a0a0d":"#666",fontFamily:"'Inconsolata',monospace",fontSize:14,cursor:val.startsWith("sk-")?"pointer":"not-allowed",transition:"all .2s"}}>
          Speichern & starten →
        </button>
        <p style={{fontFamily:"'Inconsolata',monospace",fontSize:9,color:"#444",lineHeight:1.6,marginTop:14,textAlign:"center"}}>
          Der Key wird nur lokal in deinem Browser gespeichert und nie weitergegeben.
        </p>
      </div>
    </div>
  );
}

function calcGoal(profile) {
  const { age, weight, height, sex, activity, goal } = profile;
  if (!age || !weight || !height) return 2000;
  let bmr = sex === "m" ? 10*weight + 6.25*height - 5*age + 5 : 10*weight + 6.25*height - 5*age - 161;
  const factors = { sedentary:1.2, light:1.375, moderate:1.55, active:1.725, veryActive:1.9 };
  let tdee = bmr * (factors[activity] || 1.55);
  if (goal === "lose") tdee -= 500;
  if (goal === "gain") tdee += 300;
  return Math.round(tdee);
}

const MEALS = [
  { id:"breakfast", label:"Frühstück",   emoji:"🌅", timeHint:"07:00–10:00" },
  { id:"lunch",     label:"Mittagessen", emoji:"☀️", timeHint:"12:00–14:00" },
  { id:"snack",     label:"Snacks",      emoji:"🍎", timeHint:"zwischendurch" },
  { id:"dinner",    label:"Abendessen",  emoji:"🌙", timeHint:"18:00–21:00" },
];

const STEPS = [
  { key:"name",     label:"Wie heißt du?",         type:"text",   placeholder:"Dein Name" },
  { key:"sex",      label:"Geschlecht",              type:"choice", options:[{v:"m",l:"Mann"},{v:"f",l:"Frau"}] },
  { key:"age",      label:"Wie alt bist du?",        type:"number", placeholder:"Jahre", unit:"Jahre" },
  { key:"weight",   label:"Aktuelles Gewicht",       type:"number", placeholder:"kg", unit:"kg" },
  { key:"height",   label:"Körpergröße",             type:"number", placeholder:"cm", unit:"cm" },
  { key:"activity", label:"Wie aktiv bist du?",      type:"choice", options:[
    {v:"sedentary",l:"Wenig (Bürojob, kein Sport)"},{v:"light",l:"Leicht aktiv (1–2×/Woche)"},
    {v:"moderate",l:"Mäßig aktiv (3–4×/Woche)"},{v:"active",l:"Sehr aktiv (5+/Woche)"},{v:"veryActive",l:"Extrem aktiv (tägl. intensiv)"},
  ]},
  { key:"goal",     label:"Was ist dein Ziel?",      type:"choice", options:[
    {v:"lose",l:"Abnehmen (−500 kcal)"},{v:"hold",l:"Gewicht halten"},{v:"gain",l:"Zunehmen (+300 kcal)"},
  ]},
  { key:"diet",     label:"Ernährungsweise",         type:"multiChoice", options:[
    {v:"omnivore",l:"Alles"},{v:"vegetarian",l:"Vegetarisch"},{v:"vegan",l:"Vegan"},
    {v:"lowCarb",l:"Low-Carb"},{v:"glutenFree",l:"Glutenfrei"},{v:"lactoseFree",l:"Laktosefrei"},
  ]},
  { key:"likes",    label:"Was isst du gerne?",      type:"text", placeholder:"z. B. Pasta, Salate, Eier…" },
  { key:"dislikes", label:"Was magst du nicht?",     type:"text", placeholder:"z. B. Pilze, Fisch…" },
];

// ─── Onboarding ───────────────────────────────────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({});
  const [val, setVal] = useState("");
  const [multiVal, setMultiVal] = useState([]);
  const cur = STEPS[step];
  const isLast = step === STEPS.length - 1;

  function goNext() {
    let value = cur.type === "multiChoice" ? (multiVal.length ? multiVal : ["omnivore"]) : val;
    if (cur.type !== "multiChoice" && !value) return;
    const next = { ...profile, [cur.key]: value };
    setProfile(next);
    if (isLast) { onDone({ ...next, calorieGoal: calcGoal(next) }); }
    else { setStep(s=>s+1); setVal(""); setMultiVal([]); }
  }
  function goBack() { if (step===0) return; setStep(s=>s-1); setVal(profile[STEPS[step-1].key]||""); setMultiVal(Array.isArray(profile[STEPS[step-1].key])?profile[STEPS[step-1].key]:[]); }
  function toggleMulti(v) { setMultiVal(p=>p.includes(v)?p.filter(x=>x!==v):[...p,v]); }

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0d",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Cormorant Garamond',Georgia,serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inconsolata:wght@300;400;500&display=swap');*{box-sizing:border-box;margin:0;padding:0}.ob-choice{padding:12px 16px;border-radius:10px;border:1px solid #2a2a30;background:#111115;color:#d4cfc8;font-family:'Inconsolata',monospace;font-size:13px;cursor:pointer;transition:all .2s;text-align:left}.ob-choice:hover{border-color:#c8a96e}.ob-choice.sel{border-color:#c8a96e;background:#1a160e;color:#c8a96e}.ob-input{width:100%;background:#111115;border:1px solid #2a2a30;border-radius:10px;color:#d4cfc8;font-family:'Inconsolata',monospace;font-size:16px;padding:14px 16px;outline:none;transition:border-color .2s}.ob-input:focus{border-color:#c8a96e}.ob-btn{width:100%;padding:14px;border-radius:10px;border:none;background:#c8a96e;color:#0a0a0d;font-family:'Inconsolata',monospace;font-size:14px;font-weight:500;cursor:pointer;transition:all .2s}.ob-btn:hover{background:#d4b87a}.ob-btn:disabled{opacity:.4;cursor:not-allowed}.ob-card{background:#111115;border:1px solid #1e1e24;border-radius:18px;padding:28px;width:100%;max-width:400px;animation:fadeUp .35s ease}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{width:"100%",maxWidth:400,marginBottom:28}}>
        <div style={{height:2,background:"#1e1e24",borderRadius:1}}><div style={{height:"100%",width:`${(step/STEPS.length)*100}%`,background:"#c8a96e",borderRadius:1,transition:"width .4s"}}/></div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}><span style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555",letterSpacing:".1em"}}>PROFIL ERSTELLEN</span><span style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555"}}>{step+1}/{STEPS.length}</span></div>
      </div>
      <div className="ob-card">
        <h2 style={{fontSize:26,fontStyle:"italic",fontWeight:300,color:"#e8e0d4",marginBottom:20,lineHeight:1.2}}>{cur.label}</h2>
        {cur.type==="text"&&<input className="ob-input" placeholder={cur.placeholder} value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==="Enter"&&val&&goNext()} autoFocus/>}
        {cur.type==="number"&&<div style={{position:"relative"}}><input className="ob-input" type="number" placeholder={cur.placeholder} value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==="Enter"&&val&&goNext()} autoFocus style={{paddingRight:cur.unit?60:16}}/>{cur.unit&&<span style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",fontFamily:"'Inconsolata',monospace",fontSize:12,color:"#555"}}>{cur.unit}</span>}</div>}
        {cur.type==="choice"&&<div style={{display:"flex",flexDirection:"column",gap:8}}>{cur.options.map(o=><button key={o.v} className={`ob-choice${val===o.v?" sel":""}`} onClick={()=>setVal(o.v)}>{o.l}</button>)}</div>}
        {cur.type==="multiChoice"&&<div style={{display:"flex",flexWrap:"wrap",gap:8}}>{cur.options.map(o=><button key={o.v} className={`ob-choice${multiVal.includes(o.v)?" sel":""}`} onClick={()=>toggleMulti(o.v)} style={{flex:"1 1 calc(50% - 4px)"}}>{o.l}</button>)}</div>}
        <div style={{display:"flex",gap:8,marginTop:20}}>
          {step>0&&<button className="ob-btn" onClick={goBack} style={{background:"#1e1e24",color:"#888",flex:"0 0 44px",fontSize:18}}>←</button>}
          <button className="ob-btn" onClick={goNext} disabled={cur.type!=="multiChoice"&&!val}>{isLast?"App starten →":"Weiter →"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── AI Suggestion ────────────────────────────────────────────────────────────
function AISuggestion({ profile, mealType, todayEntries, calorieGoal }) {
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const mealInfo = MEALS.find(m=>m.id===mealType);
  const usedKcal = todayEntries.reduce((s,e)=>s+e.kcal,0);
  const mealBudgets = {breakfast:.25,lunch:.35,snack:.1,dinner:.3};
  const budget = Math.round(calorieGoal*(mealBudgets[mealType]||.25));

  async function fetchSuggestion() {
    setOpen(true);
    if (suggestion) return;
    setLoading(true);
    try {
      const dietStr = Array.isArray(profile.diet) ? profile.diet.join(", ") : "alles";
      const prompt = `Du bist ein Ernährungsberater. Schlage eine Mahlzeit für ${mealInfo.label} vor.\nProfil: Ziel=${profile.goal==="lose"?"Abnehmen":profile.goal==="gain"?"Zunehmen":"Halten"}, Ernährung=${dietStr}, Mag=${profile.likes||"alles"}, Mag nicht=${profile.dislikes||"nichts"}, Budget ~${budget} kcal.\nAntworte NUR mit JSON (kein Markdown):\n{"name":"...","description":"...","kcal":Zahl,"emoji":"...","ingredients":["..."],"tip":"..."}`;
      const res = await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${loadKey()}`},body:JSON.stringify({model:"gpt-4o-mini",max_tokens:1000,messages:[{role:"user",content:prompt}]})});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("Empty response");
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("No JSON");
      setSuggestion(JSON.parse(m[0]));
    } catch(e) { setSuggestion({name:"Fehler",description:`(${e.message})`,kcal:0,emoji:"⚠️",ingredients:[],tip:""}); }
    setLoading(false);
  }

  return (
    <div style={{marginBottom:6}}>
      <button onClick={fetchSuggestion} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"1px dashed #2a2a34",borderRadius:8,padding:"7px 12px",color:"#c8a96e",cursor:"pointer",fontFamily:"'Inconsolata',monospace",fontSize:11,letterSpacing:".06em",transition:"all .2s",width:"100%"}} onMouseEnter={e=>e.currentTarget.style.borderColor="#c8a96e"} onMouseLeave={e=>e.currentTarget.style.borderColor="#2a2a34"}>
        <span style={{fontSize:14}}>✨</span>KI-Vorschlag für {mealInfo.label}
      </button>
      {open&&(
        <div style={{marginTop:8,background:"#12100e",border:"1px solid #2a2418",borderRadius:12,padding:14,animation:"fadeUp .25s ease"}}>
          {loading ? <div style={{display:"flex",alignItems:"center",gap:8,color:"#666",fontFamily:"'Inconsolata',monospace",fontSize:12}}><span style={{animation:"spin 1s linear infinite",display:"inline-block"}}>◌</span>Claude denkt nach…</div>
          : suggestion&&(<div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{fontSize:24}}>{suggestion.emoji}</span>
              <div><div style={{fontSize:15,fontWeight:600,color:"#e8e0d4"}}>{suggestion.name}</div><div style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#c8a96e"}}>{suggestion.kcal} kcal</div></div>
              <button onClick={()=>setOpen(false)} style={{marginLeft:"auto",background:"none",border:"none",color:"#444",cursor:"pointer",fontSize:16}}>×</button>
            </div>
            <p style={{fontSize:13,color:"#a09890",lineHeight:1.5,marginBottom:8}}>{suggestion.description}</p>
            {suggestion.ingredients?.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:8}}>{suggestion.ingredients.map((ing,i)=><span key={i} style={{background:"#1e1c18",border:"1px solid #2e2a20",borderRadius:20,padding:"2px 8px",fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#888"}}>{ing}</span>)}</div>}
            {suggestion.tip&&<p style={{fontSize:11,fontStyle:"italic",color:"#666",borderTop:"1px solid #1e1e24",paddingTop:8}}>💡 {suggestion.tip}</p>}
            <button onClick={()=>{window.dispatchEvent(new CustomEvent("addSuggestion",{detail:{meal:mealType,entry:{id:Date.now(),name:suggestion.name,kcal:suggestion.kcal,emoji:suggestion.emoji,time:new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}}}));setOpen(false);}} style={{marginTop:10,width:"100%",background:"#1e1c18",border:"1px solid #c8a96e",borderRadius:8,padding:"8px",color:"#c8a96e",fontFamily:"'Inconsolata',monospace",fontSize:12,cursor:"pointer",transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.background="#c8a96e";e.currentTarget.style.color="#0a0a0d"}} onMouseLeave={e=>{e.currentTarget.style.background="#1e1c18";e.currentTarget.style.color="#c8a96e"}}>✓ Hinzufügen</button>
          </div>)}
        </div>
      )}
    </div>
  );
}

// ─── Voice Entry ──────────────────────────────────────────────────────────────
function VoiceEntry({ mealId, onAdd }) {
  const [state, setState] = useState("idle"); // idle | recording | parsing | preview | error
  const [transcript, setTranscript] = useState("");
  const [parsed, setParsed] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const recognitionRef = useRef(null);
  const mealInfo = MEALS.find(m=>m.id===mealId);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const supported = !!SpeechRecognition;

  function startRecording() {
    if (!supported) { setErrorMsg("Spracherkennung wird von diesem Browser nicht unterstützt. Bitte nutze Safari auf iPhone."); setState("error"); return; }
    const r = new SpeechRecognition();
    r.lang = "de-DE";
    r.continuous = false;
    r.interimResults = false;
    recognitionRef.current = r;
    r.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text);
      setState("parsing");
      parseWithAI(text);
    };
    r.onerror = (e) => { setErrorMsg("Mikrofon-Fehler: " + e.error); setState("error"); };
    r.onend = () => { if (state === "recording") setState("idle"); };
    r.start();
    setState("recording");
  }

  function stopRecording() {
    recognitionRef.current?.stop();
  }

  async function parseWithAI(text) {
    try {
      const prompt = `Der Nutzer hat folgendes gesagt, was er gerade gegessen hat: "${text}"

Extrahiere alle genannten Lebensmittel/Gerichte und schätze die Kalorien.
Antworte NUR mit JSON-Array (kein Markdown, keine Erklärung):
[{"name":"Lebensmittel Name","kcal":Zahl,"emoji":"passendes Emoji"}]

Wenn mehrere Dinge genannt wurden, liste sie einzeln auf. Schätze realistisch.`;

      const res = await fetch("https://api.openai.com/v1/chat/completions",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":`Bearer ${loadKey()}`},
        body:JSON.stringify({model:"gpt-4o-mini",max_tokens:1000,messages:[{role:"user",content:prompt}]})
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const txt = data.choices?.[0]?.message?.content?.trim();
      if (!txt) throw new Error("Empty response");
      const m = txt.match(/\[[\s\S]*\]/);
      if (!m) throw new Error("Kein JSON gefunden");
      const items = JSON.parse(m[0]);
      setParsed(items);
      setState("preview");
    } catch(e) {
      setErrorMsg("Fehler beim Parsen: " + e.message);
      setState("error");
    }
  }

  function confirmAll() {
    parsed.forEach(item => onAdd(item.name, item.kcal, item.emoji));
    reset();
  }

  function removeItem(i) {
    const next = parsed.filter((_,idx)=>idx!==i);
    if (next.length === 0) reset();
    else setParsed(next);
  }

  function reset() { setState("idle"); setTranscript(""); setParsed([]); setErrorMsg(""); }

  const totalParsed = parsed.reduce((s,i)=>s+i.kcal,0);

  return (
    <div style={{marginBottom:8}}>
      {/* Mic button */}
      {state === "idle" && (
        <button onClick={startRecording} style={{display:"flex",alignItems:"center",gap:8,width:"100%",background:"#0f1a14",border:"1px solid #1a3028",borderRadius:10,padding:"10px 14px",color:"#6db87a",cursor:"pointer",fontFamily:"'Inconsolata',monospace",fontSize:12,transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="#6db87a";e.currentTarget.style.background="#0f201a"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#1a3028";e.currentTarget.style.background="#0f1a14"}}>
          <span style={{fontSize:20}}>🎙️</span>
          <div style={{textAlign:"left"}}>
            <div>Per Sprache eintragen</div>
            <div style={{fontSize:10,color:"#3d7a52",marginTop:1}}>Einfach sagen was du gegessen hast</div>
          </div>
        </button>
      )}

      {/* Recording */}
      {state === "recording" && (
        <div style={{background:"#0f1a14",border:"1px solid #6db87a",borderRadius:10,padding:"14px",textAlign:"center",animation:"fadeUp .2s ease"}}>
          <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:10}}>
            {[0,1,2,3,4].map(i=>(
              <div key={i} style={{width:4,background:"#6db87a",borderRadius:2,animation:`wave 1s ease-in-out ${i*0.12}s infinite`,height:20}}/>
            ))}
          </div>
          <div style={{fontFamily:"'Inconsolata',monospace",fontSize:12,color:"#6db87a",marginBottom:10}}>Ich höre zu… sprich jetzt</div>
          <div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#3d5a42",marginBottom:12}}>z. B. „Zwei Eier mit Toast und einen Kaffee"</div>
          <button onClick={stopRecording} style={{background:"#1a3028",border:"1px solid #6db87a",borderRadius:8,padding:"8px 20px",color:"#6db87a",fontFamily:"'Inconsolata',monospace",fontSize:12,cursor:"pointer"}}>
            ⏹ Fertig
          </button>
        </div>
      )}

      {/* Parsing */}
      {state === "parsing" && (
        <div style={{background:"#12100e",border:"1px solid #2a2418",borderRadius:10,padding:"14px",textAlign:"center"}}>
          <div style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#666",marginBottom:6}}>Ich habe gehört:</div>
          <div style={{fontStyle:"italic",color:"#c8a96e",fontSize:14,marginBottom:12}}>„{transcript}"</div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,color:"#666",fontFamily:"'Inconsolata',monospace",fontSize:12}}>
            <span style={{animation:"spin 1s linear infinite",display:"inline-block"}}>◌</span>
            Kalorien werden berechnet…
          </div>
        </div>
      )}

      {/* Preview */}
      {state === "preview" && (
        <div className="slide" style={{background:"#12100e",border:"1px solid #2a2418",borderRadius:10,padding:"14px"}}>
          <div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#666",marginBottom:2,letterSpacing:".08em"}}>ERKANNT:</div>
          <div style={{fontStyle:"italic",color:"#888",fontSize:12,marginBottom:10}}>„{transcript}"</div>
          {parsed.map((item,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",background:"#1a1a1e",borderRadius:8,marginBottom:5}}>
              <span style={{fontSize:20}}>{item.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:14,color:"#d4cfc8"}}>{item.name}</div>
              </div>
              <span style={{fontFamily:"'Inconsolata',monospace",fontSize:13,color:"#c8a96e"}}>{item.kcal} kcal</span>
              <button onClick={()=>removeItem(i)} style={{background:"none",border:"none",color:"#444",cursor:"pointer",fontSize:16,padding:"0 2px"}}>×</button>
            </div>
          ))}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",margin:"10px 0 4px",padding:"8px 10px",background:"#1e1c18",borderRadius:8}}>
            <span style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#666"}}>Gesamt</span>
            <span style={{fontFamily:"'Inconsolata',monospace",fontSize:14,color:"#c8a96e",fontWeight:500}}>{totalParsed} kcal</span>
          </div>
          <div style={{display:"flex",gap:8,marginTop:10}}>
            <button onClick={reset} style={{flex:1,background:"#1a1a1e",border:"1px solid #333",borderRadius:8,padding:"9px",color:"#666",fontFamily:"'Inconsolata',monospace",fontSize:12,cursor:"pointer"}}>Nochmal</button>
            <button onClick={confirmAll} style={{flex:2,background:"#c8a96e",border:"none",borderRadius:8,padding:"9px",color:"#0a0a0d",fontFamily:"'Inconsolata',monospace",fontSize:12,cursor:"pointer",fontWeight:500}}>✓ Alle hinzufügen</button>
          </div>
        </div>
      )}

      {/* Error */}
      {state === "error" && (
        <div style={{background:"#1a0e0e",border:"1px solid #3a1010",borderRadius:10,padding:"12px 14px"}}>
          <div style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#e05252",marginBottom:8}}>{errorMsg}</div>
          <button onClick={reset} style={{background:"none",border:"1px solid #3a1010",borderRadius:7,padding:"6px 12px",color:"#888",fontFamily:"'Inconsolata',monospace",fontSize:11,cursor:"pointer"}}>Schließen</button>
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const stored = load();
  const [apiKey, setApiKey] = useState(() => loadKey());
  const [profile, setProfile] = useState(stored?.profile || null);
  const [days, setDays] = useState(stored?.days || {});
  const [view, setView] = useState("today");
  const [addingTo, setAddingTo] = useState(null);
  const [customName, setCustomName] = useState("");
  const [customKcal, setCustomKcal] = useState("");

  const today = todayKey();
  const todayData = days[today] || {breakfast:[],lunch:[],snack:[],dinner:[]};
  const calorieGoal = profile?.calorieGoal || 2000;
  const allEntries = Object.values(todayData).flat();
  const totalKcal = allEntries.reduce((s,e)=>s+e.kcal,0);
  const remaining = calorieGoal - totalKcal;
  const pct = Math.min((totalKcal/calorieGoal)*100,100);

  function persist(newDays) { setDays(newDays); save({profile,days:newDays}); }

  function addEntry(mealId, name, kcal, emoji="🍽️") {
    const entry = {id:Date.now(),name,kcal:Number(kcal),emoji,time:new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})};
    const updated = {...todayData,[mealId]:[...(todayData[mealId]||[]),entry]};
    persist({...days,[today]:updated});
    setAddingTo(null); setCustomName(""); setCustomKcal("");
  }

  function removeEntry(mealId, id) {
    const updated = {...todayData,[mealId]:todayData[mealId].filter(e=>e.id!==id)};
    persist({...days,[today]:updated});
  }

  useEffect(()=>{
    const handler = (e)=>{
      const {meal,entry} = e.detail;
      setDays(prev=>{
        const td = prev[today]||{breakfast:[],lunch:[],snack:[],dinner:[]};
        const updated = {...td,[meal]:[...(td[meal]||[]),entry]};
        const newDays = {...prev,[today]:updated};
        save({profile,days:newDays});
        return newDays;
      });
    };
    window.addEventListener("addSuggestion",handler);
    return ()=>window.removeEventListener("addSuggestion",handler);
  },[profile,today]);

  if (!apiKey) return <ApiKeyGate onKey={(k)=>{saveKey(k);setApiKey(k);}}/>;
  if (!profile) return <Onboarding onDone={(p)=>{setProfile(p);save({profile:p,days:{}});}}/>; 

  const over = remaining < 0;
  const ringR = 70, circ = 2*Math.PI*ringR;
  const ringColor = over?"#e05252":pct>80?"#e0a84a":"#6db87a";
  const historyDays = Object.entries(days).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,14);

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0d",color:"#d4cfc8",fontFamily:"'Cormorant Garamond',Georgia,serif",maxWidth:440,margin:"0 auto",paddingBottom:80}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inconsolata:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#222}
        .tab{flex:1;padding:11px;text-align:center;background:none;border:none;color:#555;font-family:'Inconsolata',monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:color .2s}
        .tab.active{color:#c8a96e}
        .entry{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;background:#111115;margin-bottom:5px;transition:background .15s}
        .entry:hover{background:#161618}
        .rm-btn{background:none;border:none;color:#333;font-size:17px;cursor:pointer;padding:0 3px;line-height:1;transition:color .15s}
        .rm-btn:hover{color:#e05252}
        .add-input{width:100%;background:#0f0f12;border:1px solid #222228;border-radius:8px;color:#d4cfc8;font-family:'Inconsolata',monospace;font-size:13px;padding:10px 12px;outline:none;transition:border-color .2s}
        .add-input:focus{border-color:#c8a96e}
        .cta{background:#c8a96e;color:#0a0a0d;border:none;border-radius:9px;padding:10px;font-family:'Inconsolata',monospace;font-size:12px;cursor:pointer;transition:background .2s}
        .cta:hover{background:#d4b87a}
        .section{background:#0f0f12;border:1px solid #1a1a1e;border-radius:14px;padding:14px;margin-bottom:12px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes wave{0%,100%{height:6px}50%{height:20px}}
        .slide{animation:fadeUp .25s ease}
      `}</style>

      {/* Header */}
      <div style={{padding:"22px 20px 12px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555",letterSpacing:".12em",textTransform:"uppercase",marginBottom:3}}>
              {new Date().toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})}
            </div>
            <h1 style={{fontSize:26,fontStyle:"italic",fontWeight:300,color:"#e8e0d4",lineHeight:1.1}}>Hallo, {profile.name?.split(" ")[0]||"du"}</h1>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555"}}>Tagesziel</div>
            <div style={{fontFamily:"'Inconsolata',monospace",fontSize:16,color:"#c8a96e"}}>{calorieGoal} kcal</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div style={{display:"flex",borderBottom:"1px solid #1a1a1e",position:"sticky",top:0,background:"#0a0a0d",zIndex:10}}>
        {[["today","Heute"],["history","Verlauf"],["profile","Profil"]].map(([v,l])=>(
          <button key={v} className={`tab${view===v?" active":""}`} onClick={()=>setView(v)}>{l}</button>
        ))}
      </div>

      {/* TODAY */}
      {view==="today"&&(
        <div className="slide" style={{padding:"16px 16px 0"}}>
          {/* Ring */}
          <div style={{display:"flex",alignItems:"center",gap:20,marginBottom:20,background:"#0f0f12",border:"1px solid #1a1a1e",borderRadius:16,padding:"16px 20px"}}>
            <svg width={160} height={160} viewBox="0 0 160 160" style={{flexShrink:0,transform:"rotate(-90deg)"}}>
              <circle cx={80} cy={80} r={ringR} fill="none" stroke="#1a1a1e" strokeWidth={12}/>
              <circle cx={80} cy={80} r={ringR} fill="none" stroke={ringColor} strokeWidth={12} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)} style={{transition:"stroke-dashoffset .6s cubic-bezier(.4,0,.2,1),stroke .4s"}}/>
            </svg>
            <div style={{position:"relative",marginLeft:-130,width:100,textAlign:"center"}}>
              <div style={{fontFamily:"'Inconsolata',monospace",fontSize:30,fontWeight:500,color:over?"#e05252":"#e8e0d4",lineHeight:1}}>{totalKcal}</div>
              <div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555",marginTop:2}}>kcal</div>
              <div style={{fontFamily:"'Inconsolata',monospace",fontSize:11,marginTop:6,color:over?"#e05252":"#6db87a"}}>{over?`+${Math.abs(remaining)} über`:`${remaining} übrig`}</div>
            </div>
            <div style={{flex:1}}>
              {MEALS.map(m=>{const mk=(todayData[m.id]||[]).reduce((s,e)=>s+e.kcal,0);return(
                <div key={m.id} style={{marginBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#666",marginBottom:3}}>
                    <span>{m.emoji} {m.label}</span><span style={{color:mk>0?"#c8a96e":"#444"}}>{mk} kcal</span>
                  </div>
                  <div style={{height:2,background:"#1a1a1e",borderRadius:1}}><div style={{height:"100%",width:`${Math.min((mk/calorieGoal)*100*4,100)}%`,background:"#c8a96e44",borderRadius:1}}/></div>
                </div>
              );})}
            </div>
          </div>

          {/* Meal sections */}
          {MEALS.map(meal=>{
            const entries = todayData[meal.id]||[];
            const mealKcal = entries.reduce((s,e)=>s+e.kcal,0);
            const isAdding = addingTo===meal.id;
            return(
              <div key={meal.id} className="section">
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:18}}>{meal.emoji}</span>
                    <div>
                      <div style={{fontSize:17,fontStyle:"italic",color:"#e8e0d4"}}>{meal.label}</div>
                      <div style={{fontFamily:"'Inconsolata',monospace",fontSize:9,color:"#555",letterSpacing:".06em"}}>{meal.timeHint}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {mealKcal>0&&<span style={{fontFamily:"'Inconsolata',monospace",fontSize:12,color:"#c8a96e"}}>{mealKcal} kcal</span>}
                    <button onClick={()=>setAddingTo(isAdding?null:meal.id)} style={{background:isAdding?"#1a1a1e":"#c8a96e22",border:`1px solid ${isAdding?"#333":"#c8a96e55"}`,borderRadius:7,padding:"5px 10px",color:isAdding?"#555":"#c8a96e",fontFamily:"'Inconsolata',monospace",fontSize:11,cursor:"pointer",transition:"all .15s"}}>
                      {isAdding?"✕":"+ Hinzufügen"}
                    </button>
                  </div>
                </div>

                <AISuggestion profile={profile} mealType={meal.id} todayEntries={allEntries} calorieGoal={calorieGoal}/>

                {entries.map(e=>(
                  <div key={e.id} className="entry">
                    <span style={{fontSize:20}}>{e.emoji}</span>
                    <div style={{flex:1}}><div style={{fontSize:14,color:"#d4cfc8"}}>{e.name}</div><div style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#444"}}>{e.time}</div></div>
                    <span style={{fontFamily:"'Inconsolata',monospace",fontSize:13,color:"#c8a96e"}}>{e.kcal}</span>
                    <button className="rm-btn" onClick={()=>removeEntry(meal.id,e.id)}>×</button>
                  </div>
                ))}

                {isAdding&&(
                  <div className="slide" style={{marginTop:10}}>
                    {/* Voice input */}
                    <VoiceEntry mealId={meal.id} onAdd={(name,kcal,emoji)=>addEntry(meal.id,name,kcal,emoji)}/>
                    {/* Divider */}
                    <div style={{display:"flex",alignItems:"center",gap:8,margin:"8px 0"}}>
                      <div style={{flex:1,height:1,background:"#1e1e24"}}/>
                      <span style={{fontFamily:"'Inconsolata',monospace",fontSize:9,color:"#444",letterSpacing:".08em"}}>ODER MANUELL</span>
                      <div style={{flex:1,height:1,background:"#1e1e24"}}/>
                    </div>
                    {/* Manual input */}
                    <div style={{display:"flex",gap:7,marginBottom:8}}>
                      <input className="add-input" placeholder="Mahlzeit" value={customName} onChange={e=>setCustomName(e.target.value)} autoFocus/>
                      <input className="add-input" type="number" placeholder="kcal" value={customKcal} onChange={e=>setCustomKcal(e.target.value)} style={{width:80,flex:"0 0 80px"}}/>
                    </div>
                    <button className="cta" style={{width:"100%"}} onClick={()=>customName&&customKcal&&addEntry(meal.id,customName,customKcal)}>Eintragen</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* HISTORY */}
      {view==="history"&&(
        <div className="slide" style={{padding:"16px"}}>
          <h2 style={{fontSize:22,fontStyle:"italic",fontWeight:300,marginBottom:16,color:"#e8e0d4"}}>Verlauf</h2>
          {historyDays.length===0?<div style={{textAlign:"center",padding:"40px 0",color:"#444",fontStyle:"italic"}}>Noch keine Daten</div>
          :historyDays.map(([day,dayData])=>{
            const total=Object.values(dayData).flat().reduce((s,e)=>s+e.kcal,0);
            const p=Math.min((total/calorieGoal)*100,100);
            const ov=total>calorieGoal;
            const date=new Date(day+"T12:00:00");
            return(
              <div key={day} style={{background:"#0f0f12",border:"1px solid #1a1a1e",borderRadius:12,padding:"12px 14px",marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <span style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#666"}}>{date.toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"short"})}</span>
                  <span style={{fontFamily:"'Inconsolata',monospace",fontSize:12,color:ov?"#e05252":"#6db87a"}}>{total} / {calorieGoal} kcal</span>
                </div>
                <div style={{height:3,background:"#1a1a1e",borderRadius:2}}><div style={{height:"100%",width:`${p}%`,background:ov?"#e05252":"#c8a96e",borderRadius:2,transition:"width .4s"}}/></div>
                <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
                  {MEALS.map(m=>{const mk=(dayData[m.id]||[]).reduce((s,e)=>s+e.kcal,0);return mk?<span key={m.id} style={{fontFamily:"'Inconsolata',monospace",fontSize:9,color:"#555",background:"#141418",borderRadius:20,padding:"2px 7px"}}>{m.emoji} {mk}</span>:null;})}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PROFILE */}
      {view==="profile"&&(
        <div className="slide" style={{padding:"16px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h2 style={{fontSize:22,fontStyle:"italic",fontWeight:300,color:"#e8e0d4"}}>Profil</h2>
            <button onClick={()=>{if(confirm("Profil neu erstellen?")){setProfile(null);save(null);setDays({});}}} style={{fontFamily:"'Inconsolata',monospace",fontSize:10,color:"#555",background:"none",border:"1px solid #222",borderRadius:6,padding:"5px 10px",cursor:"pointer"}}>Neu erstellen</button>
          </div>
          {[["Name",profile.name],["Geschlecht",profile.sex==="m"?"Mann":"Frau"],["Alter",`${profile.age} Jahre`],["Gewicht",`${profile.weight} kg`],["Größe",`${profile.height} cm`],["Aktivität",{sedentary:"Wenig aktiv",light:"Leicht aktiv",moderate:"Mäßig aktiv",active:"Sehr aktiv",veryActive:"Extrem aktiv"}[profile.activity]],["Ziel",{lose:"Abnehmen",hold:"Gewicht halten",gain:"Zunehmen"}[profile.goal]],["Ernährung",Array.isArray(profile.diet)?profile.diet.join(", "):profile.diet],["Mag gerne",profile.likes],["Mag nicht",profile.dislikes],["Kalorienziel",`${calorieGoal} kcal / Tag`]].filter(([,v])=>v).map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"11px 14px",background:"#0f0f12",border:"1px solid #1a1a1e",borderRadius:10,marginBottom:6}}>
              <span style={{fontFamily:"'Inconsolata',monospace",fontSize:11,color:"#555"}}>{k}</span>
              <span style={{fontFamily:"'Inconsolata',monospace",fontSize:12,color:"#d4cfc8",textAlign:"right",maxWidth:"60%"}}>{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
