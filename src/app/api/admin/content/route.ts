import { NextRequest,NextResponse } from "next/server";
import {verifySession} from "@/lib/auth";
import {isTrustedOrigin} from "@/lib/security";
import {getPortfolio,savePortfolio} from "@/lib/portfolio-content";
export async function GET(){if(!await verifySession())return NextResponse.json({error:"Unauthorized"},{status:401});try{return NextResponse.json(await getPortfolio(),{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Unable to retrieve content"},{status:503})}}
export async function PUT(r:NextRequest){if(!await verifySession())return NextResponse.json({error:"Unauthorized"},{status:401});if(!isTrustedOrigin(r))return NextResponse.json({error:"Forbidden"},{status:403});try{return NextResponse.json(await savePortfolio(await r.json()))}catch{return NextResponse.json({error:"Invalid or unavailable content"},{status:400})}}
