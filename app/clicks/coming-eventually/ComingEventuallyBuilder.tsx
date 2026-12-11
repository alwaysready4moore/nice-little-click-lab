"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { carrierNames, safeTrackingUrl, suggestCarriers, trackingLink, trackingQr, canMakeTrackingQr, validDraftRecipient, emailDraftLink, type Carrier } from "@/lib/coming-eventually/tracking";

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

// All six designs share the printable safe area and tracking placement, but
// each uses a different stationery composition. Preview and exports use the same renderer.
let courierPromise: Promise<HTMLImageElement | null> | undefined;
function loadCourier() {
  if (!courierPromise) courierPromise = new Promise((resolve) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      if (!image.src.endsWith("/Click-Profile.webp")) image.src = "/images/click/Click-Profile.webp";
      else resolve(null);
    };
    image.src = "/images/click/click-courier.webp";
  });
  return courierPromise;
}
function drawCertificate(canvas: HTMLCanvasElement, v: Certificate, scale = 1, courier: HTMLImageElement | null = null) {
  canvas.width = W * scale; canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't draw the certificate.");
  ctx.scale(scale,scale);
  const { design:d } = v;
  const ink=v.inkFriendly?"#282828":d.ink, paper=v.inkFriendly?"#ffffff":d.paper, accent=v.inkFriendly?"#777777":d.accent;
  ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
  ctx.textBaseline="middle";
  const text=(value:string,x:number,y:number,size:number,max:number,face="Mimosa",align:CanvasTextAlign="center")=>{
    ctx.font=font(size,face);
    while(ctx.measureText(value).width>max&&size>12)ctx.font=font(--size,face);
    ctx.textAlign=align;ctx.fillStyle=ink;ctx.fillText(value,x,y,max);
  };
  const stroke=(color=ink,width=3)=>{ctx.strokeStyle=color;ctx.lineWidth=width;};
  const rule=(x1:number,y1:number,x2:number,y2=y1,color=accent,width=2)=>{
    stroke(color,width);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  };
  const rect=(x:number,y:number,w:number,h:number,color=ink,width=3)=>{
    stroke(color,width);ctx.strokeRect(x,y,w,h);
  };
  const disk=(x:number,y:number,r:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  const ring=(x:number,y:number,r:number,color=ink,width=3)=>{
    stroke(color,width);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
  };
  const envelope=(x:number,y:number,k=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.fillStyle=paper;ctx.fillRect(-60,-38,120,76);rect(-60,-38,120,76,ink,4);
    stroke(ink,3);ctx.beginPath();ctx.moveTo(-60,-38);ctx.lineTo(0,9);ctx.lineTo(60,-38);ctx.moveTo(-60,38);ctx.lineTo(-21,-7);ctx.moveTo(60,38);ctx.lineTo(21,-7);ctx.stroke();
    ctx.restore();
  };
  const parcel=(x:number,y:number,k=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.fillStyle=v.inkFriendly?paper:accent;ctx.fillRect(-60,-45,120,90);rect(-60,-45,120,90,ink,4);
    rect(-10,-45,20,90,ink,2);rule(-60,-8,60,-8,ink,2);
    stroke(ink,3);ctx.beginPath();ctx.moveTo(0,-45);ctx.bezierCurveTo(-65,-95,-65,-36,0,-45);ctx.bezierCurveTo(65,-95,65,-36,0,-45);ctx.stroke();ctx.restore();
  };
  const sprig=(x:number,y:number,angle:number,k=1)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    stroke(ink,2.5);ctx.beginPath();ctx.moveTo(0,90);ctx.quadraticCurveTo(-15,0,0,-85);ctx.stroke();
    for(let i=0;i<5;i++){for(const side of [-1,1]){
      ctx.beginPath();ctx.ellipse(side*17,65-i*29,9,22,side*.7,0,2*Math.PI);
      if(!v.inkFriendly){ctx.fillStyle=accent;ctx.fill();}stroke(ink,1.5);ctx.stroke();
    }}ctx.restore();
  };
  const to=v.recipient.trim(),from=v.sender.trim(),gift=v.gift.trim(),occasion=v.occasion.trim();
  const arrival=v.arrival.trim()||"To be confirmed";
  // Word wrapping retains paragraph breaks, and never permits a long token to overflow.
  const message=(x:number,top:number,width:number,height:number,align:CanvasTextAlign="center",initial=42)=>{
    const wrap=(size:number)=>{
      ctx.font=font(size);const result:string[]=[];
      for(const paragraph of v.message.split("\n")){
        let row="";
        for(const word of paragraph.split(/\s+/).filter(Boolean)){
          const proposed=row?row+" "+word:word;
          if(ctx.measureText(proposed).width<=width){row=proposed;continue;}
          if(row){result.push(row);row="";}
          for(const ch of word){if(row&&ctx.measureText(row+ch).width>width){result.push(row);row="";}row+=ch;}
        }
        result.push(row);
      }return result;
    };
    let size=initial,lines=wrap(size);
    while(lines.length*size*1.25>height&&size>10)lines=wrap(--size);
    const lead=size*1.25;
    lines.forEach((row,i)=>text(row,x,top+(height-lines.length*lead)/2+lead*(i+.5),size,width,"Mimosa",align));
  };
  const detail=(x:number,y:number,width:number,align:CanvasTextAlign="center")=>{
    text(to?"For "+to:"For someone special",x,y,52,width,"Mimosa",align);
    if(occasion)text(occasion,x,y+58,31,width,"Mimosa",align);
    if(gift)text("Gift: "+gift,x,y+99,32,width,"Mimosa",align);
  };
  const title=(x:number,y:number,width:number,align:CanvasTextAlign="center",size=99)=>{
    text(d.title,x,y,size,width,"Favorite Child",align);
    text(d.subtitle,x,y+79,37,width,"Mimosa",align);
  };
  const brand=(x:number,y:number,align:CanvasTextAlign="center")=>text("NICE LITTLE CLICK LAB",x,y,22,850,"Georgia",align);

  if(d.style==="post"){
    rect(28,28,1444,944,ink,4);
    for(let x=36;x<1450;x+=48){
      ctx.fillStyle=x%96===36?ink:accent;
      ctx.fillRect(x,35,25,12);ctx.fillRect(x,953,25,12);
    }
    envelope(155,152,.85);
    ring(1320,150,65);ring(1320,150,55,accent,2);
    text("DELAYED",1320,150,21,105,"Georgia");
    rule(1388,126,1442,126,ink);rule(1388,150,1442,150,ink);rule(1388,174,1442,174,ink);
    brand(750,80);title(750,236,1180);rule(140,355,1360);
    detail(750,420,1200);message(750,540,1150,180);
  }else if(d.style==="click"){
    rect(32,32,1436,936,accent,3);
    // Use the approved character asset rather than drawing another version of Click.
    if(courier){
      ctx.save();if(v.inkFriendly)ctx.filter="grayscale(1)";
      const k=Math.min(350/courier.naturalWidth,440/courier.naturalHeight);
      const w=courier.naturalWidth*k,h=courier.naturalHeight*k;
      ctx.drawImage(courier,100+(350-w)/2,166+(440-h)/2,w,h);ctx.restore();
    }else envelope(275,370,1.8);
    brand(930,84);title(930,202,940,"center",88);
    rule(485,320,1390);detail(930,388,920);
    message(930,505,900,210,"center",41);
  }else if(d.style==="official"){
    rect(30,30,1440,940,ink,5);rect(43,43,1414,914,accent,2);rect(54,54,1392,892,accent,2);
    for(const [x,y] of [[95,95],[1405,95],[95,905],[1405,905]]){ring(x,y,15,accent,2);disk(x,y,5,ink);}
    brand(750,90);title(750,235,1210,"center",110);rule(200,355,1300);
    detail(750,415,1150);message(750,535,1140,185);
    // Embossed-looking IOU seal sits beside the title, clear of the recipient.
    ring(1300,124,38,ink,3);ring(1300,124,30,accent,2);text("IOU",1300,125,22,58,"Georgia");
  }else if(d.style==="ticket"){
    rect(30,30,1440,940,ink,4);rect(48,48,1404,904,accent,2);
    ctx.setLineDash([12,10]);rule(310,58,310,720,ink,3);ctx.setLineDash([]);
    for(let y=95;y<710;y+=56){disk(31,y,11,paper);disk(1469,y,11,paper);}
    ctx.save();ctx.translate(175,370);ctx.rotate(-Math.PI/2);
    text("ADMIT ONE",0,-25,49,550,"Favorite Child");text("ONE GIFT",0,32,24,500,"Georgia");ctx.restore();
    brand(890,85);title(890,230,1040,"center",85);rule(350,345,1410);
    detail(890,410,1030);message(890,530,1000,190);
  }else if(d.style==="botanical"){
    // Deliberately quiet, with leaves only in the upper corners.
    sprig(130,155,-.42,1.1);sprig(1370,155,.42,1.1);
    brand(750,78);title(750,220,1150,"center",108);
    rule(500,340,1000);
    detail(750,405,1140);message(750,525,1130,190,"center",43);
    rule(65,68,65,930,accent,2);rule(1435,68,1435,930,accent,2);
  }else{
    // Shipping-label composition, without a real carrier name or logo.
    rect(32,32,1436,936,ink,4);
    ctx.fillStyle=v.inkFriendly?paper:"#e0e8df";ctx.fillRect(48,48,1404,110);
    brand(85,103,"left");text("DELIVERY PENDING",1415,103,26,420,"Georgia","right");
    parcel(1270,260,.88);
    title(85,250,1080,"left",91);rule(85,365,1415);
    detail(85,425,1260,"left");message(85,545,1300,175,"left",43);
  }
  // A consistent delivery strip makes PDF link and QR positioning identical in all themes.
  rule(85,738,1415,738,accent,3);
  const footerX=v.tracking?620:750;
  text("EXPECTED ARRIVAL",footerX,780,24,v.tracking?950:1250,"Georgia");
  text(arrival,footerX,830,46,v.tracking?950:1250);
  if(from)text("From "+from,footerX,900,37,v.tracking?950:1250);
  if(d.style==="official"||d.style==="ticket")text("No expiration date.",footerX,940,20,800,"Georgia");
  if(v.tracking){
    const matrix=v.qr?trackingQr(v.tracking):null;
    if(matrix){
      const step=4,x=1250,y=741;
      ctx.fillStyle="#fff";ctx.fillRect(x-16,y-16,196,196);ctx.fillStyle="#111";
      matrix.forEach((row,r)=>row.forEach((dark,c)=>{if(dark)ctx.fillRect(x+c*step,y+r*step,step,step);}));
      text("Scan to track",1332,934,20,205,"Georgia");
    }else{
      text("Track gift",1320,850,29,220,"Georgia");
      text("PDF / email link",1320,889,20,220,"Georgia");
    }
  }
}

function CertificateSwatch({design}: {design: Design}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    let active=true;
    const render=(courier:HTMLImageElement|null=null)=>{
      if(active&&ref.current)drawCertificate(ref.current,{design,recipient:"Jamie",sender:"Alex",gift:"",occasion:"",arrival:"Soon",message:"Your gift will be a bit late. I hope you love it!",tracking:"",qr:false,inkFriendly:false},.24,courier);
    };
    render();
    void Promise.all([Promise.allSettled([document.fonts.load(font(40)),document.fonts.load(font(100,"Favorite Child"))]),design.style==="click"?loadCourier():Promise.resolve(null)]).then(([,courier])=>render(courier));
    return()=>{active=false;};
  },[design]);
  return <canvas ref={ref} width={360} height={240} aria-hidden="true" className="mb-2 block aspect-[3/2] w-full rounded-sm border border-current"/>;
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
  const [courierSrc,setCourierSrc]=useState("/images/click/click-courier.webp");
  const suggestions=suggestCarriers(number), selected=carrier || (suggestions.length===1?suggestions[0]:"");
  const link=mode==="number"&&selected?trackingLink(selected,number):mode==="url"?safeTrackingUrl(url):"";
  const shared=include?link:"";
  const message=custom??tones[tone];
  const value:Certificate={design:designs[design],recipient,sender,gift:surprise?"":gift,occasion,arrival,message,tracking:shared,qr,inkFriendly};
  const subject=emailSubject??(tone==="funny"?"About your present...":tone==="heartfelt"?"A gift for you":"Your gift is running late");
  const body=emailDraft??[recipient.trim()?(tone==="formal"?"Dear ":"Hi ")+recipient.trim()+",":"Hi!",message,!surprise&&gift?"Gift: "+gift:"",arrival?"Expected arrival: "+arrival:"",sender.trim()?(tone==="formal"?"Best wishes,\n":tone==="heartfelt"?"Love,\n":"")+sender.trim():""].filter(Boolean).join("\n\n");
  const finalBody=body+(shared?"\n\nTrack your gift: "+shared:"");
  const validEmail=validDraftRecipient(email);
  const mailto=emailDraftLink(email,subject,finalBody);
  const mailtoTooLong=mailto.length>2000;
  const qrAvailable=canMakeTrackingQr(shared);
  useEffect(()=>{
    let active=true;
    const render=(courier:HTMLImageElement|null=null)=>{if(active&&canvas.current)drawCertificate(canvas.current,{design:designs[design],recipient,sender,gift:surprise?"":gift,occasion,arrival,message,tracking:shared,qr,inkFriendly},1,courier);};
    render(); void Promise.all([Promise.allSettled([document.fonts.load(font(40)),document.fonts.load(font(100,"Favorite Child"))]),designs[design].style==="click"?loadCourier():Promise.resolve(null)]).then(([,courier])=>render(courier));
    return()=>{active=false;};
  },[design,recipient,sender,gift,surprise,occasion,arrival,message,shared,qr,inkFriendly]);
  async function exportFile(kind:"png"|"pdf"){
    setBusy(true);setStatus("");
    try{
      await Promise.allSettled([document.fonts.load(font(40)),document.fonts.load(font(100,"Favorite Child"))]);
      const output=document.createElement("canvas");drawCertificate(output,kind==="png" && (!qr || !qrAvailable) ? {...value,tracking:""} : value,2,value.design.style==="click"?await loadCourier():null);
      const image=await png(output);
      if(kind==="png"){save(image,"coming-eventually.png");setStatus("Image downloaded.");return;}
      const {PDFDocument,PDFName,PDFString}=await import("pdf-lib");
      const pdf=await PDFDocument.create();const dims:[number,number]=paper==="a4"?[841.89,595.28]:[792,612];
      const page=pdf.addPage(dims);const embedded=await pdf.embedPng(await image.arrayBuffer());
      const w=dims[0]-56,h=w*H/W,x=28,y=(dims[1]-h)/2;
      page.drawImage(embedded,{x,y,width:w,height:h});
      if(shared){
        const annotation=pdf.context.obj({Type:"Annot",Subtype:"Link",Rect:[x+1230/W*w,y+50/H*h,x+1440/W*w,y+278/H*h],Border:[0,0,0],A:{S:"URI",URI:PDFString.of(shared)}});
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
        <Image src={courierSrc} unoptimized onError={()=>setCourierSrc("/images/click/Click-Profile.webp")} alt="Click, the Lab’s golden retriever mascot" width={136} height={136} className="h-28 w-28 object-contain"/>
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
              <Field label="Tracking number"><input className="lab-input" value={number} maxLength={60} autoComplete="off" spellCheck={false} autoCapitalize="characters" onChange={e=>{setNumber(e.target.value);setCarrier("");setInclude(false);}}/></Field>
              <Field label="Carrier"><select className="lab-input" value={carrier} onChange={e=>{setCarrier(e.target.value as Carrier|"");setInclude(false);}}><option value="">{suggestions.length===1?"Likely "+carrierNames[suggestions[0]]+" (auto)":"Choose a carrier"}</option>{(Object.keys(carrierNames) as Carrier[]).map(c=><option key={c} value={c}>{carrierNames[c]}</option>)}</select></Field>
              <p className="text-sm text-[var(--muted)]">{suggestions.length>1?"Possible carriers: "+suggestions.map(c=>carrierNames[c]).join(", ")+". Confirm with your order.":"Check the carrier against your order confirmation."}</p>
            </>}
            {mode==="url"&&<Field label="Tracking URL (HTTPS)"><input className="lab-input" type="url" value={url} maxLength={1000} autoComplete="off" spellCheck={false} autoCapitalize="none" onChange={e=>{setUrl(e.target.value);setInclude(false);}} placeholder="https://…"/></Field>}
            {mode!=="none"&&<p className="text-sm text-[var(--muted)]">Check the tracking page before sharing. Some links reveal order or delivery details.</p>}
            {link&&<><button type="button" className="lab-button lab-button-secondary" onClick={()=>window.open(link,"_blank","noopener,noreferrer")}>Check tracking page ↗</button><p className="break-all text-xs">{new URL(link).hostname}</p><label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={include} onChange={e=>setInclude(e.target.checked)}/> Include tracking in certificate and email</label></>}
            {shared&&<label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={qr} onChange={e=>setQr(e.target.checked)}/> Include scannable QR code</label>}
            {shared&&qr&&!qrAvailable&&<p className="text-sm">This link is too long for a QR code. It can still be included in your PDF or email.</p>}
            {mode!=="none"&&!link&&<p className="text-sm text-[var(--muted)]">Enter a valid tracking number and carrier or an HTTPS link.</p>}
          </div>
        </details>
        <h2 className="font-display text-3xl">3. Choose a design</h2>
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Certificate design">
          {designs.map((d,i)=><button type="button" key={d.name} aria-pressed={design===i} onClick={()=>setDesign(i)} className={"min-h-24 rounded-lg border-2 p-3 text-left text-sm font-bold "+(design===i?"border-[#315f5b] ring-2 ring-[#315f5b] ring-offset-2":"border-[#ded4c5]")} style={{background:d.paper,color:d.ink}}><CertificateSwatch design={d}/>{d.name}<span className="mt-1 block text-xs font-normal">{design===i?"Selected ✓":" "}</span></button>)}
        </div>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={inkFriendly} onChange={e=>setInkFriendly(e.target.checked)}/> Ink-friendly version</label><a href="#certificate-preview" className="lab-button lab-button-primary lg:hidden">Preview &amp; download ↓</a>
      </div>
      <div id="certificate-preview" tabIndex={-1} className="lab-card grid min-w-0 scroll-mt-6 gap-4 p-4 sm:p-6 lg:sticky lg:top-4">
        <h2 className="font-display text-3xl">4. Preview & download</h2>
        <figure className="min-w-0"><figcaption className="mb-2 text-sm font-bold text-[var(--muted)]">Live certificate preview</figcaption><canvas ref={canvas} width={W} height={H} className="h-auto w-full rounded-sm border border-[#c9b38e]" role="img" aria-label={[designs[design].title,"For "+(recipient||"someone special"),occasion,!surprise&&gift?"Gift: "+gift:"",message,"Expected arrival: "+(arrival||"To be confirmed"),sender?"From "+sender:"",shared?"Tracking included":""].filter(Boolean).join(". ")}/></figure>
        <Field label="PDF paper size"><select className="lab-input" value={paper} onChange={e=>setPaper(e.target.value)}><option value="letter">US Letter (landscape)</option><option value="a4">A4 (landscape)</option></select></Field>
        <div className="grid gap-2 sm:grid-cols-2"><button className="lab-button lab-button-primary" disabled={busy} onClick={()=>void exportFile("pdf")}>Download PDF</button><button className="lab-button lab-button-secondary" disabled={busy} onClick={()=>void exportFile("png")}>Download image</button></div>
        {shared&&(!qr||!qrAvailable)&&<p className="text-sm text-[var(--muted)]">The tracking link will be in the PDF and email, but not in the PNG without a QR code.</p>}
        <details className="lab-panel p-4"><summary className="cursor-pointer font-bold leading-8">Send by email</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Recipient email (optional)"><input type="email" className="lab-input" value={email} maxLength={254} autoComplete="off" spellCheck={false} aria-invalid={!validEmail} aria-describedby={!validEmail?"draft-email-error":undefined} onChange={e=>setEmail(e.target.value)}/></Field>
            <Field label="Subject"><input className="lab-input" maxLength={140} value={subject} onChange={e=>setEmailSubject(e.target.value)}/></Field>
            <Field label="Email body"><textarea className="lab-input resize-y" rows={7} maxLength={2000} value={body} onChange={e=>setEmailDraft(e.target.value)}/></Field>
            {shared&&<p className="break-all text-sm">Tracking link included: {shared}</p>}
            <button type="button" className="text-button justify-self-start" onClick={()=>{setEmailDraft(null);setEmailSubject(null);}}>Reset email</button>
            {!validEmail&&<p id="draft-email-error" className="text-sm text-red-800">Enter one email address or leave it blank.</p>}
            {mailtoTooLong&&<p className="text-sm text-[var(--muted)]">This draft may be too long for an email app link. Use Copy email instead.</p>}
            <div className="grid gap-2 sm:grid-cols-2"><button type="button" className="lab-button lab-button-primary" disabled={!validEmail||mailtoTooLong} onClick={()=>{window.location.href=mailto;}}>Open email app</button><button type="button" className="lab-button lab-button-secondary" onClick={()=>void copyEmail()}>Copy email</button></div>
            <p className="text-xs leading-5 text-[var(--muted)]">Open a draft in your email app, or copy the text into a new email. Download the certificate separately if you want to attach it.</p>
          </div>
        </details>
        <p role="status" aria-live="polite" className="text-sm font-semibold text-[var(--accent-strong)]">{busy?"Preparing your certificate…":status}</p>
        <p className="text-xs leading-5 text-[var(--muted)]">The Lab does not save your gift details. The site uses general visit analytics. Opening tracking links or email drafts shares the relevant details with those services. Download your certificate before closing this page.</p>
      </div>
    </div>
  </section>;
}
