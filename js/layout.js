// Layout-preserving PDF -> DOCX: positioned text frames + images + simple rules
const LD=docx;
const PT=20; // twips per point
function parseColor(a){
  if(!a)return null;
  if(typeof a==="string"&&a[0]==="#")return a.slice(1);
  if(Array.isArray(a)||ArrayBuffer.isView(a)){
    if(a.length===1){const g=Math.round(a[0]*(a[0]<=1?255:1));return [g,g,g].map(v=>v.toString(16).padStart(2,"0")).join("")}
    if(a.length>=3){const mx=Math.max(a[0],a[1],a[2])<=1;return [a[0],a[1],a[2]].map(v=>Math.round(mx?v*255:v).toString(16).padStart(2,"0")).join("")}
  }
  return null;
}
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];

function fontInfo(page,fontName,styles){
  let name="";try{name=page.commonObjs.get(fontName)?.name||""}catch(e){}
  if(!name)name=(styles&&styles[fontName]&&styles[fontName].fontFamily)||"";
  name=name.replace(/^[A-Z]{6}\+/,"");
  const low=name.toLowerCase();
  let family=name.split(/[,\-]/)[0].replace(/(MT|PS)$/,"").replace(/([a-z])([A-Z])/g,"$1 $2").trim();
  if(!family||/^g_d\d|^sans-serif|^serif|^monospace/.test(family.toLowerCase()))family="Arial";
  return {family,bold:/bold|black|heavy|semibold|demi/.test(low),italic:/italic|oblique/.test(low)};
}

async function graphics(page,vp){
  const ol=await page.getOperatorList(),OPS=pdfjsLib.OPS;
  const imgs=[],rects=[];
  let ctm=[1,0,0,1,0,0],stack=[],fill="000000",stroke="000000",lw=1,path=[];
  const flip=(x,y)=>{const p=ap(ctm,x,y);const v=ap(vp.transform,p[0],p[1]);return v}; // vp.transform maps pdf->viewport (flips y)
  for(let i=0;i<ol.fnArray.length;i++){const fn=ol.fnArray[i],a=ol.argsArray[i];
    if(fn===OPS.save)stack.push([ctm,fill,stroke,lw]);
    else if(fn===OPS.restore){const s=stack.pop();if(s){[ctm,fill,stroke,lw]=s}}
    else if(fn===OPS.transform)ctm=mul(ctm,a);
    else if(fn===OPS.setFillRGBColor||fn===OPS.setFillGray){fill=parseColor(a)||fill}
    else if(fn===OPS.setStrokeRGBColor||fn===OPS.setStrokeGray){stroke=parseColor(a)||stroke}
    else if(fn===OPS.setLineWidth)lw=a[0];
    else if(fn===OPS.paintImageXObject||fn===OPS.paintInlineImageXObject||fn===OPS.paintImageMaskXObject){
      imgs.push({id:fn===OPS.paintInlineImageXObject?null:a[0],inline:fn===OPS.paintInlineImageXObject?a[0]:null,mask:fn===OPS.paintImageMaskXObject,ctm:ctm.slice(),color:fill});}
    else if(fn===OPS.constructPath){
      const ops=a[0],co=a[1];let k=0;
      for(const o of ops){
        if(o===OPS.moveTo){path.push({t:"m",x:co[k],y:co[k+1]});k+=2}
        else if(o===OPS.lineTo){path.push({t:"l",x:co[k],y:co[k+1]});k+=2}
        else if(o===OPS.rectangle){path.push({t:"r",x:co[k],y:co[k+1],w:co[k+2],h:co[k+3]});k+=4}
        else if(o===OPS.curveTo){k+=6}else if(o===OPS.curveTo2||o===OPS.curveTo3){k+=4}
      }
    }
    else if(fn===OPS.fill||fn===OPS.eoFill||fn===OPS.fillStroke||fn===OPS.eoFillStroke||fn===OPS.stroke||fn===OPS.closeStroke){
      const doFill=fn!==OPS.stroke&&fn!==OPS.closeStroke,doStroke=fn===OPS.stroke||fn===OPS.closeStroke||fn===OPS.fillStroke||fn===OPS.eoFillStroke;
      for(let j=0;j<path.length;j++){const s=path[j];
        if(s.t==="r"&&doFill){const p1=flip(s.x,s.y),p2=flip(s.x+s.w,s.y+s.h);
          rects.push({x:Math.min(p1[0],p2[0]),y:Math.min(p1[1],p2[1]),w:Math.abs(p2[0]-p1[0]),h:Math.abs(p2[1]-p1[1]),c:fill})}
        else if(s.t==="l"&&doStroke&&path[j-1]&&(path[j-1].t==="m"||path[j-1].t==="l")){
          const p0=flip(path[j-1].x,path[j-1].y),p1=flip(s.x,s.y);const th=Math.max(0.6,lw*Math.hypot(ctm[0],ctm[1]));
          if(Math.abs(p0[1]-p1[1])<0.5)rects.push({x:Math.min(p0[0],p1[0]),y:p0[1]-th/2,w:Math.abs(p1[0]-p0[0]),h:th,c:stroke});
          else if(Math.abs(p0[0]-p1[0])<0.5)rects.push({x:p0[0]-th/2,y:Math.min(p0[1],p1[1]),w:th,h:Math.abs(p1[1]-p0[1]),c:stroke});}
      }
      path=[];}
    else if(fn===OPS.endPath)path=[];
  }
  return {imgs,rects};
}

function toCanvasPng(w,h,drawFn){const c=document.createElement("canvas");c.width=w;c.height=h;drawFn(c.getContext("2d"),c);
  return new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(x=>r(new Uint8Array(x))),"image/png"))}

async function imageRuns(page,vp,imgs){
  const out=[];
  for(const im of imgs){
    try{
      const obj=im.inline||await new Promise((res,rej)=>{try{const o=page.objs.get(im.id);o?res(o):page.objs.get(im.id,res)}catch(e){page.objs.get(im.id,res)}});
      if(!obj||!obj.width)continue;
      let data=obj.data,w=obj.width,h=obj.height;
      const png=await toCanvasPng(w,h,(ctx)=>{
        const id=ctx.createImageData(w,h);
        if(obj.bitmap){ctx.drawImage(obj.bitmap,0,0);return}
        const n=w*h;
        if(data.length===n*4){id.data.set(data);for(let i=0;i<n;i++){if(data[i*4]>244&&data[i*4+1]>244&&data[i*4+2]>244)id.data[i*4+3]=0}}
        else if(data.length===n*3){for(let i=0,j=0;i<n;i++){const r=data[j++],g=data[j++],b=data[j++];id.data[i*4]=r;id.data[i*4+1]=g;id.data[i*4+2]=b;id.data[i*4+3]=(r>244&&g>244&&b>244)?0:255}}
        else{ // 1-bit mask or gray
          const col=parseInt(im.color||"000000",16),r=col>>16&255,g=col>>8&255,b=col&255;
          const rowB=Math.ceil(w/8);
          for(let y=0;y<h;y++)for(let x=0;x<w;x++){const bit=data.length===rowB*h?((data[y*rowB+(x>>3)]>>(7-(x&7)))&1):1;
            const k=(y*w+x)*4;id.data[k]=r;id.data[k+1]=g;id.data[k+2]=b;id.data[k+3]=bit?0:255}}
        ctx.putImageData(id,0,0)});
      // position: unit square through ctm, then to viewport
      const M=mul(vp.transform,im.ctm);
      const x=Math.min(M[4],M[4]+M[0]+M[2]),y=Math.min(M[5],M[5]+M[1]+M[3]);
      const wpt=Math.abs(M[0])+Math.abs(M[2]),hpt=Math.abs(M[1])+Math.abs(M[3]);
      if(wpt<1||hpt<1)continue;
      out.push({png,x,y,w:wpt,h:hpt});
    }catch(e){console.warn("img",e)}
  }
  return out;
}

async function rectRuns(rects,vp){
  const cache={},out=[];
  for(const r of rects){
    if(r.w*r.h>vp.width*vp.height*0.85)continue;
    if(r.c==="ffffff"&&r.w*r.h>0)continue;
    if(r.w<0.3&&r.h<0.3)continue;
    const c=r.c||"000000";
    if(!cache[c])cache[c]=await toCanvasPng(2,2,(ctx)=>{ctx.fillStyle="#"+c;ctx.fillRect(0,0,2,2)});
    out.push({png:cache[c],x:r.x,y:r.y,w:Math.max(r.w,0.6),h:Math.max(r.h,0.6)});
  }
  return out.slice(0,400);
}

function floatRun(o,behind){
  return new LD.ImageRun({data:o.png,transformation:{width:Math.max(1,Math.round(o.w*96/72)),height:Math.max(1,Math.round(o.h*96/72))},
    floating:{horizontalPosition:{relative:LD.HorizontalPositionRelativeFrom.PAGE,offset:Math.round(o.x*12700)},
      verticalPosition:{relative:LD.VerticalPositionRelativeFrom.PAGE,offset:Math.round(o.y*12700)},
      behindDocument:!(Math.min(o.w,o.h)<=3),allowOverlap:true,wrap:{type:LD.TextWrappingType.NONE}}});
}

function sampleColor(img,sc,x,y,w,h){
  try{const X=Math.max(0,Math.floor(x*sc)),Y=Math.max(0,Math.floor(y*sc)),W=Math.max(1,Math.min(img.width-X,Math.ceil(w*sc))),H=Math.max(1,Math.min(img.height-Y,Math.ceil(h*sc)));
    const d=img.ctx.getImageData(X,Y,W,H).data;const cnt={};
    for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)+","+(d[i+1]>>4)+","+(d[i+2]>>4);cnt[k]=(cnt[k]||0)+1}
    let bk=null,bv=0;for(const k in cnt)if(cnt[k]>bv){bv=cnt[k];bk=k}
    const bg=bk.split(",").map(v=>v*16+8);let best=null,bd=-1;
    for(let i=0;i<d.length;i+=4){const dist=Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2]);if(dist>bd){bd=dist;best=[d[i],d[i+1],d[i+2]]}}
    if(bd<90)return null;return best.map(v=>v.toString(16).padStart(2,"0")).join("")}catch(e){return null}
}

async function layoutPage(page){
  const vp=page.getViewport({scale:1}),tc=await page.getTextContent();
  const gr=await graphics(page,vp);
  const SC=2,v2=page.getViewport({scale:SC}),cv=document.createElement("canvas");cv.width=v2.width;cv.height=v2.height;
  await page.render({canvasContext:cv.getContext("2d"),viewport:v2}).promise;
  const shot={ctx:cv.getContext("2d"),width:cv.width,height:cv.height};
  // pieces
  const pcs=[];
  for(const it of tc.items){const s=it.str.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g," ");if(!s.trim()&&!s.length)continue;
    const size=Math.abs(it.transform[3])||it.height||10;if(Math.abs(it.transform[1])>0.01&&Math.abs(it.transform[0])<0.01)continue; // skip rotated
    const f=fontInfo(page,it.fontName,tc.styles);
    pcs.push({s,x:it.transform[4],base:vp.height-it.transform[5],w:it.width,size,f});}
  // rows by baseline
  pcs.sort((a,b)=>a.base-b.base);const rows=[];
  for(const p of pcs){const r=rows.find(r=>Math.abs(r.base-p.base)<Math.max(1.5,p.size*0.25));if(r){r.p.push(p)}else rows.push({base:p.base,p:[p]});}
  const frames=[];
  for(const r of rows){
    r.p.sort((a,b)=>a.x-b.x);
    let seg=[r.p[0]];const segs=[];
    for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],gap=b.x-(a.x+a.w),sz=Math.max(a.size,b.size);
      if(gap>sz*1.6)(segs.push(seg),seg=[b]);else{b.gap=gap;seg.push(b)}}
    segs.push(seg);
    for(const sg of segs){
      const txt0=sg.map(p=>p.s).join("");
      const ar=isAr(txt0);
      const ord=ar?[...sg].reverse():sg; // logical order for RTL
      const runs=[];
      ord.forEach((p,i)=>{let t=p.s;
        if(i>0){const prev=ord[i-1];const g=ar?(prev.x-(p.x+p.w)):(p.x-(prev.x+prev.w));
          if(g>p.size*0.14&&!/\s$/.test(prev.s)&&!/^\s/.test(t))t=" "+t;}
        const last=runs[runs.length-1];
        if(last&&last.f.family===p.f.family&&last.f.bold===p.f.bold&&last.f.italic===p.f.italic&&Math.abs(last.size-p.size)<0.5)last.t+=t;
        else runs.push({t,f:p.f,size:p.size});});
      const text=runs.map(x=>x.t).join("");if(!text.trim())continue;
      const x0=sg[0].x,x1=sg[sg.length-1].x+sg[sg.length-1].w,size=Math.max(...sg.map(p=>p.size));
      frames.push({runs,ar,x0,x1,base:r.base,size,color:sampleColor(shot,SC,x0,r.base-size*0.85,x1-x0,size)});
    }
  }
  return {vp,frames,gr};
}

function buildFrames(frames,vp){
  const out=[];
  for(const f of frames){
    let wpt=(f.x1-f.x0)*1.15+f.size*1.2;
    let left=f.ar?f.x1-wpt+f.size*0.2:f.x0;
    if(left<1)left=1;
    {let lim=1e9;for(const g of frames){if(g===f||g.x0<=f.x0+1)continue;
      const ov=Math.min(f.base+f.size*0.3,g.base+g.size*0.3)-Math.max(f.base-f.size*0.9,g.base-g.size*0.9);
      if(ov>0&&g.x0<lim&&g.x0>f.x0+f.size)lim=g.x0;}
     if(!f.ar&&lim<1e9&&left+wpt>lim-1)wpt=Math.max(Math.min(f.x1-f.x0+f.size*0.3,lim-1-left),f.size*2);}
    if(left+wpt>vp.width-2)wpt=Math.max(f.x1-f.x0+f.size*0.3,vp.width-2-left);
    if(left+wpt>vp.width-2)left=Math.max(1,vp.width-2-wpt);
    const top=f.base-f.size*0.92;
    out.push(new LD.Paragraph({
      frame:{type:"absolute",position:{x:Math.round(left*PT),y:Math.round(top*PT)},width:Math.round(wpt*PT),height:Math.round(f.size*1.25*PT),
        anchor:{horizontal:LD.FrameAnchorType.PAGE,vertical:LD.FrameAnchorType.PAGE},rule:LD.HeightRule.AT_LEAST,wrap:LD.FrameWrap.THROUGH},
      bidirectional:f.ar,spacing:{before:0,after:0,line:Math.round(f.size*1.2*PT),lineRule:LD.LineRuleType.AT_LEAST},
      alignment:f.ar?undefined:LD.AlignmentType.LEFT,
      children:f.runs.map(r=>new LD.TextRun({text:r.t,font:r.f.family,bold:r.f.bold||undefined,italics:r.f.italic||undefined,
        size:Math.max(10,Math.round(r.size*2)),rightToLeft:f.ar,color:f.color||undefined}))}));
    out.push(new LD.Paragraph({spacing:{before:0,after:0,line:20,lineRule:LD.LineRuleType.EXACT},children:[]}));
  }
  return out;
}

async function layoutDocx(pdf,msg){
  const secs=[];
  for(let i=1;i<=pdf.numPages;i++){
    msg(t("page")+" "+i+"/"+pdf.numPages);
    const page=await pdf.getPage(i);
    const L=await layoutPage(page),vp=L.vp;
    if(L.frames.some(f=>f.ar))return null; // Arabic/RTL pages: positioned frames break, use flow mode
    const imgs=await imageRuns(page,vp,L.gr.imgs),rects=await rectRuns(L.gr.rects,vp);
    const back=[...(window.__norect?[]:rects),...(window.__noimg?[]:imgs)].map(o=>floatRun(o));
    const kids=[new LD.Paragraph({spacing:{before:0,after:0,line:20,lineRule:LD.LineRuleType.EXACT},children:back}),...buildFrames(L.frames,vp)];
    secs.push({properties:{page:{size:{width:Math.round(vp.width*PT),height:Math.round(vp.height*PT)},margin:{top:0,bottom:0,left:0,right:0}}},children:kids});
  }
  return new LD.Document({sections:secs});
}
