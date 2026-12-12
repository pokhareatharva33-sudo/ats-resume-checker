const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const TEMPLATES={classic:["Classic","Traditional serif with ruled headings. A safe pick for any industry."],modern:["Modern","Clean sans-serif with a blue accent bar and headings."],minimal:["Minimal","Light, airy and simple, with lots of white space."],compact:["Compact","Tighter spacing to fit more on a single page."],executive:["Executive","Bold serif header with a heavy top rule. Suits senior roles."],elegant:["Elegant","Centered, letter-spaced headings with fine lines."],bold:["Bold","A solid colour header band over a clean single-column body."]};
const ACCENTS=[["Blue","#2b59d9"],["Black","#111111"],["Green","#12805c"],["Burgundy","#8c1d40"],["Teal","#0f7c8a"],["Orange","#c2570a"],["Purple","#6a3fb5"]];
const FONTS={serif:["Serif (Georgia)","Georgia,'Times New Roman',serif","Georgia"],times:["Times New Roman","'Times New Roman',Times,serif","Times New Roman"],sans:["Sans (Arial)","Arial,Helvetica,sans-serif","Arial"],calibri:["Calibri","Calibri,Carlito,'Segoe UI',sans-serif","Calibri"]};
const sheetStyle=s=>{const a=ACCENTS.find(x=>x[1]===s.accent),f=FONTS[s.font];return a||f?' style="'+(a?"--ac:"+a[1]+";":"")+(f?"font-family:"+f[1]+";":"")+'"':""};
const SAMPLE={name:"Alex Morgan",title:"Software Engineer",email:"alex.morgan@email.com",phone:"+1 555 010 2030",loc:"Austin, TX",links:"linkedin.com/in/alexmorgan",
summary:"Backend engineer with 5 years of experience building scalable APIs and cloud services for fintech products.",
exp:[{role:"Software Engineer",co:"Northwind Pay",dates:"Jan 2021 – Present",bullets:"Built Python microservices handling 2M requests per day with 99.9% uptime\nCut API latency by 45% by adding Redis caching and tuning PostgreSQL queries\nAutomated CI/CD with GitHub Actions and Docker, reducing deploy time from 40 to 8 minutes"},
{role:"Junior Developer",co:"Bluefin Labs",dates:"Jun 2019 – Dec 2020",bullets:"Developed REST APIs in Node.js used by 5 mobile apps\nWrote unit tests that raised code coverage from 40% to 85%"}],
edu:[{school:"University of Texas",deg:"B.S. Computer Science",dates:"2015 – 2019"}],
skills:"Python, JavaScript, SQL, AWS, Docker, Kubernetes, Git, Linux, Agile"};
const ACR=/^(sql|aws|css|html|gcp|seo|sem|ppc|crm|kpi|sla|erp|sap|etl|nlp|roi|b2b|ehr|bls|acls|gst|ats|sdlc|cro|okr|okrs|gaap|ifrs|csat|nps|hipaa|pmp|ci\/cd|a\/b|p&l|gtm|mvp|hris|wcag|bi|ui|ux|rn)$/;
const nice=l=>l.split(" ").map(w=>ACR.test(w)?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
const bl=t=>{const L=String(t||"").split("\n").map(x=>x.replace(/^\s*[-•*▪]\s*/,"").trim()).filter(Boolean);return L.length?"<ul>"+L.map(x=>"<li>"+E(x)+"</li>").join("")+"</ul>":""};
function renderResume(s,t){
  const ct=[s.email,s.phone,s.loc,s.links].filter(Boolean).map(E).join(" • ");
  const sec=(h,b)=>b?"<section><h3>"+h+"</h3>"+b+"</section>":"";
  const ex=(s.exp||[]).filter(x=>x.role||x.co||x.bullets).map(x=>'<div class="it"><div class="ih"><b>'+E([x.role,x.co].filter(Boolean).join(", "))+"</b><span>"+E(x.dates)+"</span></div>"+bl(x.bullets)+"</div>").join("");
  const ed=(s.edu||[]).filter(x=>x.school||x.deg).map(x=>'<div class="it"><div class="ih"><b>'+E([x.deg,x.school].filter(Boolean).join(", "))+"</b><span>"+E(x.dates)+"</span></div></div>").join("");
  const sk=(s.skills||"").trim();
  return '<div class="sheet t-'+(t||"classic")+'"'+sheetStyle(s)+'><div class="sh-head"><h2>'+E(s.name||"Your Name")+"</h2>"+(s.title?'<div class="ttl">'+E(s.title)+"</div>":"")+(ct?'<div class="ct">'+ct+"</div>":"")+"</div>"+sec("Summary",s.summary?"<p>"+E(s.summary)+"</p>":"")+sec("Experience",ex)+sec("Education",ed)+sec("Skills",sk?"<p>"+E(sk)+"</p>":"")+"</div>";
}
function resumeText(s){
  const clean=b=>String(b||"").split("\n").map(x=>x.replace(/^\s*[-•*▪]\s*/,"").trim()).filter(Boolean);
  const L=[s.name||"",s.title||"",[s.email,s.phone,s.loc,s.links].filter(Boolean).join(" | ")];
  if(s.summary)L.push("","Summary",s.summary);
  L.push("","Experience");
  (s.exp||[]).forEach(x=>{L.push([x.role,x.co].filter(Boolean).join(", ")+(x.dates?" | "+x.dates:""));clean(x.bullets).forEach(b=>L.push("- "+b))});
  L.push("","Education");
  (s.edu||[]).forEach(x=>L.push([x.deg,x.school].filter(Boolean).join(", ")+(x.dates?" | "+x.dates:"")));
  L.push("","Skills",s.skills||"");
  return L.join("\n");
}

/* docx.js: dependency-free Word (.docx) export for the builder. Needs ACCENTS and FONTS from resume.js */
const dx=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CRCT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zipStore(files){
  const enc=new TextEncoder(),out=[],cd=[];let off=0;
  const u16=n=>[n&255,(n>>8)&255],u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255];
  files.forEach(([name,txt])=>{
    const nb=enc.encode(name),db=enc.encode(txt),crc=crc32(db);
    const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)]);
    out.push(lh,nb,db);
    cd.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=lh.length+nb.length+db.length;
  });
  const cs=cd.reduce((n,a)=>n+a.length,0);
  const end=new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)]);
  return new Blob([...out,...cd,end],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
}
const DXT={classic:{al:"center",c:"111111",f:"Georgia",nc:0,hc:0,ns:36,bd:"b"},modern:{al:"left",c:"2B59D9",f:"Calibri",nc:1,hc:1,ns:36,bd:"b"},minimal:{al:"left",c:"555555",f:"Arial",nc:0,hc:1,ns:32,bd:""},compact:{al:"left",c:"111111",f:"Arial",nc:0,hc:0,ns:30,bd:"b",sz:20},executive:{al:"left",c:"111111",f:"Georgia",nc:0,hc:1,ns:42,bd:"b"},elegant:{al:"center",c:"111111",f:"Georgia",nc:0,hc:0,ns:36,bd:"tb"},bold:{al:"left",c:"111111",f:"Arial",nc:1,hc:1,ns:40,bd:"b"}};
function makeDocx(s,tpl,lang){
  const d=DXT[tpl]||DXT.classic,ac=ACCENTS.find(a=>a[1]===s.accent),col=ac?ac[1].slice(1).toUpperCase():d.c,fn=(FONTS[s.font]||[0,0,d.f])[2];
  const hc=ac||d.hc,nc=ac||d.nc,us=/^en-(US|CA)/i.test(lang||""),W=us?12240:11906,H=us?15840:16838,M=1080,TW=W-2*M,sz=d.sz||22;
  const run=(t,o={})=>'<w:r><w:rPr>'+(o.b?'<w:b/>':'')+(o.caps?'<w:caps/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+(o.sp?'<w:spacing w:val="'+o.sp+'"/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/>':'')+'</w:rPr><w:t xml:space="preserve">'+dx(t)+'</w:t></w:r>';
  const para=(r,o={})=>'<w:p><w:pPr>'+(o.keep?'<w:keepNext/>':'')+(o.num?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>':'')+(o.bd?'<w:pBdr>'+(o.bd.includes("t")?'<w:top w:val="single" w:sz="4" w:space="2" w:color="'+col+'"/>':'')+(o.bd.includes("b")?'<w:bottom w:val="single" w:sz="6" w:space="1" w:color="'+col+'"/>':'')+'</w:pBdr>':'')+(o.tab?'<w:tabs><w:tab w:val="right" w:pos="'+TW+'"/></w:tabs>':'')+'<w:spacing w:before="'+(o.bf||0)+'" w:after="'+(o.af||0)+'"/>'+(o.al?'<w:jc w:val="'+o.al+'"/>':'')+'</w:pPr>'+r+'</w:p>';
  const hd=t=>para(run(t,{b:1,caps:1,c:hc?col:"",sp:d.al==="center"?40:20,sz}),{keep:1,bd:d.bd,bf:200,af:80,al:d.bd==="tb"?"center":""});
  const ls=t=>String(t||"").split("\n").map(x=>x.replace(/^\s*[-•*▪]\s*/,"").trim()).filter(Boolean);
  const ct=[s.email,s.phone,s.loc,s.links].filter(Boolean).join("  •  "),B=[];
  B.push(para(run(s.name||"Your Name",{b:1,sz:d.ns,c:nc?col:""}),{al:d.al,af:40}));
  if(s.title)B.push(para(run(s.title,{c:"555555"}),{al:d.al,af:20}));
  if(ct)B.push(para(run(ct,{c:"555555",sz:sz-2}),{al:d.al,af:60}));
  if(s.summary)B.push(hd("Summary"),para(run(s.summary),{af:60}));
  const ex=(s.exp||[]).filter(x=>x.role||x.co||x.bullets);
  if(ex.length){B.push(hd("Experience"));ex.forEach(x=>{B.push(para(run([x.role,x.co].filter(Boolean).join(", "),{b:1})+(x.dates?'<w:r><w:tab/></w:r>'+run(x.dates,{c:"555555"}):""),{tab:1,bf:80,keep:1}));ls(x.bullets).forEach(b=>B.push(para(run(b),{num:1,af:20})))})}
  const ed=(s.edu||[]).filter(x=>x.school||x.deg);
  if(ed.length){B.push(hd("Education"));ed.forEach(x=>B.push(para(run([x.deg,x.school].filter(Boolean).join(", "),{b:1})+(x.dates?'<w:r><w:tab/></w:r>'+run(x.dates,{c:"555555"}):""),{tab:1,bf:40})))}
  if((s.skills||"").trim())B.push(hd("Skills"),para(run(s.skills.trim())));
  const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',HDR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',RN="http://schemas.openxmlformats.org/officeDocument/2006/relationships",PK="http://schemas.openxmlformats.org/package/2006/relationships";
  return zipStore([
    ["[Content_Types].xml",HDR+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>'],
    ["_rels/.rels",HDR+'<Relationships xmlns="'+PK+'"><Relationship Id="rId1" Type="'+RN+'/officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/_rels/document.xml.rels",HDR+'<Relationships xmlns="'+PK+'"><Relationship Id="rId1" Type="'+RN+'/styles" Target="styles.xml"/><Relationship Id="rId2" Type="'+RN+'/numbering" Target="numbering.xml"/></Relationships>'],
    ["word/styles.xml",HDR+'<w:styles '+NS+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+fn+'" w:hAnsi="'+fn+'" w:cs="'+fn+'" w:eastAsia="'+fn+'"/><w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>'],
    ["word/numbering.xml",HDR+'<w:numbering '+NS+'><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="260"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>'],
    ["word/document.xml",HDR+'<w:document '+NS+'><w:body>'+B.join("")+'<w:sectPr><w:pgSz w:w="'+W+'" w:h="'+H+'"/><w:pgMar w:top="'+M+'" w:right="'+M+'" w:bottom="'+M+'" w:left="'+M+'" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>']
  ]);
}
