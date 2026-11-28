const msgEl=document.getElementById("msg"),paper=document.getElementById("paper");
async function load(){
  const f=document.getElementById("f").files[0];if(!f)return null;
  if(!/\.docx$/i.test(f.name)){msgEl.textContent=t("only_docx");return null}
  if(f.size>30e6){msgEl.textContent=t("big");return null}
  const r=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});
  paper.innerHTML=r.value;
  // direction per block from its own text
  paper.querySelectorAll("p,h1,h2,h3,h4,h5,h6,li,td,th").forEach(e=>{
    const l=[...e.textContent].filter(c=>/\p{L}/u.test(c));
    if(l.length&&l.filter(c=>/[\u0600-\u06FF]/.test(c)).length/l.length>0.4){e.dir="rtl";e.style.textAlign="right"}else{e.dir="ltr";e.style.textAlign="left"}});
  const ar=paper.textContent.match(/[\u0600-\u06FF]/);
  paper.dir=ar?"rtl":"ltr";
  if(document.fonts)await document.fonts.ready;
  return f;
}
document.getElementById("go").onclick=async()=>{
  const btn=document.getElementById("go");btn.disabled=true;msgEl.textContent=t("busy");
  try{const f=document.getElementById("f").files[0];
    if(!f){btn.disabled=false;return}
    if(!/\.docx$/i.test(f.name)){msgEl.textContent=t("only_docx");btn.disabled=false;return}
    if(f.size>30e6){msgEl.textContent=t("big");btn.disabled=false;return}
    let done=false;
    try{done=await richPdf(f)}catch(e){console.warn("rich failed",e)}
    if(!done)await simplePdf(f);
    msgEl.textContent=t("done");window.__done=true;
  }catch(e){msgEl.textContent=t("err")+(e.message||e);window.__err=String(e.stack||e)}
  btn.disabled=false};
async function richPdf(f){
  if(!window.docx||!window.JSZip)return false;
  const host=document.createElement("div");host.style.cssText="position:fixed;left:-20000px;top:0;background:#888";document.body.appendChild(host);
  try{
    await docx.renderAsync(await f.arrayBuffer(),host,null,{className:"dx",inWrapper:false,ignoreWidth:false,ignoreHeight:false,breakPages:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,useBase64URL:true});
    if(document.fonts)await document.fonts.ready;
    const pages=[...host.querySelectorAll("section.dx")];
    if(!pages.length)return false;
    host.querySelectorAll("style").forEach(st=>{st.textContent=st.textContent.replace(/\\f0b7/gi,"\\2022").replace(/\\f0a7/gi,"\\25AA").replace(/\\f0d8/gi,"\\27A2").replace(/\uF0B7/g,"\u2022").replace(/\uF0A7/g,"\u25AA").replace(/font-family:\s*"?(Symbol|Wingdings)"?/gi,"font-family:inherit")});
    const {jsPDF}=window.jspdf;let pdf=null;const SC=2;
    const add=(w,h)=>{const pw=w*0.75,ph=h*0.75;if(!pdf)pdf=new jsPDF({unit:"pt",format:[pw,ph],orientation:pw>ph?"l":"p"});else pdf.addPage([pw,ph],pw>ph?"l":"p");return [pw,ph]};
    for(let i=0;i<pages.length;i++){
      const pg=pages[i];const cs=getComputedStyle(pg);const w=pg.offsetWidth,h=pg.offsetHeight;if(!w||!h)continue;
      const pageH=Math.min(h,parseFloat(cs.minHeight)||h);
      const pt=parseFloat(cs.paddingTop)||0,pb=parseFloat(cs.paddingBottom)||0;
      const cv=await html2canvas(pg,{scale:SC,backgroundColor:"#fff",width:w,height:h,windowWidth:w+40});
      if(h<=pageH*1.02){const [pw,ph]=add(w,h);pdf.addImage(cv.toDataURL("image/jpeg",0.93),"JPEG",0,0,pw,ph);continue}
      // content taller than one page: cut into pages, preferring blank rows
      const ch=pageH-pt-pb,ctx=cv.getContext("2d");
      const blank=y=>{const d=ctx.getImageData(0,y,cv.width,1).data;for(let k=0;k<d.length;k+=16)if(d[k]<235||d[k+1]<235||d[k+2]<235)return false;return true};
      let y=0,first=true;
      while(y<cv.height){
        const top=first?0:y,avail=Math.round((first?pt+ch:ch)*SC);
        let end=Math.min(cv.height,top+avail);
        if(end<cv.height){for(let k=end;k>end-40*SC&&k>top+10;k--)if(blank(k)){end=k;break}}
        const sl=document.createElement("canvas");sl.width=cv.width;sl.height=Math.round(pageH*SC);
        const sx=sl.getContext("2d");sx.fillStyle="#fff";sx.fillRect(0,0,sl.width,sl.height);
        sx.drawImage(cv,0,top,cv.width,end-top,0,first?0:Math.round(pt*SC),cv.width,end-top);
        const [pw,ph]=add(w,pageH);pdf.addImage(sl.toDataURL("image/jpeg",0.93),"JPEG",0,0,pw,ph);
        y=end;first=false;
      }
    }
    if(!pdf)return false;
    download(pdf.output("blob"),f.name.replace(/\.docx$/i,"")+".pdf");return true;
  }finally{host.remove()}
}
async function simplePdf(f){
    await load();
    const canvas=await html2canvas(paper,{scale:2,backgroundColor:"#fff",windowWidth:paper.scrollWidth});
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"a4"});
    const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight();
    const ph=Math.floor(canvas.width*H/W);let y=0;
    while(y<canvas.height){const sl=document.createElement("canvas");sl.width=canvas.width;sl.height=Math.min(ph,canvas.height-y);
      sl.getContext("2d").drawImage(canvas,0,y,canvas.width,sl.height,0,0,canvas.width,sl.height);
      if(y>0)pdf.addPage();pdf.addImage(sl.toDataURL("image/jpeg",0.92),"JPEG",0,0,W,sl.height*W/canvas.width);y+=ph}
    download(pdf.output("blob"),f.name.replace(/\.docx$/i,"")+".pdf");
}
document.getElementById("print").onclick=async()=>{const f=await load();if(f)window.print()};
