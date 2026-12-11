(function(){
const MENUS={Resume:[["Tools",[["AI Resume Builder","Helps you land interviews","builder.html"],["Resume Checker","Is your resume good enough?","index.html"],["Resume Templates","Free resume layouts","templates.html"],["Resume Examples","Generate or explore","examples.html"]]],["Learning",[["How to write a resume","","how-to-write-a-resume.html"],["Choosing a resume format","","choosing-a-resume-format.html"],["Writing a resume summary","","writing-a-resume-summary.html"],["Fit your experience on one page","","one-page-resume.html"]]]]};
const t=document.createElement("div");t.id="toast";document.body.append(t);
window.toast=m=>{t.textContent=m;t.style.display="block";clearTimeout(t._h);t._h=setTimeout(()=>t.style.display="none",2200)};
function closeMenus(){document.querySelectorAll(".menu").forEach(m=>m.classList.remove("open"));document.querySelectorAll(".nb").forEach(b=>b.removeAttribute("aria-expanded"))}
const hd=document.getElementById("hdr");
if(hd){
  hd.innerHTML='<div class="wrap"><nav><a class="logo" href="index.html">CVScan</a><span id="menus" style="display:flex;gap:2px"></span><span class="sp"></span><a class="btn hide" href="builder.html">Get Started</a></nav></div>';
  const mh=hd.querySelector("#menus");
  for(const [name,cols] of Object.entries(MENUS)){
    const d=document.createElement("div");d.className="dd";
    if(typeof cols==="string"){const a=document.createElement("a");a.className="nb";a.href=cols;a.textContent=name;a.style.cssText="text-decoration:none;display:inline-block;color:var(--ink)";d.append(a);mh.append(d);continue}
    const b=document.createElement("button");b.className="nb";b.textContent=name+(cols?" ▾":"");d.append(b);
    if(!cols){b.onclick=()=>toast(name+" is coming soon")}
    else{
      const m=document.createElement("div");m.className="menu";
      m.innerHTML=cols.map(c=>"<div class='col'><h4>"+c[0]+"</h4>"+c[1].map(i=>i[2]?"<a href='"+i[2]+"'>"+i[0]+(i[1]?"<small>"+i[1]+"</small>":"")+"</a>":"<button data-n='"+i[0]+"'>"+i[0]+"</button>").join("")+"</div>").join("");
      m.onclick=e=>{const x=e.target.closest("button");if(x){closeMenus();toast(x.dataset.n+" is coming soon")}};
      d.append(m);
      b.onclick=e=>{e.stopPropagation();const o=m.classList.contains("open");closeMenus();if(!o){m.classList.add("open");b.setAttribute("aria-expanded","true")}};
    }
    mh.append(d);
  }
}
const ft=document.getElementById("ftr");
if(ft)ft.innerHTML='<div class="wrap">© CVScan · <a href="index.html">Resume Checker</a> · <a href="builder.html">Resume Builder</a> · <a href="templates.html">Templates</a> · <a href="examples.html">Examples</a> · <a href="how-to-write-a-resume.html">Learn</a><br>Scores come from simple rule-based checks and are a guide, not a guarantee.</div>';
if(document.body.classList.contains("inner")){
  const fx=document.createElement("div");fx.className="fx";fx.setAttribute("aria-hidden","true");fx.innerHTML='<div class="blob"></div><div class="glass-grid"></div>';document.body.prepend(fx);
  const bl=fx.firstChild;let tx=0,ty=0,x=0,y=0,run=false;
  const rest=()=>{tx=innerWidth/2;ty=innerHeight*.42};
  const draw=()=>{bl.style.transform="translate3d("+(x-bl.offsetWidth/2)+"px,"+(y-bl.offsetHeight/2)+"px,0)"};
  const tick=()=>{x+=(tx-x)*.07;y+=(ty-y)*.07;draw();if(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)requestAnimationFrame(tick);else run=false};
  const go=()=>{if(!run){run=true;requestAnimationFrame(tick)}};
  rest();x=tx;y=ty;draw();
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;go()},{passive:true});
    const touch=e=>{const t=e.touches&&e.touches[0];if(!t)return;tx=t.clientX;ty=t.clientY;go()};
    addEventListener("touchstart",touch,{passive:true});addEventListener("touchmove",touch,{passive:true});
    addEventListener("touchend",()=>{clearTimeout(window.__fxT);window.__fxT=setTimeout(()=>{rest();go()},1600)},{passive:true});
    document.addEventListener("mouseout",e=>{if(!e.relatedTarget){rest();go()}});
    addEventListener("resize",()=>{rest();x=tx;y=ty;draw()});
  }
}
document.addEventListener("click",closeMenus);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenus()});
})();
