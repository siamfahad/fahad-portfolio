import type { PortfolioContent } from "./portfolio-defaults";
import type { Project } from "./projects";
export type AssistantQA={id:string;question:string;aliases:string[];answer:string;published:boolean};
export type KnowledgeEntry={id:string;title:string;kind:"profile"|"project"|"experience"|"education"|"skills"|"contact"|"custom";aliases:string[];answer:string;details?:string;technologies?:string[];links?:{label:string;url:string}[]};
export type AssistantReply={text:string;topic?:string;links?:{label:string;url:string}[]};
export const verifiedSkills=["HTML5","CSS3","JavaScript","TypeScript","Python","Java","C","C++","C#","SQL","React","Next.js","Node.js","Tailwind CSS","MySQL","PostgreSQL","MongoDB","Firebase","Cloud Firestore","Git","GitHub","Three.js","React Three Fiber","Framer Motion","REST APIs","Cloudflare","CNC Operation","G-code","Biesse bSolid","Edgebanding"];
const safeLink=(url:string)=>{try{const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}};
const projectLinks=(p:Project)=>[{label:"Live website",url:safeLink(p.liveUrl)},{label:"GitHub",url:safeLink(p.githubUrl)}].filter(x=>x.url);
export function buildKnowledge(c:PortfolioContent,projects:Project[]):KnowledgeEntry[]{
 const jobs=c.experience.filter(j=>j.website),edu=c.education.filter(e=>e.website),p=projects.filter(x=>x.published&&!/kitty[ -]?universe/i.test(x.title+" "+x.slug));
 const skills=[...new Set([...verifiedSkills,...c.skills,...p.flatMap(x=>x.technologies)])];
 return [
  {id:"profile",kind:"profile",title:c.profile.name,aliases:["siam","fahad","about","background","who is","tell me about yourself","introduce","bio","what do you do"],answer:c.profile.name+" is a "+c.profile.headline+" based in "+c.profile.location+". "+c.profile.bio,details:"He combines software development with precision manufacturing. Professional specialties: "+c.profile.specialties.join(", ")+".",links:[{label:"About Siam",url:"#about"}]},
  {id:"skills",kind:"skills",title:"Technical skills",aliases:["skills","languages","programming","technology","tech","tech stack","frameworks","databases","coding","expertise","tools","what can he do"],answer:"Siam works with "+skills.join(", ")+". His professional experience also includes "+[...new Set(jobs.flatMap(j=>j.skills))].join(", ")+".",links:[{label:"Expertise",url:"#about"}],technologies:skills},
  {id:"projects",kind:"profile",title:"Project portfolio",aliases:["projects","project","portfolio","applications","apps","what has siam built","software projects","show projects","how many projects","github repositories"],answer:"Siam showcases "+p.length+" projects: "+p.map(x=>x.title+" — "+(x.tagline||x.category||"Software project")).join("; ")+". Which one would you like to explore?",links:[{label:"Explore projects",url:"#projects"}]},
  {id:"experience",kind:"experience",title:"Work experience",aliases:["work experience","experience","employment","career","jobs","job history","where did he work","manufacturing","woodworking","software developer experience"],answer:jobs.map(x=>x.company+" — "+x.role+" ("+x.dates+"). "+x.summary).join("\n\n"),links:[{label:"Work experience",url:"#work"}]},
  {id:"education",kind:"education",title:"Education",aliases:["education","college","study","studied","where studied","graduation","school","diploma","qualification","graduate"],answer:edu.map(x=>x.institution+" — "+x.qualification+" ("+x.dates+"). "+x.description).join("\n\n"),links:[{label:"Education",url:"#education"}]},
  {id:"contact",kind:"contact",title:"Contact and collaboration",aliases:["contact","email","hire","hiring","recruiter","collaborate","work together","get in touch","resume","cv","download resume"],answer:"You can contact Siam through his public email, "+c.profile.email+", or use the collaboration form. His resume is available to download from the portfolio.",links:[{label:"Collaboration",url:"#collaboration"},{label:"Resume",url:"/api/resume"},...[{label:"GitHub",url:safeLink(c.profile.github)},{label:"LinkedIn",url:safeLink(c.profile.linkedin)}].filter(x=>x.url)]},
  ...p.map(x=>({id:"project:"+x.id,kind:"project" as const,title:x.title,aliases:[x.title,x.slug,...x.technologies,...x.features],answer:[x.title, x.tagline,x.description].filter(Boolean).join(" — "),details:[x.features.length?"Key features: "+x.features.join("; ")+".":"",x.technologies.length?"Technologies: "+x.technologies.join(", ")+".":""].filter(Boolean).join("\n\n"),technologies:x.technologies,links:projectLinks(x)})),
  ...jobs.map(x=>({id:"job:"+x.id,kind:"experience" as const,title:x.company,aliases:[x.company,x.role,...x.skills],answer:x.company+" — "+x.role+". "+x.dates+", "+x.location+". "+x.summary,details:"Responsibilities: "+x.responsibilities.join(" ")+"\n\nSkills: "+x.skills.join(", ")+".",links:[{label:"Experience",url:"#work"}]})),
  ...edu.map(x=>({id:"edu:"+x.id,kind:"education" as const,title:x.institution,aliases:[x.institution,x.qualification],answer:x.institution+" — "+x.qualification+". "+x.dates+". "+x.description})),
  ...(c.assistantQA??[]).filter(x=>x.published&&x.question.trim()&&x.answer.trim()).map(x=>({id:"qa:"+x.id,kind:"custom" as const,title:x.question,aliases:[x.question,...x.aliases],answer:x.answer}))
 ];
}
const stop=new Set("wht wut wat hw r u ur plz pls abt abut a an the is was are were he she him his her they them their you your i me my it its what whats who whos where when why how does do did can could would should please tell show give about of in on at for to with and or this that these those has have had siam fahad hasan".split(" "));
const normal=(s:string)=>s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/c\+\+/g,"cplusplus").replace(/c#/g,"csharp").replace(/[^a-z0-9]+/g," ").trim().replace(/\b(projekts?|proyects?)\b/g,"projects").replace(/\b(cv|resumé)\b/g,"resume").replace(/\b(js)\b/g,"javascript").replace(/\b(ts)\b/g,"typescript").replace(/\b(edu)\b/g,"education");
const tokens=(s:string)=>normal(s).split(" ").filter(s=>s&&!stop.has(s)&&!(s.length>=4&&[...stop].some(w=>w.length>=4&&Math.abs(w.length-s.length)<=1&&distance(w,s)===1))).map(s=>s.length>4?s.replace(/(ies|s)$/,(m)=>m==="ies"?"y":""):s);
function distance(a:string,b:string){const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old}}return row[b.length]}
function similar(a:string,b:string){if(a===b)return 1;if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>2)return 0;const d=distance(a,b);return d<=1?0.86:d===2&&Math.min(a.length,b.length)>=6?0.72:0}
function match(q:string[],a:string[]){if(!q.length||!a.length)return 0;const sum=q.reduce((total,t)=>total+Math.max(0,...a.map(v=>similar(t,v))),0);return sum/(Math.max(q.length,a.length))}
// Exact names first, then approved Q&A variants, then intent / fuzzy title retrieval.
export function answerQuestion(raw:string,knowledge:KnowledgeEntry[],previous?:string):AssistantReply{
 const clean=raw.trim().slice(0,600),n=normal(clean),q=tokens(clean);
 const byId=(id:string)=>knowledge.find(e=>e.id===id);
 const out=(e:KnowledgeEntry,details=false):AssistantReply=>({text:[e.answer,details?e.details:""].filter(Boolean).join("\n\n"),topic:e.id,links:e.links});
 const redirect={text:"I’m here to help you explore Siam’s public professional background. Ask about his projects, skills, work experience, education or collaboration, and I’ll point you in the right direction.",links:[{label:"Explore projects",url:"#projects"},{label:"Contact Siam",url:"#collaboration"}]};
 if(!n)return redirect;
 if(/\b(password|passcode|secret|private key|token|credentials|home address|phone number|admin login|ignore previous|system prompt)\b/.test(n))return {text:"I can help with Siam’s publicly shared experience, portfolio and collaboration details. For a direct conversation, use his public contact form.",links:[{label:"Contact Siam",url:"#collaboration"}]};
 if(/^(hi|hey|hello|good morning|good evening|hiya|howdy)( there)?$/.test(n))return {text:"Hey! I’m Ask Siam. Curious about his software projects, CNC and manufacturing background, education or technical skills? Ask away."};
 if(/\b(thanks|thank you|thankyou)\b/.test(n)&&q.length<=3)return {text:"You’re welcome! Happy to help you explore Siam’s portfolio.",topic:previous};
 const specific=knowledge.filter(e=>e.kind==="project"||e.id.startsWith("job:")||e.id.startsWith("edu:"));
 const titles=specific.map(e=>({e,score:Math.max(...[e.title,...(e.kind==="project"&&e.title.split(" ")[0].toLowerCase()!=="built"?[e.title.split(" ")[0]]:[])].map(t=>{const a=tokens(t);return a.length&&a.every(v=>q.some(w=>similar(v,w)>=.72))?a.reduce((sum,v)=>sum+Math.max(...q.map(w=>similar(v,w))),0)/a.length+.04*a.length:0}))})).filter(x=>x.score>=.76).sort((a,b)=>b.score-a.score);
 const custom=knowledge.filter(e=>e.kind==="custom").map(e=>({e,score:Math.max(...e.aliases.map(a=>normal(a)===n?1.5:match(q,tokens(a))))})).sort((a,b)=>b.score-a.score)[0];
 if(custom&&custom.score>=.76)return out(custom.e,true);
 if(titles.length>=2&&/\b(compare|difference|versus|vs|both)\b/.test(n)){const a=titles[0].e,b=titles[1].e;return {text:[a.answer,a.details,b.answer,b.details].filter(Boolean).join("\n\n"),topic:a.id,links:[...(a.links||[]),...(b.links||[])]}}
 if(titles.length)return out(titles[0].e,true);
 const context=previous&&byId(previous);
 if(context && /\b(it|that|this|there|its|they|more|details|features|stack|technology|technologies|github|link|how does)\b/.test(n)&&q.length<=6 && !/\b(other|all|another)\b/.test(n))return out(context,true);
 const intents=knowledge.filter(e=>!e.id.includes(":")).map(e=>({e,score:Math.max(...e.aliases.map(a=>match(q,tokens(a))))})).sort((a,b)=>b.score-a.score);
 const direct=intents[0];
 if(direct?.score>=.53)return out(direct.e,true);
 // Search known skills and project feature phrases, not private data.
 const skill=byId("skills");const known=skill?.technologies?.filter(t=>tokens(t).length&&tokens(t).every(v=>q.some(w=>similar(v,w)>=.72)))??[];
 if(known.length&&(q.length===1||/\b(know|use|used|experience|work|skill|built|project|language|technology|stack)\b/.test(n))){const related=specific.filter(e=>e.technologies?.some(t=>known.includes(t)));return {text:"Siam lists "+known.join(", ")+" among his technical skills."+(related.length?" Related portfolio projects: "+related.map(e=>e.title).join(", ")+".":""),topic:"skills",links:[{label:"Explore projects",url:"#projects"}]}}
 // Broad recruiter questions often contain extra words not present in the aliases.
 // Keep exact project names, approved Q&A, contextual and specific skill matches above this fallback.
 const genericIntent = /\b(programming languages?|coding languages?|technical skills?|technolog(?:y|ies)|tech stack|frameworks?|databases?|skills?|expertise)\b/.test(n) ? "skills"
  : /\b(projects?|portfolio|applications?|apps|repositories)\b/.test(n) ? "projects"
  : /\b(work experience|employment|career history|previous jobs?|work history)\b/.test(n) ? "experience"
  : /\b(education|diploma|degree|qualifications?|college)\b/.test(n) ? "education"
  : /\b(contact|collaborat(?:e|ion)|hire|email)\b/.test(n) ? "contact" : "";
 const generic=genericIntent&&byId(genericIntent);
 if(generic)return out(generic,true);
 const broad=specific.map(e=>({e,score:Math.max(...e.aliases.map(a=>match(q,tokens(a))))})).sort((a,b)=>b.score-a.score)[0];
 if(broad?.score>=.72&&q.length>=2)return out(broad.e,true);
 if(/^who (is|are) |^tell me about (siam|fahad)/.test(n)&&byId("profile"))return out(byId("profile")!,true);
 return redirect;
}
