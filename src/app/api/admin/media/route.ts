import {NextRequest,NextResponse} from "next/server";
import {verifySession} from "@/lib/auth";
import {isTrustedOrigin} from "@/lib/security";
import {randomUUID} from "node:crypto";
import sharp from "sharp";
const fail=(error:string,status=400)=>NextResponse.json({error},{status});
export async function POST(r:NextRequest){
 if(!await verifySession())return fail("Unauthorized",401);
 if(!isTrustedOrigin(r))return fail("Forbidden",403);
 const token=process.env.GITHUB_TOKEN,owner=process.env.GITHUB_OWNER,repo=process.env.GITHUB_REPO,branch=process.env.GITHUB_BRANCH||"main";
 if(!token||!owner||!repo)return fail("GitHub storage is not configured",503);
 if(Number(r.headers.get("content-length")||0)>3900000)return fail("Use GitHub Releases for videos over 3 MB",413);
 try{
 const form=await r.formData(), file=form.get("file"),kind=form.get("kind");
 if(!(file instanceof File)||!file.size||file.size>3000000)return fail("Maximum direct upload: 3 MB",413);
 const bytes=Buffer.from(await file.arrayBuffer());
 const headers={Authorization:"Bearer "+token,Accept:"application/vnd.github+json","Content-Type":"application/json"};
 const api=`https://api.github.com/repos/${owner}/${repo}`;
 if(kind==="logo"){
 const image=await sharp(bytes,{limitInputPixels:16000000}).resize({width:600,height:600,fit:"inside",withoutEnlargement:true}).webp().toBuffer();
 const name=randomUUID()+".webp",path="storage/logos/"+name;
 const res=await fetch(api+"/contents/"+path,{method:"PUT",headers,body:JSON.stringify({message:"CMS: add logo",content:image.toString("base64"),branch})});
 if(!res.ok)return fail("GitHub logo upload failed",502);
 return NextResponse.json({url:`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`});
 }
 const video=kind==="video"&&bytes.length>16&&bytes.subarray(4,8).toString()==="ftyp";
 const pdf=kind==="resume"&&bytes.subarray(0,5).toString()==="%PDF-";
 if(!video&&!pdf)return fail("Select a valid MP4 or PDF");
 let release=await fetch(api+"/releases/tags/portfolio-media",{headers});let result=await release.json();
 if(release.status===404){release=await fetch(api+"/releases",{method:"POST",headers,body:JSON.stringify({tag_name:"portfolio-media",target_commitish:branch,name:"Portfolio media",draft:false,prerelease:false})});result=await release.json()}
 if(!release.ok||!Number.isSafeInteger(result.id))return fail("Unable to access portfolio media release",502);
 const name=randomUUID()+(video?".mp4":".pdf");
 const response=await fetch(`https://uploads.github.com/repos/${owner}/${repo}/releases/${result.id}/assets?name=${name}`,{method:"POST",headers:{...headers,"Content-Type":video?"video/mp4":"application/pdf"},body:new Uint8Array(bytes)});
 if(!response.ok)return fail("GitHub release upload failed",502);
 const asset=await response.json();return NextResponse.json({url:asset.browser_download_url});
 }catch{return fail("Unable to process media",400)}
}
