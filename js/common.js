const T={
ar:{mode_l:"الوضع:",mode_layout:"الحفاظ على التصميم (أنسب للسيرة الذاتية والنماذج)",mode_flow:"نص متدفق (أنسب للمقالات)",title:"Docsprout",sub_home:"اختر نوع التحويل",sub_p2w:"تحويل PDF إلى Word",sub_w2p:"تحويل Word إلى PDF",
 h_p2w:"PDF ← Word",sub_i2p:"تحويل الصور إلى PDF",h_i2p:"صور ← PDF",d_i2p:"حوّل صور JPG/PNG إلى ملف PDF واحد، مع ترتيب الصفحات وتدويرها",sub_merge:"دمج ملفات PDF",h_merge:"دمج PDF",d_merge:"اجمع أكثر من ملف PDF في ملف واحد بالترتيب اللي تختاره",sub_split:"تقسيم واستخراج صفحات PDF",h_split:"تقسيم PDF",d_split:"استخرج صفحات محددة في ملف جديد أو قسّم كل صفحة لملف",h_cv:"منشئ السيرة الذاتية",d_cv:"اصنع سيرتك الذاتية بقوالب جاهزة ومعاينة مباشرة وتصدير PDF/Word. بياناتك تبقى في متصفحك فقط",scan_note:"الملف عبارة عن صور (ممسوح). سيتم استخراج النص فقط بالـ OCR، وقد لا يُحفظ التنسيق والجداول. للحصول على أفضل نتيجة استخدم ملف PDF أصلي به نص.",h_w2p:"Word ← PDF",d_p2w:"حوّل ملف PDF إلى مستند Word قابل للتعديل (يدعم الممسوح ضوئيا بالـOCR)",
 d_w2p:"حوّل ملف Word (docx) إلى PDF",b_p2w:"حوّل إلى Word",b_w2p:"حوّل إلى PDF (تحميل)",b_print:"حفظ كـPDF نصي (الأدق)",back:"→ الرئيسية",home_btn:"🏠 الرئيسية",
 busy:"جاري التحويل...",done:"تم! بدأ التحميل.",err:"خطأ: ",other:"English",ocr:"ملف ممسوح ضوئيا: جاري قراءة الصفحة ",ocrload:"تحميل محرك القراءة (أول مرة يأخذ وقت)...",
 page:"صفحة",only_docx:"ملفات docx فقط",big:"الملف أكبر من 30 ميجا",
 hint_w2p:"الزر الأدق: «حفظ كـPDF نصي» يفتح نافذة الطباعة، اختر منها «Save as PDF».",
 foot:"التحويل بيتم بالكامل داخل جهازك، الملفات ما بتترفعش لأي سيرفر. الجداول والتصميمات المعقدة ممكن تحتاج تعديل يدوي. الأرقام في الملفات الممسوحة ضوئيا قد تحتاج مراجعة."},
en:{mode_l:"Mode:",mode_layout:"Keep layout (best for CVs and forms)",mode_flow:"Flowing text (best for articles)",title:"Docsprout",sub_home:"Choose a conversion",sub_p2w:"Convert PDF to Word",sub_w2p:"Convert Word to PDF",
 h_p2w:"PDF → Word",sub_i2p:"Convert images to PDF",h_i2p:"Images → PDF",d_i2p:"Turn JPG/PNG images into one PDF, in the order you choose",sub_merge:"Merge PDF files",h_merge:"Merge PDF",d_merge:"Join several PDF files into one, in the order you pick",sub_split:"Split and extract PDF pages",h_split:"Split PDF",d_split:"Extract chosen pages into a new file, or split every page into its own file",scan_note:"This PDF is image-only (scanned). Only the text can be extracted with OCR; layout, tables and heading bars may not be kept. For best results use an original PDF that has real text.",h_cv:"CV Builder",d_cv:"Build a CV with ready templates, live preview and PDF/Word export. Data stays in your browser",h_w2p:"Word → PDF",d_p2w:"Turn a PDF into an editable Word document (scanned PDFs supported via OCR)",
 d_w2p:"Turn a Word file (docx) into a PDF",b_p2w:"Convert to Word",b_w2p:"Convert to PDF (download)",b_print:"Save as text PDF (best quality)",back:"← Home",home_btn:"🏠 Home",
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
