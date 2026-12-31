"use client";
import {Canvas,useFrame,useThree} from "@react-three/fiber";
import {RoundedBox} from "@react-three/drei";
import { useRef } from "react";
import type {Group} from "three";
function Character(){const head=useRef<Group>(null),body=useRef<Group>(null),left=useRef<Group>(null),right=useRef<Group>(null);const pointer=useThree(s=>s.pointer);
useFrame(({clock},dt)=>{const t=clock.elapsedTime;if(head.current){head.current.rotation.y+=(pointer.x*.35-head.current.rotation.y)*Math.min(1,dt*5);head.current.rotation.x+=(-pointer.y*.18-head.current.rotation.x)*Math.min(1,dt*5)}if(body.current)body.current.position.y=Math.sin(t*1.1)*.07;if(left.current)left.current.rotation.x=Math.sin(t*7)*.07;if(right.current)right.current.rotation.x=Math.cos(t*8)*.07;});
return <group ref={body} position={[0,-.3,0]}>
  <RoundedBox args={[2.8,.28,2]} radius={.13} position={[0,-1.55,0]}><meshStandardMaterial color="#35205d" roughness={.45}/></RoundedBox>
  <RoundedBox args={[1.5,1.22,.82]} radius={.28} position={[0,-.35,-.28]}><meshStandardMaterial color="#7734db"/></RoundedBox>
  <group ref={head} position={[0,1,-.2]}>
   <RoundedBox args={[1.42,1.36,1.1]} radius={.4}><meshStandardMaterial color="#dac1ff" roughness={.35}/></RoundedBox>
   <RoundedBox args={[1.12,.56,.13]} radius={.2} position={[0,.05,.56]}><meshStandardMaterial color="#221038" roughness={.25}/></RoundedBox>
   {[-.28,.28].map(x=><mesh key={x} position={[x,.08,.64]}><sphereGeometry args={[.085,16,16]}/><meshStandardMaterial color="#f3df89" emissive="#b1ac39" emissiveIntensity={.6}/></mesh>)}
   <mesh position={[0,.76,0]}><cylinderGeometry args={[.045,.045,.22,12]}/><meshStandardMaterial color="#7b3ecd"/></mesh>
   <mesh position={[0,.88,0]}><sphereGeometry args={[.11,16,16]}/><meshStandardMaterial color="#ef9b47" emissive="#8c3e14"/></mesh>
  </group>
  {[-1,1].map((side,i)=><group key={side} ref={i===0?left:right} position={[side*.88,-.34,.07]} rotation={[.1,0,side*.26]}><RoundedBox args={[.38,.78,.37]} radius={.16}><meshStandardMaterial color="#aa68ed"/></RoundedBox><RoundedBox args={[.39,.28,.48]} radius={.13} position={[0,-.39,.17]}><meshStandardMaterial color="#dac1ff"/></RoundedBox></group>)}
  <RoundedBox args={[1.65,.12,1.06]} radius={.05} position={[0,-.94,.88]}><meshStandardMaterial color="#221038"/></RoundedBox>
  <RoundedBox args={[1.65,1.02,.1]} radius={.08} position={[0,-.42,1.31]} rotation={[-.15,0,0]}><meshStandardMaterial color="#30194f" metalness={.3}/></RoundedBox>
  <mesh position={[0,-.42,1.373]}><torusGeometry args={[.15,.025,12,32]}/><meshStandardMaterial emissive="#ba78ff" color="#cfa4ff" emissiveIntensity={1}/></mesh>
  <mesh position={[-1.65,.75,.1]} rotation={[.4,.4,.5]}><boxGeometry args={[.42,.42,.42]}/><meshStandardMaterial color="#efa04f"/></mesh>
  <mesh position={[1.65,.55,.2]} rotation={[.8,.2,.3]}><torusGeometry args={[.27,.09,16,32]}/><meshStandardMaterial color="#bf82ff"/></mesh>
  <mesh position={[-1.4,-.5,1]} rotation={[.3,0,.5]}><icosahedronGeometry args={[.23]}/><meshStandardMaterial color="#ded99d"/></mesh>
</group>}
export default function DeveloperScene(){return <Canvas camera={{position:[3.3,2.0,5.5],fov:46}} dpr={[1,1.5]} gl={{antialias:true,alpha:true}}><ambientLight intensity={2}/><directionalLight position={[3,5,4]} intensity={3.1} color="#f7eaff"/><pointLight position={[-3,1,-1]} intensity={13} color="#a64cff"/><Character/></Canvas>}
