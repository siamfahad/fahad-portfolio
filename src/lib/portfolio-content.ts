import "server-only";
import { getDb } from "./firebase";
import { defaultPortfolio, type PortfolioContent } from "./portfolio-defaults";
export const configured = () => process.env.PORTFOLIO_DATA_ENABLED === "true" && !!(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
export const adminEnabled = () => process.env.PORTFOLIO_ADMIN_ENABLED === "true" && configured() && !!process.env.ADMIN_PASSCODE && !!process.env.ADMIN_SESSION_SECRET;
const ref = () => getDb().collection("portfolioContent").doc("current");
export async function getPortfolio():Promise<PortfolioContent> {
 const defaults = {...defaultPortfolio,profile:{...defaultPortfolio.profile,phone:process.env.PORTFOLIO_RESUME_PHONE || ""}};
 if (!configured()) return defaults;
 const doc=await ref().get();
 const data=doc.data() as Partial<PortfolioContent>|undefined;
 return {...defaults,...data,profile:{...defaults.profile,...data?.profile},resume:{...defaultPortfolio.resume,...data?.resume},seo:{...defaultPortfolio.seo,...data?.seo}};
}
const str=(v:unknown,max=500)=>typeof v==="string"?v.trim().slice(0,max):"";
const list=(v:unknown)=>Array.isArray(v)?v.slice(0,60).map(x=>str(x,600)).filter(Boolean):[];
const safeUrl=(v:unknown)=>{const s=str(v,2000);if(!s)return "";if(/^\/logos\/[a-z0-9-]+\.webp$/.test(s))return s;try{const u=new URL(s);if(u.protocol==="https:"&&!u.username&&!u.password)return u.href}catch{}throw new Error("Invalid media or profile URL")};
export function validateContent(body:unknown):PortfolioContent {
 const d=body as PortfolioContent; if(!d||typeof d!=="object"||!d.profile||!d.resume||!d.seo||!Array.isArray(d.experience)||!Array.isArray(d.education))throw new Error("Invalid content");
 const p=d.profile;
 if(!str(p.name)||!/^\S+@\S+\.\S+$/.test(str(p.email)))throw new Error("Name and valid email required");
 return {profile:{name:str(p.name),headline:str(p.headline),location:str(p.location),email:str(p.email),phone:str(p.phone,70),linkedin:safeUrl(p.linkedin),github:safeUrl(p.github),bio:str(p.bio,3000),specialties:list(p.specialties)},
 experience:d.experience.slice(0,50).map(x=>({id:str(x.id,100),company:str(x.company),role:str(x.role),department:str(x.department),location:str(x.location),dates:str(x.dates),logo:safeUrl(x.logo),summary:str(x.summary,2000),responsibilities:list(x.responsibilities),skills:list(x.skills),website:x.website===true,resume:x.resume===true})),
 education:d.education.slice(0,30).map(x=>({id:str(x.id,100),institution:str(x.institution),qualification:str(x.qualification),dates:str(x.dates),logo:safeUrl(x.logo),description:str(x.description,2000),website:x.website===true,resume:x.resume===true})),
 skills:list(d.skills),assistantQA:Array.isArray(d.assistantQA)?d.assistantQA.slice(0,100).filter(x=>x&&typeof x==="object").map(x=>({id:str(x.id,100),question:str(x.question,500),aliases:list(x.aliases).slice(0,15),answer:str(x.answer,4000),published:x.published===true})).filter(x=>x.id&&x.question&&x.answer):[],resume:{url:safeUrl(d.resume.url),includeProjects:d.resume.includeProjects===true},seo:{title:str(d.seo.title,100),description:str(d.seo.description,300)}};
}
export async function savePortfolio(body:unknown) {const data=validateContent(body);await ref().set(data);return data}
