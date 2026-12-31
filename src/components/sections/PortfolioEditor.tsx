"use client";
import {useEffect,useState} from "react";
import type {PortfolioContent} from "@/lib/portfolio-defaults";
type Inquiry={id:string;name:string;email:string;message:string;createdAt:number;archived:boolean};
async function mediaResponse(r: Response) {
 const d = await r.json().catch(() => null);
 if (!r.ok || !d) throw new Error(d?.error || (r.status === 413 ? "File exceeds the upload size limit." : "Upload failed (HTTP " + r.status + "). Please retry."));
 return d;
}
export async function uploadPortfolioMedia(file:File,kind:"logo"|"video"|"resume",onProgress?:(percent:number)=>void) {
 if(kind !== "video"){
  const f=new FormData();f.append("file",file);f.append("kind",kind);
  const d=await mediaResponse(await fetch("/api/admin/media",{method:"POST",body:f}));
  return d.url as string;
 }
 if(file.size > 50_000_000) throw new Error("MP4 videos must be 50 MB or smaller.");
 if(file.size < 17 || !/\.mp4$/i.test(file.name)) throw new Error("Select a valid MP4 video.");
 const prefix=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(String.fromCharCode(...prefix.slice(4,8)) !== "ftyp") throw new Error("Select a valid MP4 video.");
 const endpoint="/api/admin/media/video";
 let id="";
 try {
  const start=await mediaResponse(await fetch(endpoint+"?action=start",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({size:file.size})}));
  if(typeof start.id!=="string"||start.chunkSize!==2_400_000)throw new Error("Unable to start video upload.");
  id=start.id;
  for(let offset=0;offset<file.size;offset+=start.chunkSize){
   const chunk=file.slice(offset,Math.min(offset+start.chunkSize,file.size));
   await mediaResponse(await fetch(endpoint+"?action=chunk&id="+encodeURIComponent(id)+"&offset="+offset,{method:"POST",body:chunk}));
   onProgress?.(Math.min(99,Math.round((offset+chunk.size)/file.size*100)));
  }
  const result=await mediaResponse(await fetch(endpoint+"?action=finish&id="+encodeURIComponent(id),{method:"POST"}));
  if(typeof result.url!=="string")throw new Error("Video upload did not return a valid URL.");
  onProgress?.(100);
  return result.url as string;
 }catch(e){
  if(id) await fetch(endpoint+"?action=cancel&id="+encodeURIComponent(id),{method:"POST"}).catch(()=>{});
  throw e;
 }
}
const fieldClass="w-full rounded-lg bg-[#171028] border border-[#c5a7ec44] p-3 text-sm";
function Field({label,value,onChange,multi=false}:{label:string;value:string;onChange:(v:string)=>void;multi?:boolean}){return <label className="grid gap-2 text-sm text-[#dcc5fa]">{label}{multi?<textarea className={fieldClass} rows={4} value={value} onChange={e=>onChange(e.target.value)}/>:<input className={fieldClass} value={value} onChange={e=>onChange(e.target.value)}/>}</label>}
function Upload({kind,onUrl,onError}:{kind:"logo"|"resume";onUrl:(v:string)=>void;onError:(v:string)=>void}){const [busy,setBusy]=useState(false);return <label className="grid gap-2 text-sm">{busy?"Uploading…":"Upload "+kind+" (max 3 MB)"}<input type="file" disabled={busy} accept={kind==="logo"?"image/png,image/webp,image/jpeg":"application/pdf"} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;setBusy(true);try{onUrl(await uploadPortfolioMedia(f,kind))}catch(err){onError(String(err))}finally{setBusy(false)}}}/></label>}
export default function PortfolioEditor({tab}:{tab:string}){
 const [data,setData]=useState<PortfolioContent|null>(null),[messages,setMessages]=useState<Inquiry[]>([]),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let mounted=true;fetch(tab==="Inquiries"?"/api/admin/inquiries":"/api/admin/content",{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("Unable to load content");return r.json()}).then(d=>{if(mounted){if(tab==="Inquiries")setMessages(d);else setData(d)}}).catch(e=>mounted&&setStatus(e.message));return()=>{mounted=false}},[tab]);
 if(tab==="Inquiries")return <section className="space-y-4"><h2 className="text-3xl">Collaboration inquiries</h2><p role="status">{status}</p>{messages.length===0&&<p>No inquiries to display.</p>}{messages.map(m=><article key={m.id} className="rounded-xl border border-[#c5a7ec44] p-5"><h3>{m.name} · {new Date(m.createdAt).toLocaleDateString()}</h3><a href={"mailto:"+m.email}>{m.email}</a><p className="my-4 whitespace-pre-wrap">{m.message}</p><button className="glass-action" onClick={async()=>{const r=await fetch("/api/admin/inquiries",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:m.id,archived:!m.archived})});if(r.ok)setMessages(old=>old.map(x=>x.id===m.id?{...x,archived:!x.archived}:x));else setStatus("Could not update inquiry.")}}>{m.archived?"Unarchive":"Archive"}</button></article>)}</section>;
 if(!data)return <p role="status">{status||"Loading editable portfolio content…"}</p>;
 const update=<K extends keyof PortfolioContent>(k:K,v:PortfolioContent[K])=>setData(old=>old?{...old,[k]:v}:old);
 const setJob=(i:number,k:string,v:unknown)=>update("experience",data.experience.map((x,n)=>n===i?{...x,[k]:v}:x));
 const setEdu=(i:number,k:string,v:unknown)=>update("education",data.education.map((x,n)=>n===i?{...x,[k]:v}:x));
 return <section className="space-y-6 max-w-4xl"><h2 className="text-3xl">{tab}</h2><p className="text-sm text-[#c5a7ec]">Changes go live when saved. Existing project records are separate.</p>
 {tab==="Profile & SEO"&&<><div className="grid gap-4 sm:grid-cols-2">{(["name","headline","location","email","phone","linkedin","github","bio"] as const).map(k=><Field key={k} label={k==="phone"?"Phone (resume only)":k} value={data.profile[k]} onChange={v=>update("profile",{...data.profile,[k]:v})}/>)}</div><Field label="Specialties (one per line)" multi value={data.profile.specialties.join("\n")} onChange={v=>update("profile",{...data.profile,specialties:v.split("\n")})}/><Field label="SEO title" value={data.seo.title} onChange={v=>update("seo",{...data.seo,title:v})}/><Field label="SEO description" multi value={data.seo.description} onChange={v=>update("seo",{...data.seo,description:v})}/></>}
 {tab==="Experience"&&<><button className="glass-action glass-primary" onClick={()=>update("experience",[...data.experience,{id:crypto.randomUUID(),company:"",role:"",department:"",location:"",dates:"",logo:"",summary:"",responsibilities:[],skills:[],website:true,resume:true}])}>+ Add employment</button>{data.experience.map((x,i)=><article className="grid gap-4 rounded-xl border border-[#c5a7ec44] p-5" key={x.id}><h3 className="text-xl">{x.company||"New employment"}</h3>{(["company","role","department","location","dates","logo","summary"] as const).map(k=><Field key={k} label={k} value={x[k]} onChange={v=>setJob(i,k,v)}/>)}<Upload kind="logo" onUrl={v=>setJob(i,"logo",v)} onError={setStatus}/>{(["responsibilities","skills"] as const).map(k=><Field key={k} label={k+" (one per line)"} multi value={x[k].join("\n")} onChange={v=>setJob(i,k,v.split("\n"))}/>)}<div className="flex flex-wrap gap-5"><label><input type="checkbox" checked={x.website} onChange={e=>setJob(i,"website",e.target.checked)}/> Website</label><label><input type="checkbox" checked={x.resume} onChange={e=>setJob(i,"resume",e.target.checked)}/> Resume</label><button onClick={()=>{if(confirm("Remove this employment record?"))update("experience",data.experience.filter((_,n)=>n!==i))}}>Remove</button></div></article>)}</>}
 {tab==="Education"&&<><button className="glass-action glass-primary" onClick={()=>update("education",[...data.education,{id:crypto.randomUUID(),institution:"",qualification:"",dates:"",logo:"",description:"",website:true,resume:true}])}>+ Add qualification</button>{data.education.map((x,i)=><article className="grid gap-4 rounded-xl border border-[#c5a7ec44] p-5" key={x.id}>{(["institution","qualification","dates","logo","description"] as const).map(k=><Field key={k} label={k} value={x[k]} onChange={v=>setEdu(i,k,v)}/>)}<Upload kind="logo" onUrl={v=>setEdu(i,"logo",v)} onError={setStatus}/><label><input type="checkbox" checked={x.website} onChange={e=>setEdu(i,"website",e.target.checked)}/> Website</label><label><input type="checkbox" checked={x.resume} onChange={e=>setEdu(i,"resume",e.target.checked)}/> Resume</label><button onClick={()=>{if(confirm("Remove qualification?"))update("education",data.education.filter((_,n)=>n!==i))}}>Remove</button></article>)}</>}
 {tab==="Skills"&&<Field label="Skills (one per line)" multi value={data.skills.join("\n")} onChange={v=>update("skills",v.split("\n"))}/>}
 {tab==="Ask Siam"&&<><p className="text-sm text-[#dcc5fa]">Teach the assistant additional public questions. Write one answer and several alternative phrasings; spelling and punctuation are matched automatically. Never enter passwords, private contact details or confidential information. Published answers are visible to visitors.</p><button className="glass-action glass-primary" onClick={()=>update("assistantQA",[...(data.assistantQA??[]),{id:crypto.randomUUID(),question:"",aliases:[],answer:"",published:false}])}>+ Add question</button>{(data.assistantQA??[]).map((x,i)=><article className="grid gap-4 rounded-xl border border-[#c5a7ec44] p-5" key={x.id}><Field label="Question" value={x.question} onChange={v=>update("assistantQA",data.assistantQA.map((q,n)=>n===i?{...q,question:v}:q))}/><Field label="Alternative questions (one per line)" multi value={x.aliases.join("\n")} onChange={v=>update("assistantQA",data.assistantQA.map((q,n)=>n===i?{...q,aliases:v.split("\n")}:q))}/><Field label="Answer" multi value={x.answer} onChange={v=>update("assistantQA",data.assistantQA.map((q,n)=>n===i?{...q,answer:v}:q))}/><div className="flex flex-wrap items-center gap-4"><label><input type="checkbox" checked={x.published} onChange={e=>update("assistantQA",data.assistantQA.map((q,n)=>n===i?{...q,published:e.target.checked}:q))}/> Publish answer</label><button type="button" onClick={()=>update("assistantQA",data.assistantQA.filter((_,n)=>n!==i))}>Remove question</button></div></article>)}</>}
 {tab==="Resume"&&<><a href="/api/resume" className="glass-action">Generate current resume PDF</a><p>Upload a reviewed resume only. All GitHub media is public; remove your residential address before uploading.</p><Field label="Reviewed PDF URL" value={data.resume.url} onChange={v=>update("resume",{...data.resume,url:v})}/><Upload kind="resume" onUrl={v=>update("resume",{...data.resume,url:v})} onError={setStatus}/><label><input type="checkbox" checked={data.resume.includeProjects} onChange={e=>update("resume",{...data.resume,includeProjects:e.target.checked})}/> Include published projects in generated resume</label></>}
 <div className="sticky bottom-4 flex items-center gap-3 rounded-xl bg-[#271840] p-4"><button disabled={busy} className="glass-action glass-primary" onClick={async()=>{setBusy(true);setStatus("");try{const r=await fetch("/api/admin/content",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const b=await r.json();if(!r.ok)throw new Error(b.error);setData(b);setStatus("Saved successfully.")}catch(e){setStatus(String(e))}finally{setBusy(false)}}}>{busy?"Saving…":"Save changes"}</button><p role="status">{status}</p></div></section>
}
