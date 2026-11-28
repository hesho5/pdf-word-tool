/* صور ← PDF | Images → PDF — 100% inside the browser (jsPDF from lib/) */
(function(){
"use strict";
var S={
ar:{drop:"اسحب الصور هنا، أو اضغط للاختيار",drop2:"JPG · PNG · WebP · GIF — وكمان Ctrl+V للصق صورة",
 size_l:"حجم الصفحة",size_a4:"A4",size_lt:"Letter",size_fit:"بحجم الصورة",
 or_l:"اتجاه الصفحة",or_auto:"تلقائي",or_p:"طولي",or_l2:"عرضي",
 m_l:"الهوامش",m_none:"بدون",m_small:"صغير",m_normal:"عادي",
 q_l:"الجودة",q_norm:"عادية (أصغر)",q_high:"عالية (أوضح)",
 name_l:"اسم الملف:",go:"تحويل إلى PDF (تحميل)",clear:"مسح الكل",
 hint:"الصور مش بتترفع لأي سيرفر، التحويل كله على جهازك. ترتيب المصغرات هو ترتيب الصفحات. صور الآيفون بصيغة HEIC لازم تتحول JPG الأول.",
 nopics:"أضف صور الأول.",busy:"جاري التحويل...",done:"تم! التحميل بدأ —",pages:"صفحة",sz:"حجم الملف:",
 err:"خطأ: ",fail:"تعذر قراءة: ",maxn:"أقصى عدد 100 صورة في المرة.",
 up:"تحريك لأعلى",down:"تحريك لأسفل",rot:"تدوير",del:"حذف",count:"عدد الصور: "},
en:{drop:"Drop your images here, or tap to choose",drop2:"JPG · PNG · WebP · GIF — or paste with Ctrl+V",
 size_l:"Page size",size_a4:"A4",size_lt:"Letter",size_fit:"Fit to image",
 or_l:"Orientation",or_auto:"Auto",or_p:"Portrait",or_l2:"Landscape",
 m_l:"Margins",m_none:"None",m_small:"Small",m_normal:"Normal",
 q_l:"Quality",q_norm:"Normal (smaller)",q_high:"High (sharper)",
 name_l:"File name:",go:"Convert to PDF (download)",clear:"Clear all",
 hint:"Images are never uploaded, everything runs on your device. The thumbnail order is the page order. iPhone HEIC photos must be converted to JPG first.",
 nopics:"Add some images first.",busy:"Converting...",done:"Done! Download started —",pages:"page(s)",sz:"File size:",
 err:"Error: ",fail:"Could not read: ",maxn:"Up to 100 images at a time.",
 up:"Move up",down:"Move down",rot:"Rotate",del:"Remove",count:"Images: "}};
var L="ar",state={items:[],busy:false,seq:0,msgFn:null},dragId=null;
function t(k){var d=S[L]||S.ar;return d[k]!==undefined?d[k]:k}
function $(id){return document.getElementById(id)}
var drop=$("drop"),fileIn=$("f"),listEl=$("list"),msgEl=$("msg");
function msg(x){state.msgFn=null;if(msgEl)msgEl.textContent=x||""}
function setMsg(fn){state.msgFn=fn;if(msgEl)msgEl.textContent=fn?fn():""}
function pagesLabel(n){
  if(L==="en")return n+" "+(n===1?"page":"pages");
  if(n===1)return "صفحة واحدة";
  if(n===2)return "صفحتان";
  if(n>=3&&n<=10)return n+" صفحات";
  return n+" صفحة";
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function fmt(b){return b<1024?b+" B":b<1048576?Math.round(b/1024)+" KB":(b/1048576).toFixed(1)+" MB"}
function isImg(f){return !!f&&(/^image\//.test(f.type||"")||/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name||""))}

function decode(file){
  return new Promise(function(res,rej){
    if(window.createImageBitmap){
      createImageBitmap(file,{imageOrientation:"from-image"}).then(function(b){
        res({src:b,w:b.width,h:b.height,close:function(){try{b.close()}catch(e){}}});
      },function(){fb(file,res,rej)});
    }else fb(file,res,rej);
  });
}
function fb(file,res,rej){
  var url=URL.createObjectURL(file),im=new Image();
  im.onload=function(){res({src:im,w:im.naturalWidth,h:im.naturalHeight,close:function(){URL.revokeObjectURL(url)}})};
  im.onerror=function(){URL.revokeObjectURL(url);rej(new Error("decode"))};
  im.src=url;
}
function draw(img,maxEdge,rot){
  rot=((rot||0)%360+360)%360;
  var swap=(rot%180)!==0,sw=img.w,sh=img.h;
  var sc=Math.min(1,maxEdge/Math.max(sw,sh));
  var dw=Math.max(1,Math.round(sw*sc)),dh=Math.max(1,Math.round(sh*sc));
  var cw=swap?dh:dw,ch=swap?dw:dh;
  var c=document.createElement("canvas");c.width=cw;c.height=ch;
  var x=c.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,cw,ch);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  x.translate(cw/2,ch/2);x.rotate(rot*Math.PI/180);
  x.drawImage(img.src,-dw/2,-dh/2,dw,dh);
  return c;
}
function thumbFrom(dataUrl,rot){
  return new Promise(function(res){
    var im=new Image();
    im.onload=function(){
      rot=((rot||0)%360+360)%360;
      var swap=(rot%180)!==0;
      var c=document.createElement("canvas");
      c.width=swap?im.height:im.width;c.height=swap?im.width:im.height;
      var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
      x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);
      x.drawImage(im,-im.width/2,-im.height/2);
      res(c.toDataURL("image/jpeg",0.72));
    };
    im.onerror=function(){res(dataUrl)};
    im.src=dataUrl;
  });
}
function indexOfId(id){for(var i=0;i<state.items.length;i++)if(state.items[i].id===id)return i;return -1}
function move(it,d){
  var i=indexOfId(it.id),j=i+d;
  if(i<0||j<0||j>=state.items.length)return;
  var m=state.items.splice(i,1)[0];state.items.splice(j,0,m);renderList();
}
function remove(it){var i=indexOfId(it.id);if(i>=0){state.items.splice(i,1);renderList()}}
function rotate(it){
  it.rot=(it.rot+90)%360;
  thumbFrom(it.thumb0,it.rot).then(function(u){it.thumb=u;renderList()});
}
function mkBtn(txt,label,fn,cls){
  var b=document.createElement("button");b.type="button";b.textContent=txt;
  b.title=label;b.setAttribute("aria-label",label);b.className="mini"+(cls?" "+cls:"");
  b.onclick=function(e){e.stopPropagation();fn()};return b;
}
function renderList(){
  if(!listEl)return;
  listEl.innerHTML="";
  state.items.forEach(function(it,idx){
    var d=document.createElement("div");d.className="thumb";d.draggable=true;
    var n=document.createElement("span");n.className="n";n.textContent=idx+1;
    var im=document.createElement("img");im.src=it.thumb;im.alt=it.name;
    var tl=document.createElement("div");tl.className="tools";
    tl.appendChild(mkBtn("↑",t("up"),function(){move(it,-1)}));
    tl.appendChild(mkBtn("↓",t("down"),function(){move(it,1)}));
    tl.appendChild(mkBtn("⟲",t("rot"),function(){rotate(it)}));
    tl.appendChild(mkBtn("✕",t("del"),function(){remove(it)},"del"));
    d.appendChild(n);d.appendChild(im);d.appendChild(tl);
    d.addEventListener("dragstart",function(e){dragId=it.id;e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",String(it.id))}catch(_){}});
    d.addEventListener("dragend",function(){dragId=null});
    d.addEventListener("dragover",function(e){e.preventDefault();d.classList.add("over")});
    d.addEventListener("dragleave",function(){d.classList.remove("over")});
    d.addEventListener("drop",function(e){
      e.preventDefault();d.classList.remove("over");
      if(dragId==null)return;
      var a=indexOfId(dragId),b=indexOfId(it.id);
      dragId=null;
      if(a<0||b<0||a===b)return;
      var m=state.items.splice(a,1)[0];state.items.splice(b,0,m);renderList();
    });
    listEl.appendChild(d);
  });
  var cnt=$("cnt");if(cnt)cnt.textContent=state.items.length?t("count")+state.items.length:"";
  var go=$("go");if(go)go.disabled=state.busy||!state.items.length;
  var cl=$("clear");if(cl)cl.style.display=state.items.length?"":"none";
}
async function addFiles(files){
  var arr=[].slice.call(files||[]),bad=[],added=0;
  for(var i=0;i<arr.length;i++){
    if(state.items.length>=100){setMsg(function(){return t("maxn")});break}
    var f=arr[i];
    if(!isImg(f)){bad.push(f.name||"?");continue}
    try{
      var img=await decode(f);
      var th=draw(img,320,0).toDataURL("image/jpeg",0.72);
      var w=img.w,h=img.h;
      img.close&&img.close();
      state.items.push({id:++state.seq,file:f,name:f.name||("image-"+(state.seq+1)),w:w,h:h,rot:0,thumb0:th,thumb:th});
      added++;
    }catch(e){bad.push(f.name||"?")}
  }
  renderList();
  if(bad.length)setMsg(function(){return t("fail")+bad.slice(0,3).join("، ")+(bad.length>3?" …":"")});
  else if(added)msg("");
}
async function build(){
  if(state.busy)return;
  if(!state.items.length){setMsg(function(){return t("nopics")});return}
  var JS=window.jspdf&&window.jspdf.jsPDF;
  if(!JS){msg(t("err")+"jsPDF");return}
  state.busy=true;
  var btn=$("go");if(btn)btn.disabled=true;
  var size=$("size").value,orient=$("orient").value,marg=$("margin").value,qual=$("quality").value;
  var maxEdge=qual==="high"?2800:1800,jq=qual==="high"?0.92:0.8;
  var M={none:0,small:18,normal:36}[marg]||0;
  var doc=null,pages=0,failed=[];
  try{
    for(var i=0;i<state.items.length;i++){
      var it=state.items[i];
      msg(t("busy")+" "+(i+1)+"/"+state.items.length);
      await sleep(16);
      var img=null;
      try{
        img=await decode(it.file);
        var cv=draw(img,maxEdge,it.rot);
        var data=cv.toDataURL("image/jpeg",jq);
        var cw=cv.width,ch=cv.height;
        var pw,ph,o;
        if(size==="fit"){pw=cw*0.75;ph=ch*0.75;o=pw>ph?"l":"p"}
        else{
          var base=size==="letter"?[612,792]:[595.28,841.89];
          var land=(orient==="l")||(orient==="auto"&&cw>ch);
          pw=land?base[1]:base[0];ph=land?base[0]:base[1];o=land?"l":"p";
        }
        if(!doc){doc=new JS({unit:"pt",format:[pw,ph],orientation:o,compress:true})}
        else doc.addPage([pw,ph],o);
        pages++;
        if(size==="fit")doc.addImage(data,"JPEG",0,0,pw,ph,undefined,"FAST");
        else{
          var aw=pw-2*M,ah=ph-2*M,s=Math.min(aw/cw,ah/ch);
          var dw=cw*s,dh=ch*s;
          doc.addImage(data,"JPEG",(pw-dw)/2,(ph-dh)/2,dw,dh,undefined,"FAST");
        }
        cv.width=cv.height=0;
      }catch(e){failed.push(it.name)}
      finally{if(img&&img.close)img.close()}
    }
    if(!doc)throw new Error(t("nopics"));
    var nm=String($("name").value||"").replace(/[\\/:*?"<>|]+/g," ").trim()||"images";
    if(!/\.pdf$/i.test(nm))nm+=".pdf";
    try{doc.setProperties({title:nm,creator:"hesho5.github.io"})}catch(_){}
    var blob=doc.output("blob");
    download(blob,nm);
    setMsg(function(){return t("done")+" "+pagesLabel(pages)+" · "+t("sz")+" "+fmt(blob.size)+(failed.length?" · "+t("fail")+failed.slice(0,3).join("، "):"")});
  }catch(e){msg(t("err")+((e&&e.message)||e))}
  state.busy=false;renderList();
}
function renderI18n(){
  L=(document.documentElement.lang==="en")?"en":"ar";
  document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=t(e.dataset.i)});
  if(state.msgFn&&msgEl)msgEl.textContent=state.msgFn();
  renderList();
}
/* events */
if(drop){
  drop.addEventListener("click",function(){fileIn&&fileIn.click()});
  drop.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fileIn&&fileIn.click()}});
  ["dragenter","dragover"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
  ["dragleave","dragend"].forEach(function(ev){drop.addEventListener(ev,function(){drop.classList.remove("over")})});
  drop.addEventListener("drop",function(e){
    e.preventDefault();drop.classList.remove("over");
    var dt=e.dataTransfer;
    if(dt&&dt.files&&dt.files.length)addFiles(dt.files);
  });
}
if(fileIn)fileIn.addEventListener("change",function(){addFiles(fileIn.files);fileIn.value=""});
document.addEventListener("paste",function(e){
  var fs=e.clipboardData&&e.clipboardData.files;
  if(fs&&fs.length){var imgs=[].slice.call(fs).filter(isImg);if(imgs.length){e.preventDefault();addFiles(imgs)}}
});
document.addEventListener("dragover",function(e){e.preventDefault()});
document.addEventListener("drop",function(e){e.preventDefault()});
var go=$("go");if(go)go.onclick=build;
var cl=$("clear");if(cl)cl.onclick=function(){state.items=[];msg("");renderList()};
new MutationObserver(renderI18n).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
renderI18n();
window.I2P={addFiles:addFiles,build:build,items:function(){return state.items.slice()}};
})();
