(function(){
var C=window.SITE_CONFIG||{};
var X={
ar:{cvb:"اطلب سيرتك الذاتية مكتوبة باحتراف",cvd:"نكتب لك سيرة ذاتية احترافية تناسب وظيفتك. كلمنا على واتساب.",don:"ادعم الموقع بتبرع بسيط ☕",dond:"الموقع مجاني. لو أفادك، تبرعك يساعدنا نكمّل ونطوره.",about:"عن الموقع",terms:"الشروط والأحكام",priv:"سياسة الخصوصية",ad:"إعلان",
 wa:"السلام عليكم، عايز أطلب كتابة سيرة ذاتية احترافية."},
en:{cvb:"Order a professionally written CV",cvd:"We write a professional CV tailored to your job. Chat with us on WhatsApp.",don:"Support the site with a small donation ☕",dond:"The site is free. If it helped you, a donation helps us keep it running.",about:"About",terms:"Terms & Conditions",priv:"Privacy Policy",ad:"Advertisement",
 wa:"Hello, I would like to order a professionally written CV."}};
var base=(function(){var s=document.currentScript;return s?s.src.replace(/js\/site\.js.*$/,""):""})();
function lang(){return document.documentElement.lang=="en"?"en":"ar"}
function setHTML(el,html){el.innerHTML=html;el.querySelectorAll("script").forEach(function(o){var n=document.createElement("script");for(var i=0;i<o.attributes.length;i++)n.setAttribute(o.attributes[i].name,o.attributes[i].value);n.text=o.text;o.replaceWith(n)})}
function slot(pos){var h=(C.ads&&C.ads[pos]||"").trim();if(!h)return null;
 var d=document.createElement("div");d.className="adslot";d.dataset.ad=pos;
 var l=document.createElement("small");l.className="adlbl";l.dataset.k="ad";d.appendChild(l);
 var b=document.createElement("div");b.className="adbody";d.appendChild(b);setHTML(b,h);return d}
var hdr=document.querySelector("body>header"),ft=document.querySelector("body>footer"),mn=document.querySelector("body>main")||document.querySelector("body>.cvwrap");
var t=slot("top");if(t&&hdr)hdr.after(t);
var ex=document.createElement("section");ex.className="extras";
function btn(cls,k,dk,href){var a=document.createElement("a");a.className="xcard "+cls;a.target="_blank";a.rel="noopener";a.dataset.href=href;
 a.innerHTML='<b data-k="'+k+'"></b><span data-k="'+dk+'"></span>';ex.appendChild(a);return a}
var cvA=null,donA=null;
if(/^\d{8,15}$/.test(String(C.whatsapp||"").replace(/\D/g,""))&&C.whatsapp)cvA=btn("cv","cvb","cvd","");
if(/^https:\/\//.test(C.kofi||""))donA=btn("don","don","dond",C.kofi);
if(ex.children.length&&mn)mn.after(ex);
var m=slot("mid");if(m&&mn)(ex.parentNode?ex:mn).after(m);
var nav=document.createElement("nav");nav.className="sitenav";
[["about.html","about"],["terms.html","terms"],["privacy.html","priv"]].forEach(function(p){var a=document.createElement("a");a.href=base+p[0];a.dataset.k=p[1];nav.appendChild(a)});
if(ft)ft.after(nav);else document.body.appendChild(nav);
var bt=slot("bottom");if(bt)nav.after(bt);
function render(){var L=lang(),T=X[L];
 document.querySelectorAll("[data-k]").forEach(function(e){e.textContent=T[e.dataset.k]});
 if(cvA)cvA.href="https://wa.me/"+String(C.whatsapp).replace(/\D/g,"")+"?text="+encodeURIComponent(T.wa);
 if(donA)donA.href=donA.dataset.href}
render();
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
