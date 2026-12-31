"use client";
import dynamic from "next/dynamic";
import {useCallback,useEffect,useRef,useState,Component,type ReactNode,type PointerEvent} from "react";
import {ArrowUpRight,Download,Code2,Boxes,Database,MessageCircle,ArrowRight} from "lucide-react";
import AskSiam from "./AskSiam";
import type {KnowledgeEntry} from "@/lib/assistant-knowledge";
import {useReducedMotion} from "@/hooks/useReducedMotion";

const DeveloperScene=dynamic(()=>import("./DeveloperScene"),{ssr:false});
type SceneState="loading"|"live"|"fallback";
function SceneFallback({openChat}:{openChat:()=>void}){
 return <div className="workstation-fallback">
   <div className="fallback-orbit"/><div className="fallback-pedestal"/>
   <div className="fallback-character"><div className="fallback-antenna"/><div className="fallback-head"><div className="fallback-visor"><i/><i/></div></div><div className="fallback-torso"><Code2 size={34}/></div><div className="fallback-arm left"/><div className="fallback-arm right"/></div>
   <div className="fallback-desk"/><button type="button" className="fallback-monitor fallback-ask" aria-label="Open Ask Siam assistant" onClick={openChat}><span>Ask Siam</span><small>Ask about Siam… ➤</small></button>
   <div className="fallback-keyboard"/><div className="fallback-panel"><Code2 size={22}/><i/><i/><i/></div><div className="fallback-cube"><Boxes size={30}/></div>
 </div>
}
class SceneBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){this.props.onFailure()}render(){return this.state.failed?null:this.props.children}
}
export default function Hero({name,headline,specialties,bio,knowledge}:{name:string;headline:string;specialties:string[];bio:string;knowledge:KnowledgeEntry[]}){
 const reduced=useReducedMotion();const art=useRef<HTMLDivElement>(null);const [visible,setVisible]=useState(true);const [started,setStarted]=useState(false);const [active,setActive]=useState(0);const [preference,setPreference]=useState<boolean|null>(null);const [tabVisible,setTabVisible]=useState(true);const [scene,setScene]=useState<SceneState>("loading");
 const [chatOpen,setChatOpen]=useState(false),[preview,setPreview]=useState("");const openChat=useCallback(()=>setChatOpen(true),[]);
 const motion=preference??!reduced;const running=motion&&visible&&tabVisible&&!chatOpen;
 const report=useCallback((state:"live"|"fallback")=>setScene(state),[]);
 const failure=useCallback(()=>report("fallback"),[report]);
 useEffect(()=>{
  const node=art.current;if(!node)return;setStarted(true);
  if(typeof IntersectionObserver==="undefined")return;
  const o=new IntersectionObserver(([e])=>setVisible(e.isIntersecting),{rootMargin:"120px"});o.observe(node);
  const onVisibility=()=>setTabVisible(!document.hidden);document.addEventListener("visibilitychange",onVisibility);onVisibility();
  return()=>{o.disconnect();document.removeEventListener("visibilitychange",onVisibility)};
 },[]);
 useEffect(()=>{if(!running||specialties.length<2)return;const t=setInterval(()=>setActive(a=>(a+1)%specialties.length),2500);return()=>clearInterval(t)},[running,specialties.length]);
 function move(e:PointerEvent<HTMLDivElement>){if(!running||!art.current)return;const r=e.currentTarget.getBoundingClientRect();art.current.style.setProperty("--mx",String((e.clientX-r.left)/r.width-.5));art.current.style.setProperty("--my",String((e.clientY-r.top)/r.height-.5))}
 function reset(){art.current?.style.setProperty("--mx","0");art.current?.style.setProperty("--my","0")}
 return <section id="home" className="studio-hero"><div className="studio-hero-copy"><p className="hero-location"><span/>TORONTO, CANADA</p><h1>{name.split(" ").slice(0,-1).join(" ")}<br/><em>{name.split(" ").at(-1)}.</em></h1><h2>{headline}</h2><p className="hero-specialty" key={active}>{specialties[active]||specialties[0]}</p><p className="hero-bio">{bio}</p><div className="hero-actions"><a href="#projects" className="glass-action glass-primary">Explore my work <ArrowUpRight size={17}/></a><a href="/api/resume" className="glass-action"><Download size={16}/> Download Resume</a><a href="#collaboration" className="glass-action">Let's Collaborate <ArrowUpRight size={16}/></a></div></div>
 <div ref={art} className="studio-art workstation-art" data-renderer={scene} data-motion={running?"running":"paused"} onPointerMove={move} onPointerLeave={reset}>
   <span className="art-grid"/><div className="workstation-glow"/>
   <div className="art-tag art-tag-a"><Code2 size={17}/> Software</div><div className="art-tag art-tag-b"><Boxes size={17}/> Manufacturing</div><div className="art-tag art-tag-c"><Database size={17}/> Systems</div>
   {scene!=="live"&&<SceneFallback openChat={openChat}/>}
   {started&&scene!=="fallback"&&<div className="workstation-canvas"><SceneBoundary onFailure={failure}><DeveloperScene running={running} report={report} openChat={openChat} preview={preview}/></SceneBoundary></div>}
   <div className="workstation-controls"><span className="workstation-status"><i/>{scene==="live"?"3D workstation":scene==="fallback"?"Illustrated workstation":"Loading workstation"}</span><button type="button" className="workstation-chat-launch" onClick={openChat}><MessageCircle size={15}/> Ask Siam <ArrowRight size={14}/></button></div>
 </div><AskSiam knowledge={knowledge} open={chatOpen} onClose={()=>setChatOpen(false)} motion={motion} onMotion={()=>setPreference(!motion)} onAnswer={setPreview}/></section>
}
