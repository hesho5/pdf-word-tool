(function(){
const KEY="cvbuilder.v2";
const LV={ar:["مبتدئ","أساسي","جيد","جيد جداً","ممتاز / لغة أم"],en:["Beginner","Basic","Good","Very good","Fluent / Native"]};
const S={ar:{
 tpl:"القالب",color:"اللون",cvlang:"لغة السيرة",personal:"البيانات الشخصية",
 p:{name:"الاسم الكامل",title:"المسمى الوظيفي",email:"البريد الإلكتروني",phone:"الهاتف",address:"العنوان",dob:"تاريخ الميلاد",nationality:"الجنسية",marital:"الحالة الاجتماعية",link:"رابط (لينكدإن / موقع)"},
 photo:"صورة شخصية (اختياري)",rmphoto:"حذف الصورة",tags:"واحدة في كل سطر أو مفصولة بفاصلة",langname:"اللغة",langlevel:"المستوى",
 add:"+ إضافة",rm:"حذف",up:"أعلى",down:"أسفل",addsec:"إضافة قسم",addsecbtn:"+ إضافة القسم",secs:"الأقسام (رتّبها أو احذفها أو أضف أقساماً)",sectitle:"عنوان القسم (اختياري)",
 print:"حفظ PDF (نص حقيقي - الأفضل)",pdfimg:"تحميل PDF (صورة)",word:"تحميل Word",reset:"مسح كل البيانات",confirm:"هل تريد مسح كل البيانات؟",saved:"يتم الحفظ تلقائياً في متصفحك فقط",busy:"جارٍ التجهيز...",
 contact:"بيانات التواصل",
 t:{classic:"كلاسيكي",sidebar:"شريط جانبي",minimal:"بسيط",bold:"جريء",twocol:"عمودين",timeline:"خط زمني",band:"شريط علوي",compact:"مضغوط",creative:"إبداعي",ats:"ATS عادي",elegant:"أنيق",sidebar2:"جانبي فاتح"},
 sec:{summary:{t:"الهدف الوظيفي / نبذة"},exp:{t:"الخبرات العملية",f:["المسمى الوظيفي","الشركة","الفترة","الوصف (سطر لكل نقطة)"]},edu:{t:"التعليم",f:["الشهادة / التخصص","الجهة التعليمية","الفترة","تفاصيل (التقدير، المعدل...)"]},
  training:{t:"التدريب الصيفي",f:["البرنامج","الجهة","الفترة","الوصف"]},courses:{t:"الدورات التدريبية",f:["الدورة","الجهة","التاريخ","تفاصيل"]},projects:{t:"المشاريع",f:["اسم المشروع","الدور / التقنيات","الفترة","الوصف"]},
  certs:{t:"الشهادات",f:["الشهادة","الجهة المانحة","التاريخ","تفاصيل"]},skills:{t:"المهارات"},langs:{t:"اللغات"},activities:{t:"الأنشطة والتطوع",f:["النشاط","الجهة","الفترة","الوصف"]},
  refs:{t:"المراجع",f:["الاسم","الوظيفة / الجهة","وسيلة التواصل","ملاحظات"]},customi:{t:"قسم مخصص (بنود)",f:["العنوان","عنوان فرعي","التاريخ","الوصف"]},customt:{t:"قسم مخصص (نص حر)"}}},
en:{
 tpl:"Template",color:"Colour",cvlang:"CV language",personal:"Personal details",
 p:{name:"Full name",title:"Job title",email:"Email",phone:"Phone",address:"Address",dob:"Date of birth",nationality:"Nationality",marital:"Marital status",link:"Link (LinkedIn / website)"},
 photo:"Photo (optional)",rmphoto:"Remove photo",tags:"one per line or comma separated",langname:"Language",langlevel:"Level",
 add:"+ Add",rm:"Remove",up:"Up",down:"Down",addsec:"Add a section",addsecbtn:"+ Add section",secs:"Sections (reorder, remove or add your own)",sectitle:"Section title (optional)",
 print:"Save PDF (real text - best)",pdfimg:"Download PDF (image)",word:"Download Word",reset:"Clear all data",confirm:"Clear all data?",saved:"Auto-saved in this browser only",busy:"Preparing...",
 contact:"Contact",
 t:{classic:"Classic",sidebar:"Sidebar",minimal:"Minimal",bold:"Bold",twocol:"Two columns",timeline:"Timeline",band:"Header band",compact:"Compact",creative:"Creative",ats:"ATS plain",elegant:"Elegant",sidebar2:"Light sidebar"},
 sec:{summary:{t:"Objective / Profile"},exp:{t:"Work experience",f:["Job title","Company","Period","Description (one bullet per line)"]},edu:{t:"Education",f:["Degree / field","School","Period","Details (grade, GPA...)"]},
  training:{t:"Summer training",f:["Program","Organization","Period","Description"]},courses:{t:"Courses",f:["Course","Provider","Date","Details"]},projects:{t:"Projects",f:["Project name","Role / tech","Period","Description"]},
  certs:{t:"Certifications",f:["Certificate","Issuer","Date","Details"]},skills:{t:"Skills"},langs:{t:"Languages"},activities:{t:"Activities & volunteering",f:["Activity","Organization","Period","Description"]},
  refs:{t:"References",f:["Name","Position / company","Contact","Notes"]},customi:{t:"Custom section (entries)",f:["Title","Subtitle","Date","Description"]},customt:{t:"Custom section (free text)"}}}};
const TPL=["classic","sidebar","minimal","bold","twocol","timeline","band","compact","creative","ats","elegant","sidebar2"];
const LAYOUT={classic:"single",minimal:"single",ats:"single",elegant:"single",timeline:"single",compact:"single",band:"single",sidebar:"side",sidebar2:"side",creative:"side",bold:"band2",twocol:"band2"};
const SIDEK=["skills","langs","certs"];
const ITEMK=["exp","edu","training","courses","projects","certs","activities","refs","customi"];
const ORDER=["summary","exp","edu","training","courses","projects","certs","skills","langs","activities","refs"];
let uid=0;const nid=()=>"s"+Date.now().toString(36)+(uid++);
const blankItem=k=>k==="langs"?{a:"",l:"4"}:{a:"",b:"",c:"",d:""};
const mkSec=k=>({id:nid(),k,title:"",text:"",items:(ITEMK.includes(k)||k==="langs")&&(["exp","edu","langs"].includes(k))?[blankItem(k)]:[],open:["summary","exp","edu","skills","langs"].includes(k)});
const blank=()=>({tpl:"classic",color:"#1f4e79",cvlang:L,photo:"",p:{name:"",title:"",email:"",phone:"",address:"",dob:"",nationality:"",marital:"",link:""},secs:ORDER.map(mkSec)});
let D;try{D=JSON.parse(localStorage.getItem(KEY)||"null")||blank()}catch(e){D=blank()}
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const lines=s=>String(s||"").split(/\n/).map(x=>x.trim()).filter(Boolean);
const list=s=>String(s||"").split(/[\n,،]/).map(x=>x.trim()).filter(Boolean);
const T_=()=>S[L]||S.ar;
const $=id=>document.getElementById(id);
function darken(h,f){const n=parseInt(h.slice(1),16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;const c=x=>Math.round(x*f).toString(16).padStart(2,"0");return "#"+c(r)+c(g)+c(b)}
let st;function save(){clearTimeout(st);st=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){$("savemsg")&&($("savemsg").textContent="⚠ storage full (photo too big?)")}},200)}
const secTitle=(sec,lg)=>sec.title||S[lg].sec[sec.k].t;
function itemForm(sec,s){const f=s.sec[sec.k].f||[];
 if(sec.k==="langs")return sec.items.map((it,i)=>`<div class="entry" data-i="${i}"><label>${s.langname}</label><input data-f="a" value="${esc(it.a)}"><label>${s.langlevel}</label><select data-f="l">${LV[L].map((x,j)=>`<option value="${j+1}"${String(it.l)===String(j+1)?" selected":""}>${x}</option>`).join("")}</select><div class="ar"><button type="button" class="rm" data-act="rmitem" data-i="${i}">${s.rm}</button></div></div>`).join("")+`<button type="button" data-act="additem">${s.add}</button>`;
 return sec.items.map((it,i)=>`<div class="entry" data-i="${i}"><label>${f[0]}</label><input data-f="a" value="${esc(it.a)}"><label>${f[1]}</label><input data-f="b" value="${esc(it.b)}"><label>${f[2]}</label><input data-f="c" value="${esc(it.c)}"><label>${f[3]}</label><textarea data-f="d">${esc(it.d)}</textarea><div class="ar"><button type="button" class="rm" data-act="rmitem" data-i="${i}">${s.rm}</button></div></div>`).join("")+`<button type="button" data-act="additem">${s.add}</button>`}
function secForm(sec,idx){const s=T_();let body="";
 if(sec.k==="summary"||sec.k==="customt")body=`<textarea data-sf="text" rows="4">${esc(sec.text)}</textarea>`;
 else if(sec.k==="skills")body=`<textarea data-sf="text" rows="3" placeholder="${s.tags}">${esc(sec.text)}</textarea>`;
 else body=itemForm(sec,s);
 return `<details class="sec" data-sid="${sec.id}"${sec.open?" open":""}><summary><span>${esc(secTitle(sec,L))}</span><span class="sb"><button type="button" data-act="up" title="${s.up}"${idx===0?" disabled":""}>↑</button><button type="button" data-act="down" title="${s.down}"${idx===D.secs.length-1?" disabled":""}>↓</button><button type="button" class="rm" data-act="delsec" title="${s.rm}">✕</button></span></summary>
 <label>${s.sectitle}</label><input data-sf="title" value="${esc(sec.title)}" placeholder="${esc(s.sec[sec.k].t)}">${body}</details>`}
function renderForm(){const s=T_();const pf=Object.keys(s.p).map(k=>`<div class="${["name","title","address","link"].includes(k)?"w2":""}"><label>${s.p[k]}</label><input data-p="${k}" value="${esc(D.p[k])}"></div>`).join("");
 const addopts=[...ORDER.filter(k=>!D.secs.some(x=>x.k===k)),"customi","customt"].map(k=>`<option value="${k}">${s.sec[k].t}</option>`).join("");
 $("form").innerHTML=`<h3>${s.tpl}</h3><div class="tpls">${TPL.map(x=>`<button type="button" data-tpl="${x}" class="${D.tpl===x?"on":""}">${s.t[x]}</button>`).join("")}</div>
<div class="row2"><div><label>${s.color}</label><input type="color" data-k="color" value="${D.color}" style="height:34px;padding:2px"></div><div><label>${s.cvlang}</label><select data-k="cvlang"><option value="ar"${D.cvlang==="ar"?" selected":""}>العربية (RTL)</option><option value="en"${D.cvlang==="en"?" selected":""}>English (LTR)</option></select></div></div>
<h3>${s.personal}</h3><div class="grid2">${pf}</div>
<label>${s.photo}</label><input type="file" id="ph" accept="image/*">${D.photo?`<button type="button" class="rm" id="rmph">${s.rmphoto}</button>`:""}
<h3>${s.secs}</h3>${D.secs.map(secForm).join("")}
<div class="addrow"><select id="addk">${addopts}</select><button type="button" id="adds">${s.addsecbtn}</button></div>
<p id="savemsg" style="font-size:12px;color:#666">${s.saved}</p>`;
 $("tools").innerHTML=`<button id="bprint">${s.print}</button><button id="bimg" class="alt">${s.pdfimg}</button><button id="bword" class="alt">${s.word}</button><button id="breset" class="alt">${s.reset}</button><span id="tmsg" style="font-size:13px;align-self:center"></span>`;
 $("bprint").onclick=()=>{fit(1);window.print();fit()};$("bimg").onclick=pdfImg;$("bword").onclick=wordOut;
 $("breset").onclick=()=>{if(confirm(T_().confirm)){D=blank();localStorage.removeItem(KEY);renderForm();renderCV()}};
 $("adds").onclick=()=>{const sec=mkSec($("addk").value);sec.open=true;if(sec.k==="customi"&&!sec.items.length)sec.items=[blankItem("customi")];if(["training","courses","projects","certs","activities","refs"].includes(sec.k))sec.items=[blankItem(sec.k)];D.secs.push(sec);renderForm();renderCV();save()};
 const ph=$("ph");if(ph)ph.onchange=()=>{const fl=ph.files[0];if(!fl)return;const im=new Image();im.onload=()=>{const c=document.createElement("canvas"),m=Math.min(1,300/Math.max(im.width,im.height));c.width=im.width*m;c.height=im.height*m;c.getContext("2d").drawImage(im,0,0,c.width,c.height);D.photo=c.toDataURL("image/jpeg",0.85);renderForm();renderCV();save()};im.src=URL.createObjectURL(fl)};
 const rp=$("rmph");if(rp)rp.onclick=()=>{D.photo="";renderForm();renderCV();save()}}
const secOf=e=>{const d=e.closest(".sec");return d?D.secs.find(x=>x.id===d.dataset.sid):null};
const fm=$("form");
fm.addEventListener("input",e=>{const t=e.target;
 if(t.dataset.k){D[t.dataset.k]=t.value;if(t.dataset.k==="cvlang")renderForm()}
 else if(t.dataset.p)D.p[t.dataset.p]=t.value;
 else if(t.dataset.sf){const sc=secOf(t);sc[t.dataset.sf]=t.value;if(t.dataset.sf==="title"){const sp=t.closest(".sec").querySelector("summary>span");sp.textContent=secTitle(sc,L)}}
 else if(t.dataset.f){const sc=secOf(t),en=t.closest(".entry");sc.items[+en.dataset.i][t.dataset.f]=t.value}
 renderCV();save()});
fm.addEventListener("change",e=>{if(e.target.tagName==="SELECT"&&(e.target.dataset.k||e.target.dataset.f))fm.dispatchEvent(new Event("input"))&&0});
fm.addEventListener("toggle",e=>{const sc=secOf(e.target);if(sc)sc.open=e.target.open},true);
fm.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.tpl){D.tpl=b.dataset.tpl;renderForm();renderCV();save();return}
 const a=b.dataset.act;if(!a)return;const sc=secOf(b);if(!sc)return;const i=D.secs.indexOf(sc);
 if(a==="up"&&i>0){D.secs.splice(i,1);D.secs.splice(i-1,0,sc)}
 else if(a==="down"&&i<D.secs.length-1){D.secs.splice(i,1);D.secs.splice(i+1,0,sc)}
 else if(a==="delsec")D.secs.splice(i,1);
 else if(a==="additem")sc.items.push(blankItem(sc.k));
 else if(a==="rmitem"){sc.items.splice(+b.dataset.i,1)}
 renderForm();renderCV();save()});
function itemsHTML(sec){return sec.items.filter(e=>e.a||e.b||e.c||e.d).map(e=>{const d=lines(e.d);return `<div class="it"><div class="r1"><b>${esc(e.a)}</b>${e.b?`<span class="org">${esc(e.b)}</span>`:""}</div>${e.c?`<div class="per">${esc(e.c)}</div>`:""}${d.length?`<ul>${d.map(x=>`<li>${esc(x.replace(/^[-•*]\s*/,""))}</li>`).join("")}</ul>`:""}</div>`}).join("")}
function langsHTML(sec,lg){return sec.items.filter(e=>e.a).map(e=>{const n=+e.l||3;return `<div class="lg"><span>${esc(e.a)}</span><em>${LV[lg][n-1]}</em><i><u style="width:${n*20}%"></u></i></div>`}).join("")}
function bodyOf(sec,lg){const k=sec.k;
 if(k==="summary"||k==="customt")return sec.text.trim()?`<p>${esc(sec.text).replace(/\n/g,"<br>")}</p>`:"";
 if(k==="skills")return list(sec.text).map(x=>`<span class="sk">${esc(x)}</span>`).join("");
 if(k==="langs")return langsHTML(sec,lg);
 return itemsHTML(sec)}
function renderCV(){const lg=D.cvlang,s=S[lg],cv=$("cv"),p=D.p;
 cv.className=D.tpl;cv.dir=lg==="ar"?"rtl":"ltr";cv.lang=lg;cv.style.setProperty("--c",D.color);cv.style.setProperty("--c2",darken(D.color,.6));
 const photo=D.photo?`<img class="ph" src="${D.photo}">`:"";
 const det=[["email",p.email],["phone",p.phone],["address",p.address],["link",p.link],["dob",p.dob],["nationality",p.nationality],["marital",p.marital]].filter(x=>x[1]);
 const inl=det.map(([k,v])=>["dob","nationality","marital"].includes(k)?`${s.p[k]}: ${esc(v)}`:esc(v)).join(" &nbsp;•&nbsp; ");
 const ct=inl?`<div class="ct">${inl}</div>`:"";
 const cside=det.length?`<section class="sc s-contact"><h2>${s.contact}</h2>${det.map(([k,v])=>`<p class="cd">${["email","phone","address","link"].includes(k)?"":`<small>${s.p[k]}</small>`}<span dir="auto">${esc(v)}</span></p>`).join("")}</section>`:"";
 const name=`<h1>${esc(p.name||(lg==="ar"?"اسمك هنا":"Your Name"))}</h1>${p.title?`<div class="t">${esc(p.title)}</div>`:""}`;
 const secs=D.secs.map(sc=>({k:sc.k,html:(b=>b?`<section class="sc s-${sc.k}"><h2>${esc(secTitle(sc,lg))}</h2>${b}</section>`:"")(bodyOf(sc,lg))}));
 const all=secs.map(x=>x.html).join(""),side=secs.filter(x=>SIDEK.includes(x.k)).map(x=>x.html).join(""),main=secs.filter(x=>!SIDEK.includes(x.k)).map(x=>x.html).join("");
 const lay=LAYOUT[D.tpl];let h;
 if(lay==="side")h=`<div class="side">${photo}${cside}${side}</div><div class="main">${name}${main}</div>`;
 else if(lay==="band2")h=`<div class="band">${photo}<div>${name}${ct}</div></div><div class="body"><div>${main}</div><div class="aside">${side}</div></div>`;
 else h=`<div class="head">${photo}<div>${name}${ct}</div></div><div class="bd">${all}</div>`;
 cv.innerHTML=h;fit()}
function fit(force){const cv=$("cv"),stage=$("stage");
 if(force){cv.style.transform="none";cv.style.marginBottom="0";return}
 const w=stage.clientWidth-20,sc=Math.min(1,w/794);cv.style.transform=`scale(${sc})`;cv.style.marginBottom=(-(cv.offsetHeight*(1-sc)))+"px"}
window.addEventListener("resize",()=>fit());
async function pdfImg(){const m=$("tmsg");m.textContent=T_().busy;const cv=$("cv");fit(1);
 try{const cvs=await html2canvas(cv,{scale:2,backgroundColor:"#fff"});const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"a4"});
  const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight(),ph=Math.floor(cvs.width*H/W);let y=0;
  while(y<cvs.height-6){const sl=document.createElement("canvas");sl.width=cvs.width;sl.height=ph;const x=sl.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,sl.width,ph);x.drawImage(cvs,0,y,cvs.width,Math.min(ph,cvs.height-y),0,0,cvs.width,Math.min(ph,cvs.height-y));
   if(y>0)pdf.addPage();pdf.addImage(sl.toDataURL("image/jpeg",0.93),"JPEG",0,0,W,H);y+=ph}
  download(pdf.output("blob"),(D.p.name||"cv")+".pdf");m.textContent=""}catch(e){m.textContent=String(e)}fit()}
async function wordOut(){const m=$("tmsg");m.textContent=T_().busy;
 try{const X=window.docx,lg=D.cvlang,s=S[lg],rtl=lg==="ar",font=rtl?"Arial":"Calibri",col=D.color.replace("#",""),p=D.p;
  const P=(t,o={})=>new X.Paragraph({bidirectional:rtl,spacing:{after:o.after==null?60:o.after},bullet:o.bullet?{level:0}:undefined,children:[new X.TextRun({text:t,bold:o.b,size:o.sz||22,color:o.c,font,rightToLeft:rtl})]});
  const k=[P(p.name||"",{b:true,sz:44,c:col,after:40})];if(p.title)k.push(P(p.title,{sz:26}));
  const c1=[p.email,p.phone,p.address,p.link].filter(Boolean).join("  |  ");if(c1)k.push(P(c1,{sz:20,after:40}));
  const c2=["dob","nationality","marital"].filter(x=>p[x]).map(x=>s.p[x]+": "+p[x]).join("  |  ");if(c2)k.push(P(c2,{sz:20,after:160}));
  const H=t=>P(t,{b:true,sz:26,c:col,after:80});
  D.secs.forEach(sc=>{const t=secTitle(sc,lg),kk=sc.k;
   if(kk==="summary"||kk==="customt"){if(sc.text.trim())k.push(H(t),...lines(sc.text).map(l=>P(l)))}
   else if(kk==="skills"){if(list(sc.text).length)k.push(H(t),P(list(sc.text).join(" • ")))}
   else if(kk==="langs"){const it=sc.items.filter(e=>e.a);if(it.length){k.push(H(t));it.forEach(e=>k.push(P(e.a+" — "+LV[lg][(+e.l||3)-1],{after:20})))}}
   else{const it=sc.items.filter(e=>e.a||e.b||e.c||e.d);if(it.length){k.push(H(t));it.forEach(e=>{k.push(P(e.a+(e.b?" — "+e.b:""),{b:true,after:0}));if(e.c)k.push(P(e.c,{sz:20,c:"666666"}));lines(e.d).forEach(l=>k.push(P(l.replace(/^[-•*]\s*/,""),{bullet:true,after:20})))})}}});
  const doc=new X.Document({sections:[{properties:{page:{margin:{top:900,bottom:900,left:1000,right:1000}}},children:k}]});
  download(await X.Packer.toBlob(doc),(p.name||"cv")+".docx");m.textContent=""}catch(e){m.textContent=String(e)}}
function sample(lg){const ar=lg==="ar";const T=(k,items,text)=>{const x=mkSec(k);if(items)x.items=items;if(text)x.text=text;return x};
 const I=(a,b,c,d)=>({a,b,c,d});
 return {tpl:"classic",color:"#1f4e79",cvlang:lg,photo:"",
 p:ar?{name:"سارة أحمد",title:"أخصائي خدمة عملاء",email:"sara@example.com",phone:"0100 000 0000",address:"أكتوبر، الجيزة",dob:"15/03/1998",nationality:"مصرية",marital:"عزباء",link:"linkedin.com/in/sara"}:{name:"Sara Ahmed",title:"Customer Service Specialist",email:"sara@example.com",phone:"0100 000 0000",address:"Giza, Egypt",dob:"15/03/1998",nationality:"Egyptian",marital:"Single",link:"linkedin.com/in/sara"},
 secs:ar?[T("summary",0,"أخصائي خدمة عملاء بخبرة ٤ سنوات في الكول سنتر وإدخال البيانات. سريع التعلم وهادئ تحت الضغط وأبحث عن فرصة للنمو في شركة كبيرة."),
  T("exp",[I("موظف كول سنتر","شركة مثال","٢٠٢٢ - ٢٠٢٥","الرد على أكثر من ٦٠ مكالمة يومياً\nحل الشكاوى من أول اتصال\nتدريب ٥ موظفين جدد"),I("إدخال بيانات","شركة تجريبية","٢٠٢٠ - ٢٠٢٢","إدخال ومراجعة الطلبات\nالحفاظ على دقة السجلات")]),
  T("edu",[I("بكالوريوس إدارة أعمال","جامعة القاهرة","٢٠١٦ - ٢٠٢٠","تقدير جيد جداً")]),
  T("training",[I("تدريب صيفي - خدمة عملاء","شركة اتصالات","صيف ٢٠١٩","التدرب على نظام الشكاوى")]),
  T("courses",[I("مهارات التواصل","أكاديمية مثال","٢٠٢١","")]),T("projects",[I("مشروع تخرج: نظام حجز","فريق من ٤ أفراد","٢٠٢٠","تصميم نظام حجز مواعيد")]),
  T("certs",[I("ICDL","ICDL Egypt","٢٠١٨","")]),T("skills",0,"التواصل، العمل الجماعي، إكسل، حل المشكلات، إدارة الوقت"),
  T("langs",[{a:"العربية",l:"5"},{a:"الإنجليزية",l:"4"}]),T("activities",[I("متطوعة","جمعية خيرية","٢٠١٧ - ٢٠١٩","تنظيم فعاليات")]),T("refs",[I("م. أحمد علي","مدير الموارد البشرية","0100 111 1111","")])]
 :[T("summary",0,"Customer service specialist with 4 years of experience in call centers and data entry. Fast learner, calm under pressure, looking to grow with a large company."),
  T("exp",[I("Call Center Agent","Example Co.","2022 - 2025","Answered 60+ calls a day\nResolved complaints on first contact\nTrained 5 new agents"),I("Data Entry","Sample Ltd.","2020 - 2022","Entered and checked orders\nKept records accurate")]),
  T("edu",[I("BA Business Management","Cairo University","2016 - 2020","Grade: Very Good")]),
  T("training",[I("Summer Training - Customer Care","Telecom Company","Summer 2019","Practiced on the complaints system")]),
  T("courses",[I("Communication Skills","Sample Academy","2021","")]),T("projects",[I("Graduation project: Booking system","Team of 4","2020","Designed an appointment booking system")]),
  T("certs",[I("ICDL","ICDL Egypt","2018","")]),T("skills",0,"Communication, Teamwork, Excel, Problem solving, Time management"),
  T("langs",[{a:"Arabic",l:"5"},{a:"English",l:"4"}]),T("activities",[I("Volunteer","Charity Association","2017 - 2019","Organised events")]),T("refs",[I("Eng. Ahmed Ali","HR Manager","0100 111 1111","")])]}}
window.__cvSample=(o)=>{o=o||{};const lg=o.cvlang||"en";D=Object.assign(sample(lg),o);renderForm();renderCV()};
if(!localStorage.getItem(KEY))D.cvlang=L;
renderForm();renderCV();
document.getElementById("lang").addEventListener("click",()=>{renderForm()});
})();
