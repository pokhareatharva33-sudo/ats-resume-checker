/* account.js: optional sign-in + saved resumes via Supabase. Loaded by nav.js on every page.
   Does nothing (and shows nothing) until config.js has real Supabase values. */
(function(){
if(window.CV)return;
const SB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.8/dist/umd/supabase.js";
const load=src=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.append(s)});
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const say=m=>window.toast?window.toast(m):alert(m);
const CV=window.CV={configured:false,user:null,state:"loading"};let sb=null,dlg=null;
const css=document.createElement("style");css.textContent='#cvdlg{border:1px solid rgba(255,255,255,.9);border-radius:16px;padding:26px;max-width:460px;width:calc(100% - 32px);background:rgba(255,255,255,.97);box-shadow:0 24px 60px rgba(40,110,200,.25);color:var(--ink,#111);font:16px/1.5 system-ui,sans-serif}#cvdlg::backdrop{background:rgba(20,30,50,.35);backdrop-filter:blur(3px)}#cvdlg h3{font:700 1.25rem Georgia,serif;margin:0 0 8px}#cvdlg p{margin:0 0 6px;color:var(--muted,#5f6368)}#cvdlg input{width:100%;padding:11px;border:1px solid var(--line,#ddd);border-radius:8px;font:inherit;margin:12px 0}#cvdlg .cvx{position:absolute;right:12px;top:6px;border:0;background:none;font-size:1.7rem;line-height:1;cursor:pointer;color:inherit}.cvrow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line,#e1e1e4)}.cvrow small{display:block;color:var(--muted,#5f6368)}.cvrow div:last-child{display:flex;gap:6px;flex-shrink:0}#cvmsg{min-height:1.4em;font-weight:600;margin-top:8px}';document.head.append(css);
function view(html){if(!dlg){dlg=document.createElement("dialog");dlg.id="cvdlg";dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});document.body.append(dlg)}dlg.innerHTML='<button class="cvx" aria-label="Close">×</button>'+html;dlg.querySelector(".cvx").onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();return dlg}
function goLogin(){const p=location.pathname.split("/").pop()||"index.html";location.href="login.html?next="+encodeURIComponent(p)}
const signin=goLogin;
CV.COST={check:5,fix:5};CV.balance=null;
function showBal(){const t=document.getElementById("tok");if(!t)return;const on=CV.user&&CV.balance!=null;if(on)t.textContent=CV.balance+" tokens";t.style.display=on?"":"none"}
async function loadBal(){if(!CV.user)return;const {data,error}=await sb.rpc("ensure_wallet");if(!error&&typeof data==="number"){CV.balance=data;showBal()}}
function outOfTokens(){view('<h3>You\'re out of tokens</h3><p>A resume check or fix costs '+CV.COST.check+' tokens, and you have '+(CV.balance||0)+' left.</p><div class="row" style="margin-top:14px"><a class="btn" href="pricing.html">See token plans</a></div>')}
CV.spend=async a=>{
  if(CV.state!=="on")return{ok:true,cost:0,balance:CV.balance};
  if(!CV.user){goLogin();return{ok:false,msg:"Log in to continue."}}
  if(CV._busy)return{ok:false,msg:""};CV._busy=true;
  try{
    const {data,error}=await sb.rpc("spend_action",{p_action:a});
    if(error){
      if(/insufficient/i.test(error.message)){outOfTokens();return{ok:false,msg:"Not checked: you're out of tokens."}}
      if(/could not find the function|PGRST202/i.test(error.message+(error.code||"")))return{ok:true,cost:0,balance:null};
      say("Couldn't use tokens: "+error.message);return{ok:false,msg:"Couldn't use tokens. Try again."}
    }
    CV.balance=data;showBal();return{ok:true,cost:CV.COST[a],balance:data};
  }finally{CV._busy=false}
};
async function mine(){
  const d=view('<h3>My resumes</h3><p>Signed in as '+esc(CV.user.email)+(CV.balance!=null?' · '+CV.balance+' tokens · <a href="pricing.html">get more</a>':'')+'</p><div id="cvlist">Loading…</div><div class="row" style="margin-top:14px"><button class="btn out sm" id="cvout">Sign out</button></div>');
  d.querySelector("#cvout").onclick=async()=>{await sb.auth.signOut();dlg.close();say("Signed out")};
  const {data,error}=await sb.from("resumes").select("id,name,updated_at").order("updated_at",{ascending:false}),box=d.querySelector("#cvlist");
  if(error){box.textContent="Couldn't load: "+error.message;return}
  box.innerHTML=data.length?data.map(r=>'<div class="cvrow"><div><b>'+esc(r.name)+'</b><small>Saved '+esc(new Date(r.updated_at).toLocaleDateString())+'</small></div><div><button class="btn sm" data-o="'+esc(r.id)+'">Open</button><button class="btn out sm" data-d="'+esc(r.id)+'">Delete</button></div></div>').join(""):'<p>Nothing saved yet. Use “Save to account” in the builder.</p>';
  box.onclick=async e=>{
    const o=e.target.closest("[data-o]"),x=e.target.closest("[data-d]");
    if(o){const {data:r,error:er}=await sb.from("resumes").select("data").eq("id",o.dataset.o).single();if(er){say("Couldn't open: "+er.message);return}
      try{localStorage.setItem("cvscan_resume",JSON.stringify(r.data));localStorage.setItem("cvscan_resume_id",o.dataset.o)}catch(_){}location.href="builder.html"}
    if(x&&confirm("Delete this saved resume?")){const {error:er}=await sb.from("resumes").delete().eq("id",x.dataset.d);if(er){say("Couldn't delete: "+er.message);return}
      try{if(localStorage.getItem("cvscan_resume_id")===x.dataset.d)localStorage.removeItem("cvscan_resume_id")}catch(_){}mine()}
  };
}
const GATE="#pick,#pgo,#fixbtn,[data-act=pdf],[data-act=docx],[data-act=check],[data-act=save],[data-act=mine]";
function gate(e){
  if(CV.state==="off"||CV.user)return;
  if(e.type==="click"&&!(e.target.closest&&e.target.closest(GATE)))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(CV.state==="loading"){say("One moment, loading…");return}
  try{const t=document.getElementById("ptxt");if(t&&t.value)sessionStorage.setItem("cv_paste",t.value)}catch(_){}
  goLogin();
}
document.addEventListener("click",gate,true);document.addEventListener("drop",gate,true);
CV.open=msg=>CV.configured?(CV.user?mine():signin(msg)):say("Sign in is coming soon");
CV.mine=()=>CV.user?mine():signin("Sign in to see your saved resumes.");
CV.save=async S=>{
  if(!CV.configured)return say("Accounts aren't set up yet");
  if(!CV.user)return signin("Sign in to save this resume to your account.");
  const name=(S.name||"Untitled resume")+(S.title?" – "+S.title:"");let id=null;try{id=localStorage.getItem("cvscan_resume_id")}catch(_){}
  try{
    if(id){const {data,error}=await sb.from("resumes").update({name,data:S,updated_at:new Date().toISOString()}).eq("id",id).select("id");if(error)throw error;if(!data.length)id=null}
    if(!id){const {data,error}=await sb.from("resumes").insert({name,data:S}).select("id").single();if(error)throw error;id=data.id;try{localStorage.setItem("cvscan_resume_id",id)}catch(_){}}
    say("Saved to your account");
  }catch(e){say("Couldn't save: "+(e.message||e))}
};
function setUser(u){
  CV.user=u||null;if(CV.user)loadBal();else{CV.balance=null;showBal()}const b=document.getElementById("signin");
  if(b)b.textContent=CV.user?(CV.user.email||"Account").split("@")[0].slice(0,14):"Sign In";
  if(dlg&&dlg.open&&CV.user)mine()
}
CV.ready=(async()=>{
  try{await load("config.js")}catch(e){CV.state="off";return}
  const c=window.CVSCAN_CONFIG||{};if(!/^https:\/\//.test(c.SUPABASE_URL||"")||!c.SUPABASE_ANON_KEY){CV.state="off";return}
  try{await load(SB)}catch(e){CV.state="off";return}
  sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);CV.configured=true;CV.sb=sb;CV.state="on";
  const b=document.getElementById("signin");if(b){b.removeAttribute("data-soon");b.onclick=e=>{e.stopPropagation();CV.open()}}
  document.querySelectorAll("[data-needs-account]").forEach(x=>x.hidden=false);
  document.querySelectorAll("[data-cost]").forEach(x=>{x.textContent+=" · "+CV.COST[x.dataset.cost]+" tokens"});
  const {data}=await sb.auth.getSession();setUser(data.session&&data.session.user);
  if(CV.user)try{const p=sessionStorage.getItem("cv_paste"),t=document.getElementById("ptxt");if(p&&t){t.value=p;const bx=document.getElementById("paste");if(bx)bx.style.display="block";sessionStorage.removeItem("cv_paste")}}catch(_){}
  sb.auth.onAuthStateChange((_e,s)=>setUser(s&&s.user));
})();
})();
