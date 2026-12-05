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
