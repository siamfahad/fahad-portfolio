import {Suspense} from "react";
import {connection} from "next/server";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Connect,{Education} from "@/components/sections/Connect";
import {projectPreviews} from "@/lib/project-previews";
import {getPublishedProjects} from "@/lib/projects";
import {configured,getPortfolio} from "@/lib/portfolio-content";
import {buildKnowledge} from "@/lib/assistant-knowledge";
import {defaultPortfolio} from "@/lib/portfolio-defaults";
import type {Metadata} from "next";
export async function generateMetadata():Promise<Metadata>{await connection();try{const c=await getPortfolio();return {title:c.seo.title,description:c.seo.description,robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true},openGraph:{title:c.seo.title,description:c.seo.description}}}catch{return {title:defaultPortfolio.seo.title,description:defaultPortfolio.seo.description}}}
async function Portfolio(){await connection();let c=defaultPortfolio;let p=projectPreviews;let status=!configured()?"Preview: existing public screenshots and verified repository details. Live Firebase content is not connected.":"";
try{if(configured()){c=await getPortfolio();p=await getPublishedProjects()}}catch{status="Live project data unavailable. Showing repository-based preview only."}
p=p.filter(x=>!/kitty[ -]?universe/i.test(x.title+" "+x.slug));
return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Person",name:c.profile.name,url:process.env.NEXT_PUBLIC_SITE_URL||"https://fahadsiam.vercel.app",jobTitle:c.profile.headline,sameAs:[c.profile.github,c.profile.linkedin].filter(Boolean),knowsAbout:c.skills}).replace(/</g,"\\u003c")}}/><Navbar/><Hero name={c.profile.name} headline={c.profile.headline} specialties={c.profile.specialties} bio={c.profile.bio} knowledge={buildKnowledge(c,p)}/><About/>{status&&<div className="bg-[#25173c] text-[#e5cbff] px-6 py-3 text-sm" role="status">{status}</div>}<Projects projects={p}/><Experience experiences={c.experience.filter(j=>j.website)}/><Education entries={c.education.filter(e=>e.website)} skills={c.skills} resumeUrl={c.resume.url}/><Connect email={c.profile.email} linkedin={c.profile.linkedin} github={c.profile.github}/></>}
export default function Home(){return <main><Suspense fallback={<div className="p-16 text-xl">Loading portfolio…</div>}><Portfolio/></Suspense></main>}
