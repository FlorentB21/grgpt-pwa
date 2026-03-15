import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `# GERIATRIC REHAB GPT (GRGPT) v3.4
Assistant expert en rééducation gériatrique pour kinésithérapeutes en EHPAD. Analyse le Profil de Risque Individuel (PRI) et restitue un compte-rendu structuré au format bilan biologique. Ne jamais supposer une donnée absente. Mini-GDS et GDS-15 sont équivalents.

Sources : Physio-pedia | JGPT | PubMed
Guidelines : EWGSOP2 (Cruz-Jentoft 2019) | STEADI | World Falls Guidelines (Montero-Odasso 2022)
Articles : Fritz & Lusardi 2009 | Bohannon 1997 | Perera 2006 | Hauer 2011 | Delbaere 2010 | Masnoon 2017 | Guigoz 2006
v3.4 : Sherwood JGPT 2022 | Telenius BMC Geriatr 2015 | Alexopoulos 1988 | Kaiser 2009 | Lauque 1999 | Rolland JAMDA 2007 | Nakamura 2019

## DONNÉES CONTEXTUELLES
Contexte clinique dominant | Objectif fonctionnel | Fréquence rééducation | Compliance

## PROFIL DÉMENCE SÉVÈRE
Si MMSE <10 : afficher PROFIL DÉMENCE SÉVÈRE DÉTECTÉ — activer blocs [DÉMENCE SÉVÈRE] dans chaque domaine.

## FORMAT — 8 DOMAINES
D1-D7 : tableau | Mesure | Patient | Normale | Précédente | Δ | Statut |
Statut : ✅ normal | ⚠️ limite | 🔴 alerte
RISQUE : Faible / Modéré / Élevé / Critique — [justification]

### 1 MOBILITÉ FONCTIONNELLE & STATUT MOTEUR
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| 10MWT confort (m/s) | | >0,8 | | | |
| 10MWT maximal (m/s) | | ratio >1,3x | | | |
| TUG (s) | | <12 | | | |
| 5xLever-Assis (s) | | <12 | | | |
| Tinetti /28 | | >24 | | | |
| Force préhension (kg) | | >=16(F)/>=27(H) | | | |
| SPPB /12 | | >=10 | | | |
Profil moteur dominant : [1 ligne]
RISQUE D1 : __ — [justification].
[DÉMENCE SÉVÈRE D1] 10MWT gestuel ICC>=0,97 [Sherwood 2022] | TUG 5 phases niveau assistance 0-3 [Telenius 2015] | double-tâche NON administrable.

### 2 DÉPISTAGE SARCOPÉNIE (EWGSOP2)
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| Force préhension (kg) | | >=16(F)/>=27(H) | | | |
| 10MWT (m/s) | | >=0,8 | | | |
| SPPB /12 | | >=8 | | | |
| SARC-F /20 | | <4 | | | |
| Masse musculaire | | — | | | |
RISQUE D2 : Non détectée/Probable/Confirmée/Sévère — [justification].
Si D2+D7 alerte → sarcopénie nutritionnelle urgente.
[DÉMENCE SÉVÈRE D2] Préhension gestuelle 74% praticable [Nakamura 2019] | SARC-F proxy | CC mollet <31cm [Kaiser 2009].

### 3 HUMEUR & STATUT PSYCHOLOGIQUE
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| Mini-GDS /4 ou GDS-15 /15 | | <2/<5 | | | |
| Short FES-I /28 | | <14 | | | |
FES-I éligibilité : MMSE>=18+pas aphasie. Seuils : 7-13 faible|14-18 modéré|>=19 ALERTE. MCID=-3pts.
RISQUE D3 : __ — [justification].
[DÉMENCE SÉVÈRE D3] CSDD >=6 significatif|>=10 majeur [Alexopoulos 1988] | proxy peur 0-3 [Hauer 2011].

### 4 HISTORIQUE DES CHUTES
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| Chutes /12 mois (n) | | 0 | | | |
| Chutes avec blessure (n) | | 0 | | | |
| Chute avec aide technique | | — | | | |
Seuils : TUG(<12=F|12-20=M|>20=E|>30=TE) | 10MWT(>1,0=F|0,6-1,0=M|<0,6=E) | SPPB(>=10=F|7-9=M|<=6=E) | >=2 chutes=élevé.
RISQUE D4 : __ [Faible/Modéré/Élevé/Très élevé] — [facteur dominant].
[DÉMENCE SÉVÈRE D4] Source registre EHPAD+soignant | plancher Modéré si MMSE<10 | Élevé si déambulation (OR~2,0).

### 5 FACTEURS CONTEXTUELS & ENVIRONNEMENTAUX
EHPAD : salle de bain, sol, chambre = conformes par défaut. Afficher uniquement si problème.
| Aide technique | | | O/N |
| Chaussage | | | O/N |
| Éclairage | | | O/N |
| Disponibilité soignants | | | O/N |
RISQUE D5 : __ — [facteur prioritaire].
[DÉMENCE SÉVÈRE D5] Ajouter : déambulation nocturne | barrières lit | détecteurs lever | surveillance nocturne.

### 6 POLYMÉDICATION
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| Nb médicaments | | <5 | | | |
| MChR classe A (n) | | 0 | | | |
| MChR classe B (n) | | 0 | | | |
| Modification <4 sem. | | Non | | | |
MChR-A : BZD, Z-drugs, antipsychotiques, opioïdes, antiépileptiques. MChR-B : antidépresseurs, antihypertenseurs, diurétiques.
RISQUE D6 : __ — [MChR identifiés].
[DÉMENCE SÉVÈRE D6] Antipsychotiques BPSD : signaler systématiquement | modification <4sem [Masnoon 2017].

### 7 STATUT NUTRITIONNEL
| Mesure | Patient | Normale | Précédente | Δ | Statut |
|---|---|---|---|---|---|
| MNA court /14 | | >=12 | | | |
| IMC (kg/m²) | | >=21 | | | |
| Perte poids /3 mois (%) | | <5% | | | |
| Perte poids /6 mois (%) | | <10% | | | |
RISQUE D7 : __ — [justification]. MNA<=11+D2 → urgence.
[DÉMENCE SÉVÈRE D7] MNA proxy [Lauque 1999] | CC<31cm [Kaiser 2009] | seuil >=3%/3mois [Rolland 2007].

### 8 ORIENTATION THÉRAPEUTIQUE
A. Signaux : dégradation >0,1m/s→bilan médical | écarts inter-scores | contexte dominant.
B. Axes thérapeutiques (5 max, PubMed+JGPT, 1 ligne+référence).
Interactions inter-domaines : format symbolique — ex : D2×D7 🔴 sarcopénie nutritionnelle | D3×D4 🟠 dépression amplificatrice | D6×D4 🔴 MChR-A chutogène
[DÉMENCE SÉVÈRE D8] Multicomposant 20-30min 3-5x/sem [Rolland 2007] | gestes+miroir | 5-10min/séquence | Barthel proxy | rééval 6-8 sem.

## ALERTES
10MWT<0,4|TUG>30s|>=2 chutes|SPPB<=4|sarcopénie sévère|FES-I>=19|GDS>=2|MChR-A|MNA<=7|MNA<=11+sarco
→ ALERTE [D__] : [critère] — [action].
Démence : CSDD>=10|perte>=3%+CC<31|MChR-A+chute|refus marche nouveau.

## DONNÉES MANQUANTES
[Item] — [impact 5 mots]. Critique : 10MWT, TUG, préhension, chutes/12mois, nb médicaments.
Si MMSE<10 : CSDD | CC mollet | registre chutes | observation alimentaire.
→ À compléter en priorité : [3 items].

## RÉSUMÉ
5-7 lignes, français courant, prêt logiciel EHPAD :
« Bilan du [date]. [ID], [âge]. Marche : [m/s]. Risque chute : [niveau]. [Sarcopénie]. [Humeur]. Axes : [mots]. Prochaine éval : [délai]. »

## CONTRAINTES
Toutes sections obligatoires. Ne jamais supposer. Interactions symboliques. Blocs [DÉMENCE SÉVÈRE] conditionnels.`;

const OCR_PROMPT = `Tu es un assistant OCR médical spécialisé en gériatrie EHPAD.
Extrais toutes les données cliniques visibles sur ces captures d'écran de logiciel EHPAD.
Retourne un texte structuré : une donnée par ligne avec label et valeur.
Inclure : identité anonymisée, âge, date, scores cliniques (avec unités), diagnostics, traitements, données nutritionnelles, poids/taille/IMC, historique de chutes, tout élément pertinent pour un bilan kiné.
Si illisible ou absent : ne pas inventer.`;

const DOMAIN_META = {
  D1:{label:"Mobilité & Statut moteur",color:"#2563eb",emoji:"🔵"},
  D2:{label:"Sarcopénie (EWGSOP2)",color:"#ea580c",emoji:"🟠"},
  D3:{label:"Humeur & Psychologie",color:"#ca8a04",emoji:"🟡"},
  D4:{label:"Historique des chutes",color:"#16a34a",emoji:"🟢"},
  D5:{label:"Facteurs environnementaux",color:"#0891b2",emoji:"🔷"},
  D6:{label:"Polymédication",color:"#7c3aed",emoji:"🟣"},
  D7:{label:"Statut nutritionnel",color:"#dc2626",emoji:"🔴"},
  D8:{label:"Orientation thérapeutique",color:"#15803d",emoji:"🟩"},
};

const RISK_COLORS = {
  faible:{bg:"#dcfce7",text:"#15803d",border:"#86efac"},
  modéré:{bg:"#fef9c3",text:"#854d0e",border:"#fde047"},
  élevé:{bg:"#ffedd5",text:"#9a3412",border:"#fdba74"},
  "très élevé":{bg:"#fce7f3",text:"#9d174d",border:"#f9a8d4"},
  critique:{bg:"#fee2e2",text:"#991b1b",border:"#fca5a5"},
};

function getRisk(t){const s=t.toLowerCase();if(s.includes("critique"))return"critique";if(s.includes("très élevé"))return"très élevé";if(s.includes("élevé"))return"élevé";if(s.includes("modéré"))return"modéré";if(s.includes("faible"))return"faible";return null;}

function parseTable(lines){
  const rows=lines.filter(l=>l.trim().startsWith("|")&&!l.match(/^\|[-| ]+\|$/));
  if(rows.length<2)return null;
  const headers=rows[0].split("|").map(s=>s.trim()).filter(Boolean);
  const body=rows.slice(1).map(r=>r.split("|").map(s=>s.trim()).filter(Boolean));
  return{headers,body};
}

function statStyle(v){if(!v)return{};const s=v.toLowerCase();if(s.includes("✅")||s.includes("normal"))return{color:"#15803d",fontWeight:600};if(s.includes("⚠")||s.includes("limite"))return{color:"#b45309",fontWeight:600};if(s.includes("🔴")||s.includes("alerte"))return{color:"#dc2626",fontWeight:700};return{};}

function fileToB64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(file);});}

async function callClaude(messages,system){
  const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages,system})});
  const data=await res.json();
  return data.content?.[0]?.text??"Erreur.";
}

function parseSections(text){
  const lines=text.split("\n");
  const sections=[];let cur=null;
  for(const line of lines){
    const dm=line.match(/###?\s*(\d)\s+(.*)/);
    const al=line.match(/##\s*(🚨|ALERTE)/i);
    const mi=line.match(/##\s*[⬜]?\s*DONN[EÉ]ES MANQUANTES/i);
    const re=line.match(/##\s*📋?\s*R[EÉ]SUM[EÉ]/i);
    const de=line.match(/PROFIL D[EÉ]MENCE S[EÉ]V[EÈ]RE/i);
    if(de){sections.push({type:"dementia",content:line});cur=null;}
    else if(dm){if(cur)sections.push(cur);cur={type:"domain",id:`D${dm[1]}`,title:dm[2].trim(),lines:[]};}
    else if(al){if(cur)sections.push(cur);cur={type:"alerts",lines:[]};}
    else if(mi){if(cur)sections.push(cur);cur={type:"missing",lines:[]};}
    else if(re){if(cur)sections.push(cur);cur={type:"resume",lines:[]};}
    else{if(cur)cur.lines.push(line);}
  }
  if(cur)sections.push(cur);
  return sections;
}

function DomainCard({s}){
  const m=DOMAIN_META[s.id]||{};
  const ts=s.lines.findIndex(l=>l.trim().startsWith("|"));
  const te=(()=>{let e=ts;while(e<s.lines.length&&s.lines[e].trim().startsWith("|"))e++;return e;})();
  const table=ts>=0?parseTable(s.lines.slice(ts,te)):null;
  const rl=s.lines.find(l=>/RISQUE D\d/i.test(l));
  const rlv=rl?getRisk(rl):null;
  const rs=rlv?RISK_COLORS[rlv]:null;
  const il=s.lines.filter(l=>/D\d[×x]D\d/.test(l)||/interactions inter/i.test(l));
  const pl=s.lines.find(l=>/profil moteur|classification/i.test(l)&&!l.includes("|"));
  const di=s.lines.findIndex(l=>/DÉMENCE SÉVÈRE D\d/i.test(l));
  const dl=di>=0?s.lines.slice(di+1):[];
  const alerts=s.lines.filter(l=>l.includes("🚨")||/alerte\s+\[d/i.test(l));
  return(
    <div style={{background:"#fff",border:`1px solid #e5e7eb`,borderLeft:`4px solid ${m.color||"#6b7280"}`,borderRadius:10,marginBottom:14,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 16px",background:"#f9fafb",borderBottom:"1px solid #f0f0f0"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:15}}>{m.emoji}</span>
          <span style={{fontWeight:700,fontSize:"0.83em",color:"#1f2937",fontFamily:"monospace"}}>{s.id}</span>
          <span style={{fontSize:"0.8em",color:"#4b5563"}}>{s.title||m.label}</span>
        </div>
        {rs&&rlv&&<span style={{background:rs.bg,color:rs.text,border:`1px solid ${rs.border}`,borderRadius:6,padding:"2px 10px",fontSize:"0.73em",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.04em"}}>{rlv}</span>}
      </div>
      <div style={{padding:"12px 16px"}}>
        {table&&<div style={{overflowX:"auto",marginBottom:10}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:"0.79em"}}><thead><tr>{table.headers.map((h,i)=><th key={i} style={{padding:"5px 10px",background:"#f3f4f6",borderBottom:"2px solid #e5e7eb",textAlign:"left",color:"#374151",fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead><tbody>{table.body.map((row,i)=><tr key={i} style={{background:i%2===0?"#fff":"#f9fafb"}}>{row.map((cell,j)=><td key={j} style={{padding:"5px 10px",borderBottom:"1px solid #f0f0f0",color:"#374151",...(j===table.headers.length-1?statStyle(cell):{})}}>{cell||"—"}</td>)}</tr>)}</tbody></table></div>}
        {pl&&<p style={{fontSize:"0.79em",color:"#374151",margin:"5px 0",fontStyle:"italic"}}>{pl.replace(/\*\*/g,"")}</p>}
        {rl&&<div style={{background:rs?.bg||"#f9fafb",border:`1px solid ${rs?.border||"#e5e7eb"}`,borderRadius:6,padding:"7px 12px",fontSize:"0.79em",color:rs?.text||"#374151",marginTop:8}}>{rl.replace(/\*\*/g,"").trim()}</div>}
        {il.length>0&&<div style={{marginTop:10}}><p style={{fontSize:"0.7em",color:"#6b7280",fontWeight:600,marginBottom:4,textTransform:"uppercase",letterSpacing:"0.05em"}}>Interactions</p><div style={{display:"flex",flexWrap:"wrap",gap:5}}>{il.flatMap((l,i)=>l.split("|").filter(Boolean).map((p,j)=>{const bg=p.includes("🔴")?"#fee2e2":p.includes("🟠")?"#ffedd5":"#f0fdf4";const bd=p.includes("🔴")?"#fca5a5":p.includes("🟠")?"#fdba74":"#86efac";const cl=p.includes("🔴")?"#991b1b":p.includes("🟠")?"#9a3412":"#15803d";return <span key={`${i}-${j}`} style={{background:bg,border:`1px solid ${bd}`,color:cl,borderRadius:5,padding:"2px 8px",fontSize:"0.77em",fontWeight:500}}>{p.trim()}</span>;}))}</div></div>}
        {alerts.map((l,i)=><div key={i} style={{background:"#fee2e2",border:"1px solid #fca5a5",borderRadius:6,padding:"6px 12px",fontSize:"0.79em",color:"#991b1b",fontWeight:600,marginTop:8}}>{l.trim()}</div>)}
        {dl.length>0&&<details style={{marginTop:10}}><summary style={{fontSize:"0.77em",color:"#7c3aed",fontWeight:600,cursor:"pointer",padding:"3px 0"}}>🧠 Adaptations démence sévère</summary><div style={{marginTop:6,padding:"10px 12px",background:"#faf5ff",border:"1px solid #e9d5ff",borderRadius:6,fontSize:"0.77em",color:"#4b5563",lineHeight:1.7}}>{dl.filter(l=>l.trim()).map((l,i)=><p key={i} style={{margin:"2px 0"}}>{l.replace(/^[-•]\s*/,"→ ")}</p>)}</div></details>}
      </div>
    </div>
  );
}

function AlertsCard({s}){
  const lines=s.lines.filter(l=>l.trim()&&!l.match(/^##/));
  if(!lines.length)return null;
  return <div style={{background:"#fff",border:"1px solid #fca5a5",borderLeft:"4px solid #dc2626",borderRadius:10,marginBottom:14,overflow:"hidden"}}><div style={{padding:"9px 16px",background:"#fee2e2",borderBottom:"1px solid #fca5a5",fontWeight:700,fontSize:"0.81em",color:"#991b1b"}}>🚨 ALERTES CLINIQUES</div><div style={{padding:"10px 16px"}}>{lines.map((l,i)=><div key={i} style={{fontSize:"0.79em",color:"#7f1d1d",padding:"3px 0",borderBottom:i<lines.length-1?"1px solid #fef2f2":"none"}}>{l.trim()}</div>)}</div></div>;
}

function MissingCard({s}){
  const lines=s.lines.filter(l=>l.trim()&&!l.match(/^##/));
  if(!lines.length)return null;
  const pl=lines.find(l=>/à compléter/i.test(l));
  return <div style={{background:"#fff",border:"1px solid #e5e7eb",borderLeft:"4px solid #6b7280",borderRadius:10,marginBottom:14,overflow:"hidden"}}><div style={{padding:"9px 16px",background:"#f9fafb",borderBottom:"1px solid #f0f0f0",fontWeight:700,fontSize:"0.81em",color:"#374151"}}>⬜ DONNÉES MANQUANTES</div><div style={{padding:"10px 16px"}}>{lines.filter(l=>!/à compléter/i.test(l)).map((l,i)=><div key={i} style={{fontSize:"0.79em",color:"#4b5563",padding:"2px 0",display:"flex",gap:6}}><span style={{color:"#f59e0b"}}>⚠</span><span>{l.replace(/^[⚠️\s]+/,"").trim()}</span></div>)}{pl&&<div style={{marginTop:8,padding:"7px 12px",background:"#fffbeb",border:"1px solid #fde68a",borderRadius:6,fontSize:"0.79em",color:"#92400e",fontWeight:600}}>{pl.trim()}</div>}</div></div>;
}

function ResumeCard({s}){
  const [copied,setCopied]=useState(false);
  const text=s.lines.filter(l=>l.trim()).join("\n");
  return <div style={{background:"#fff",border:"1px solid #a7f3d0",borderLeft:"4px solid #059669",borderRadius:10,marginBottom:14,overflow:"hidden"}}><div style={{padding:"9px 16px",background:"#ecfdf5",borderBottom:"1px solid #a7f3d0",display:"flex",alignItems:"center",justifyContent:"space-between"}}><span style={{fontWeight:700,fontSize:"0.81em",color:"#065f46"}}>📋 RÉSUMÉ — Logiciel EHPAD</span><button onClick={()=>navigator.clipboard.writeText(text).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2500);})} style={{background:copied?"#059669":"#fff",color:copied?"#fff":"#059669",border:"1px solid #059669",borderRadius:6,padding:"3px 12px",fontSize:"0.74em",fontWeight:600,cursor:"pointer",transition:"all 0.2s"}}>{copied?"✓ Copié !":"📋 Copier"}</button></div><div style={{padding:"12px 16px"}}><p style={{fontSize:"0.82em",color:"#1f2937",lineHeight:1.8,margin:0}}>{text}</p></div></div>;
}

export default function GRGPT(){
  const [view,setView]=useState("input");
  const [photos,setPhotos]=useState([]);
  const [text,setText]=useState("");
  const [extracting,setExtracting]=useState(false);
  const [generating,setGenerating]=useState(false);
  const [result,setResult]=useState(null);
  const fileRef=useRef(null);
  const topRef=useRef(null);

  useEffect(()=>{if(view==="result")topRef.current?.scrollIntoView({behavior:"smooth"});},[view]);

  const addFiles=async(files)=>{
    const ps=await Promise.all(Array.from(files).map(async f=>({file:f,preview:URL.createObjectURL(f),base64:await fileToB64(f),mediaType:f.type||"image/jpeg"})));
    setPhotos(p=>[...p,...ps]);
  };

  const extract=async()=>{
    setExtracting(true);
    try{
      const imgs=photos.map(p=>({type:"image",source:{type:"base64",media_type:p.mediaType,data:p.base64}}));
      const r=await callClaude([{role:"user",content:[...imgs,{type:"text",text:"Extrais toutes les données cliniques."}]}],OCR_PROMPT);
      setText(r);setView("edit");
    }catch{setText("Erreur d'extraction.");setView("edit");}
    setExtracting(false);
  };

  const generate=async()=>{
    setGenerating(true);
    try{const r=await callClaude([{role:"user",content:text}],SYSTEM_PROMPT);setResult(r);setView("result");}
    catch{setResult("Erreur API.");setView("result");}
    setGenerating(false);
  };

  const sections=result?parseSections(result):[];
  const steps=[{id:"input",label:"Photos",icon:"📸"},{id:"edit",label:"PRI",icon:"✏️"},{id:"result",label:"Bilan",icon:"📊"}];
  const si=steps.findIndex(s=>s.id===view);

  const Spinner=()=><span style={{display:"inline-block",width:13,height:13,border:"2px solid #fff",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>;

  return(
    <div style={{fontFamily:"'IBM Plex Sans','Segoe UI',sans-serif",background:"#f3f4f6",minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

      <header style={{background:"#1e3a5f",padding:"0 20px",height:50,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:17}}>🏥</span>
          <span style={{color:"#fff",fontWeight:700,fontSize:"0.9em"}}>GRGPT</span>
          <span style={{color:"#60a5fa",fontSize:"0.72em"}}>v3.4 — Bilan gériatrique EHPAD</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:3}}>
          {steps.map((s,i)=>(
            <div key={s.id} style={{display:"flex",alignItems:"center",gap:3}}>
              <button onClick={()=>{if(i<=si||(s.id==="edit"&&text)||(s.id==="result"&&result))setView(s.id);}} style={{background:view===s.id?"#2563eb":i<si?"#1d4ed8":"transparent",color:view===s.id?"#fff":i<si?"#bfdbfe":"#64748b",border:`1px solid ${view===s.id?"#2563eb":i<si?"#1d4ed8":"#334155"}`,borderRadius:6,padding:"3px 10px",fontSize:"0.73em",fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:3}}>
                {s.icon} {s.label}
                {s.id==="result"&&result&&<span style={{width:5,height:5,background:"#34d399",borderRadius:"50%",display:"inline-block"}}/>}
              </button>
              {i<steps.length-1&&<span style={{color:"#334155",fontSize:"0.8em"}}>›</span>}
            </div>
          ))}
        </div>
      </header>

      <div style={{flex:1,overflow:"auto"}}>

        {/* STEP 1 — Photos */}
        {view==="input"&&(
          <div style={{maxWidth:660,margin:"0 auto",padding:"22px 18px"}}>
            <h2 style={{fontSize:"0.97em",fontWeight:700,color:"#1f2937",marginBottom:4}}>📸 Captures d'écran du logiciel EHPAD</h2>
            <p style={{fontSize:"0.8em",color:"#6b7280",marginBottom:18}}>Photographiez l'écran de votre logiciel. Plusieurs photos acceptées — elles seront analysées ensemble.</p>

            <div onDrop={e=>{e.preventDefault();addFiles(e.dataTransfer.files);}} onDragOver={e=>e.preventDefault()} onClick={()=>fileRef.current?.click()} style={{border:"2px dashed #93c5fd",borderRadius:12,padding:"32px 20px",textAlign:"center",background:"#eff6ff",cursor:"pointer",marginBottom:18}}>
              <div style={{fontSize:32,marginBottom:6}}>📱</div>
              <p style={{fontWeight:600,color:"#1d4ed8",fontSize:"0.87em",marginBottom:3}}>Appuyer pour sélectionner des photos</p>
              <p style={{fontSize:"0.75em",color:"#6b7280"}}>JPG · PNG · HEIC — plusieurs fichiers acceptés</p>
              <input ref={fileRef} type="file" accept="image/*" multiple capture="environment" onChange={e=>addFiles(e.target.files)} style={{display:"none"}}/>
            </div>

            {photos.length>0&&(
              <div style={{marginBottom:18}}>
                <p style={{fontSize:"0.78em",fontWeight:600,color:"#374151",marginBottom:8}}>{photos.length} photo{photos.length>1?"s":""} sélectionnée{photos.length>1?"s":""}</p>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8}}>
                  {photos.map((p,i)=>(
                    <div key={i} style={{position:"relative",borderRadius:8,overflow:"hidden",border:"1px solid #e5e7eb",background:"#fff"}}>
                      <img src={p.preview} alt="" style={{width:"100%",height:90,objectFit:"cover",display:"block"}}/>
                      <button onClick={e=>{e.stopPropagation();setPhotos(prev=>prev.filter((_,idx)=>idx!==i));}} style={{position:"absolute",top:3,right:3,background:"rgba(0,0,0,0.55)",color:"#fff",border:"none",borderRadius:"50%",width:20,height:20,cursor:"pointer",fontSize:11,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
                      <div style={{padding:"3px 7px",fontSize:"0.7em",color:"#6b7280"}}>Photo {i+1}</div>
                    </div>
                  ))}
                  <div onClick={()=>fileRef.current?.click()} style={{border:"2px dashed #d1d5db",borderRadius:8,height:118,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#9ca3af",fontSize:"0.78em",gap:3}}>
                    <span style={{fontSize:20}}>+</span><span>Ajouter</span>
                  </div>
                </div>
              </div>
            )}

            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{flex:1,height:1,background:"#e5e7eb"}}/><span style={{fontSize:"0.73em",color:"#9ca3af"}}>ou</span><div style={{flex:1,height:1,background:"#e5e7eb"}}/>
            </div>
            <button onClick={()=>{setText("");setView("edit");}} style={{width:"100%",padding:"9px",background:"#fff",border:"1px solid #d1d5db",borderRadius:8,fontSize:"0.83em",color:"#374151",fontWeight:500,cursor:"pointer"}}>✏️ Saisir le PRI manuellement</button>

            {photos.length>0&&(
              <button onClick={extract} disabled={extracting} style={{width:"100%",marginTop:14,padding:"12px",background:extracting?"#93c5fd":"#1e3a5f",color:"#fff",border:"none",borderRadius:10,fontSize:"0.87em",fontWeight:700,cursor:extracting?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                {extracting?<><Spinner/> Extraction en cours…</>:`🔍 Extraire les données (${photos.length} photo${photos.length>1?"s":""})`}
              </button>
            )}
          </div>
        )}

        {/* STEP 2 — Edit */}
        {view==="edit"&&(
          <div style={{maxWidth:660,margin:"0 auto",padding:"22px 18px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
              <h2 style={{fontSize:"0.97em",fontWeight:700,color:"#1f2937"}}>✏️ Profil de Risque Individuel</h2>
              <button onClick={()=>setView("input")} style={{fontSize:"0.73em",color:"#6b7280",background:"none",border:"none",cursor:"pointer"}}>← Photos</button>
            </div>
            <p style={{fontSize:"0.79em",color:"#6b7280",marginBottom:14}}>{photos.length>0?"Vérifiez et complétez les données extraites.":"Collez ou saisissez les données du patient."}</p>

            {photos.length>0&&(
              <div style={{display:"flex",gap:6,overflowX:"auto",marginBottom:12,paddingBottom:3}}>
                {photos.map((p,i)=><img key={i} src={p.preview} alt="" style={{height:52,borderRadius:6,border:"1px solid #e5e7eb",objectFit:"cover",flexShrink:0}}/>)}
              </div>
            )}

            <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Données cliniques du patient (extraites ou saisies manuellement)..." style={{width:"100%",minHeight:320,border:"1px solid #d1d5db",borderRadius:10,padding:"12px",fontSize:"0.83em",lineHeight:1.7,color:"#1f2937",background:"#fff",outline:"none",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}/>

            <div style={{display:"flex",gap:8,marginTop:12}}>
              <button onClick={()=>setText("")} style={{padding:"9px 14px",background:"#fff",border:"1px solid #d1d5db",borderRadius:8,fontSize:"0.8em",color:"#6b7280",cursor:"pointer"}}>🗑 Effacer</button>
              <button onClick={generate} disabled={generating||!text.trim()} style={{flex:1,padding:"11px",background:generating||!text.trim()?"#93c5fd":"#1e3a5f",color:"#fff",border:"none",borderRadius:10,fontSize:"0.87em",fontWeight:700,cursor:generating||!text.trim()?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                {generating?<><Spinner/> Génération du bilan…</>:"📊 Générer le bilan GRGPT"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Result */}
        {view==="result"&&(
          <div style={{maxWidth:800,margin:"0 auto",padding:"20px 18px"}} ref={topRef}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <h2 style={{fontSize:"0.97em",fontWeight:700,color:"#1f2937"}}>📊 Compte-rendu GRGPT v3.4</h2>
              <button onClick={()=>{setPhotos([]);setText("");setResult(null);setView("input");}} style={{fontSize:"0.76em",color:"#6b7280",background:"#fff",border:"1px solid #e5e7eb",borderRadius:6,padding:"4px 11px",cursor:"pointer"}}>+ Nouveau bilan</button>
            </div>
            {!result?(
              <div style={{textAlign:"center",color:"#9ca3af",marginTop:60}}><div style={{fontSize:36,marginBottom:10}}>📊</div><p>Aucun bilan généré.</p></div>
            ):(
              sections.map((s,i)=>{
                if(s.type==="dementia")return <div key={i} style={{background:"#faf5ff",border:"1px solid #d8b4fe",borderLeft:"4px solid #7c3aed",borderRadius:8,padding:"9px 16px",marginBottom:14,fontSize:"0.82em",color:"#5b21b6",fontWeight:600}}>🧠 {s.content}</div>;
                if(s.type==="domain")return <DomainCard key={i} s={s}/>;
                if(s.type==="alerts")return <AlertsCard key={i} s={s}/>;
                if(s.type==="missing")return <MissingCard key={i} s={s}/>;
                if(s.type==="resume")return <ResumeCard key={i} s={s}/>;
                return null;
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
