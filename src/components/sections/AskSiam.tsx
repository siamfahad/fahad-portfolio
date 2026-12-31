"use client";
import {useEffect,useRef,useState} from "react";
import {Bot,Send, X,RotateCcw,ArrowUpRight} from "lucide-react";
import {answerQuestion,type KnowledgeEntry,type AssistantReply} from "@/lib/assistant-knowledge";
type Message={role:"user"|"assistant";text:string;links?:AssistantReply["links"]};
const greeting="Hey! I’m Ask Siam. Curious about Siam’s software projects, technical skills or professional experience? Ask me anything about his portfolio.";
const suggestions=["What has Siam built?","What are his skills?","Work experience","How can I contact Siam?"];
export default function AskSiam({knowledge,open,onClose,motion,onMotion,onAnswer}:{knowledge:KnowledgeEntry[];open:boolean;onClose:()=>void;motion:boolean;onMotion:()=>void;onAnswer:(text:string)=>void}){
 const [messages,setMessages]=useState<Message[]>([{role:"assistant",text:greeting}]);const [input,setInput]=useState("");const [topic,setTopic]=useState<string>();const scroll=useRef<HTMLDivElement>(null),field=useRef<HTMLInputElement>(null);const panel=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=panel.current;if(!d)return;if(open&&!d.open){d.showModal();field.current?.focus()}else if(!open&&d.open)d.close()},[open]);
 useEffect(()=>{if(open)scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:"instant"})},[messages,open]);
 function send(value:string){const text=value.trim().slice(0,600);if(!text)return;const a=answerQuestion(text,knowledge,topic);setTopic(a.topic);setMessages(old=>[...old.slice(-28),{role:"user",text},{role:"assistant",text:a.text,links:a.links}]);setInput("");onAnswer(a.text)}
 function reset(){setMessages([{role:"assistant",text:greeting}]);setTopic(undefined);setInput("");onAnswer("");field.current?.focus()}
 return <dialog ref={panel} className="ask-siam-dialog" aria-label="Ask Siam portfolio assistant" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===panel.current){const r=panel.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}}>
 <div className="ask-siam-header"><div className="ask-siam-bot"><Bot size={24}/></div><div><h2>Ask Siam</h2><p>Portfolio assistant</p></div><button className="ask-icon" type="button" aria-label="Start a new chat" onClick={reset}><RotateCcw size={17}/></button><button className="ask-icon" type="button" aria-label="Close assistant" onClick={onClose}><X size={21}/></button></div>
 <div className="ask-messages" ref={scroll} role="log" aria-live="polite" aria-relevant="additions">{messages.map((m,i)=><div key={i} className={"ask-message "+m.role}>{m.text}{m.links?.length?<div className="ask-links">{m.links.map((l,n)=><a key={n} href={l.url} target={l.url.startsWith("https:")?"_blank":undefined} rel={l.url.startsWith("https:")?"noopener noreferrer":undefined} onClick={()=>{if(l.url.startsWith("#"))onClose()}}>{l.label}<ArrowUpRight size={13}/></a>)}</div>:null}</div>)}</div>
 {messages.length===1&&<div className="ask-suggestions">{suggestions.map(q=><button key={q} type="button" onClick={()=>send(q)}>{q}</button>)}</div>}
 <form className="ask-form" onSubmit={e=>{e.preventDefault();send(input)}}><input ref={field} aria-label="Ask about Siam" placeholder="Ask about Siam…" maxLength={600} value={input} onChange={e=>setInput(e.target.value)} autoComplete="off"/><button type="submit" aria-label="Send question" disabled={!input.trim()}><Send size={20}/></button></form>
 <div className="ask-foot"><span>Answers from public portfolio information</span><button type="button" onClick={onMotion}>{motion?"Reduce motion":"Enable motion"}</button></div>
 </dialog>
}
