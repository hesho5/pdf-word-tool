const T={
ar:{mode_l:"الوضع:",mode_layout:"الحفاظ على التصميم (أنسب للسيرة الذاتية والنماذج)",mode_flow:"نص متدفق (أنسب للمقالات)",title:"Docsprout",sub_home:"اختر نوع التحويل",sub_p2w:"تحويل PDF إلى Word",sub_w2p:"تحويل Word إلى PDF",
 h_p2w:"PDF ← Word",sub_i2p:"تحويل الصور إلى PDF",h_i2p:"صور ← PDF",d_i2p:"حوّل صور JPG/PNG إلى ملف PDF واحد، مع ترتيب الصفحات وتدويرها",sub_merge:"دمج ملفات PDF",h_merge:"دمج PDF",d_merge:"اجمع أكثر من ملف PDF في ملف واحد بالترتيب اللي تختاره",sub_split:"تقسيم واستخراج صفحات PDF",sub_cpdf:"ضغط وتصغير حجم PDF",h_cpdf:"ضغط PDF",d_cpdf:"صغّر حجم ملف PDF مع عرض الحجم قبل وبعد",sub_cimg:"ضغط وتصغير الصور",h_cimg:"ضغط الصور",d_cimg:"قلل حجم صور JPG/PNG/WebP وغيّر أبعادها وصيغتها",h_split:"تقسيم PDF",d_split:"استخرج صفحات محددة في ملف جديد أو قسّم كل صفحة لملف",h_cv:"منشئ السيرة الذاتية",d_cv:"اصنع سيرتك الذاتية بقوالب جاهزة ومعاينة مباشرة وتصدير PDF/Word. بياناتك تبقى في متصفحك فقط",scan_note:"الملف عبارة عن صور (ممسوح). سيتم استخراج النص فقط بالـ OCR، وقد لا يُحفظ التنسيق والجداول. للحصول على أفضل نتيجة استخدم ملف PDF أصلي به نص.",h_w2p:"Word ← PDF",d_p2w:"حوّل ملف PDF إلى مستند Word قابل للتعديل (يدعم الممسوح ضوئيا بالـOCR)",
 d_w2p:"حوّل ملف Word (docx) إلى PDF",b_p2w:"حوّل إلى Word",b_w2p:"حوّل إلى PDF (تحميل)",b_print:"حفظ كـPDF نصي (الأدق)",back:"→ الرئيسية",u_drop:"اسحب الملف هنا، أو اضغط للاختيار",u_pdf:"ملف PDF فقط",u_docx:"ملف Word (docx) فقط",u_none:"لم يتم اختيار ملف",u_note:"الملف مش بيترفع لأي سيرفر، كل التحويل بيتم على جهازك.",home_btn:"🏠 الرئيسية",
 busy:"جاري التحويل...",done:"تم! بدأ التحميل.",err:"خطأ: ",other:"English",ocr:"ملف ممسوح ضوئيا: جاري قراءة الصفحة ",ocrload:"تحميل محرك القراءة (أول مرة يأخذ وقت)...",
 page:"صفحة",only_docx:"ملفات docx فقط",big:"الملف أكبر من 30 ميجا",
 hint_w2p:"الزر الأدق: «حفظ كـPDF نصي» يفتح نافذة الطباعة، اختر منها «Save as PDF».",
 foot:"التحويل بيتم بالكامل داخل جهازك، الملفات ما بتترفعش لأي سيرفر. الجداول والتصميمات المعقدة ممكن تحتاج تعديل يدوي. الأرقام في الملفات الممسوحة ضوئيا قد تحتاج مراجعة."},
en:{mode_l:"Mode:",mode_layout:"Keep layout (best for CVs and forms)",mode_flow:"Flowing text (best for articles)",title:"Docsprout",sub_home:"Choose a conversion",sub_p2w:"Convert PDF to Word",sub_w2p:"Convert Word to PDF",
 h_p2w:"PDF → Word",sub_i2p:"Convert images to PDF",h_i2p:"Images → PDF",d_i2p:"Turn JPG/PNG images into one PDF, in the order you choose",sub_merge:"Merge PDF files",h_merge:"Merge PDF",d_merge:"Join several PDF files into one, in the order you pick",sub_split:"Split and extract PDF pages",sub_cpdf:"Compress and shrink PDF size",h_cpdf:"Compress PDF",d_cpdf:"Make a PDF smaller and see the size before and after",sub_cimg:"Compress and resize images",h_cimg:"Compress Images",d_cimg:"Shrink JPG/PNG/WebP images, resize them and change the format",h_split:"Split PDF",d_split:"Extract chosen pages into a new file, or split every page into its own file",scan_note:"This PDF is image-only (scanned). Only the text can be extracted with OCR; layout, tables and heading bars may not be kept. For best results use an original PDF that has real text.",h_cv:"CV Builder",d_cv:"Build a CV with ready templates, live preview and PDF/Word export. Data stays in your browser",h_w2p:"Word → PDF",d_p2w:"Turn a PDF into an editable Word document (scanned PDFs supported via OCR)",
 d_w2p:"Turn a Word file (docx) into a PDF",b_p2w:"Convert to Word",b_w2p:"Convert to PDF (download)",b_print:"Save as text PDF (best quality)",back:"← Home",u_drop:"Drop your file here, or tap to choose",u_pdf:"PDF file only",u_docx:"Word (docx) file only",u_none:"No file chosen",u_note:"Your file is never uploaded, conversion happens on your device.",home_btn:"🏠 Home",
 busy:"Converting...",done:"Done! Download started.",err:"Error: ",other:"العربية",ocr:"Scanned file: reading page ",ocrload:"Loading OCR engine (slow the first time)...",
 page:"page",only_docx:"docx files only",big:"File is larger than 30 MB",
 hint_w2p:"Best quality: \"Save as text PDF\" opens the print window, choose \"Save as PDF\".",
 foot:"Conversion runs entirely on your device. Files are never uploaded to any server. Complex tables and layouts may need manual cleanup. Numbers in scanned files may need checking."}};
let L=new URLSearchParams(location.search).get("lang")||localStorage.lang||"ar";if(!T[L])L="ar";
function t(k){return T[L][k]||k}
const THEMES=[["light","#f4f5fb","Light","فاتح"],["dark","#1b1c2a","Dark","داكن"],["blue","#0369a1","Blue","أزرق"],["green","#15803d","Green","أخضر"],["sepia","#b45309","Sepia","بني دافئ"]];
function themeUI(){let b=document.getElementById("thm");if(!b){b=document.createElement("button");b.id="thm";b.type="button";
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.6 0-1-.9-1.4-.9-2.4 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>';
 const p=document.createElement("div");p.id="thmp";
 THEMES.forEach(x=>{const s=document.createElement("button");s.type="button";s.dataset.th=x[0];s.style.setProperty("--sw",x[1]);s.onclick=()=>{setTheme(x[0]);p.classList.remove("open")};p.appendChild(s)});
 b.onclick=e=>{e.stopPropagation();p.classList.toggle("open")};document.addEventListener("click",e=>{if(!p.contains(e.target))p.classList.remove("open")});
 document.body.appendChild(b);document.body.appendChild(p)}
 const cur=localStorage.theme||"light";document.querySelectorAll("#thmp button").forEach((s,i)=>{s.classList.toggle("on",s.dataset.th==cur);const x=THEMES[i];s.title=L=="ar"?x[3]:x[2];s.setAttribute("aria-label",s.title)});
 b.setAttribute("aria-label",L=="ar"?"لون الصفحة":"Page color");b.title=b.getAttribute("aria-label")}
function setTheme(n){localStorage.theme=n;document.documentElement.setAttribute("data-theme",n);themeUI()}
const NAVS=[["index.html","●","الرئيسية","Home"],["cv-builder.html","●","منشئ السيرة الذاتية","CV Builder"],["pdf-to-word.html","●","PDF إلى Word","PDF to Word"],["word-to-pdf.html","●","Word إلى PDF","Word to PDF"],["images-to-pdf.html","●","صور إلى PDF","Images to PDF"],["merge-pdf.html","●","دمج PDF","Merge PDF"],["split-pdf.html","●","تقسيم PDF","Split PDF"],["compress-pdf.html","●","ضغط PDF","Compress PDF"],["compress-images.html","●","ضغط الصور","Compress Images"]];
function navUI(){let m=document.getElementById("navp");if(!m){m=document.createElement("nav");m.id="navp";document.body.appendChild(m);
 document.addEventListener("click",e=>{if(!m.contains(e.target))m.classList.remove("open")})}
 const cur=location.pathname.split("/").pop()||"index.html";m.innerHTML="";
 NAVS.forEach(x=>{const l=document.createElement("a");l.href="./"+x[0];if(x[0]==cur)l.className="cur";l.innerHTML='<span aria-hidden="true">'+x[1]+'</span><b></b>';l.querySelector("b").textContent=L=="ar"?x[2]:x[3];m.appendChild(l)})}
function homeBtn(){let a=document.querySelector("a.homebtn.fx");
 if(!a){const o=document.querySelector("header a.homebtn");if(!o)return;o.remove();
  a=document.createElement("a");a.className="homebtn fx";a.href="./index.html";a.setAttribute("role","button");a.onclick=e=>{e.preventDefault();e.stopPropagation();const m=document.getElementById("navp");if(m){const t=document.getElementById("thmp");if(t)t.classList.remove("open");m.classList.toggle("open")}};
  a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/></svg><span class="hl"></span>';
  document.body.appendChild(a);navUI()}
 a.setAttribute("aria-label",L=="ar"?"القائمة":"Menu");a.title=a.getAttribute("aria-label");a.querySelector(".hl").textContent=a.title}
function apply(){localStorage.lang=L;document.documentElement.lang=L;document.documentElement.dir=L=="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-t]").forEach(e=>e.textContent=T[L][e.dataset.t]||"");
 document.getElementById("lang").textContent=T[L].other;homeBtn();themeUI();if(document.getElementById("navp"))navUI()}
document.getElementById("lang").onclick=()=>{L=L=="ar"?"en":"ar";apply()};apply();
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
