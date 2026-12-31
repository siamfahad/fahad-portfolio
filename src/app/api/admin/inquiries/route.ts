import {NextRequest,NextResponse} from "next/server";
import {verifySession} from "@/lib/auth";
import {isTrustedOrigin} from "@/lib/security";
import {getDb} from "@/lib/firebase";
export async function GET(){if(!await verifySession())return NextResponse.json({error:"Unauthorized"},{status:401});try{const s=await getDb().collection("inquiries").orderBy("createdAt","desc").limit(100).get();return NextResponse.json(s.docs.map(d=>({id:d.id,...d.data()})),{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Unavailable"},{status:503})}}
export async function PATCH(r:NextRequest){if(!await verifySession())return NextResponse.json({error:"Unauthorized"},{status:401});if(!isTrustedOrigin(r))return NextResponse.json({error:"Forbidden"},{status:403});const b=await r.json();if(typeof b.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(b.id))return NextResponse.json({error:"Invalid ID"},{status:400});await getDb().collection("inquiries").doc(b.id).update({archived:b.archived===true});return NextResponse.json({ok:true})}
