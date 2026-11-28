const T={
ar:{title:"محول الملفات المجاني",sub_home:"اختر نوع التحويل",sub_p2w:"تحويل PDF إلى Word",sub_w2p:"تحويل Word إلى PDF",
 h_p2w:"PDF ← Word",h_w2p:"Word ← PDF",d_p2w:"حوّل ملف PDF إلى مستند Word قابل للتعديل (يدعم الممسوح ضوئيا بالـOCR)",
 d_w2p:"حوّل ملف Word (docx) إلى PDF",b_p2w:"حوّل إلى Word",b_w2p:"حوّل إلى PDF (تحميل)",b_print:"حفظ كـPDF نصي (الأدق)",back:"→ الرئيسية",
 busy:"جاري التحويل...",done:"تم! بدأ التحميل.",err:"خطأ: ",other:"English",ocr:"ملف ممسوح ضوئيا: جاري قراءة الصفحة ",ocrload:"تحميل محرك القراءة (أول مرة يأخذ وقت)...",
 page:"صفحة",only_docx:"ملفات docx فقط",big:"الملف أكبر من 30 ميجا",
 hint_w2p:"الزر الأدق: «حفظ كـPDF نصي» يفتح نافذة الطباعة، اختر منها «Save as PDF».",
 foot:"التحويل بيتم بالكامل داخل جهازك، الملفات ما بتترفعش لأي سيرفر. الجداول والتصميمات المعقدة ممكن تحتاج تعديل يدوي. الأرقام في الملفات الممسوحة ضوئيا قد تحتاج مراجعة."},
en:{title:"Free File Converter",sub_home:"Choose a conversion",sub_p2w:"Convert PDF to Word",sub_w2p:"Convert Word to PDF",
 h_p2w:"PDF → Word",h_w2p:"Word → PDF",d_p2w:"Turn a PDF into an editable Word document (scanned PDFs supported via OCR)",
 d_w2p:"Turn a Word file (docx) into a PDF",b_p2w:"Convert to Word",b_w2p:"Convert to PDF (download)",b_print:"Save as text PDF (best quality)",back:"← Home",
 busy:"Converting...",done:"Done! Download started.",err:"Error: ",other:"العربية",ocr:"Scanned file: reading page ",ocrload:"Loading OCR engine (slow the first time)...",
 page:"page",only_docx:"docx files only",big:"File is larger than 30 MB",
 hint_w2p:"Best quality: \"Save as text PDF\" opens the print window, choose \"Save as PDF\".",
 foot:"Conversion runs entirely on your device. Files are never uploaded to any server. Complex tables and layouts may need manual cleanup. Numbers in scanned files may need checking."}};
let L=new URLSearchParams(location.search).get("lang")||localStorage.lang||"ar";if(!T[L])L="ar";
function t(k){return T[L][k]||k}
function apply(){localStorage.lang=L;document.documentElement.lang=L;document.documentElement.dir=L=="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-t]").forEach(e=>e.textContent=T[L][e.dataset.t]||"");
 document.getElementById("lang").textContent=T[L].other}
document.getElementById("lang").onclick=()=>{L=L=="ar"?"en":"ar";apply()};apply();
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
