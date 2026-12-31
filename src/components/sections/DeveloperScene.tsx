"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { Group, MathUtils, CanvasTexture, SRGBColorSpace } from "three";

type Props = { running: boolean; openChat:()=>void; preview:string; report: (state: "live" | "fallback") => void };
const violet = "#a469ff", lavender = "#e3cfff", ink = "#201135", gold = "#ffd38e";
const code = ["#b98dff", "#79ecd1", "#f9cf88", "#d7b8ff", "#9e7ce9"];

function Box({size,position,color,round=.08,emission=0}: {size:[number,number,number];position:[number,number,number];color:string;round?:number;emission?:number}) {
  return <RoundedBox args={size} position={position} radius={Math.min(round,Math.min(...size)*.45)} smoothness={3}>
    <meshStandardMaterial color={color} roughness={.48} metalness={.12} emissive={color} emissiveIntensity={emission}/>
  </RoundedBox>;
}

function CodeScreen({position,rotation=[0,0,0],scale=1}: {position:[number,number,number];rotation?:[number,number,number];scale?:number}) {
  return <group position={position} rotation={rotation} scale={scale}>
    <Box size={[2.1,1.3,.13]} position={[0,0,0]} color="#6e43a8" round={.1}/>
    <Box size={[1.91,1.1,.04]} position={[0,0,.08]} color="#140e28" round={.045}/>
    {[-.78,-.66,-.54].map((x,i)=><mesh key={x} position={[x,.43,.111]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color={code[i]}/></mesh>)}
    {Array.from({length:7},(_,i)=><group key={i} position={[-.78,.27-i*.11,.115]}>
      <mesh position={[.04,0,0]}><boxGeometry args={[.08,.025,.013]}/><meshBasicMaterial color="#6c568f"/></mesh>
      <mesh position={[.15+(i%3)*.07+(.42+(i%4)*.16)/2,0,0]}><boxGeometry args={[.42+(i%4)*.16,.037,.014]}/><meshBasicMaterial color={code[i%code.length]}/></mesh>
    </group>)}
  </group>;
}

function ChatScreen({preview}:{preview:string}){
 const texture=useMemo(()=>{
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=560;
  const ctx=canvas.getContext("2d");if(!ctx)return null;
  const round=(x:number,y:number,w:number,h:number,r:number,color:string)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()};
  const text=(value:string,x:number,y:number,size:number,color:string,bold=false)=>{ctx.font=(bold?"700 ":"500 ")+size+"px Arial, sans-serif";ctx.fillStyle=color;ctx.fillText(value,x,y)};
  round(0,0,960,560,22,"#170d2a");round(31,32,23,23,12,"#bb85ff");text("Ask Siam",73,62,55,"#f9efff",true);
  round(32,105,896,273,27,"#352049");
  const words=(preview||"Hey! Ask me about Siam’s projects, skills or experience.").split(/\s+/);let line="",lines:string[]=[];
  ctx.font="500 43px Arial, sans-serif";
  for(const w of words){const next=line?line+" "+w:w;if(ctx.measureText(next).width>824&&line){lines.push(line);line=w}else line=next}
  if(line)lines.push(line);if(lines.length>4){lines=lines.slice(0,4);lines[3]=lines[3].slice(0,Math.max(0,lines[3].length-2))+"…"}
  lines.forEach((l,i)=>text(l,64,164+i*51,43,"#eedaff"));
  round(32,411,896,113,25,"#553376");round(38,417,884,101,21,"#211136");text("Ask about Siam…",61,479,40,"#cfb4f1");round(792,428,112,80,20,"#8650d0");text("➤",824,483,44,"#ffffff",true);
  const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;return t;
 },[preview]);
 useEffect(()=>()=>texture?.dispose(),[texture]);
 return texture?<mesh position={[0,0,.115]}><planeGeometry args={[1.97,1.15]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>:null;
}
function Workstation({report,openChat,preview}: Pick<Props,"report"|"openChat"|"preview">) {
  const rig=useRef<Group>(null),head=useRef<Group>(null),left=useRef<Group>(null),right=useRef<Group>(null),panels=useRef<Group>(null),orbit=useRef<Group>(null);
  const tick=useRef(0),reported=useRef(false);
  const gl=useThree(s=>s.gl);
  useEffect(()=>{
    const lost=(event:Event)=>{event.preventDefault();report("fallback")};
    gl.domElement.addEventListener("webglcontextlost",lost);
    return ()=>gl.domElement.removeEventListener("webglcontextlost",lost);
  },[gl,report]);
  useFrame(({pointer},dt)=>{
    tick.current+=Math.min(dt,.05);const t=tick.current;
    const lerp=1-Math.exp(-7*Math.min(dt,.05));
    if(rig.current){rig.current.rotation.y=MathUtils.lerp(rig.current.rotation.y,pointer.x*.28,lerp);rig.current.rotation.x=MathUtils.lerp(rig.current.rotation.x,-pointer.y*.11,lerp)}
    if(head.current){head.current.rotation.y=MathUtils.lerp(head.current.rotation.y,pointer.x*.46,lerp);head.current.rotation.x=MathUtils.lerp(head.current.rotation.x,-pointer.y*.22,lerp);head.current.position.y=1.02+Math.sin(t*1.7)*.035}
    if(left.current)left.current.rotation.x=-.24+Math.sin(t*9)*.12;
    if(right.current)right.current.rotation.x=-.24+Math.cos(t*8)*.12;
    if(panels.current){panels.current.position.y=Math.sin(t*1.5)*.12;panels.current.rotation.z=Math.sin(t*.8)*.025}
    if(orbit.current)orbit.current.rotation.y=t*.38;
    if(!reported.current){reported.current=true;requestAnimationFrame(()=>report("live"))}
  });
  return <group ref={rig} position={[0,-.18,0]}>
    {/* Pedestal and desk */}
    <mesh position={[0,-1.63,0]}><cylinderGeometry args={[2.65,2.65,.14,48]}/><meshStandardMaterial color="#24133f" roughness={.62}/></mesh>
    <mesh position={[0,-1.53,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[2.42,2.48,64]}/><meshBasicMaterial color={violet}/></mesh>
    <Box size={[4.15,.2,1.7]} position={[0,-.71,.42]} color="#8050bc"/>
    {[-1.68,1.68].map(x=><Box key={x} size={[.16,.82,1.3]} position={[x,-1.22,.42]} color="#4a2a76"/>)}
    <Box size={[4.05,.045,.045]} position={[0,-.59,1.24]} color={lavender} emission={.7}/>
    {/* Original cartoon engineer behind the desk */}
    <group position={[-.75,.12,-.52]}>
      <Box size={[1.16,1.2,.75]} position={[0,.05,0]} color="#7144b8" round={.22}/>
      <Box size={[.48,.16,.49]} position={[0,.66,0]} color="#9e7be3"/>
      <group ref={head} position={[0,1.02,0]}>
        <Box size={[1.44,1.08,1.03]} position={[0,0,0]} color={lavender} round={.28}/>
        <Box size={[1.2,.63,.11]} position={[0,.02,.52]} color="#1a102e" round={.17}/>
        {[-.29,.29].map(x=><group key={x} position={[x,.07,.591]}><mesh><sphereGeometry args={[.091,16,10]}/><meshBasicMaterial color="#d4b5ff"/></mesh><mesh position={[.025,.026,.068]}><sphereGeometry args={[.023,8,6]}/><meshBasicMaterial color="#fff"/></mesh></group>)}
        <Box size={[.25,.035,.025]} position={[0,-.14,.59]} color={gold} emission={.5}/>
        {[-.77,.77].map(x=><mesh key={x} position={[x,.01,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.26,.26,.17,20]}/><meshStandardMaterial color="#9c62e8"/></mesh>)}
        <mesh position={[.25,.65,0]}><cylinderGeometry args={[.035,.035,.25,10]}/><meshStandardMaterial color={violet}/></mesh>
        <mesh position={[.25,.8,0]}><sphereGeometry args={[.09,12,8]}/><meshBasicMaterial color={gold}/></mesh>
      </group>
      {[-1,1].map((s,i)=><group ref={i===0?left:right} key={s} position={[s*.68,.27,.13]} rotation={[-.24,0,s*.28]}><Box size={[.36,.61,.38]} position={[0,-.25,0]} color="#a76bea" round={.15}/><Box size={[.38,.25,.38]} position={[0,-.55,.22]} color={lavender} round={.1}/></group>)}
      <Box size={[.4,.16,.055]} position={[0,.22,.4]} color={gold} emission={.15}/>
    </group>
    {/* Main monitor, active coding display and keyboard */}
    <group position={[.85,.06,.16]} rotation={[0,-.16,0]}>
      <Box size={[.22,.56,.19]} position={[0,-.41,-.17]} color="#53367f"/>
      <Box size={[.65,.085,.43]} position={[0,-.56,-.12]} color="#49316b"/>
      <group position={[0,.35,0]} onPointerOver={()=>{document.body.style.cursor="pointer"}} onPointerOut={()=>{document.body.style.cursor=""}} onClick={e=>{e.stopPropagation();document.body.style.cursor="";openChat()}}>
       <Box size={[2.18,1.36,.14]} position={[0,0,0]} color="#8050c2" round={.1}/>
       <Box size={[2.01,1.19,.04]} position={[0,0,.085]} color="#140d29"/>
       <ChatScreen preview={preview}/>
      </group>
    </group>
    <Box size={[1.18,.085,.44]} position={[.16,-.56,.93]} color="#301e4a"/>
    {Array.from({length:21},(_,i)=><mesh key={i} position={[-.32+(i%7)*.15,-.505,.8+Math.floor(i/7)*.11]}><boxGeometry args={[.105,.033,.072]}/><meshBasicMaterial color={i%7===0?gold:"#8e75bc"}/></mesh>)}
    <Box size={[.22,.09,.31]} position={[1.03,-.55,1]} color="#d0a5ff"/>
    {/* Floating window and engineering model */}
    <group ref={panels}>
      <CodeScreen position={[-1.93,.86,-.42]} rotation={[0,.26,-.09]} scale={.56}/>
      <group position={[1.72,1.44,-.32]} rotation={[.04,-.15,.08]}>
        <Box size={[.95,.76,.05]} position={[0,0,0]} color="#6e49a9"/>
        <Box size={[.86,.66,.03]} position={[0,0,.045]} color="#201435"/>
        <mesh position={[0,0,.1]} rotation={[.5,.6,.2]}><boxGeometry args={[.39,.39,.39]}/><meshBasicMaterial color="#bb9df9" wireframe/></mesh>
      </group>
    </group>
    <group ref={orbit} position={[0,0,0]}>
      {[0,1,2,3,4,5,6,7].map(i=><mesh key={i} position={[Math.cos(i*Math.PI/4)*2.62,.3+Math.sin(i*1.8)*.5,Math.sin(i*Math.PI/4)*2.62]}><sphereGeometry args={[.035,8,6]}/><meshBasicMaterial color={i%2?gold:violet}/></mesh>)}
    </group>
  </group>;
}
export default function DeveloperScene({running,report,openChat,preview}:Props) {
  return <Canvas fallback={<span>WebGL canvas is unavailable.</span>} camera={{position:[3.55,2.7,7.7],fov:43,near:.1,far:60}} dpr={[1,1.5]} frameloop={running?"always":"demand"} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}} onCreated={({camera})=>camera.lookAt(0,.1,0)}>
    <ambientLight intensity={1.35}/>
    <hemisphereLight args={["#f6eaff","#38216b",1.8]}/>
    <directionalLight position={[4,5,5]} intensity={3.2} color="#f6e8ff"/>
    <pointLight position={[-3,2,1]} intensity={15} color="#b65cff" distance={9}/>
    <pointLight position={[3,.5,-3]} intensity={12} color="#835dff" distance={8}/>
    <Workstation report={report} openChat={openChat} preview={preview}/>
  </Canvas>;
}
