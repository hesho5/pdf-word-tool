pdfjsLib.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js";
const D=docx, MAXOCR=20;
const isAr=s=>{const l=[...s].filter(c=>/\p{L}/u.test(c));return l.length>0&&l.filter(c=>/[\u0600-\u06FF]/.test(c)).length/l.length>0.4};
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:12};

function groupLines(words){ // words: {x,y,w,h,s} y = top
  words.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2));
  const lines=[];
  for(const w of words){const cy=w.y+w.h/2;
    const ln=lines.find(l=>Math.abs(l.cy-cy)<Math.max(l.h,w.h)*0.6);
    if(ln){ln.w.push(w);ln.cy=(ln.cy+cy)/2;ln.h=Math.max(ln.h,w.h)}else lines.push({cy,h:w.h,w:[w]});}
  lines.sort((a,b)=>a.cy-b.cy);
  for(const l of lines){
    const ar=isAr(l.w.map(w=>w.s).join(" "));
    l.ar=ar; l.w.sort((a,b)=>ar?b.x-a.x:a.x-b.x);
    const cells=[];let cur=[l.w[0]];
    for(let i=1;i<l.w.length;i++){const a=l.w[i-1],b=l.w[i];
      const gap=ar?(a.x-(b.x+b.w)):(b.x-(a.x+a.w));
      if(gap>l.h*2.5){cells.push(cur);cur=[b]}else cur.push(b)}
    cells.push(cur);
    l.cells=cells.map(c=>c.map(w=>w.s).join(" "));
    l.left=Math.min(...l.w.map(w=>w.x));l.right=Math.max(...l.w.map(w=>w.x+w.w));
  }
  return lines;
}

function pageToBlocks(lines,pageW){
  const out=[];const body=med(lines.map(l=>l.h));let i=0;
  const maxR=Math.max(...lines.map(l=>l.right),1), minL=Math.min(...lines.map(l=>l.left),0);
  while(i<lines.length){
    const l=lines[i];
    if(l.cells.length>=2){let j=i;const rows=[];
      while(j<lines.length&&lines[j].cells.length>=2){rows.push(lines[j]);j++}
      if(rows.length>=2){out.push({type:"table",rows});i=j;continue}}
    // paragraph, merge following wrapped lines
    let txt=l.cells.join(" "),last=l;i++;
    while(i<lines.length&&lines[i].cells.length===1&&lines[i].ar===l.ar&&
          lines[i].cy-last.cy<last.h*1.7&&Math.abs(lines[i].h-l.h)<l.h*0.25&&
          (last.right-last.left)>(maxR-minL)*0.7){
      txt+=" "+lines[i].cells[0];last=lines[i];i++}
    out.push({type:"p",text:txt,ar:l.ar,h:l.h,big:l.h>body*1.25});
  }
  return out;
}

function toDocx(pages){
  const secs=pages.map(pg=>{
    const kids=[];
    for(const b of pageToBlocks(groupLines(pg.words),pg.w)){
      if(b.type==="p"){
        const size=Math.max(16,Math.min(72,Math.round(b.h*2*0.95)));
        kids.push(new D.Paragraph({bidirectional:b.ar,spacing:{after:120},
          children:[new D.TextRun({text:b.text,rightToLeft:b.ar,size,bold:b.big})]}));
      }else{
        const ar=b.rows.some(r=>r.ar),nc=Math.max(...b.rows.map(r=>r.cells.length));b.rows.forEach(r=>{while(r.cells.length<nc)r.cells.push("")});
        kids.push(new D.Table({visuallyRightToLeft:ar,width:{size:100,type:D.WidthType.PERCENTAGE},
          rows:b.rows.map(r=>new D.TableRow({children:r.cells.map(c=>new D.TableCell({
            children:[new D.Paragraph({bidirectional:r.ar,children:[new D.TextRun({text:c,rightToLeft:r.ar,size:Math.round(r.h*2*0.95)})]})]}))}))}));
        kids.push(new D.Paragraph({children:[]}));
      }
    }
    if(!kids.length)kids.push(new D.Paragraph({children:[]}));
    return {properties:{page:{size:{width:Math.round(pg.w*20),height:Math.round(pg.h*20)},margin:{top:720,bottom:720,left:720,right:720}}},children:kids};
  });
  return new D.Document({sections:secs});
}

async function pdfWords(page){
  const vp=page.getViewport({scale:1});const tc=await page.getTextContent();
  const words=[];
  for(const it of tc.items){const s=it.str.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g," ").trim();if(!s)continue;
    const h=Math.abs(it.transform[3])||it.height||10;
    words.push({s,x:it.transform[4],y:vp.height-it.transform[5]-h,w:it.width,h});}
  return {words,w:vp.width,h:vp.height};
}

let ocrWorker=null;
async function ocrPage(page,idx,total,msg){
  const vp=page.getViewport({scale:1}),SC=2.5,v2=page.getViewport({scale:SC});
  const cv=document.createElement("canvas");cv.width=v2.width;cv.height=v2.height;
  await page.render({canvasContext:cv.getContext("2d"),viewport:v2}).promise;
  if(!ocrWorker){msg(t("ocrload"));
    ocrWorker=await Tesseract.createWorker(["ara","eng"],1,{workerPath:"lib/worker.min.js",corePath:"lib/",langPath:"tessdata",gzip:false});
    await ocrWorker.setParameters({tessedit_pageseg_mode:"4",preserve_interword_spaces:"1"});}
  msg(t("ocr")+(idx+1)+"/"+total);
  const {data}=await ocrWorker.recognize(cv);
  const words=(data.words||[]).filter(w=>w.text.trim()&&w.confidence>30).map(w=>({s:w.text.trim(),x:w.bbox.x0/SC,y:w.bbox.y0/SC,w:(w.bbox.x1-w.bbox.x0)/SC,h:(w.bbox.y1-w.bbox.y0)/SC}));
  return {words,w:vp.width,h:vp.height};
}

async function convert(file,msg){
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  const pages=[];let chars=0;
  for(let i=1;i<=Math.min(pdf.numPages,3);i++){const tc=await (await pdf.getPage(i)).getTextContent();chars+=tc.items.map(x=>x.str).join("").trim().length}
  const scanned=chars<30;
  const mode=(document.getElementById("mode")||{}).value||"layout";
  if(!scanned&&mode==="layout"){const doc=await layoutDocx(pdf,msg);if(doc)return D.Packer.toBlob(doc)}
  if(scanned){let n=document.getElementById("scannote");if(!n){n=document.createElement("div");n.id="scannote";n.style.cssText="margin-top:10px;font-size:13px;color:#b45309;background:#fff7ed;border-radius:8px;padding:8px";document.getElementById("msg").after(n)}n.textContent=t("scan_note")}
  if(scanned&&pdf.numPages>MAXOCR)throw new Error(L=="ar"?"الملف الممسوح محدود بـ"+MAXOCR+" صفحة":"Scanned PDFs are limited to "+MAXOCR+" pages");
  for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i);
    msg(t("page")+" "+i+"/"+pdf.numPages);
    pages.push(scanned?await ocrPage(p,i-1,pdf.numPages,msg):await pdfWords(p));}
  if(ocrWorker){await ocrWorker.terminate();ocrWorker=null}
  return D.Packer.toBlob(toDocx(pages));
}

const msgEl=document.getElementById("msg"),go=document.getElementById("go");
go.onclick=async()=>{const f=document.getElementById("f").files[0];if(!f)return;
  if(f.size>30e6){msgEl.textContent=t("big");return}
  go.disabled=true;msgEl.textContent=t("busy");
  try{const blob=await convert(f,m=>msgEl.textContent=m);
    download(blob,f.name.replace(/\.pdf$/i,"")+".docx");msgEl.textContent=t("done");window.__done=true;}
  catch(e){msgEl.textContent=t("err")+(e.message||e);window.__err=String(e.stack||e)}
  go.disabled=false;};
