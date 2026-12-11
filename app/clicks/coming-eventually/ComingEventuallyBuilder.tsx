"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { carrierNames, safeTrackingUrl, suggestCarriers, trackingLink, trackingQr, type Carrier } from "@/lib/coming-eventually/tracking";

const designs = [
  { name: "The Postal Predicament", title: "Coming Eventually", subtitle: "Your gift is coming", paper: "#fff6e5", ink: "#853d33", accent: "#d9ad80", style: "post" },
  { name: "Click's Apology", title: "Coming Eventually", subtitle: "Please excuse the delay", paper: "#fff5df", ink: "#39584e", accent: "#d4a963", style: "click" },
  { name: "Official Gift IOU", title: "Official Gift IOU", subtitle: "Valid for one gift", paper: "#fbf7e8", ink: "#365244", accent: "#a18a4b", style: "official" },
  { name: "Admit One: Eventually", title: "Admit One: Eventually", subtitle: "Good for one present", paper: "#fff0ed", ink: "#843951", accent: "#e5a099", style: "ticket" },
  { name: "Worth the Wait", title: "Worth the Wait", subtitle: "A gift for you", paper: "#f9f8ed", ink: "#445c49", accent: "#a0ad83", style: "botanical" },
  { name: "Somewhere in Transit", title: "Somewhere in Transit", subtitle: "Delivery pending", paper: "#eef2eb", ink: "#365952", accent: "#b6a07e", style: "label" },
] as const;
const tones = {
  funny: "I was hoping you'd be unwrapping your present today. Instead, you get this very handsome piece of paper. Your actual gift will follow.",
  heartfelt: "I wish I could give you your gift today. I picked it out especially for you, and I'm so excited for you to open it. Sorry it's taking a little longer.",
  casual: "I got you something! It's going to be a bit late. I'll let you know as soon as it's here.",
  formal: "I'm sorry your gift won't arrive in time. I hope you have a wonderful day, and I look forward to giving it to you soon.",
};
type Tone = keyof typeof tones;
type Design = (typeof designs)[number];
type Certificate = { design: Design; recipient: string; sender: string; gift: string; occasion: string; arrival: string; message: string; tracking: string; qr: boolean; inkFriendly: boolean; };
const W = 1500, H = 1000;
const font = (size: number, face = "Mimosa") => size + 'px "' + face + '", Georgia, serif';

function drawCertificate(canvas: HTMLCanvasElement, v: Certificate, scale = 1) {
  canvas.width = W * scale; canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't draw the certificate.");
  ctx.scale(scale, scale);
  const { design: d } = v;
  const ink = v.inkFriendly ? "#282828" : d.ink, paper = v.inkFriendly ? "#ffffff" : d.paper, accent = v.inkFriendly ? "#777777" : d.accent;
  ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = accent; ctx.lineWidth = 2;
  if (d.style === "official") {
    ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeRect(52, 52, W - 104, H - 104);
  } else if (d.style === "post") {
    // Alternate short stripes evoke stationery without copying a carrier brand.
    for (let x = 56; x < W - 65; x += 42) {
      ctx.fillStyle = x % 84 === 56 ? accent : ink;
      ctx.fillRect(x, 35, 20, 9); ctx.fillRect(x, H - 44, 20, 9);
    }
  } else if (d.style === "botanical") {
    // Open corners leave the quiet design more breathing room.
    for (const [x,y,dx,dy] of [[50,50,1,1],[1450,50,-1,1],[50,950,1,-1],[1450,950,-1,-1]]) {
      ctx.beginPath();ctx.moveTo(x+dx*80,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy*80);ctx.stroke();
    }
  } else if (d.style !== "ticket") {
    ctx.strokeRect(44,44,W-88,H-88);
  }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const line = (text: string, y: number, size: number, max = 1240, face = "Mimosa", x = W / 2) => {
    ctx.font = font(size, face);
    while (ctx.measureText(text).width > max && size > 12) ctx.font = font(--size, face);
    ctx.fillStyle = ink; ctx.fillText(text, x, y);
  };
  const rule = (y: number, left = 165, right = W - 165) => {
    ctx.beginPath(); ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  };
  const circle = (x: number, y: number, r: number, color: string) => { ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=color; ctx.fill(); };
  // Original unbranded dispatch illustrations. No carrier colors, marks or uniforms.
  const parcel = (x: number, y: number, scale = 1) => {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); ctx.fillStyle=accent; ctx.strokeStyle=ink; ctx.lineWidth=4;
    ctx.fillRect(-62,-40,124,80); ctx.strokeRect(-62,-40,124,80); ctx.fillStyle=paper; ctx.fillRect(-10,-40,20,80);
    ctx.beginPath(); ctx.moveTo(-62,-40); ctx.lineTo(-35,-62); ctx.lineTo(37,-62); ctx.lineTo(62,-40); ctx.stroke();
    ctx.fillStyle=paper; ctx.fillRect(23,-15,27,20); ctx.strokeRect(23,-15,27,20); ctx.restore();
  };
  if (d.style === "click") {
    // Click's familiar golden fur, floppy ears, teal collar and cursor charm.
    // A small, unbranded soft cap and satchel make him a storybook courier.
    const fur=v.inkFriendly?"#ddd":"#f3c879", ear=v.inkFriendly?"#bbb":"#d9a25c", collar=v.inkFriendly?"#777":"#477e78", dark="#292c29";
    ctx.save(); ctx.translate(748,157);
    const oval=(x:number,y:number,rx:number,ry:number,color:string,rotation=0)=>{
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=2.5;ctx.stroke();
    };
    oval(0,43,39,25,fur);oval(-39,-3,19,34,ear,.38);oval(39,-3,19,34,ear,-.38);
    oval(0,-8,43,39,fur);oval(0,14,22,17,paper);
    oval(-16,-8,5,7,dark);oval(16,-8,5,7,dark);oval(0,7,8,5,dark);
    ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,12);ctx.quadraticCurveTo(0,24,-12,19);ctx.moveTo(0,16);ctx.quadraticCurveTo(8,26,14,18);ctx.stroke();
    ctx.fillStyle=collar;ctx.strokeStyle=dark;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-31,25);ctx.quadraticCurveTo(0,42,31,25);ctx.lineTo(29,35);ctx.quadraticCurveTo(0,49,-29,35);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=paper;ctx.beginPath();ctx.moveTo(0,37);ctx.lineTo(2,59);ctx.lineTo(8,52);ctx.lineTo(14,60);ctx.lineTo(18,57);ctx.lineTo(12,49);ctx.lineTo(20,47);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=v.inkFriendly?"#aaa":"#8d9b7b";ctx.beginPath();ctx.moveTo(-36,-33);ctx.quadraticCurveTo(-26,-62,9,-57);ctx.quadraticCurveTo(40,-52,41,-32);ctx.quadraticCurveTo(0,-27,-36,-33);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-9,-33);ctx.quadraticCurveTo(40,-34,49,-24);ctx.quadraticCurveTo(23,-18,-9,-33);ctx.fill();ctx.stroke();
    ctx.strokeStyle=dark;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-27,32);ctx.lineTo(23,61);ctx.stroke();
    ctx.fillStyle=accent;ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.fillRect(-40,44,27,22);ctx.strokeRect(-40,44,27,22);
    ctx.restore();parcel(826,199,.48);
  } else if (d.style === "botanical") {
    for (const side of [-1,1]) {
      ctx.save();ctx.translate(750+side*83,164);ctx.rotate(side*.5);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,40);ctx.lineTo(0,-42);ctx.stroke();
      for(let i=0;i<4;i++){ctx.fillStyle=accent;ctx.beginPath();ctx.ellipse((i%2?1:-1)*13,25-i*19,17,7,(i%2?1:-1)*.6,0,Math.PI*2);ctx.fill();}ctx.restore();
    }
    parcel(750,162,.65);
  } else if (d.style === "official") {
    circle(750,160,60,accent);circle(750,160,49,paper);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.beginPath();ctx.arc(750,160,43,0,Math.PI*2);ctx.stroke();line("IOU",160,40,90,"Georgia");
  } else {
    parcel(750,165,.9);
    if(d.style==="post" || d.style==="label"){
      ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.beginPath();ctx.arc(1280,155,57,0,Math.PI*2);ctx.stroke();
      line("IN TRANSIT",155,19,100,"Georgia",1280);
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(1336,135+i*18);ctx.lineTo(1415,135+i*18);ctx.stroke();}
    }
    if(d.style==="ticket"){
      for(const x of [100,1400]){ctx.setLineDash([8,12]);ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x,945);ctx.stroke();ctx.setLineDash([]);}
    }
  }
  line("NICE LITTLE CLICK LAB  /  SPECIAL DELIVERY",78,24,1100,"Georgia");
  line(d.title,272,100,1270,"Favorite Child");
  line(d.subtitle,352,36); rule(397);
  line("For " + (v.recipient.trim() || "someone special"),450,48);
  if(v.occasion) line(v.occasion,504,30);
  if(v.gift) line("Gift: " + v.gift,549,32);
  // Fit multiline messages into a bounded space, including unbroken words.
  const wrap = (text: string, size: number) => {
    ctx.font=font(size); const lines:string[]=[];
    for(const paragraph of text.split("\n")){
      let row="";
      for(const word of paragraph.split(/\s+/)){
        if(!word)continue;
        if(row && ctx.measureText(row+" "+word).width>1150){lines.push(row);row="";}
        for(const ch of word){if(ctx.measureText(row+ch).width>1150){lines.push(row);row="";}row+=ch;}
        row+=" ";
      }
      lines.push(row.trim());
    }
    return lines;
  };
  let size=40, lines=wrap(v.message,size);
  while(lines.length*size*1.22>158 && size>16) lines=wrap(v.message,--size);
  lines.forEach((s,i)=>line(s,574+(158-lines.length*size*1.22)/2+size/2+i*size*1.22,size,1150));
  rule(743);
  line("EXPECTED ARRIVAL",780,23,700,"Georgia",v.tracking?620:750);
  line(v.arrival || "To be confirmed",830,43,v.tracking?920:1200,"Mimosa",v.tracking?620:750);
  if(v.sender.trim()) line("From " + v.sender.trim(),901,36,v.tracking?920:1200,"Mimosa",v.tracking?620:750);
  if(v.tracking){
    const matrix=v.qr?trackingQr(v.tracking):null;
    if(matrix){
      const moduleSize=4,x=1250,y=750;
      ctx.fillStyle="#fff";ctx.fillRect(x-16,y-16,196,196);ctx.fillStyle="#111";
      matrix.forEach((row,r)=>row.forEach((dark,c)=>{if(dark)ctx.fillRect(x+c*moduleSize,y+r*moduleSize,moduleSize,moduleSize);}));
      line("Scan to track",944,22,205,"Georgia",1332);
    } else {
      line("Track gift",859,28,220,"Georgia",1320);
      line("PDF / email link",891,19,220,"Georgia",1320);
    }
  }
  if(d.style==="official" || d.style==="ticket") line("No expiration date.",934,20,800,"Georgia");
}

function Field({label,children}: {label:string;children:ReactNode}) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}{children}</label>;
}
function save(blob: Blob, filename: string) {
  const url=URL.createObjectURL(blob); const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Image export failed.")),"image/png"));
}
export function ComingEventuallyBuilder() {
  const [recipient,setRecipient]=useState(""),[sender,setSender]=useState(""),[gift,setGift]=useState(""),[surprise,setSurprise]=useState(true);
  const [occasion,setOccasion]=useState(""),[arrival,setArrival]=useState(""),[tone,setTone]=useState<Tone>("funny"),[custom,setCustom]=useState<string|null>(null);
  const [design,setDesign]=useState(0),[inkFriendly,setInkFriendly]=useState(false),[paper,setPaper]=useState("letter");
  const [mode,setMode]=useState("none"),[number,setNumber]=useState(""),[carrier,setCarrier]=useState<Carrier|"">(""),[url,setUrl]=useState(""),[include,setInclude]=useState(false),[qr,setQr]=useState(true);
  const [email,setEmail]=useState(""),[emailDraft,setEmailDraft]=useState<string|null>(null),[emailSubject,setEmailSubject]=useState<string|null>(null),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null);
  const suggestions=suggestCarriers(number), selected=carrier || (suggestions.length===1?suggestions[0]:"");
  const link=mode==="number"&&selected?trackingLink(selected,number):mode==="url"?safeTrackingUrl(url):"";
  const shared=include?link:"";
  const message=custom??tones[tone];
  const value:Certificate={design:designs[design],recipient,sender,gift:surprise?"":gift,occasion,arrival,message,tracking:shared,qr,inkFriendly};
  const subject=emailSubject??(tone==="funny"?"About your present...":tone==="heartfelt"?"A gift for you":"Your gift is running late");
  const body=emailDraft??[recipient.trim()?(tone==="formal"?"Dear ":"Hi ")+recipient.trim()+",":"Hi!",message,!surprise&&gift?"Gift: "+gift:"",arrival?"Expected arrival: "+arrival:"",sender.trim()?(tone==="formal"?"Best wishes,\n":tone==="heartfelt"?"Love,\n":"")+sender.trim():""].filter(Boolean).join("\n\n");
  const finalBody=body+(shared?"\n\nTrack your gift: "+shared:"");
  const validEmail=!email||/^[^\s@,;?&#]+@[^\s@,;?&#]+\.[^\s@,;?&#]+$/.test(email.trim());
  const mailto="mailto:"+encodeURIComponent(email.trim())+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(finalBody);
  useEffect(()=>{
    let active=true;
    const render=()=>{if(active&&canvas.current)drawCertificate(canvas.current,{design:designs[design],recipient,sender,gift:surprise?"":gift,occasion,arrival,message,tracking:shared,qr,inkFriendly});};
    render(); void Promise.allSettled([document.fonts.load(font(40)),document.fonts.load(font(100,"Favorite Child"))]).then(render);
    return()=>{active=false;};
  },[design,recipient,sender,gift,surprise,occasion,arrival,message,shared,qr,inkFriendly]);
  async function exportFile(kind:"png"|"pdf"){
    setBusy(true);setStatus("");
    try{
      await Promise.allSettled([document.fonts.load(font(40)),document.fonts.load(font(100,"Favorite Child"))]);
      const output=document.createElement("canvas");drawCertificate(output,kind==="png" && (!qr || !trackingQr(shared)) ? {...value,tracking:""} : value,2);
      const image=await png(output);
      if(kind==="png"){save(image,"coming-eventually.png");setStatus("Image downloaded.");return;}
      const {PDFDocument,PDFName,PDFString}=await import("pdf-lib");
      const pdf=await PDFDocument.create();const dims:[number,number]=paper==="a4"?[841.89,595.28]:[792,612];
      const page=pdf.addPage(dims);const embedded=await pdf.embedPng(await image.arrayBuffer());
      const w=dims[0]-56,h=w*H/W,x=28,y=(dims[1]-h)/2;
      page.drawImage(embedded,{x,y,width:w,height:h});
      if(shared){
        const annotation=pdf.context.obj({Type:"Annot",Subtype:"Link",Rect:[x+1220/W*w,y+48/H*h,x+1450/W*w,y+265/H*h],Border:[0,0,0],A:{S:"URI",URI:PDFString.of(shared)}});
        page.node.set(PDFName.of("Annots"),pdf.context.obj([pdf.context.register(annotation)]));
      }
      pdf.setTitle("Coming Eventually"); const bytes=await pdf.save();save(new Blob([new Uint8Array(bytes)],{type:"application/pdf"}),"coming-eventually.pdf");
      setStatus("PDF downloaded. You can print it or attach it to your email.");
    }catch{setStatus("Could not download the certificate. Please try again.");}
    finally{setBusy(false);}
  }
  async function copyEmail(){try{await navigator.clipboard.writeText("Subject: "+subject+"\n\n"+finalBody);setStatus("Email copied.");}catch{setStatus("Could not copy the email. You can select and copy the text instead.");}}
  return <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <Link href="/clicks" className="text-sm font-bold text-[var(--accent-strong)] hover:underline">← All the Clicks</Link>
    <header className="mb-8 mt-5 flex flex-wrap items-center justify-between gap-5">
      <div className="max-w-3xl">
      <p className="click-number">CLICK NO. 009 · FREE</p>
      <h1 className="font-display mt-3 text-[clamp(2.6rem,8vw,4.5rem)] leading-tight">Coming Eventually</h1>
      <p className="font-handwritten mt-2 text-2xl text-[var(--accent-strong)]">When your gift is running late.</p>
      <p className="mt-3 leading-7 text-[var(--muted)]">Gift arriving after the big day? Make something to put in their card while they wait. Print it, send it by email or include a tracking link. Everything is free.</p><a href="#certificate-preview" className="lab-button lab-button-secondary mt-3 lg:hidden">See certificate preview ↓</a>
      </div>
      <div className="flex items-center gap-2 border-t border-[#ded4c5] pt-2">
        <Image src="/images/click/Click-Profile.webp" alt="Click, the Lab’s golden retriever mascot" width={85} height={80} className="h-20 w-auto object-contain"/>
        <div><p className="lab-label">Dispatch desk</p><p className="font-handwritten text-xl text-[#39584e]">Still waiting by the door.</p></div>
      </div>
    </header>
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="lab-card grid min-w-0 gap-5 p-4 sm:p-6">
        <h2 className="font-display text-3xl">1. Gift details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="To"><input className="lab-input" value={recipient} maxLength={60} onChange={e=>setRecipient(e.target.value)} placeholder="Someone special"/></Field>
          <Field label="From"><input className="lab-input" value={sender} maxLength={60} onChange={e=>setSender(e.target.value)} placeholder="Your name"/></Field>
        </div>
        <Field label="Occasion (optional)"><select className="lab-input" value={occasion} onChange={e=>setOccasion(e.target.value)}><option value="">Any occasion</option>{["Christmas","Birthday","Anniversary","Valentine's Day","Hanukkah","Graduation","Mother's Day","Father's Day","Just because"].map(o=><option key={o}>{o}</option>)}</select></Field>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={surprise} onChange={e=>{setSurprise(e.target.checked);setEmailDraft(null);}} className="size-5"/> Keep the gift a surprise</label>
        {!surprise&&<Field label="Gift description (optional)"><input className="lab-input" maxLength={100} value={gift} onChange={e=>{setGift(e.target.value);setEmailDraft(null);}} placeholder="A book, a sweater, a surprise..."/></Field>}
        <Field label="Expected arrival (optional)"><input className="lab-input" maxLength={65} value={arrival} onChange={e=>setArrival(e.target.value)} placeholder="December 28 or date unknown"/></Field>
        <Field label="Tone"><select className="lab-input" value={tone} onChange={e=>{setTone(e.target.value as Tone);setCustom(null);setEmailDraft(null);setEmailSubject(null);}}>{Object.keys(tones).map(t=><option key={t} value={t}>{t[0].toUpperCase()+t.slice(1)}</option>)}</select></Field>
        <Field label="Message"><textarea className="lab-input resize-y" rows={4} maxLength={360} value={message} onChange={e=>setCustom(e.target.value.replace(/\n{2,}/g,"\n").replace(/\n/g," "))}/></Field>
        <button type="button" className="text-button justify-self-start" onClick={()=>setCustom(null)}>Reset message</button>
        <details className="lab-panel p-4">
          <summary className="cursor-pointer font-bold leading-8">2. Tracking (optional)</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Tracking method"><select className="lab-input" value={mode} onChange={e=>{setMode(e.target.value);setInclude(false);}}><option value="none">No tracking</option><option value="number">Tracking number</option><option value="url">Paste a tracking link</option></select></Field>
            {mode==="number"&&<>
              <Field label="Tracking number"><input className="lab-input" value={number} maxLength={60} autoComplete="off" onChange={e=>{setNumber(e.target.value);setCarrier("");setInclude(false);}}/></Field>
              <Field label="Carrier"><select className="lab-input" value={carrier} onChange={e=>{setCarrier(e.target.value as Carrier|"");setInclude(false);}}><option value="">{suggestions.length===1?"Likely "+carrierNames[suggestions[0]]+" (auto)":"Choose a carrier"}</option>{(Object.keys(carrierNames) as Carrier[]).map(c=><option key={c} value={c}>{carrierNames[c]}</option>)}</select></Field>
              <p className="text-sm text-[var(--muted)]">{suggestions.length>1?"Possible carriers: "+suggestions.map(c=>carrierNames[c]).join(", ")+". Confirm with your order.":"Check the carrier against your order confirmation."}</p>
            </>}
            {mode==="url"&&<Field label="Tracking URL (HTTPS)"><input className="lab-input" type="url" value={url} maxLength={1000} onChange={e=>{setUrl(e.target.value);setInclude(false);}} placeholder="https://…"/></Field>}
            {mode!=="none"&&<p className="text-sm text-[var(--muted)]">Check the tracking page before sharing. Some links reveal order or delivery details.</p>}
            {link&&<><button type="button" className="lab-button lab-button-secondary" onClick={()=>window.open(link,"_blank","noopener,noreferrer")}>Check tracking page ↗</button><p className="break-all text-xs">{new URL(link).hostname}</p><label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={include} onChange={e=>setInclude(e.target.checked)}/> Include tracking in certificate and email</label></>}
            {shared&&<label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={qr} onChange={e=>setQr(e.target.checked)}/> Include scannable QR code</label>}
            {shared&&qr&&!trackingQr(shared)&&<p className="text-sm">This link is too long for a QR code. It can still be included in your PDF or email.</p>}
            {mode!=="none"&&!link&&<p className="text-sm text-[var(--muted)]">Enter a valid tracking number and carrier or an HTTPS link.</p>}
          </div>
        </details>
        <h2 className="font-display text-3xl">3. Choose a design</h2>
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Certificate design">
          {designs.map((d,i)=><button type="button" key={d.name} aria-pressed={design===i} onClick={()=>setDesign(i)} className={"min-h-24 rounded-lg border-2 p-3 text-left text-sm font-bold "+(design===i?"border-[#315f5b] ring-2 ring-[#315f5b] ring-offset-2":"border-[#ded4c5]")} style={{background:d.paper,color:d.ink}}><span aria-hidden="true" className="mb-2 block h-7 w-11 border bg-white/50 p-1" style={{borderColor:d.ink,borderStyle:d.style==="ticket"?"dashed":"solid"}}><span className="mx-auto block h-1 w-5" style={{background:d.accent}}/><span className="mx-auto mt-1 block h-px w-7" style={{background:d.ink}}/><span className="mx-auto mt-1 block h-px w-4" style={{background:d.ink}}/></span>{d.name}<span className="mt-1 block text-xs font-normal">{design===i?"Selected ✓":" "}</span></button>)}
        </div>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={inkFriendly} onChange={e=>setInkFriendly(e.target.checked)}/> Ink-friendly version</label><a href="#certificate-preview" className="lab-button lab-button-primary lg:hidden">Preview &amp; download ↓</a>
      </div>
      <div id="certificate-preview" className="lab-card grid min-w-0 scroll-mt-6 gap-4 p-4 sm:p-6 lg:sticky lg:top-4">
        <h2 className="font-display text-3xl">4. Preview & download</h2>
        <figure className="min-w-0"><figcaption className="mb-2 text-sm font-bold text-[var(--muted)]">Live certificate preview</figcaption><canvas ref={canvas} width={W} height={H} className="h-auto w-full rounded-sm border border-[#c9b38e]" role="img" aria-label={designs[design].title+" certificate for "+(recipient||"someone special")+". "+message+" Expected arrival: "+(arrival||"To be confirmed")}/></figure>
        <Field label="PDF paper size"><select className="lab-input" value={paper} onChange={e=>setPaper(e.target.value)}><option value="letter">US Letter (landscape)</option><option value="a4">A4 (landscape)</option></select></Field>
        <div className="grid gap-2 sm:grid-cols-2"><button className="lab-button lab-button-primary" disabled={busy} onClick={()=>void exportFile("pdf")}>Download PDF</button><button className="lab-button lab-button-secondary" disabled={busy} onClick={()=>void exportFile("png")}>Download image</button></div>
        {shared&&(!qr||!trackingQr(shared))&&<p className="text-sm text-[var(--muted)]">The tracking link will be in the PDF and email, but not in the PNG without a QR code.</p>}
        <details className="lab-panel p-4"><summary className="cursor-pointer font-bold leading-8">Send by email</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Recipient email (optional)"><input type="email" className="lab-input" value={email} maxLength={254} onChange={e=>setEmail(e.target.value)}/></Field>
            <Field label="Subject"><input className="lab-input" maxLength={140} value={subject} onChange={e=>setEmailSubject(e.target.value)}/></Field>
            <Field label="Email body"><textarea className="lab-input resize-y" rows={7} maxLength={2000} value={body} onChange={e=>setEmailDraft(e.target.value)}/></Field>
            {shared&&<p className="break-all text-sm">Tracking link included: {shared}</p>}
            <button type="button" className="text-button justify-self-start" onClick={()=>{setEmailDraft(null);setEmailSubject(null);}}>Reset email</button>
            {!validEmail&&<p className="text-sm text-red-800">Enter a valid email address or leave it blank.</p>}
            <div className="grid gap-2 sm:grid-cols-2"><button type="button" className="lab-button lab-button-primary" disabled={!validEmail} onClick={()=>{window.location.href=mailto;}}>Open email app</button><button type="button" className="lab-button lab-button-secondary" onClick={()=>void copyEmail()}>Copy email</button></div>
            <p className="text-xs leading-5 text-[var(--muted)]">Your email app will open a draft. To include the certificate, download it and attach it before sending.</p>
          </div>
        </details>
        <p role="status" className="text-sm font-semibold text-[var(--accent-strong)]">{busy?"Preparing your certificate…":status}</p>
        <p className="text-xs leading-5 text-[var(--muted)]">Your entries are not saved by the Lab. Tracking links and email drafts open in other services. Download your certificate before closing this page.</p>
      </div>
    </div>
  </section>;
}
