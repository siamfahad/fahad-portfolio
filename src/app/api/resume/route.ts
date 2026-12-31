import {connection} from "next/server";
import {getPortfolio,configured} from "@/lib/portfolio-content";
import {resumePdf} from "@/lib/resume-pdf";
import {getPublishedProjects} from "@/lib/projects";
export async function GET(){await connection();try{const c=await getPortfolio();const projects=configured()?await getPublishedProjects():[];return new Response(new Uint8Array(resumePdf(c,projects.filter(p=>!/kitty universe/i.test(p.title)).map(p=>p.title))),{headers:{"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=Fahad-Hasan-Siam-Resume.pdf","Cache-Control":"no-store"}})}catch{return new Response("Resume currently unavailable",{status:503})}}
