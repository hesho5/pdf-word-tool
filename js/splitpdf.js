/* تقسيم PDF واستخراج صفحات | Split & extract PDF pages — 100% inside the browser (pdf.js + pdf-lib + JSZip from lib/) */
(function(){
"use strict";
pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js";
var S={
ar:{drop:"اسحب ملف PDF هنا، أو اضغط للاختيار",drop2:"PDF فقط — ملف واحد",
 range_l:"الصفحات:",go:"استخراج الصفحات (تحميل PDF)",b_split:"تقسيم كل صفحة لملف (ZIP)",clear:"مسح الكل",
 hint:"اضغط على أي صفحة لتحديدها أو إلغائها، أو اكتب النطاق (مثال: 1-3, 7). الملف مش بيترفع لأي سيرفر، والتقسيم بيحافظ على النص الأصلي.",
 nopics:"أضف ملف PDF الأول.",need:"اختر صفحة واحدة على الأقل.",loading:"جاري قراءة الملف...",
 busy:"جاري التحويل...",done:"تم! التحميل بدأ —",pages:"صفحة",sz:"حجم الملف:",files:"ملف",
 err:"خطأ: ",enc:"الملف محمي بكلمة سر، افتحه من غير باسورد الأول.",bad:"تعذر قراءة الملف، تأكد إنه PDF سليم.",
 sel:"الصفحات المحددة: ",of:"من",cap:"أقصى عدد للتقسيم 300 صفحة.",note:"المعاينة بتعرض أول 60 صفحة، والباقي تقدر تحدده من خانة النطاق.",
 all:"تحديد الكل",none:"إلغاء التحديد"},
en:{drop:"Drop a PDF file here, or tap to choose",drop2:"PDF only — one file",
 range_l:"Pages:",go:"Extract pages (download PDF)",b_split:"Split every page to a file (ZIP)",clear:"Clear",
 hint:"Tap a page to select or deselect it, or type a range (example: 1-3, 7). The file is never uploaded and splitting keeps the original text.",
 nopics:"Add a PDF file first.",need:"Select at least one page.",loading:"Reading the file...",
 busy:"Working...",done:"Done! Download started —",pages:"page(s)",sz:"File size:",files:"file(s)",
 err:"Error: ",enc:"This file is password protected. Remove the password first.",bad:"Could not read the file, make sure it is a valid PDF.",
 sel:"Selected pages: ",of:"of",cap:"Splitting is limited to 300 pages.",note:"The preview shows the first 60 pages; use the range box for the rest.",
 all:"Select all",none:"Deselect all"}};
var L="ar",state={buf:null,pdf:null,pages:0,sel:new Set(),busy:false,name:"",msgFn:null,rendered:0};
function t(k){var d=S[L]||S.ar;return d[k]!==undefined?d[k]:k}
function $(id){return document.getElementById(id)}
var drop=$("drop"),fileIn=$("f"),pagesEl=$("pages"),msgEl=$("msg"),rangeEl=$("range"),cntEl=$("cnt");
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
function filesLabel(n){
  if(L==="en")return n+" "+(n===1?"file":"files");
  if(n===1)return "ملف واحد";
  if(n===2)return "ملفان";
  if(n>=3&&n<=10)return n+" ملفات";
  return n+" ملف";
}
function parseRange(txt,max){
  var set=new Set();
  String(txt||"").split(/[,،;]+|\s+/).forEach(function(part){
    if(!part)return;
    var m=part.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if(m){var a=+m[1],b=+m[2];if(a>b){var x=a;a=b;b=x}
      for(var i=Math.max(1,a);i<=Math.min(max,b);i++)set.add(i);return}
    if(/^\d+$/.test(part)){var n=+part;if(n>=1&&n<=max)set.add(n)}
  });
  return set;
}
function rangeText(set){
  var arr=Array.from(set).sort(function(a,b){return a-b}),out=[],i=0;
  while(i<arr.length){var j=i;while(j+1<arr.length&&arr[j+1]===arr[j]+1)j++;
    out.push(i===j?String(arr[i]):arr[i]+"-"+arr[j]);i=j+1}
  return out.join(", ");
}
function paintSel(){
  var tiles=pagesEl?pagesEl.querySelectorAll(".pg"):[];
  tiles.forEach(function(tile){
    var n=+tile.dataset.n,on=state.sel.has(n);
    tile.classList.toggle("on",on);
    var cb=tile.querySelector("input");if(cb)cb.checked=on;
  });
  if(cntEl){
    if(!state.pages){cntEl.textContent=""}
    else cntEl.textContent=t("sel")+state.sel.size+" "+t("of")+" "+state.pages;
  }
  var go=$("go"),sp=$("split");
  if(go)go.disabled=state.busy||!state.pages||state.sel.size===0;
  if(sp)sp.disabled=state.busy||!state.pages;
  var cl=$("clear");if(cl)cl.style.display=state.pages?"":"none";
}
async function loadFile(f){
  if(!f)return;
  if(state.pdf){try{await state.pdf.destroy()}catch(_){}}
  if(!/pdf/i.test(f.type||"")&&!/\.pdf$/i.test(f.name||"")){setMsg(function(){return t("bad")});return}
  msg(t("loading"));
  try{
    var u8=new Uint8Array(await f.arrayBuffer());
    state.buf=u8;
    state.name=String(f.name||"file").replace(/\.pdf$/i,"");
    state.pdf=await pdfjsLib.getDocument({data:u8.slice()}).promise;
    state.pages=state.pdf.numPages;
    state.sel=new Set();for(var i=1;i<=state.pages;i++)state.sel.add(i);
    if(rangeEl)rangeEl.value=rangeText(state.sel);
    msg("");paintSel();
    await renderThumbs();
    if(state.pages>60)setMsg(function(){return t("note")});
  }catch(e){
    var n=(e&&e.name)||"";
    state.buf=null;state.pdf=null;state.pages=0;state.sel=new Set();
    if(/Password/i.test(n))setMsg(function(){return t("enc")});
    else setMsg(function(){return t("bad")+" "+((e&&e.message)||"")});
    if(pagesEl)pagesEl.innerHTML="";
    paintSel();
  }
}
async function renderThumbs(){
  if(!pagesEl)return;
  pagesEl.innerHTML="";
  var max=Math.min(state.pages,60);
  for(var n=1;n<=max;n++){
    var page=await state.pdf.getPage(n);
    var vp0=page.getViewport({scale:1});
    var scale=150/vp0.width;
    var vp=page.getViewport({scale:scale});
    var cv=document.createElement("canvas");
    cv.width=Math.max(1,Math.round(vp.width));cv.height=Math.max(1,Math.round(vp.height));
    await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
    var tile=document.createElement("label");tile.className="pg";tile.dataset.n=n;
    var cb=document.createElement("input");cb.type="checkbox";cb.checked=state.sel.has(n);
    var num=document.createElement("span");num.className="num";num.textContent=n;
    tile.appendChild(cv);tile.appendChild(cb);tile.appendChild(num);
    tile.addEventListener("click",function(ev){
      if(ev.target&&ev.target.tagName==="INPUT"){/* handled below */}
      var num2=+this.dataset.n;
      if(state.sel.has(num2))state.sel.delete(num2);else state.sel.add(num2);
      if(rangeEl)rangeEl.value=rangeText(state.sel);
      paintSel();
    });
    pagesEl.appendChild(tile);
  }
  state.rendered=max;paintSel();
}
async function extract(){
  if(state.busy)return;
  if(!state.buf){setMsg(function(){return t("nopics")});return}
  var idx=Array.from(state.sel).sort(function(a,b){return a-b}).map(function(n){return n-1});
  if(!idx.length){setMsg(function(){return t("need")});return}
  state.busy=true;paintSel();
  try{
    msg(t("busy"));await sleep(20);
    var src=await PDFLib.PDFDocument.load(state.buf);
    var out=await PDFLib.PDFDocument.create();
    var cp=await out.copyPages(src,idx);
    cp.forEach(function(p){out.addPage(p)});
    var nm=state.name+"-pages.pdf";
    try{out.setTitle(nm);out.setProducer("hesho5.github.io")}catch(_){}
    var blob=new Blob([await out.save()],{type:"application/pdf"});
    download(blob,nm);
    var n=idx.length;
    setMsg(function(){return t("done")+" "+pagesLabel(n)+" · "+t("sz")+" "+fmt(blob.size)});
  }catch(e){msg(t("err")+((e&&e.message)||e))}
  state.busy=false;paintSel();
}
async function splitAll(){
  if(state.busy)return;
  if(!state.buf){setMsg(function(){return t("nopics")});return}
  if(state.pages>300){setMsg(function(){return t("cap")});return}
  state.busy=true;paintSel();
  try{
    var src=await PDFLib.PDFDocument.load(state.buf);
    var zip=new JSZip(),pad=String(state.pages).length;
    for(var i=0;i<state.pages;i++){
      msg(t("busy")+" "+(i+1)+"/"+state.pages);
      await sleep(0);
      var d=await PDFLib.PDFDocument.create();
      var cp=await d.copyPages(src,[i]);
      d.addPage(cp[0]);
      zip.file(state.name+"-"+String(i+1).padStart(pad,"0")+".pdf",await d.save());
    }
    msg(t("busy"));await sleep(20);
    var blob=await zip.generateAsync({type:"blob"});
    download(blob,state.name+"-pages.zip");
    var n=state.pages;
    setMsg(function(){return t("done")+" "+filesLabel(n)+" · "+t("sz")+" "+fmt(blob.size)});
  }catch(e){msg(t("err")+((e&&e.message)||e))}
  state.busy=false;paintSel();
}
function renderI18n(){
  L=(document.documentElement.lang==="en")?"en":"ar";
  document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=t(e.dataset.i)});
  if(state.msgFn&&msgEl)msgEl.textContent=state.msgFn();
  paintSel();
}
if(drop){
  drop.addEventListener("click",function(){fileIn&&fileIn.click()});
  drop.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn&&fileIn.click()}});
  ["dragenter","dragover"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
  ["dragleave","dragend"].forEach(function(ev){drop.addEventListener(ev,function(){drop.classList.remove("over")})});
  drop.addEventListener("drop",function(e){e.preventDefault();drop.classList.remove("over");var dt=e.dataTransfer;if(dt&&dt.files&&dt.files[0])loadFile(dt.files[0])});
}
if(fileIn)fileIn.addEventListener("change",function(){loadFile(fileIn.files[0]);fileIn.value=""});
if(rangeEl)rangeEl.addEventListener("input",function(){
  if(!state.pages)return;
  state.sel=parseRange(rangeEl.value,state.pages);
  paintSel();
});
document.addEventListener("dragover",function(e){e.preventDefault()});
document.addEventListener("drop",function(e){e.preventDefault()});
var go=$("go");if(go)go.onclick=extract;
var sp=$("split");if(sp)sp.onclick=splitAll;
var cl=$("clear");if(cl)cl.onclick=function(){
  state.buf=null;state.pdf=null;state.pages=0;state.sel=new Set();state.name="";
  if(pagesEl)pagesEl.innerHTML="";if(rangeEl)rangeEl.value="";msg("");paintSel();
};
new MutationObserver(renderI18n).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
renderI18n();
window.SplitPDF={loadFile:loadFile,extract:extract,splitAll:splitAll,state:function(){return {pages:state.pages,sel:Array.from(state.sel)}}};
})();
