import {NextRequest,NextResponse} from "next/server";
import {getDb} from "@/lib/firebase";
import {configured} from "@/lib/portfolio-content";
import {createHash} from "node:crypto";
export async function POST(r:NextRequest){
 if(!configured())return NextResponse.json({error:"Form not connected yet. Please use email."},{status:503});
 if(r.headers.get("origin")!==r.nextUrl.origin)return NextResponse.json({error:"Forbidden"},{status:403});
 try {
 const b=await r.json();const name=typeof b.name==="string"?b.name.trim().slice(0,100):"";const email=typeof b.email==="string"?b.email.trim().slice(0,200):"";const message=typeof b.message==="string"?b.message.trim().slice(0,2500):"";
 if(b.website||!name||!/^\S+@\S+\.\S+$/.test(email)||message.length<10)return NextResponse.json({error:"Please complete all fields."},{status:400});
 const db=getDb(), now=Date.now();const ip=r.headers.get("x-vercel-forwarded-for")||r.headers.get("x-forwarded-for")||"unknown";const rate=db.collection("_security").doc("inquiry-"+createHash("sha256").update(ip).digest("hex").slice(0,32));
 await db.runTransaction(async tx=>{const snap=await tx.get(rate);const old=snap.data();if(old&&now-old.at<3600000&&old.count>=3)throw new Error("Rate limit");tx.set(rate,{at:old&&now-old.at<3600000?old.at:now,count:old&&now-old.at<3600000?old.count+1:1});tx.set(db.collection("inquiries").doc(),{name,email,message,createdAt:now,archived:false})});
 return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e instanceof Error&&e.message==="Rate limit"?"Please try again later.":"Unable to send; use direct email."},{status:429})}
}
