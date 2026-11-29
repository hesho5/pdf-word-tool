/* ضغط PDF | Compress PDF - 100% inside the browser (pdf.js + pdf-lib from lib/) */
(function(){
"use strict";
var S={
ar:{drop:"اسحب ملف PDF هنا، أو اضغط للاختيار",drop2:"ملف واحد، حتى 100 ميجا",
 mode_l:"الطريقة",m_img:"ضغط قوي (الصفحات تتحول لصور)",m_loss:"تحسين بدون فقد (النص يفضل نص)",
 lvl_l:"مستوى الضغط",l1:"خفيف (جودة أعلى)",l2:"متوسط (موصى به)",l3:"قوي (أصغر حجم)",
 go:"اضغط الملف",clear:"مسح",dl:"تحميل الملف المضغوط",
 h_img:"تنبيه: الضغط القوي بيحوّل كل صفحة لصورة JPEG. الحجم بيقل كتير، لكن فيه فقد في الجودة، والنص ما بقاش قابل للتحديد أو النسخ أو البحث. مناسب للملفات الممسوحة ضوئيا أو لما الحجم أهم من النص.",
 h_loss:"التحسين بدون فقد بيحتفظ بالنص والجودة زي ما هم، لكن التوفير غالبا بسيط (من صفر لحوالي 10%) لأنه بيعيد تنظيم الملف من جوه بس. لو الملف كبير بسبب صور، استخدم الضغط القوي.",
 hint:"الملف مش بيترفع لأي سيرفر، كل ده بيتم على جهازك. الضغط داخل المتصفح له حدود، والنتيجة بتتغير حسب محتوى الملف.",
 before:"قبل",after:"بعد",saved:"التوفير",busy:"جاري الضغط... صفحة ",of:" من ",
 nogain:"الملف الناتج مش أصغر من الأصلي، فالأفضل تستخدم الأصلي. جرب الضغط القوي أو مستوى أعلى.",
 done:"تم الضغط.",err:"خطأ: ",enc:"الملف محمي بكلمة سر، فك الحماية الأول.",big:"أقصى حجم 100 ميجا.",notpdf:"اختار ملف PDF.",pick:"اختار ملف PDF الأول.",pg:"صفحة",lossy:"ضغط بفقد جودة",lossless:"بدون فقد جودة"},
en:{drop:"Drop your PDF here, or tap to choose",drop2:"One file, up to 100 MB",
 mode_l:"Method",m_img:"Strong (pages become images)",m_loss:"Lossless optimize (text stays text)",
 lvl_l:"Compression level",l1:"Light (higher quality)",l2:"Medium (recommended)",l3:"Strong (smallest)",
 go:"Compress file",clear:"Clear",dl:"Download compressed file",
 h_img:"Note: Strong compression turns every page into a JPEG image. The file gets much smaller, but quality is lost and the text can no longer be selected, copied or searched. Best for scanned files or when size matters more than text.",
 h_loss:"Lossless optimize keeps text and quality exactly as they are, but savings are usually small (zero to about 10%) because it only reorganizes the file internally. If the file is big because of images, use Strong.",
 hint:"Your file is never uploaded, everything happens on your device. Compression inside a browser has limits, and results depend on what is in the file.",
 before:"Before",after:"After",saved:"Saved",busy:"Compressing... page ",of:" of ",
 nogain:"The result is not smaller than the original, so keep the original. Try Strong or a higher level.",
 done:"Compression finished.",err:"Error: ",enc:"This file is password-protected. Remove the protection first.",big:"Maximum size is 100 MB.",notpdf:"Please choose a PDF file.",pick:"Choose a PDF file first.",pg:"pages",lossy:"Lossy",lossless:"Lossless"}};
var L="ar",st={file:null,busy:false,msgFn:null,out:null};
var LV={1:{s:2,q:.8},2:{s:1.5,q:.65},3:{s:1.1,q:.5}};
function t(k){var d=S[L]||S.ar;return d[k]!==undefined?d[k]:k}
function $(i){return document.getElementById(i)}
var drop=$("drop"),fileIn=$("f"),msgEl=$("msg"),resEl=$("res");
function setMsg(fn){st.msgFn=fn;msgEl.textContent=fn?fn():""}
function fmt(b){return "\u2066"+(b<1024?b+" B":b<1048576?Math.round(b/1024)+" KB":(b/1048576).toFixed(2)+" MB")+"\u2069"}
function pagesLabel(n){if(L==="en")return n+(n===1?" page":" pages");if(n===1)return "صفحة واحدة";if(n===2)return "صفحتان";if(n>=3&&n<=10)return n+" صفحات";return n+" صفحة"}
function isPdf(f){return !!f&&(/pdf/i.test(f.type||"")||/\.pdf$/i.test(f.name||""))}
function setFile(f){
 resEl.hidden=true;st.out=null;
 if(!f)return;
 if(!isPdf(f)){setMsg(function(){return t("notpdf")});return}
 if(f.size>100*1048576){setMsg(function(){return t("big")});return}
 st.file=f;setMsg(null);showName();
}
function showName(){$("fname").textContent=st.file?(st.file.name+" · "+fmt(st.file.size)):""}
function hintUpdate(){
 var m=$("mode").value;$("mhint").textContent=t(m==="img"?"h_img":"h_loss");
 $("lvlbox").style.display=m==="img"?"":"none";
}
function sleep(){return new Promise(function(r){setTimeout(r,0)})}
function toBlob(c,q){return new Promise(function(res){c.toBlob(res,"image/jpeg",q)})}
async function compressImg(buf,lv,onPage){
 var P=LV[lv]||LV[2];
 pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js";
 var doc=await pdfjsLib.getDocument({data:buf.slice(0)}).promise;
 var out=await PDFLib.PDFDocument.create(),n=doc.numPages;
 for(var i=1;i<=n;i++){
  onPage(i,n);await sleep();
  var pg=await doc.getPage(i),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:P.s});
  var c=document.createElement("canvas");c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);
  var cx=c.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,c.width,c.height);
  await pg.render({canvasContext:cx,viewport:v}).promise;
  var b=await toBlob(c,P.q),bytes=new Uint8Array(await b.arrayBuffer());
  c.width=c.height=0;pg.cleanup();
  var im=await out.embedJpg(bytes),page=out.addPage([v1.width,v1.height]);
  page.drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});
 }
 try{out.setProducer("Docsprout");out.setCreator("Docsprout")}catch(_){}
 return {bytes:await out.save(),pages:n};
}
async function compressLoss(buf){
 var d=await PDFLib.PDFDocument.load(buf,{updateMetadata:false});
 return {bytes:await d.save({useObjectStreams:true}),pages:d.getPageCount()};
}
async function run(){
 if(st.busy)return;
 if(!st.file){setMsg(function(){return t("pick")});return}
 st.busy=true;resEl.hidden=true;$("go").disabled=true;
 try{
  var buf=await st.file.arrayBuffer(),mode=$("mode").value,lv=$("lvl").value,r;
  if(mode==="img"){r=await compressImg(buf,lv,function(i,n){setMsg(function(){return t("busy")+i+t("of")+n})})}
  else{setMsg(function(){return t("busy")+"..."});r=await compressLoss(buf)}
  st.out={bytes:r.bytes,mode:mode,pages:r.pages};setMsg(null);showResult();
 }catch(e){
  var m=(e&&e.name==="PasswordException")||/password|encrypt/i.test((e&&e.message)||"");
  setMsg(function(){return m?t("enc"):t("err")+((e&&e.message)||e)});
 }
 st.busy=false;$("go").disabled=false;
}
function showResult(){
 var o=st.out;if(!o){resEl.hidden=true;return}
 var a=st.file.size,b=o.bytes.length,pct=Math.round((1-b/a)*100),gain=b<a;
 resEl.hidden=false;resEl.innerHTML="";
 function cell(l,v,cls){var d=document.createElement("div");d.className="cc"+(cls?" "+cls:"");var s=document.createElement("span");s.textContent=l;var x=document.createElement("b");x.textContent=v;d.appendChild(s);d.appendChild(x);return d}
 var row=document.createElement("div");row.className="crow";
 row.appendChild(cell(t("before"),fmt(a)));row.appendChild(cell(t("after"),fmt(b)));
 row.appendChild(cell(t("saved"),gain?(pct<1?((1-b/a)*100).toFixed(1):pct)+"%":"0%",gain?"ok":"bad"));
 resEl.appendChild(row);
 var tag=document.createElement("p");tag.className="ctag";tag.textContent=t(o.mode==="img"?"lossy":"lossless")+" · "+pagesLabel(o.pages);resEl.appendChild(tag);
 if(!gain){var w=document.createElement("p");w.className="warn";w.textContent=t("nogain");resEl.appendChild(w);return}
 var bt=document.createElement("button");bt.type="button";bt.textContent=t("dl");
 bt.onclick=function(){var nm=st.file.name.replace(/\.pdf$/i,"")+"-compressed.pdf";download(new Blob([o.bytes],{type:"application/pdf"}),nm)};
 resEl.appendChild(bt);
}
function renderI18n(){
 L=(document.documentElement.lang==="en")?"en":"ar";
 document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=t(e.dataset.i)});
 hintUpdate();if(st.msgFn)msgEl.textContent=st.msgFn();showResult();
}
if(drop){
 drop.addEventListener("click",function(){fileIn.click()});
 drop.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn.click()}});
 ["dragenter","dragover"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
 ["dragleave","dragend"].forEach(function(ev){drop.addEventListener(ev,function(){drop.classList.remove("over")})});
 drop.addEventListener("drop",function(e){e.preventDefault();drop.classList.remove("over");var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)setFile(f)});
}
fileIn.addEventListener("change",function(){if(fileIn.files[0])setFile(fileIn.files[0]);fileIn.value=""});
document.addEventListener("dragover",function(e){e.preventDefault()});
document.addEventListener("drop",function(e){e.preventDefault()});
$("mode").onchange=function(){hintUpdate();resEl.hidden=true;st.out=null};
$("lvl").onchange=function(){resEl.hidden=true;st.out=null};
$("go").onclick=run;
$("clear").onclick=function(){st.file=null;st.out=null;resEl.hidden=true;setMsg(null);showName()};
new MutationObserver(renderI18n).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
renderI18n();
window.CompressPDF={setFile:setFile,run:run,state:function(){return st}};
})();
