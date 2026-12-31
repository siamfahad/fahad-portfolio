"use client";
import dynamic from "next/dynamic";
import {useEffect,useRef,useState,Component,type ReactNode} from "react";
import {ArrowUpRight,Download,Code2,Boxes,Database} from "lucide-react";
import {useReducedMotion} from "@/hooks/useReducedMotion";
const DeveloperScene=dynamic(()=>import("./DeveloperScene"),{ssr:false,loading:()=> <SceneFallback/>});
function SceneFallback(){return <div className="scene-fallback"><div className="robot-head"><span/><span/></div><div className="robot-body"><Code2 size={58}/></div><div className="robot-laptop"><Code2 size={28}/></div></div>}
class SceneBoundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<SceneFallback/>:this.props.children}}
export default function Hero({name,headline,specialties,bio}:{name:string;headline:string;specialties:string[];bio:string}){
 const reduced=useReducedMotion();const ref=useRef<HTMLDivElement>(null);const [visible,setVisible]=useState(false);const [active,setActive]=useState(0);const [webgl,setWebgl]=useState(false);
 useEffect(()=>{try{const c=document.createElement("canvas");setWebgl(!!c.getContext("webgl2"))}catch{}const node=ref.current;if(!node)return;const o=new IntersectionObserver(([e])=>setVisible(e.isIntersecting));o.observe(node);return()=>o.disconnect()},[]);
 useEffect(()=>{if(reduced||!visible||specialties.length<2)return;const t=setInterval(()=>setActive(a=>(a+1)%specialties.length),2500);return()=>clearInterval(t)},[visible,reduced,specialties.length]);
 return <section id="home" className="studio-hero" ref={ref}><div className="studio-hero-copy"><p className="hero-location"><span/>TORONTO, CANADA</p><h1>{name.split(" ").slice(0,-1).join(" ")}<br/><em>{name.split(" ").at(-1)}.</em></h1><h2>{headline}</h2><p className="hero-specialty" aria-live="off">{specialties[active]||specialties[0]}</p><p className="hero-bio">{bio}</p><div className="hero-actions"><a href="#projects" className="glass-action glass-primary">Explore my work <ArrowUpRight size={17}/></a><a href="/api/resume" className="glass-action"><Download size={16}/> Download Resume</a><a href="#collaboration" className="glass-action">Let's Collaborate <ArrowUpRight size={16}/></a></div></div><div className="studio-art" aria-label="Interactive original developer character"><span className="art-grid"/><div className="art-tag art-tag-a"><Code2 size={17}/> Software</div><div className="art-tag art-tag-b"><Boxes size={17}/> Manufacturing</div><div className="art-tag art-tag-c"><Database size={17}/> Systems</div><SceneBoundary>{visible&&webgl&&!reduced?<DeveloperScene/>:<SceneFallback/>}</SceneBoundary></div></section>
}
