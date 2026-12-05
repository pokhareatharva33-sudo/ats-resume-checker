/* parse.js: resume detection, section splitting, date-format check, and text -> builder parsing */
const MON="jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
const MABR=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"],MCAP=MABR.map(m=>m[0].toUpperCase()+m.slice(1));
const DTOK="(?:\\b(?:"+MON+")\\b\\.?,?\\s*(?:['’]\\d{2}\\b|(?:19|20)\\d{2}\\b)|\\b(?:0?[1-9]|1[0-2])[\\/.-](?:19|20)\\d{2}\\b|\\b(?:19|20)\\d{2}[\\/.-](?:0?[1-9]|1[0-2])\\b(?![\\/.\\d-])|\\b(?:19|20)\\d{2}\\b)";
const DEND="(?:"+DTOK+"|\\b(?:present|current|now|ongoing|today|till date)\\b)";
const RANGE=new RegExp("("+DTOK+")\\s*(?:-|–|—|\\bto\\b|\\buntil\\b|\\btill\\b)\\s*("+DEND+")","i");
const BUL=/^[-•*▪–·●◦]\s*/,EMAIL=/[\w.+-]+@[\w-]+\.[\w.-]+/;
const monIdx=s=>MABR.indexOf(s.slice(0,3).toLowerCase());
function normTok(t){
  t=t.trim();let m;
  if(/^(present|current|now|ongoing|today|till date)$/i.test(t))return"Present";
  if(m=t.match(new RegExp("^("+MON+")\\b\\.?,?\\s*(?:['’](\\d{2})|((?:19|20)\\d{2}))$","i")))return MCAP[monIdx(m[1])]+" "+(m[3]||((+m[2]>50?"19":"20")+m[2]));
  if(m=t.match(/^(0?[1-9]|1[0-2])[\/.-]((?:19|20)\d{2})$/))return MCAP[m[1]-1]+" "+m[2];
  if(m=t.match(/^((?:19|20)\d{2})[\/.-](0?[1-9]|1[0-2])$/))return MCAP[m[2]-1]+" "+m[1];
  return t;
}
function normRange(s){const m=s.match(RANGE);if(m)return normTok(m[1])+" – "+normTok(m[2]);const d=s.match(new RegExp(DTOK,"i"));return d?normTok(d[0]):s.trim()}

/* sections: a heading is a short line that is only a standard heading */
const SECP={summary:"(?:(?:professional|career|executive) )?(?:summary|profile|objective)|about me",experience:"(?:(?:professional|work|relevant|industry) )?experience|(?:employment|work|career) history|employment",education:"education|academic (?:background|qualifications|profile)|qualifications",skills:"(?:(?:technical|core|key|professional|it) )?skills|technologies|(?:core )?competencies|tech stack",projects:"(?:(?:personal|key|academic|selected|notable) )?projects",certs:"certifications?|licenses|courses|training",other:"awards|achievements|languages|interests|hobbies|references|publications|volunteer(?:ing)?(?: experience)?|activities|extracurriculars|additional information"};
const SECR=Object.entries(SECP).map(([k,p])=>[k,new RegExp("^(?:"+p+")(?:\\s*(?:and|&|\\/)\\s*[a-z ]{2,24})?$")]);
function splitSections(lines){
  const out={pre:[]};let cur="pre";
  for(const l of lines){
    if(l.length<=40&&!BUL.test(l)){
      const low=l.toLowerCase().replace(/[^a-z&\/ ]/g," ").replace(/\s+/g," ").trim(),h=SECR.find(([k,r])=>r.test(low));
      if(h&&!(h[0]==="other"&&cur==="skills"&&/^languages/.test(low))){cur=h[0];out[cur]=out[cur]||[];continue}
    }
    (out[cur]=out[cur]||[]).push(l);
  }
  return out;
}

/* is this a resume at all? */
function resumeCheck(text){
  const lines=text.split("\n").map(l=>l.trim()).filter(Boolean),sec=splitSections(lines),low=text.toLowerCase();
  const core=["summary","experience","education","skills","projects","certs"].filter(k=>sec[k]);
  const email=EMAIL.test(text),link=/linkedin\.com|github\.com/i.test(text);
  const phone=(text.replace(new RegExp(RANGE.source,"gi")," ").match(/\+?\d[\d\s().-]{8,}\d/g)||[]).some(m=>{const d=m.replace(/\D/g,"").length;return d>=10&&d<=15&&!/^(?:(?:19|20)\d{2}[\s.-]*)+$/.test(m)});
  const contact=+email+ +phone+ +link,hasYear=/\b(19|20)\d{2}\b/.test(text),range=RANGE.test(text);
  const verbs=VERBS.filter(v=>new RegExp("\\b"+v+"\\b").test(low)).length;
  const vocab=/\b(bachelor|master|b\.?tech|m\.?tech|b\.?sc|m\.?sc|mba|university|college|degree|diploma|gpa|cgpa|certified|certification|references|years of experience)\b/.test(low);
  const KIND=[["a cover letter",/\b(dear (sir|madam|hiring|mr|ms|mrs|team)|sincerely|yours (faithfully|sincerely))\b/],["a job description",/\b(we are looking for|we're looking for|about the role|about us|what we offer|equal opportunity employer|apply now|job description|the ideal candidate|join our team)\b/],["an invoice or business document",/\b(invoice|bill to|purchase order|terms and conditions|table of contents|abstract)\b/]];
  const neg=KIND.find(k=>k[1].test(low));
  const pts=Math.min(core.length,4)*2+contact+(range?2:0)+(verbs>=6?2:verbs>=3?1:0)+(vocab?1:0)-(neg?3:0);
  const ok=pts>=6&&hasYear&&(contact>=1||core.length>=3)&&(core.length>=1||contact>=2);
  return{ok,kind:neg?neg[0]:"a document that isn't a resume",found:{sections:core.filter(k=>["experience","education","skills"].includes(k)).length,contact:contact>0,dates:range||hasYear}};
}

/* date-format consistency */
const NONSTD=new Set(["DD/MM/YYYY","Mon ’YY","Season"]);
function dateFormats(lines,expLines){
  const found={},put=(k,s)=>{const a=found[k]=found[k]||[];if(a.length<2&&!a.includes(s.trim()))a.push(s.trim())};
  const rp=(l,re,k)=>l.replace(re,s=>{put(k,s);return" "});
  const proc=(l,yo)=>{
    l=rp(l,/\b\d{1,2}([\/.-])\d{1,2}\1(?:19|20)\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2}\b/g,"DD/MM/YYYY");
    l=rp(l,new RegExp("\\b(?:"+MON+")\\b\\.?\\s*['’]\\d{2}\\b","gi"),"Mon ’YY");
    l=rp(l,/\b(?:spring|summer|fall|autumn|winter|q[1-4])\s+(?:19|20)\d{2}\b/gi,"Season");
    l=rp(l,/\b(?:0?[1-9]|1[0-2])[\/.-](?:19|20)\d{2}\b/g,"MM/YYYY");
    l=rp(l,/\b(?:19|20)\d{2}[\/.-](?:0?[1-9]|1[0-2])\b(?![\/.\d-])/g,"YYYY-MM");
    l=rp(l,new RegExp("\\b(?:"+MON+")\\b\\.?,?\\s*(?:19|20)\\d{2}\\b","gi"),"Month YYYY");
    if(yo)rp(l,/\b(?:19|20)\d{2}\s*(?:-|–|—|\bto\b)\s*(?:(?:19|20)\d{2}|present|current)\b/gi,"YYYY only");
  };
  lines.forEach(l=>proc(l,expLines.includes(l)));
  const ks=Object.keys(found);if(!ks.length)return null;
  const std=ks.filter(k=>!NONSTD.has(k)),non=ks.filter(k=>NONSTD.has(k));
  if(std.length<2&&!non.length)return{st:"ok",msg:std[0]==="YYYY only"?"Dates use one format, but only years. Adding months, like Jan 2023 – Nov 2026, helps the system calculate your total experience accurately.":"All dates use one format ("+std[0]+").",ex:[],sg:""};
  return{st:ks.length>=3?"bad":"warn",msg:"Inconsistent date formats: stick to one standard format throughout, such as MM/YYYY or Month YYYY (e.g., Jan 2023 – Nov 2026), so the system accurately calculates your total years of experience. We found: "+ks.join(", ")+".",ex:ks.slice(0,3).map(k=>found[k][0]+"  ("+k+")"),sg:"Use one format everywhere, e.g. Jan 2023 – Nov 2026."};
}

/* text -> builder fields */
const TITLEW=/\b(engineer|developer|manager|analyst|designer|specialist|lead|director|intern|consultant|executive|officer|nurse|coordinator|associate|assistant|administrator|architect|scientist|representative|accountant|recruiter|writer|marketer|head|vp|president|teacher|technician|supervisor)\b/i;
const trimP=s=>s.replace(/\s+/g," ").replace(/^[\s|•·,;:–—-]+|[\s|•·,;:–—-]+$/g,"");
function splitHead(o,h){
  const p=h.split(/\s+\|\s+|\s+[–—]\s+|\s+@\s+|\s+at\s+|,\s+|\s+-\s+/).map(trimP).filter(Boolean);
  if(!p.length)return;
  if(p.length===1){if(TITLEW.test(p[0]))o.role=p[0];else o.co=p[0];return}
  o.role=p[0];o.co=p[1];
  if(!TITLEW.test(o.role)&&TITLEW.test(o.co))[o.role,o.co]=[o.co,o.role];
}
function parseExp(lines){
  const out=[],dr=x=>x&&!BUL.test(x)&&x.length<170&&RANGE.test(x);let cur=null,pend=[],chg=0;
  lines.forEach((l,i)=>{
    if(dr(l)){
      const m=l.match(RANGE);let h=trimP(l.replace(m[0]," "));
      if(!h&&pend.length)h=pend.join(" | ");
      pend=[];const nd=normRange(m[0]);if(nd!==m[0].replace(/\s+/g," "))chg++;
      cur={role:"",co:"",dates:nd,bullets:[]};out.push(cur);splitHead(cur,h);
    }else if(BUL.test(l)){(cur?cur.bullets:pend).push(l.replace(BUL,""))}
    else if(!cur||dr(lines[i+1])||(dr(lines[i+2])&&!BUL.test(lines[i+1]||"")&&(lines[i+1]||"").length<60))pend.push(l);
    else if(!cur.bullets.length&&!cur.co&&l.length<=60&&!/[.;]$/.test(l))cur.co=l;
    else if(cur.bullets.length&&/^[a-z(]/.test(l)&&!/[.;!]$/.test(cur.bullets[cur.bullets.length-1]))cur.bullets[cur.bullets.length-1]+=" "+l;
    else cur.bullets.push(l);
  });
  return{out:out.map(o=>({...o,bullets:o.bullets.join("\n")})),chg};
}
const ISSCH=s=>/\b(university|college|institute|school|academy|polytechnic)\b/i.test(s);
const ISDEG=s=>/\b(bachelors?|masters?|mba|ph\.?d|diploma|associate|degree|certificate|b\.?\s?(?:sc|a|s|e|tech|eng|com|ba|ca|des)|m\.?\s?(?:sc|a|s|tech|ba|eng|des)|hsc|ssc|gcse|a-levels?)\b/i.test(s);
function parseEdu(lines){
  const out=[];
  lines.forEach(l0=>{
    const l=l0.replace(BUL,""),m=l.match(RANGE)||l.match(new RegExp(DTOK,"i")),dates=m?normRange(m[0]):"";
    const parts=trimP(m?l.replace(m[0]," "):l).split(/\s+\|\s+|\s+[–—]\s+|,\s+|\s+-\s+/).map(trimP).filter(Boolean);
    if(!parts.length&&!dates)return;
    let deg=parts.find(s=>ISDEG(s)&&!ISSCH(s))||"",sch=parts.find(ISSCH)||"";
    if(!deg&&!sch){if(parts.length>=2&&!m&&!ISDEG(l))return;[deg,sch]=[parts[0]||"",parts[1]||""]}
    const prev=out[out.length-1];
    if(prev&&((prev.deg&&!prev.school&&!deg&&sch)||(prev.school&&!prev.deg&&deg&&!sch))){prev.school=prev.school||sch;prev.deg=prev.deg||deg;prev.dates=prev.dates||dates}
    else out.push({school:sch,deg,dates});
  });
  return out;
}
function parseResume(text){
  const lines=text.split("\n").map(l=>l.trim()).filter(Boolean),sec=splitSections(lines),notes=[],pre=sec.pre||[];
  const PHG=/\+?\d[\d\s().-]{8,}\d/g,okPh=m=>{const d=m.replace(/\D/g,"").length;return d>=10&&d<=15&&!/^(?:(?:19|20)\d{2}[\s.-]*)+$/.test(m)};
  const strip=s=>s.replace(new RegExp(RANGE.source,"gi")," ");
  const phone=((strip(pre.join("\n")).match(PHG)||[]).find(okPh)||(strip(text).match(PHG)||[]).find(okPh)||"").trim();
  const email=(text.match(EMAIL)||[""])[0];
  const links=[...new Set((text.match(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/in\/|github\.com\/)[\w\-./%]+/gi)||[]).map(s=>s.replace(/^https?:\/\//i,"").replace(/^www\./i,"").replace(/[.,;)]+$/,"")))].slice(0,2).join(" | ");
  const parts=[];pre.forEach(l=>l.split(/\s*[|•·]\s*|\s{3,}/).forEach(p=>{p=p.trim();if(p)parts.push(p)}));
  const kind=p=>EMAIL.test(p)?"e":/linkedin|github|https?:|www\./i.test(p)?"l":(/\+?\d[\d\s().-]{8,}\d/.test(p)&&p.replace(/\D/g,"").length>=9)?"p":(/^[A-Za-z .'-]+,\s*[A-Za-z .'-]+$/.test(p)&&p.length<=40&&!TITLEW.test(p))?"c":"o";
  const oth=parts.filter(p=>kind(p)==="o"&&!/\d/.test(p)&&p.split(" ").length<=8);
  const name=oth.find(p=>p.split(" ").length<=5)||"",title=oth.find(p=>p!==name)||"",loc=parts.find(p=>kind(p)==="c")||"";
  const summary=sec.summary?sec.summary.map(l=>l.replace(BUL,"")).join(" "):pre.filter(l=>l.length>60&&!EMAIL.test(l)).join(" ");
  let exp=[],chg=0;
  if(sec.experience){const r=parseExp(sec.experience);exp=r.out;chg=r.chg;if(!exp.length)exp=[{role:"",co:"",dates:"",bullets:sec.experience.map(l=>l.replace(BUL,"")).join("\n")}]}
  [["projects","Projects"],["certs","Certifications"]].forEach(([k,n])=>{if(sec[k]&&sec[k].length){exp.push({role:n,co:"",dates:"",bullets:sec[k].map(l=>l.replace(BUL,"")).join("\n")});notes.push(n+" were added as an extra entry under Experience. Move or reword them as you like.")}});
  if(chg)notes.unshift("Dates were reformatted to one style (Month YYYY, e.g. Jan 2023 – Nov 2026).");
  if(exp.some(e=>/^\d{4}\b/.test(e.dates)))notes.push("Some dates have a year but no month. Add months so total experience is calculated accurately.");
  const edu=sec.education?parseEdu(sec.education):[];
  const sk=sec.skills?[...new Set(sec.skills.map(l=>l.replace(BUL,"").replace(/^[A-Za-z &/]{2,25}:\s*/,"")).join(", ").split(/\s*[,;|•·]\s*/).map(trimP).filter(Boolean))].join(", "):"";
  const real=exp.find(e=>e.role&&TITLEW.test(e.role));
  return{S:{template:"classic",name,title:title||(real?real.role:""),email,phone,loc,links,summary,exp:exp.length?exp:[{role:"",co:"",dates:"",bullets:""}],edu:edu.length?edu:[{school:"",deg:"",dates:""}],skills:sk},notes};
}
