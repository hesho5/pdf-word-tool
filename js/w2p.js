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
  try{const f=await load();if(!f){btn.disabled=false;return}
    const canvas=await html2canvas(paper,{scale:2,backgroundColor:"#fff",windowWidth:paper.scrollWidth});
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"a4"});
    const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight();
    const ph=Math.floor(canvas.width*H/W);let y=0;
    while(y<canvas.height){const sl=document.createElement("canvas");sl.width=canvas.width;sl.height=Math.min(ph,canvas.height-y);
      sl.getContext("2d").drawImage(canvas,0,y,canvas.width,sl.height,0,0,canvas.width,sl.height);
      if(y>0)pdf.addPage();pdf.addImage(sl.toDataURL("image/jpeg",0.92),"JPEG",0,0,W,sl.height*W/canvas.width);y+=ph}
    download(pdf.output("blob"),f.name.replace(/\.docx$/i,"")+".pdf");msgEl.textContent=t("done");window.__done=true;
  }catch(e){msgEl.textContent=t("err")+(e.message||e);window.__err=String(e.stack||e)}
  btn.disabled=false};
document.getElementById("print").onclick=async()=>{const f=await load();if(f)window.print()};
