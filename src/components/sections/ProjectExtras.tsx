"use client";

import { useState } from "react";
import { ArrowRight, Boxes, Braces, ClipboardList, FileCode2, FileText, Languages, LayoutGrid, MonitorPlay, Network, Package, Play, Settings2 } from "lucide-react";
import type { Project } from "@/lib/projects";
import { isWalkthroughUrl } from "@/lib/media";

const workflows = [
  { match: /millforge/i, steps: [{label:"Cabinet geometry", icon:Boxes},{label:"Sheet nesting", icon:LayoutGrid},{label:"Toolpath simulation", icon:Settings2},{label:"G-code export", icon:FileCode2}] },
  { match: /buildcost/i, steps: [{label:"Room measurements", icon:ClipboardList},{label:"Cabinet layout", icon:Boxes},{label:"Material estimate", icon:Package},{label:"Manufacturing export", icon:FileText}] },
  { match: /linguacore/i, steps: [{label:"Input text", icon:FileText},{label:"On-device model", icon:Braces},{label:"Translation", icon:Languages},{label:"Review result", icon:ClipboardList}] },
  { match: /querylab/i, steps: [{label:"SQL query", icon:FileCode2},{label:"Execute", icon:Settings2},{label:"Results", icon:LayoutGrid},{label:"Review", icon:ClipboardList}] },
  { match: /stockpilot/i, steps: [{label:"Inventory items", icon:Package},{label:"Stock movements", icon:Network},{label:"Inventory overview", icon:LayoutGrid}] },
  { match: /nct scheduling/i, steps: [{label:"Scheduling input", icon:ClipboardList},{label:"Scheduling hub", icon:Network},{label:"Schedule review", icon:LayoutGrid}] },
];

export default function ProjectExtras({ project }: {project: Project}) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const workflow = workflows.find(item => item.match.test(project.title));
  const video = project.videoUrl && isWalkthroughUrl(project.videoUrl) ? project.videoUrl : "";
  const githubAsset = /^https:\/\/github\.com\/siamfahad\/fahad-portfolio\/releases\/download\/portfolio-media\/([A-Za-z0-9][A-Za-z0-9._-]{0,150}\.mp4)$/i.exec(video);
  const playbackUrl = githubAsset ? "/api/walkthrough?name=" + encodeURIComponent(githubAsset[1]) : video;
  if (!workflow && !video) return null;
  return (
    <div className="mt-10 space-y-8">
      {video && <section id="project-walkthrough" aria-label="Video walkthrough" className="rounded-xl border border-[#C5A7EC]/20 bg-[#171028] p-4 md:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-medium"><MonitorPlay size={20}/>Video walkthrough</h3>
        {playing && !failed ? <video className="aspect-video w-full rounded-lg bg-black" controls playsInline preload="metadata" poster={project.coverImage || undefined} onError={() => setFailed(true)} aria-label={project.title + " video walkthrough"}><source src={playbackUrl} type={video.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4"} onError={() => setFailed(true)}/>{project.videoCaptionsUrl && <track kind="captions" srcLang="en" label="English" src={project.videoCaptionsUrl}/>}</video> : failed ? <p role="status" className="text-sm text-[#C5A7EC]">This video is currently unavailable. <button className="underline" onClick={() => {setFailed(false);setPlaying(false);}}>Try again</button>{githubAsset && <> · <a className="underline" href={video} target="_blank" rel="noreferrer">Download video</a></>}</p> : <button onClick={() => setPlaying(true)} type="button" className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-[#281b3e] focus-visible:outline">
          {project.coverImage && <img src={project.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40"/>}
          <span className="relative flex items-center gap-3 rounded-full bg-[#f4e9ff] px-5 py-3 text-sm font-semibold text-[#171028]"><Play size={18} fill="currentColor"/>Open walkthrough</span>
        </button>}
      </section>}
      {workflow && <section aria-label="Project workflow" className="rounded-xl border border-[#C5A7EC]/20 p-4 md:p-6">
        <h3 className="mb-1 text-lg font-medium">Workflow overview</h3>
        <p className="mb-5 text-xs text-[#C5A7EC]">Illustrative high-level flow of the project, not a live execution trace.</p>
        <ol className="grid gap-2 sm:grid-flow-col sm:auto-cols-fr">
          {workflow.steps.map(({label, icon:Icon}, idx) => <li key={label} className="flex min-w-0 items-center gap-2 sm:flex-col">
            <div className="flex min-h-16 w-full flex-1 items-center gap-3 rounded-lg border border-[#C5A7EC]/20 bg-[#281b3e] p-3 sm:flex-col sm:justify-center sm:text-center"><Icon size={24} className="shrink-0 text-[#DCC5FA]"/><span className="text-xs leading-relaxed">{label}</span></div>
            {idx < workflow.steps.length-1 && <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-[#C5A7EC] rotate-90 sm:rotate-0"/>}
          </li>)}
        </ol>
      </section>}
    </div>
  );
}
