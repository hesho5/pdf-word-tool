/* ضغط الصور | Compress images - 100% inside the browser (canvas + JSZip from lib/) */
(function(){
"use strict";
var S={
ar:{drop:"اسحب الصور هنا، أو اضغط للاختيار",drop2:"JPG وPNG وWebP — حتى 30 صورة",
 fmt_l:"الصيغة الناتجة",f_jpg:"JPG (أصغر حجم، موصى به)",f_webp:"WebP (أصغر كمان)",f_orig:"نفس صيغة الصورة الأصلية",
 mw_l:"أقصى عرض أو ارتفاع",mw0:"بدون تغيير الأبعاد",q_l:"الجودة:",
 go:"اضغط الصور",clear:"مسح الكل",dlall:"تحميل الكل (ZIP)",dl:"تحميل",
 hint:"الصور مش بتترفع لأي سيرفر، كل ده بيتم على جهازك. تصغير الأبعاد هو أكبر عامل في تقليل الحجم. الضغط بيقلل الجودة شوية، وPNG الشفاف بيتحول خلفيته لأبيض لو اخترت JPG.",
 h_jpg:"JPG وWebP بيقللوا الحجم بفقد بسيط في الجودة. لو الصورة PNG فيها شفافية استخدم WebP أو نفس الصيغة.",
 h_orig:"نفس الصيغة: JPG وWebP بيتضغطوا بالجودة المختارة. PNG ما فيهوش جودة، فالحجم بيقل بس لو صغرت الأبعاد.",
 count:"عدد الصور: ",busy:"جاري الضغط... ",of:" من ",done:"تم. ",total:"الإجمالي: ",
 before:"قبل",after:"بعد",saved:"توفير",same:"الصورة محسّنة أصلا، تم الاحتفاظ بالأصلية",
 bad:"تعذر قراءة: ",max:"أقصى عدد 30 صورة، وأقصى حجم 25 ميجا للصورة.",pick:"أضف صورة الأول.",notimg:"الملف مش صورة مدعومة (JPG أو PNG أو WebP): ",err:"خطأ: ",rm:"حذف"},
en:{drop:"Drop images here, or tap to choose",drop2:"JPG, PNG, WebP — up to 30 images",
 fmt_l:"Output format",f_jpg:"JPG (smallest, recommended)",f_webp:"WebP (even smaller)",f_orig:"Same as the original image",
 mw_l:"Max width or height",mw0:"Keep original size",q_l:"Quality:",
 go:"Compress images",clear:"Clear all",dlall:"Download all (ZIP)",dl:"Download",
 hint:"Images are never uploaded, everything happens on your device. Reducing the dimensions is the biggest factor in reducing size. Compression lowers quality a little, and transparent PNGs get a white background if you choose JPG.",
 h_jpg:"JPG and WebP shrink files with a small quality loss. If a PNG has transparency, use WebP or the same format.",
 h_orig:"Same format: JPG and WebP use the chosen quality. PNG has no quality setting, so it only gets smaller if you reduce the dimensions.",
 count:"Images: ",busy:"Compressing... ",of:" of ",done:"Done. ",total:"Total: ",
 before:"Before",after:"After",saved:"Saved",same:"Already optimized, original kept",
 bad:"Could not read: ",max:"Up to 30 images, 25 MB each.",pick:"Add an image first.",notimg:"Not a supported image (JPG, PNG or WebP): ",err:"Error: ",rm:"Remove"}};
var L="ar",st={files:[],results:[],busy:false,msgFn:null};
function t(k){var d=S[L]||S.ar;return d[k]!==undefined?d[k]:k}
function $(i){return document.getElementById(i)}
var drop=$("drop"),fileIn=$("f"),msgEl=$("msg"),resEl=$("res"),cntEl=$("cnt");
function setMsg(fn){st.msgFn=fn;msgEl.textContent=fn?fn():""}
function fmt(b){return "\u2066"+(b<1024?b+" B":b<1048576?Math.round(b/1024)+" KB":(b/1048576).toFixed(2)+" MB")+"\u2069"}
function isImg(f){return /^image\/(jpeg|png|webp)$/i.test(f.type||"")||/\.(jpe?g|png|webp)$/i.test(f.name||"")}
function addFiles(list){
 var bad=[],tooMany=false;
 Array.prototype.forEach.call(list,function(f){
  if(!isImg(f)){bad.push(f.name);return}
  if(f.size>25*1048576||st.files.length>=30){tooMany=true;return}
  st.files.push(f);
 });
 clearResults();renderCount();
 if(bad.length)setMsg(function(){return t("notimg")+bad.join(", ")});
 else if(tooMany)setMsg(function(){return t("max")});
 else setMsg(null);
}
function renderCount(){cntEl.textContent=st.files.length?t("count")+st.files.length+" · "+fmt(st.files.reduce(function(a,f){return a+f.size},0)):""}
function clearResults(){st.results.forEach(function(r){if(r.url)URL.revokeObjectURL(r.url)});st.results=[];resEl.hidden=true;resEl.innerHTML=""}
function hintUpdate(){
 var f=$("fmt").value;$("fhint").textContent=t(f==="orig"?"h_orig":"h_jpg");
 $("qv").textContent=$("q").value+"%";
 $("q").disabled=false;
}
function extFor(type){return type==="image/jpeg"?"jpg":type==="image/webp"?"webp":"png"}
function loadBitmap(f){
 if(window.createImageBitmap)return createImageBitmap(f).catch(function(){return viaImg(f)});
 return viaImg(f);
}
function viaImg(f){return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){URL.revokeObjectURL(u);res(im)};im.onerror=function(){URL.revokeObjectURL(u);rej(new Error("decode"))};im.src=u})}
function toBlob(c,type,q){return new Promise(function(res){c.toBlob(res,type,q)})}
async function one(f,o){
 var bm=await loadBitmap(f),w=bm.width,h=bm.height,mx=o.mw;
 var sc=1;if(mx>0&&Math.max(w,h)>mx)sc=mx/Math.max(w,h);
 var cw=Math.max(1,Math.round(w*sc)),ch=Math.max(1,Math.round(h*sc));
 var origType=/png/i.test(f.type)||/\.png$/i.test(f.name)?"image/png":/webp/i.test(f.type)||/\.webp$/i.test(f.name)?"image/webp":"image/jpeg";
 var type=o.fmt==="jpeg"?"image/jpeg":o.fmt==="webp"?"image/webp":origType;
 var c=document.createElement("canvas");c.width=cw;c.height=ch;var cx=c.getContext("2d");
 if(type==="image/jpeg"){cx.fillStyle="#fff";cx.fillRect(0,0,cw,ch)}
 cx.imageSmoothingQuality="high";cx.drawImage(bm,0,0,cw,ch);
 if(bm.close)bm.close();
 var b=await toBlob(c,type,type==="image/png"?undefined:o.q);c.width=c.height=0;
 if(!b)throw new Error("encode");
 var keep=false;
 if(b.size>=f.size&&sc===1&&type===origType){b=f;keep=true}
 var base=f.name.replace(/\.[^.]+$/,"");
 return {name:keep?f.name:base+"-compressed."+extFor(b.type||type),blob:b,before:f.size,after:b.size,keep:keep,dim:cw+"×"+ch,url:URL.createObjectURL(b)};
}
async function run(){
 if(st.busy)return;
 if(!st.files.length){setMsg(function(){return t("pick")});return}
 st.busy=true;$("go").disabled=true;clearResults();
 var o={fmt:$("fmt").value,mw:+$("mw").value,q:(+$("q").value)/100},n=st.files.length,errs=[];
 for(var i=0;i<n;i++){
  (function(k){setMsg(function(){return t("busy")+(k+1)+t("of")+n})})(i);
  await new Promise(function(r){setTimeout(r,0)});
  try{st.results.push(await one(st.files[i],o))}catch(e){errs.push(st.files[i].name)}
 }
 st.busy=false;$("go").disabled=false;
 if(errs.length)setMsg(function(){return t("bad")+errs.join(", ")});else setMsg(null);
 showResults();
}
function showResults(){
 resEl.innerHTML="";var rs=st.results;if(!rs.length){resEl.hidden=true;return}
 resEl.hidden=false;
 var tb=0,ta=0;
 rs.forEach(function(r){
  tb+=r.before;ta+=r.after;
  var d=document.createElement("div");d.className="cfile";
  var nm=document.createElement("div");nm.className="cn";nm.textContent=r.name+" · "+r.dim;
  var sz=document.createElement("div");sz.className="cs";
  var pct=Math.round((1-r.after/r.before)*100);
  sz.textContent=fmt(r.before)+" ← "+fmt(r.after)+(r.keep?" · "+t("same"):" · "+t("saved")+" "+Math.max(0,pct)+"%");
  var a=document.createElement("a");a.className="dl";a.href=r.url;a.download=r.name;a.textContent=t("dl");
  d.appendChild(nm);d.appendChild(sz);d.appendChild(a);resEl.appendChild(d);
 });
 var tp=Math.round((1-ta/tb)*100),tt=document.createElement("p");tt.className="ctag";
 tt.textContent=t("total")+fmt(tb)+" ← "+fmt(ta)+" · "+t("saved")+" "+Math.max(0,tp)+"%";resEl.appendChild(tt);
 if(rs.length>1&&window.JSZip){
  var bt=document.createElement("button");bt.type="button";bt.textContent=t("dlall");
  bt.onclick=async function(){var z=new JSZip(),seen={};rs.forEach(function(r){var nm=r.name;if(seen[nm]){seen[nm]++;nm=nm.replace(/(\.[^.]+)$/,"-"+seen[nm]+"$1")}else seen[nm]=1;z.file(nm,r.blob)});
   var b=await z.generateAsync({type:"blob"});download(b,"docsprout-images.zip")};
  resEl.appendChild(bt);
 }
}
function renderI18n(){
 L=(document.documentElement.lang==="en")?"en":"ar";
 document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=t(e.dataset.i)});
 hintUpdate();renderCount();if(st.msgFn)msgEl.textContent=st.msgFn();showResults();
}
drop.addEventListener("click",function(){fileIn.click()});
drop.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn.click()}});
["dragenter","dragover"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
["dragleave","dragend"].forEach(function(ev){drop.addEventListener(ev,function(){drop.classList.remove("over")})});
drop.addEventListener("drop",function(e){e.preventDefault();drop.classList.remove("over");if(e.dataTransfer&&e.dataTransfer.files.length)addFiles(e.dataTransfer.files)});
fileIn.addEventListener("change",function(){addFiles(fileIn.files);fileIn.value=""});
document.addEventListener("dragover",function(e){e.preventDefault()});
document.addEventListener("drop",function(e){e.preventDefault()});
$("fmt").onchange=function(){hintUpdate();clearResults()};
$("mw").onchange=clearResults;
$("q").oninput=function(){hintUpdate();clearResults()};
$("go").onclick=run;
$("clear").onclick=function(){st.files=[];clearResults();setMsg(null);renderCount()};
new MutationObserver(renderI18n).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
renderI18n();
window.CompressIMG={addFiles:addFiles,run:run,state:function(){return st}};
})();
