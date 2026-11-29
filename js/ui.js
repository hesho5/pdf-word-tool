/* Drop zone wiring for single-file tools (UI only, no tool logic) */
(function(){
var f=document.getElementById("f"),d=document.getElementById("udrop"),n=document.getElementById("uname");
if(!f||!d)return;
function show(){var x=f.files&&f.files[0];var l=document.documentElement.lang==="en"?"No file chosen":"لم يتم اختيار ملف";
 if(n)n.textContent=x?x.name+" · "+(x.size<1048576?Math.round(x.size/1024)+" KB":(x.size/1048576).toFixed(2)+" MB"):"";d.classList.toggle("has",!!x)}
f.addEventListener("change",show);
d.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();f.click()}});
["dragenter","dragover"].forEach(function(ev){d.addEventListener(ev,function(e){e.preventDefault();d.classList.add("over")})});
["dragleave","dragend"].forEach(function(ev){d.addEventListener(ev,function(){d.classList.remove("over")})});
d.addEventListener("drop",function(e){e.preventDefault();d.classList.remove("over");var fl=e.dataTransfer&&e.dataTransfer.files;
 if(fl&&fl.length){try{f.files=fl;f.dispatchEvent(new Event("change",{bubbles:true}))}catch(_){}}});
document.addEventListener("dragover",function(e){e.preventDefault()});document.addEventListener("drop",function(e){e.preventDefault()});
})();
