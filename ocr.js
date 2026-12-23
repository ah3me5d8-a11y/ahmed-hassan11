/* قراءة محلية للبطاقة: Tesseract.js + OpenCV.js داخل المتصفح (الصور لا تُرسل لأي جهة).
   تعمل على GitHub Pages فقط (داخل Claude تبقى القراءة بالذكاء الاصطناعي). */
const LOCAL_OCR={
 tesseract:"https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js",
 opencv:"https://cdn.jsdelivr.net/npm/@techstark/opencv-js@4.9.0-release.1/dist/opencv.js",
 supabase:"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js",
 langPath:"",            // فارغ = تحميل ara/eng من CDN. للأمان الأعلى ضع مسار مجلد فيه ara.traineddata.gz وeng.traineddata.gz
 minConf:55,             // أقل ثقة مقبولة (%)
 SUPABASE_URL:"",        // https://xxxx.supabase.co
 SUPABASE_ANON_KEY:"",   // مفتاح anon العام فقط (محميّ بـ RLS). لا تضع service_role أبدًا
 TABLE:"applicants"};
const GOVN={"01":"القاهرة","02":"الإسكندرية","03":"بورسعيد","04":"السويس","11":"دمياط","12":"الدقهلية","13":"الشرقية","14":"القليوبية","15":"كفر الشيخ","16":"الغربية","17":"المنوفية","18":"البحيرة","19":"الإسماعيلية","21":"الجيزة","22":"بني سويف","23":"الفيوم","24":"المنيا","25":"أسيوط","26":"سوهاج","27":"قنا","28":"أسوان","29":"الأقصر","31":"البحر الأحمر","32":"الوادي الجديد","33":"مطروح","34":"شمال سيناء","35":"جنوب سيناء","88":"خارج الجمهورية"};
const nidCands=t=>[...new Set((dig(t).replace(/[\s\-.,:]/g,"").match(/[23]\d{13}/g))||[])].filter(n=>nidOK(n));
function pickNid(){const WT=[3,1,1],src=[...arguments].map((t,i)=>({w:WT[i]||1,c:nidCands(t||"")})),all=[...new Set(src.flatMap(s=>s.c))],W=[];
 if(!all.length){W.push("لم يُقرأ رقم قومي صالح: أعد تصوير البطاقة.");return{nid:"",level:"none",W};}
 const sc=all.map(n=>({n,score:src.reduce((a,s)=>a+(s.c.includes(n)?s.w:0),0),sup:src.filter(s=>s.c.includes(n)).length})).sort((a,b)=>b.score-a.score||b.sup-a.sup);
 if(sc[0].score>=3&&sc[0].sup>=2)return{nid:sc[0].n,level:"high",W};
 if(sc[0].score>=2){W.push("الرقم القومي قُرئ من مصدر واحد فقط، راجعه.");return{nid:sc[0].n,level:"low",W};}
 W.push("قراءات مختلفة للرقم القومي: الخانة فارغة، أعد التصوير.");return{nid:"",level:"none",W};}
const AR=l=>(l.match(/[\u0600-\u06FF]/g)||[]).length;
const HDR=/جمهور|العربي|بطاق|تحقيق|الشخصي|القوم|مصر العربية/;
const LBL=/محل الميلاد|الحالة الاجتماعية|الحالة الاجتماعيه|الديانة|المهنة|محل الاصدار|محل الإصدار|تاريخ انتهاء|تاريخ الانتهاء|الرقم القوم|لا تصلح|الجنسية/;
const ADDRT=new Set("شارع مدينة القاهرة القاهره الجيزة الجيزه عمارة عماره شقة شقه ميدان طريق بلوك حي قرية قريه مركز برج فيلا بجوار امام أمام خلف الاسكندرية الإسكندرية المعادي المعادى الهرم طنطا المنصورة المنصوره اسيوط أسيوط بورسعيد السويس الاسماعيلية الإسماعيلية الفيوم المنيا قنا سوهاج اسوان أسوان الاقصر الأقصر دمياط الدقهلية الشرقية القليوبية المنوفية البحيرة مطروح التجمع زايد اكتوبر أكتوبر العبور الشروق الرحاب مدينتي العاشر حدائق".split(" "));
const isAddr=t=>ADDRW.test(t)||t.split(/\s+/).some(w=>ADDRT.has(w));
const isAddrLine=t=>ADDRW.test(t)||/[-–]\s*[\u0600-\u06FF]{3,}\s*$/.test(t);
const isName=t=>{const w=t.split(/\s+/).filter(Boolean);return w.length>=1&&w.length<=5&&!/\d/.test(t)&&!isAddr(t);};
const cleanAr=s=>s.replace(/[^\u0600-\u06FF0-9٠-٩\s،\-\/]/g," ").replace(/\s+/g," ").trim();
const stripNoise=(s,noDigits)=>s.split(/\s+/).filter(t=>(t.length>1||t==="-"||t==="/")&&(!noDigits||!/^[\d٠-٩۰-۹]+$/.test(t))).join(" ").replace(/\s*([-\/])\s*/g," $1 ").replace(/\s+/g," ").trim();
function parseFront(lines){const c=[];
 for(const l of lines||[]){const t=cleanAr(l.text||"");if(!t)continue;const a=AR(t),n=t.replace(/\s/g,"").length;
  if(a<3||a/n<.55||HDR.test(t)||LBL.test(t))continue;c.push({t,c:l.conf||0});}
 const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x.c,0)/a.length):0;
 let ni=-1;
 const nd=t=>t.replace(/\d+/g," ").replace(/\s+/g," ").trim();
 for(let i=0;i<c.length;i++){const t=nd(c[i].t);if(isName(t)&&!isAddrLine(t)){ni=i;break;}}
 const nm=[],ncs=[];
 if(ni>=0){nm.push(nd(c[ni].t));ncs.push(c[ni].c);
  for(let i=ni+1;i<c.length&&nm.length<3;i++){const t=nd(c[i].t);
   if(isAddrLine(t)||!isName(t)||t.split(/\s+/).length<2||AR(t)<4)break;
   nm.push(t);ncs.push(c[i].c);}}
 let name=nm.length?stripNoise(nm.join(" "),1):"";const nameConf=avg(ncs.map(x=>({c:x})));
 name=name.replace(/^عيدا?\s+لله\b/,"عبدالله").replace(/^عبد\s+لله\b/,"عبدالله");
 let ai=-1;
 for(let i=0;i<c.length;i++)if(isAddrLine(c[i].t)){ai=i;break;}
 if(ai<0){const st=ni>=0?ni+nm.length:0;if(c[st]&&AR(c[st].t)>=6&&!isName(c[st].t))ai=st;}
 let addr=ai>=0?stripNoise(c[ai].t,0):"",addrConf=ai>=0?c[ai].c:0;
 if(ai>=0&&c[ai+1]&&AR(c[ai+1].t)>=6&&isAddrLine(c[ai+1].t)&&!isName(c[ai+1].t)){addr=(addr+" "+c[ai+1].t).trim();addrConf=avg([c[ai],c[ai+1]]);}
 return{name,nameConf,addr,addrConf,lines:c.length};}
const realDate=s=>{const m=/^(\d{4})\/(\d{2})\/(\d{2})$/.exec(s);if(!m)return false;const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3];};
const pad2=n=>String(n).padStart(2,"0");
function runDate(s){if(s.length!==8)return null;
 const y=+s.slice(0,4),m=+s.slice(4,6),d=+s.slice(6,8),a=`${y}/${pad2(m)}/${pad2(d)}`;
 if(y>=1900&&y<=2100&&realDate(a))return a;
 const dd=+s.slice(0,2),mm=+s.slice(2,4),yy=+s.slice(4,8),b=`${yy}/${pad2(mm)}/${pad2(dd)}`;
 if(yy>=1900&&yy<=2100&&realDate(b))return b;return null;}
function ymd(dd,mm,yy){const s=`${yy}/${pad2(mm)}/${pad2(dd)}`;return(yy>=1900&&yy<=2100&&realDate(s))?s:null;}
function digitsDate(r){const a=runDate(r);if(a)return a;const n=r.length;let x;
 if(n===10){x=ymd(+r.slice(0,2),+r.slice(3,5),+r.slice(6,10));if(x)return x;
  x=ymd(+r.slice(8,10),+r.slice(5,7),+r.slice(0,4));if(x)return x;
  x=ymd(+r.slice(2,4),+r.slice(4,6),+r.slice(6,10));if(x)return x;
  x=ymd(+r.slice(6,8),+r.slice(3,5),+r.slice(0,4));if(x)return x;}
 if(n===9){x=ymd(+r.slice(0,1),+r.slice(2,4),+r.slice(5,9));if(x)return x;
  x=ymd(+r.slice(0,2),+r.slice(2,4),+r.slice(5,9));if(x)return x;
  x=ymd(+r.slice(0,2),+r.slice(3,5),+r.slice(5,9));if(x)return x;}
 return null;}
function dates(t,loose){const s=dig(t||""),o=[];let m;
 const re=/(\d{4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})|(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})/g;
 while((m=re.exec(s))){const d=normDate(m[0]);if(realDate(d))o.push(d);}
 if(loose){const r2=/(\d{1,2})\s+(\d{1,2})\s+(\d{4})/g;while((m=r2.exec(s))){const d=`${m[3]}/${pad2(+m[2])}/${pad2(+m[1])}`;if(realDate(d))o.push(d);}}
 const flat=s.replace(/[^\d]/g,""),r3=/\d{8,14}/g;
 while((m=r3.exec(flat))){const d=digitsDate(m[0]);if(d)o.push(d);}
 return o;}
function pickExpiry(){const cur=new Date().getFullYear(),src=[...arguments].map(t=>dates(t,true).filter(d=>+d.slice(0,4)>=cur-1&&+d.slice(0,4)<=2100)),v={};
 src.forEach(a=>[...new Set(a)].forEach(d=>v[d]=(v[d]||0)+1));let k=Object.keys(v);if(!k.length){[...arguments].forEach(t=>dates(t,true).filter(d=>+d.slice(0,4)>=2000&&+d.slice(0,4)<=2100).forEach(d=>v[d]=(v[d]||0)+1));k=Object.keys(v);}if(!k.length)return"";
 k.sort((a,b)=>v[b]-v[a]||b.localeCompare(a));return k[0];}
const OC=window.OCR_STATE={prev:{},W:[],gov:""};

/* ===== باركود الوجه الخلفي (PDF417) — انظر barcode.js. كل شيء هنا صامت عند الفشل ===== */
let bcRun=null,bcKey="",bcOrig=null;
function bcSay(html){ui();UI.c.insertAdjacentHTML("beforeend",`<div class="msg">${html}</div>`);}
/* سطر الباركود يبقى ظاهرًا حتى بعد أن يمسح زر الاستخراج صندوق القراءة */
function bcLine(){if(!OC.bcLine)return;ui();const old=document.getElementById("bcLine");if(old)old.remove();
 UI.c.insertAdjacentHTML("beforeend",'<div class="msg" id="bcLine">'+OC.bcLine+'</div>');}
function runBarcode(){
 const key=(IMG.cb&&IMG.cb.url)||"";
 if(!key||typeof BCread!=="function")return Promise.resolve(null);
 if(bcKey===key&&bcRun)return bcRun;
 bcKey=key;OC.bcNid="";
 bcRun=(async()=>{
  let r=null;
  try{r=await BCread(bcOrig||IMG.cb.blob);}catch(e){r=null;}
  if(r&&r.ok&&IMG.cb&&IMG.cb.url===key)applyBarcode(r);
  return r;
 })().catch(()=>null);
 return bcRun;
}
/* الباركود هو المرجع: يملأ الرقم القومي وما يُشتق منه، ولا يلمس ما كتبه المستخدم */
function applyBarcode(r){
 const nid=(r&&r.nid)||"";
 if(!nid)return;
 const cur=($("nid").value||"").trim();
 if(OC.nidTyped&&cur&&cur!==nid){
  bcSay(`باركود الوجه الخلفي يقرأ رقمًا مختلفًا عن الذي كتبته، فأبقيت ما كتبته.`);
  return;
 }
 const diff=!!cur&&cur!==nid;
 $("nid").value=nid;OC.prev.nid=nid;OC.bcNid=nid;
 const b=typeof nidBirth==="function"?nidBirth(nid):"";
 if(b&&(!$("birth").value||$("birth").value===OC.prev.birth)){$("birth").value=b;OC.prev.birth=b;}
 if(typeof GOVN!=="undefined"){OC.gov=GOVN[nid.slice(7,9)]||"";const g=$("ocGov");if(g)g.value=OC.gov;}
 if(r.name&&!$("nameAr").value){$("nameAr").value=r.name;OC.W.push({id:"bcname",t:"الاسم مأخوذ من باركود البطاقة، راجعه."});}
 if(r.addr&&!$("addr").value){$("addr").value=r.addr;OC.W.push({id:"bcaddr",t:"العنوان مأخوذ من باركود البطاقة، راجعه."});}
 if(diff)OC.W.push({id:"bcdiff",t:"باركود الوجه الخلفي يخالف قراءة الصور، فأُخذ رقم الباركود."});
 OC.bcLine='<b>🔖 الرقم القومي من باركود الوجه الخلفي</b> (PDF417)'+(diff?' — خالف قراءة الصور فأُخذ رقم الباركود':'')+'، وتاريخ الميلاد والمحافظة مأخوذان منه.';bcLine();
 rebuild(OC.W.map(x=>x.t));
}
const badScripts=new Set();   // مكتبة فشل تحميلها مرة: لا نعيد انتظارها 45 ثانية في كل محاولة
const loadScript=src=>new Promise((r,j)=>{
 if(badScripts.has(src))return j(new Error("تعذّر تحميل "+src+" — تأكد من الإنترنت أو أن jsdelivr غير محجوب"));
 if([...document.scripts].some(s=>s.src===src))return r();const s=document.createElement("script");s.src=src;s.onload=r;
 s.onerror=()=>{badScripts.add(src);j(new Error("تعذّر تحميل "+src+" — تأكد من الإنترنت أو أن jsdelivr غير محجوب"));};document.head.appendChild(s);});
async function loadCV(){try{await loadScript(LOCAL_OCR.opencv);if(window.cv&&typeof cv.then==="function")cv.then(m=>{window.cv=m;});
 await new Promise(r=>{const t=setInterval(()=>{if(window.cv&&cv.Mat){clearInterval(t);r();}},100);setTimeout(()=>{clearInterval(t);r();},45000);});}catch(e){OC.cvErr=(e&&e.message)||String(e);}
 return !!(window.cv&&cv.Mat);}
async function toCanvas(b){const im=await createImageBitmap(b),c=document.createElement("canvas");c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0);return c;}
function cvWarp(c){const src=cv.imread(c),g=new cv.Mat(),bl=new cv.Mat(),e=new cv.Mat(),cs=new cv.MatVector(),h=new cv.Mat(),k=cv.Mat.ones(3,3,cv.CV_8U);let out=null,best=null,ba=0;
 try{cv.cvtColor(src,g,cv.COLOR_RGBA2GRAY);cv.GaussianBlur(g,bl,new cv.Size(5,5),0);cv.Canny(bl,e,60,180);cv.dilate(e,e,k);cv.findContours(e,cs,h,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE);
  for(let i=0;i<cs.size();i++){const ct=cs.get(i),a=cv.contourArea(ct);if(a>ba&&a>src.rows*src.cols*.2){const ap=new cv.Mat();cv.approxPolyDP(ct,ap,.02*cv.arcLength(ct,true),true);if(ap.rows===4&&cv.isContourConvex(ap)){if(best)best.delete();best=ap;ba=a;}else ap.delete();}}
  if(best){const P=[0,1,2,3].map(i=>({x:best.data32S[i*2],y:best.data32S[i*2+1]})),s=P.map(p=>p.x+p.y),d=P.map(p=>p.x-p.y);
   const tl=P[s.indexOf(Math.min(...s))],br=P[s.indexOf(Math.max(...s))],tr=P[d.indexOf(Math.max(...d))],bl2=P[d.indexOf(Math.min(...d))],
    span=Math.max(Math.hypot(tr.x-tl.x,tr.y-tl.y),Math.hypot(bl2.x-tl.x,bl2.y-tl.y)),
    W=Math.round(Math.min(2600,Math.max(2200,span*2))/100)*100,H=Math.round(W*.6286);
   if(Math.hypot(tr.x-tl.x,tr.y-tl.y)>=Math.hypot(bl2.x-tl.x,bl2.y-tl.y)){
    const M=cv.getPerspectiveTransform(cv.matFromArray(4,1,cv.CV_32FC2,[tl.x,tl.y,tr.x,tr.y,br.x,br.y,bl2.x,bl2.y]),cv.matFromArray(4,1,cv.CV_32FC2,[0,0,W,0,W,H,0,H])),o=new cv.Mat();
    cv.warpPerspective(src,o,M,new cv.Size(W,H));out=document.createElement("canvas");cv.imshow(out,o);o.delete();M.delete();}}
 }finally{[src,g,bl,e,cs,h,k].forEach(m=>m.delete());if(best)best.delete();}
 return out;}
function enhance(c){const sc=Math.max(1,Math.min(3,2400/c.width)),k=document.createElement("canvas");k.width=Math.round(c.width*sc);k.height=Math.round(c.height*sc);const x=k.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.filter="grayscale(1) contrast(1.4)";x.drawImage(c,0,0,k.width,k.height);return k;}
function binar(c){if(!(window.cv&&cv.Mat))return c;const s=cv.imread(c),g=new cv.Mat(),o=new cv.Mat();try{cv.cvtColor(s,g,cv.COLOR_RGBA2GRAY);cv.threshold(g,o,0,255,cv.THRESH_BINARY+cv.THRESH_OTSU);const k=document.createElement("canvas");cv.imshow(k,o);return k;}catch(err){return c;}finally{s.delete();g.delete();o.delete();}}
const ADDRW=/مركز|شارع|مدينة|مدينه|قرية|قريه|كفر|عزبة|عزبه|ميدان|طريق|عمارة|عماره|شقة|شقه|بلوك|برج|فيلا|بجوار|امام|أمام|خلف|القاهرة|القاهره|الجيزة|الجيزه|قنا|سوهاج|اسيوط|أسيوط|المنيا|الفيوم|بني سويف|بنى سويف|الاقصر|الأقصر|اسوان|أسوان|دمياط|الدقهلية|الشرقية|القليوبية|المنوفية|البحيرة|بورسعيد|السويس|الاسماعيلية|الإسماعيلية|مطروح|سيناء|البحر الأحمر|الوادي الجديد|بني سويف|ابوتشت|أبوتشت/;
const DIG="٠١٢٣٤٥٦٧٨٩0123456789";
const cropBox=(c,y0,y1,x0,x1,f)=>{const w=Math.max(1,Math.round(c.width*(x1-x0)*f)),h=Math.max(1,Math.round(c.height*(y1-y0)*f)),k=document.createElement("canvas");k.width=w;k.height=h;const x=k.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(c,Math.round(c.width*x0),Math.round(c.height*y0),Math.round(c.width*(x1-x0)),Math.round(c.height*(y1-y0)),0,0,w,h);return k;};
let _w;
async function getWorker(){if(_w)return _w;
 try{await loadScript(LOCAL_OCR.tesseract);}catch(e){throw new Error("تعذّر تحميل مكتبة القراءة tesseract.js: "+e.message);}
 try{_w=await Tesseract.createWorker(["ara"],1,LOCAL_OCR.langPath?{langPath:LOCAL_OCR.langPath}:{});}
 catch(e){_w=null;throw new Error("تعذّر تشغيل قارئ Tesseract أو تنزيل ملف اللغة (ara/eng) من jsdelivr: "+((e&&e.message)||e));}
 return _w;}
const ARD=s=>String(s==null?"":s).replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-1776));
let _lang="";let _langErr="";
async function setLang(w,langs){const key=langs.join("+");if(_lang===key||_langErr)return;try{await w.reinitialize(langs,1);_lang=key;}catch(e){_langErr=(e&&e.message)||String(e);}}
async function rec(w,c,psm,wl,langs){await setLang(w,langs||["ara"]);await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:wl||""});const{data}=await w.recognize(c);
 const raw=String(data.text||"");
 const lines=(data.lines&&data.lines.length?data.lines.map(l=>({text:ARD(l.text),raw:l.text,conf:l.confidence})):raw.split("\n").filter(Boolean).map(t=>({text:ARD(t),raw:t,conf:data.confidence})));
 const wc=(data.words||[]).map(x=>x.confidence);return{raw,text:ARD(raw),lines,conf:wc.length?Math.round(wc.reduce((a,b)=>a+b,0)/wc.length):Math.round(data.confidence)};}
const UI={};
function ui(){if(UI.box)return;const box=document.createElement("div");box.className="card";box.innerHTML=`<h2>القراءة المحلية (بدون API)</h2><div id="ocS" class="msg">ارفع صورة البطاقة وتبدأ القراءة تلقائيًا.</div><div id="ocC"></div>
<label>المحافظة (من الرقم القومي)</label><input id="ocGov"><div class="row"><button id="ocRe">إعادة القراءة</button><button class="p" id="ocSave">تأكيد وحفظ في Supabase</button></div><div id="ocM"></div>
<div class="msg w">الصور تُعالَج داخل متصفحك فقط ولا تُرفع ولا تُحفظ. لا يُحفظ شيء إلا بعد تأكيدك.</div>`;
 $("nameAr").closest(".card").insertAdjacentElement("afterend",box);UI.box=box;UI.s=$("ocS");UI.c=$("ocC");UI.m=$("ocM");
 $("ocRe").onclick=()=>{OC.err="";UI.c.innerHTML="";bcKey="";bcRun=null;if(IMG.cb)runBarcode();["cf","cb"].forEach(i=>IMG[i]&&queueOCR(i));};$("ocSave").onclick=save;}
const setIf=(id,v)=>{const e=$(id);if(v&&(!e.value||e.value===OC.prev[id])){e.value=v;OC.prev[id]=v;}};
const pct=(l,c)=>`<div class="msg ${c>=LOCAL_OCR.minConf?"o":"w"}">${l}: ${Math.round(c)}% ${c>=LOCAL_OCR.minConf?"✓":"⚠ راجع"}</div>`;
async function ocrSide(id){if(!IMG[id])return;ui();const side=id==="cf"?"الوجه الأمامي":"الوجه الخلفي";UI.s.textContent=side+": جارٍ تحليل الصورة…";
 const head=`<div class="msg"><b>${side}</b></div>`,say=h=>UI.c.insertAdjacentHTML("beforeend",head+h);const W=[];
 try{const cv_ok=await loadCV();let c=await toCanvas(IMG[id].blob),warped=null;
  if(cv_ok){try{warped=cvWarp(c);}catch(e){}}if(warped)c=warped;else W.push(cv_ok?"لم تُكتشف حدود البطاقة بوضوح، استُخدمت الصورة كاملة.":"تعذّر تحميل OpenCV"+(OC.cvErr?" ("+OC.cvErr+")":"")+"، استُخدم تحسين مبسّط.");
  const e=enhance(c);let b=e;try{b=cv_ok?binar(e):e;}catch(err){b=e;}
  UI.s.textContent=side+": جارٍ قراءة النص…";const w=await getWorker();
  const rawBox=t=>'<details><summary>النص المقروء كما هو</summary><pre style="white-space:pre-wrap;font-size:12px;direction:rtl;margin:6px 0">'+String(t||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).slice(0,700)+'</pre></details>';
  if(id==="cf"){
   const p6=await rec(w,e,"6",""),p4=await rec(w,e,"4",""),pB=await rec(w,b,"6","");
   const nidC=cropBox(e,.50,.99,.28,1,1),nidEn=await rec(w,nidC,"6","",["eng"]),nidDig=await rec(w,nidC,"6","0123456789",["eng"]),engFull=await rec(w,e,"6","",["eng"]);
   const n=pickNid(p6.text,p4.text,pB.text,nidEn.text,engFull.text,nidDig.text);W.push(...n.W);
   const fs=[p6,p4,pB].map(p=>parseFront(p.lines)),
    wc=f=>((f.name||"").split(/\s+/).filter(Boolean).length*3)+(f.addr?4:0)+((f.nameConf+f.addrConf)/100);
   fs.sort((x,y)=>wc(y)-wc(x));const f=fs[0];
   if(n.nid&&!OC.bcNid){setIf("nid",n.nid);setIf("birth",nidBirth(n.nid));OC.gov=GOVN[n.nid.slice(7,9)]||"";$("ocGov").value=OC.gov;}
   else if(n.nid&&OC.bcNid&&n.nid!==OC.bcNid)W.push("باركود الوجه الخلفي يخالف قراءة الصور، فأُخذ رقم الباركود.");
   else if(!n.nid&&!OC.bcNid)W.push("الرقم القومي مطبوع بأرقام هندية (٣ ٠٣ ٠٣ ١٠ ٢٧ ٠١٥ ٣١) والقارئ المحلي لا يقرأ هذا الخط — اكتبه بأرقام إنجليزية في خانة «الرقم القومي» وسيُستخرج منه تاريخ الميلاد والمحافظة تلقائيًا.");
   const printed=dates(p6.text+"\n"+p4.text+"\n"+pB.text).find(d=>+d.slice(0,4)<=new Date().getFullYear()-10);if(n.nid&&printed&&printed!==nidBirth(n.nid))W.push("تاريخ مطبوع يختلف عن تاريخ الميلاد داخل الرقم القومي.");
   if(f.nameConf>=LOCAL_OCR.minConf&&f.name)setIf("nameAr",f.name);else W.push("الاسم غير واضح: اكتبه يدويًا أو أعد التصوير.");
   if(f.addrConf>=LOCAL_OCR.minConf&&f.addr)setIf("addr",f.addr);else W.push("العنوان غير واضح: اكتبه يدويًا أو أعد التصوير.");
   const bc=Math.max(p6.conf,p4.conf,pB.conf),
    nc=OC.bcNid?100:n.level==="high"?Math.max(bc,LOCAL_OCR.minConf):n.level==="low"?Math.min(bc,LOCAL_OCR.minConf-1):0;
   say(pct(OC.bcNid?"الرقم القومي (من الباركود)":"الرقم القومي",nc)+pct("الاسم",f.nameConf)+pct("العنوان",f.addrConf)+rawBox(p6.raw));
   if(n.level==="none"&&bc<LOCAL_OCR.minConf)W.push("القراءة ضعيفة: أعد تصوير البطاقة (إضاءة جيدة، بدون انعكاس، كاملة وأفقية).");}
  else{
   const p6=await rec(w,e,"6",""),pB=await rec(w,b,"6",""),p11=await rec(w,e,"11","");
   const expC=cropBox(e,.10,.60,.20,.90,1),dEn=await rec(w,expC,"6","",["eng"]),dDig=await rec(w,expC,"6","0123456789",["eng"]),engFull=await rec(w,e,"6","",["eng"]);
   const x=pickExpiry(p6.text,p11.text,pB.text,dEn.text,dDig.text,engFull.text);
   if(x){setIf("cardExp",x);say(pct("انتهاء البطاقة",Math.max(p6.conf,p11.conf,pB.conf,dEn.conf))+rawBox(p6.raw));}
   else{W.push("لم يُقرأ تاريخ انتهاء البطاقة من الوجه الخلفي (مطبوع بأرقام هندية) — اكتبه يدويًا.");say(rawBox(p6.raw));}}
  UI.s.textContent=side+": تمت القراءة. راجع البيانات ثم أكّد.";
 }catch(err){OC.err=(err&&err.message)||String(err);UI.s.innerHTML='<div class="msg e">'+side+': فشلت القراءة المحلية — '+OC.err+'</div>';}
 OC.W=[...OC.W.filter(x=>x.id!==id),...W.map(t=>({id,t}))];rebuild(OC.W.map(x=>x.t));}
let drain=null;const pend=new Set();
function queueOCR(id){if(window.claude)return drain||Promise.resolve();pend.add(id);
 if(!drain)drain=(async()=>{try{while(pend.size){const i=[...pend][0];pend.delete(i);await ocrSide(i);}}finally{drain=null;}})();
 return drain;}
/* زر «استخراج البيانات» بدون مفتاح API: قراءة محلية كاملة بالوجهين، ثم تمرير الشاشة إلى النتيجة */
async function runLocal(){ui();OC.W=OC.W.filter(x=>String(x.id||"").indexOf("bc")===0);OC.err="";$("warn").innerHTML="";if(!drain)UI.c.innerHTML="";
 const ids=["cf","cb"].filter(i=>IMG[i]);
 if(!ids.length){$("warn").innerHTML='<div class="msg e">ارفع صورة وجه البطاقة وظهرها أولًا.</div>';return;}
 const go=$("go");go.disabled=true;go.textContent="جارٍ القراءة…";
 const bcp=runBarcode();   // باركود الوجه الخلفي بالتوازي مع القراءة، ويُنتظر قبل عرض النتيجة
 UI.s.textContent="جارٍ القراءة المحلية بدون API… أول مرة قد تأخذ نصف دقيقة لتحميل المكتبات.";
 try{if(drain)await drain;              // قراءة بدأت تلقائيًا بعد رفع الصور: انتظر نتيجتها بدل تكرارها
  else for(const id of ids){await queueOCR(id);if(OC.err)break;}}
 finally{go.textContent="استخراج البيانات";go.disabled=!(IMG.cf&&IMG.cb);}
 try{await bcp;}catch(e){}
 bcLine();
 (OC.err?UI.box:$("nameAr").closest(".card")).scrollIntoView({behavior:"smooth",block:"start"});
 $("warn").innerHTML=OC.err
  ?'<div class="msg e">فشلت القراءة المحلية: '+OC.err+' — الحقول لم تُملأ، أعد المحاولة أو أعد التصوير.</div>'
  :'<div class="msg o">تمت القراءة المحلية بدون مفتاح API. راجع البيانات قبل الحفظ.</div>';}
window.runLocal=runLocal;
/* كتابة الرقم القومي يدويًا (أرقام إنجليزية أو هندية): يُستخرج منها تاريخ الميلاد والمحافظة */
document.addEventListener("input",ev=>{const el=ev.target;if(!el||el.id!=="nid")return;if(ev.isTrusted)OC.nidTyped=1;const v=ARD(el.value).replace(/\D/g,"").slice(0,14);if(v!==el.value)el.value=v;if(v.length===14&&nidOK(v)){OC.gov=GOVN[v.slice(7,9)]||"";const g=$("ocGov");if(g)g.value=OC.gov;setIf("birth",nidBirth(v));}});
const _set=setImg;setImg=async function(id,f){if(id==="cb")bcOrig=f||null;await _set(id,f);if(id==="cb")runBarcode();if(id==="cf"||id==="cb")queueOCR(id);};
let armed=0;
async function save(){ui();const L=LOCAL_OCR,d=data();
 if(!L.SUPABASE_URL||!L.SUPABASE_ANON_KEY){UI.m.innerHTML='<div class="msg e">اضبط SUPABASE_URL وSUPABASE_ANON_KEY في أعلى ocr.js.</div>';return;}
 if(!d.nameAr||!/^\d{14}$/.test(d.nid)||!nidOK(d.nid)){UI.m.innerHTML='<div class="msg e">الاسم والرقم القومي الصحيحان مطلوبان قبل الحفظ.</div>';return;}
 if(!armed){armed=1;$("ocSave").textContent="اضغط مرة أخرى لتأكيد صحة البيانات والحفظ";return;}
 armed=0;$("ocSave").textContent="تأكيد وحفظ في Supabase";
 try{await loadScript(L.supabase);const sb=supabase.createClient(L.SUPABASE_URL,L.SUPABASE_ANON_KEY),dt=s=>realDate(normDate(s))?normDate(s).replace(/\//g,"-"):null;
  const row={name_ar:d.nameAr,name_en:d.nameEn||null,address:d.addr||null,national_id:d.nid,birth_date:dt(d.birth),governorate:$("ocGov").value||null,card_expiry:dt(d.cardExp),has_license:d.moto,plate_no:d.plate||null,license_no:$("licNo").value||null,license_expiry:dt(d.licExp),zone:d.zone||null,hire_type:d.hire};
  const{error}=await sb.from(L.TABLE).insert(row);UI.m.innerHTML=error?`<div class="msg e">فشل الحفظ: ${error.message}</div>`:'<div class="msg o">تم الحفظ ✓ (بدون أي صور).</div>';
 }catch(err){UI.m.innerHTML=`<div class="msg e">تعذّر الحفظ: ${err.message||err}</div>`;}}
$("clr").addEventListener("click",()=>{OC.nidTyped=0;OC.bcNid="";OC.bcLine="";bcKey="";bcRun=null;bcOrig=null;});
if(!window.claude)document.addEventListener("DOMContentLoaded",()=>{});
