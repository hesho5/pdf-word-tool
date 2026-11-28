/* دمج PDF | Merge PDFs — 100% inside the browser (pdf-lib from lib/) */
(function(){
"use strict";
var S={
ar:{drop:"اسحب ملفات PDF هنا، أو اضغط للاختيار",drop2:"PDF فقط — ملفات متعددة في مرة واحدة",
 name_l:"اسم الملف:",go:"دمج الملفات (تحميل)",clear:"مسح الكل",
 hint:"الملفات مش بتترفع لأي سيرفر، الدمج بيتم على جهازك والنص بيفضل نص (مش صور). الترتيب اللي فوق هو ترتيب الملفات في الناتج.",
 nopics:"أضف ملفين PDF على الأقل.",one:"محتاج ملفين على الأقل عشان تدمج.",
 busy:"جاري الدمج...",done:"تم! التحميل بدأ —",pages:"صفحة",sz:"حجم الملف:",
 err:"خطأ: ",fail:"تعذر قراءة: ",enc:"الملف محمي بكلمة سر: ",maxn:"أقصى عدد 20 ملف، وأقصى حجم 60 ميجا للملف.",
 up:"تحريك لأعلى",down:"تحريك لأسفل",del:"حذف",count:"عدد الملفات: ",pg:"صفحة",total:"إجمالي الصفحات: "},
en:{drop:"Drop your PDF files here, or tap to choose",drop2:"PDF only — several files at once",
 name_l:"File name:",go:"Merge files (download)",clear:"Clear all",
 hint:"Files are never uploaded, merging happens on your device and text stays text (not images). The order above is the order in the result.",
 nopics:"Add at least two PDF files.",one:"You need at least two files to merge.",
 busy:"Merging...",done:"Done! Download started —",pages:"page(s)",sz:"File size:",
 err:"Error: ",fail:"Could not read: ",enc:"Password-protected file: ",maxn:"Up to 20 files, 60 MB each.",
 up:"Move up",down:"Move down",del:"Remove",count:"Files: ",pg:"page",total:"Total pages: "}};
var L="ar",state={items:[],busy:false,seq:0,msgFn:null},dragId=null;
function t(k){var d=S[L]||S.ar;return d[k]!==undefined?d[k]:k}
function $(id){return document.getElementById(id)}
var drop=$("drop"),fileIn=$("f"),listEl=$("list"),msgEl=$("msg");
function msg(x){state.msgFn=null;if(msgEl)msgEl.textContent=x||""}
function setMsg(fn){state.msgFn=fn;if(msgEl)msgEl.textContent=fn?fn():""}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function fmt(b){return b<1024?b+" B":b<1048576?Math.round(b/1024)+" KB":(b/1048576).toFixed(1)+" MB"}
function pagesLabel(n){
  if(L==="en")return n+" "+(n===1?"page":"pages");
  if(n===1)return "صفحة واحدة";
  if(n===2)return "صفحتان";
  if(n>=3&&n<=10)return n+" صفحات";
  return n+" صفحة";
}
function isPdf(f){return !!f&&(/pdf/i.test(f.type||"")||/\.pdf$/i.test(f.name||""))}
function indexOfId(id){for(var i=0;i<state.items.length;i++)if(state.items[i].id===id)return i;return -1}
function move(it,d){var i=indexOfId(it.id),j=i+d;if(i<0||j<0||j>=state.items.length)return;var m=state.items.splice(i,1)[0];state.items.splice(j,0,m);renderList()}
function remove(it){var i=indexOfId(it.id);if(i>=0){state.items.splice(i,1);renderList()}}
function mkBtn(txt,label,fn,cls){
  var b=document.createElement("button");b.type="button";b.textContent=txt;
  b.title=label;b.setAttribute("aria-label",label);b.className="mini"+(cls?" "+cls:"");
  b.onclick=function(e){e.stopPropagation();fn()};return b;
}
function renderList(){
  if(!listEl)return;
  listEl.innerHTML="";
  state.items.forEach(function(it,idx){
    var row=document.createElement("div");row.className="frow";row.draggable=true;
    var n=document.createElement("span");n.className="fnum";n.textContent=idx+1;
    var nm=document.createElement("span");nm.className="fn";nm.textContent=it.name;nm.title=it.name;
    var meta=document.createElement("span");meta.className="fm";meta.textContent=pagesLabel(it.pages)+" · "+fmt(it.size);
    var tl=document.createElement("span");tl.className="ftools";
    tl.appendChild(mkBtn("↑",t("up"),function(){move(it,-1)}));
    tl.appendChild(mkBtn("↓",t("down"),function(){move(it,1)}));
    tl.appendChild(mkBtn("✕",t("del"),function(){remove(it)},"del"));
    row.appendChild(n);row.appendChild(nm);row.appendChild(meta);row.appendChild(tl);
    row.addEventListener("dragstart",function(e){dragId=it.id;e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",String(it.id))}catch(_){}});
    row.addEventListener("dragend",function(){dragId=null});
    row.addEventListener("dragover",function(e){e.preventDefault();row.classList.add("over")});
    row.addEventListener("dragleave",function(){row.classList.remove("over")});
    row.addEventListener("drop",function(e){
      e.preventDefault();row.classList.remove("over");
      if(dragId==null)return;
      var a=indexOfId(dragId),b=indexOfId(it.id);dragId=null;
      if(a<0||b<0||a===b)return;
      var m=state.items.splice(a,1)[0];state.items.splice(b,0,m);renderList();
    });
    listEl.appendChild(row);
  });
  var total=state.items.reduce(function(s,i){return s+i.pages},0);
  var cnt=$("cnt");
  if(cnt)cnt.textContent=state.items.length?(t("count")+state.items.length+" · "+t("total")+total):"";
  var go=$("go");if(go)go.disabled=state.busy||state.items.length<2;
  var cl=$("clear");if(cl)cl.style.display=state.items.length?"":"none";
}
async function addFiles(files){
  var arr=[].slice.call(files||[]),bad=[],enc=[],added=0;
  for(var i=0;i<arr.length;i++){
    if(state.items.length>=20){setMsg(function(){return t("maxn")});break}
    var f=arr[i];
    if(!isPdf(f)){bad.push(f.name||"?");continue}
    if(f.size>60*1048576){bad.push(f.name||"?");continue}
    try{
      var buf=await f.arrayBuffer();
      var doc=await PDFLib.PDFDocument.load(buf,{updateMetadata:false});
      state.items.push({id:++state.seq,file:f,name:f.name||("file-"+(state.seq+1)),size:f.size,pages:doc.getPageCount(),doc:doc});
      added++;
    }catch(e){
      var m=String((e&&e.message)||e);
      if(/encrypt/i.test(m))enc.push(f.name||"?");else bad.push(f.name||"?");
    }
  }
  renderList();
  if(enc.length)setMsg(function(){return t("enc")+enc.slice(0,3).join("، ")});
  else if(bad.length)setMsg(function(){return t("fail")+bad.slice(0,3).join("، ")+(bad.length>3?" …":"")});
  else if(added)msg("");
}
async function merge(){
  if(state.busy)return;
  if(state.items.length<2){setMsg(function(){return t("one")});return}
  if(!window.PDFLib){msg(t("err")+"pdf-lib");return}
  state.busy=true;
  var btn=$("go");if(btn)btn.disabled=true;
  var pages=0;
  try{
    var out=await PDFLib.PDFDocument.create();
    for(var i=0;i<state.items.length;i++){
      var it=state.items[i];
      msg(t("busy")+" "+(i+1)+"/"+state.items.length);
      await sleep(10);
      var cp=await out.copyPages(it.doc,it.doc.getPageIndices());
      cp.forEach(function(p){out.addPage(p);pages++});
    }
    var nm=String($("name").value||"").replace(/[\\/:*?"<>|]+/g," ").trim()||"merged";
    if(!/\.pdf$/i.test(nm))nm+=".pdf";
    try{out.setTitle(nm);out.setProducer("hesho5.github.io")}catch(_){}
    var bytes=await out.save();
    var blob=new Blob([bytes],{type:"application/pdf"});
    download(blob,nm);
    setMsg(function(){return t("done")+" "+pagesLabel(pages)+" · "+t("sz")+" "+fmt(blob.size)});
  }catch(e){msg(t("err")+((e&&e.message)||e))}
  state.busy=false;renderList();
}
function renderI18n(){
  L=(document.documentElement.lang==="en")?"en":"ar";
  document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=t(e.dataset.i)});
  if(state.msgFn&&msgEl)msgEl.textContent=state.msgFn();
  renderList();
}
if(drop){
  drop.addEventListener("click",function(){fileIn&&fileIn.click()});
  drop.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn&&fileIn.click()}});
  ["dragenter","dragover"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
  ["dragleave","dragend"].forEach(function(ev){drop.addEventListener(ev,function(){drop.classList.remove("over")})});
  drop.addEventListener("drop",function(e){e.preventDefault();drop.classList.remove("over");var dt=e.dataTransfer;if(dt&&dt.files&&dt.files.length)addFiles(dt.files)});
}
if(fileIn)fileIn.addEventListener("change",function(){addFiles(fileIn.files);fileIn.value=""});
document.addEventListener("dragover",function(e){e.preventDefault()});
document.addEventListener("drop",function(e){e.preventDefault()});
var go=$("go");if(go)go.onclick=merge;
var cl=$("clear");if(cl)cl.onclick=function(){state.items=[];msg("");renderList()};
new MutationObserver(renderI18n).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
renderI18n();
window.MergePDF={addFiles:addFiles,merge:merge,items:function(){return state.items.slice()}};
})();
