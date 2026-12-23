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
const isAddr=t=>/شارع|مدينة/.test(t)||t.split(/\s+/).some(w=>ADDRT.has(w));
const isName=t=>{const w=t.split(/\s+/).filter(Boolean);return w.length>=2&&w.length<=5&&!/\d/.test(t)&&!isAddr(t);};
const cleanAr=s=>s.replace(/[^\u0600-\u06FF0-9٠-٩\s،\-\/]/g," ").replace(/\s+/g," ").trim();
const stripNoise=(s,noDigits)=>s.split(/\s+/).filter(t=>t.length>1&&(!noDigits||!/^[\d\u0660-\u0669\u06F0-\u06F9]+$/.test(t))).join(" ");
function parseFront(lines){const c=[];
 for(const l of lines||[]){const t=cleanAr(l.text||"");if(!t)continue;const a=AR(t),n=t.replace(/\s/g,"").length;
  if(a<3||a/n<.6||HDR.test(t)||LBL.test(t))continue;c.push({t,c:l.conf||0});}
 const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x.c,0)/a.length):0;
 let ni=-1;
 for(let i=0;i<c.length;i++)if(isName(c[i].t)){ni=i;break;}
 const name=ni>=0?stripNoise(c[ni].t,1):"",nameConf=ni>=0?c[ni].c:0;
 let ai=-1;
 for(let i=ni+1;i<c.length&&i<=ni+2;i++)if(isAddr(c[i].t)){ai=i;break;}
 if(ai<0&&ni>=0&&c[ni+1])ai=ni+1;
 let addr=ai>=0?stripNoise(c[ai].t,0):"",addrConf=ai>=0?c[ai].c:0;
 if(ai>=0&&c[ai+1]&&AR(c[ai+1].t)>=6&&isAddr(c[ai+1].t)){addr=(addr+" "+c[ai+1].t).trim();addrConf=avg([c[ai],c[ai+1]]);}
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
function pickExpiry(){const src=[...arguments].map(t=>dates(t,true).filter(d=>+d.slice(0,4)>=2000&&+d.slice(0,4)<=2100)),v={};
 src.forEach(a=>[...new Set(a)].forEach(d=>v[d]=(v[d]||0)+1));const k=Object.keys(v);if(!k.length)return"";
 k.sort((a,b)=>v[b]-v[a]||b.localeCompare(a));return k[0];}
const OC=window.OCR_STATE={prev:{},W:[],gov:""};
const loadScript=src=>new Promise((r,j)=>{if([...document.scripts].some(s=>s.src===src))return r();const s=document.createElement("script");s.src=src;s.onload=r;s.onerror=()=>j(new Error("تعذّر تحميل "+src));document.head.appendChild(s);});
async function loadCV(){try{await loadScript(LOCAL_OCR.opencv);if(window.cv&&typeof cv.then==="function")cv.then(m=>{window.cv=m;});
 await new Promise(r=>{const t=setInterval(()=>{if(window.cv&&cv.Mat){clearInterval(t);r();}},100);setTimeout(()=>{clearInterval(t);r();},45000);});}catch(e){}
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
function enhance(c,useCV){if(useCV){const s=cv.imread(c),g=new cv.Mat(),o=new cv.Mat();try{cv.cvtColor(s,g,cv.COLOR_RGBA2GRAY);const cl=new cv.CLAHE(2.5,new cv.Size(8,8));cl.apply(g,o);cl.delete();const k=document.createElement("canvas");cv.imshow(k,o);return k;}finally{s.delete();g.delete();o.delete();}}
 const k=document.createElement("canvas"),sc=c.width<1400?1400/c.width:1;k.width=c.width*sc;k.height=c.height*sc;const x=k.getContext("2d");x.filter="grayscale(1) contrast(1.5)";x.drawImage(c,0,0,k.width,k.height);return k;}
function binar(c){if(!(window.cv&&cv.Mat))return c;const s=cv.imread(c),g=new cv.Mat(),o=new cv.Mat();try{cv.cvtColor(s,g,cv.COLOR_RGBA2GRAY);cv.adaptiveThreshold(g,o,255,cv.ADAPTIVE_THRESH_GAUSSIAN_C,cv.THRESH_BINARY,31,10);const k=document.createElement("canvas");cv.imshow(k,o);return k;}catch(err){return c;}finally{s.delete();g.delete();o.delete();}}
const DIG="٠١٢٣٤٥٦٧٨٩0123456789";
const cropBox=(c,y0,y1,x0,x1,f)=>{const w=Math.max(1,Math.round(c.width*(x1-x0)*f)),h=Math.max(1,Math.round(c.height*(y1-y0)*f)),k=document.createElement("canvas");k.width=w;k.height=h;const x=k.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(c,Math.round(c.width*x0),Math.round(c.height*y0),Math.round(c.width*(x1-x0)),Math.round(c.height*(y1-y0)),0,0,w,h);return k;};
let _w;async function getWorker(){if(_w)return _w;await loadScript(LOCAL_OCR.tesseract);_w=await Tesseract.createWorker(["ara","eng"],1,LOCAL_OCR.langPath?{langPath:LOCAL_OCR.langPath}:{});return _w;}
async function rec(w,c,psm,wl){await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:wl||""});const{data}=await w.recognize(c);
 const lines=(data.lines&&data.lines.length?data.lines.map(l=>({text:l.text,conf:l.confidence})):data.text.split("\n").filter(Boolean).map(t=>({text:t,conf:data.confidence})));
 const wc=(data.words||[]).map(x=>x.confidence);return{text:data.text,lines,conf:wc.length?Math.round(wc.reduce((a,b)=>a+b,0)/wc.length):Math.round(data.confidence)};}
const UI={};
function ui(){if(UI.box)return;const box=document.createElement("div");box.className="card";box.innerHTML=`<h2>القراءة المحلية (بدون API)</h2><div id="ocS" class="msg">ارفع صورة البطاقة وتبدأ القراءة تلقائيًا.</div><div id="ocC"></div>
<label>المحافظة (من الرقم القومي)</label><input id="ocGov"><div class="row"><button id="ocRe">إعادة القراءة</button><button class="p" id="ocSave">تأكيد وحفظ في Supabase</button></div><div id="ocM"></div>
<div class="msg w">الصور تُعالَج داخل متصفحك فقط ولا تُرفع ولا تُحفظ. لا يُحفظ شيء إلا بعد تأكيدك.</div>`;
 $("nameAr").closest(".card").insertAdjacentElement("afterend",box);UI.box=box;UI.s=$("ocS");UI.c=$("ocC");UI.m=$("ocM");
 $("ocRe").onclick=()=>{["cf","cb"].forEach(i=>IMG[i]&&queueOCR(i));};$("ocSave").onclick=save;}
const setIf=(id,v)=>{const e=$(id);if(v&&(!e.value||e.value===OC.prev[id])){e.value=v;OC.prev[id]=v;}};
const pct=(l,c)=>`<div class="msg ${c>=LOCAL_OCR.minConf?"o":"w"}">${l}: ${c}% ${c>=LOCAL_OCR.minConf?"✓":"⚠ راجع"}</div>`;
async function ocrSide(id){if(!IMG[id])return;ui();UI.s.textContent="جارٍ تحليل الصورة…";UI.c.innerHTML="";const W=[];
 try{const cv_ok=await loadCV();let c=await toCanvas(IMG[id].blob),warped=null;
  if(cv_ok){try{warped=cvWarp(c);}catch(e){}}if(warped)c=warped;else W.push(cv_ok?"لم تُكتشف حدود البطاقة بوضوح، استُخدمت الصورة كاملة.":"تعذّر تحميل OpenCV، استُخدم تحسين مبسّط.");
  let e;try{e=enhance(c,cv_ok);}catch{e=enhance(c,false);}
  UI.s.textContent="جارٍ قراءة النص…";const w=await getWorker();
  if(id==="cf"){const b=cv_ok?binar(c):e,
   nidC=cropBox(b,.74,.94,.42,1,2),
   nid7=await rec(w,nidC,"7",DIG),nid6=await rec(w,nidC,"6",DIG),
   fullB=await rec(w,b,"6",""),fullC=await rec(w,e,"6","");
   const n=pickNid(fullB.text,nid6.text,nid7.text),f1=parseFront(fullB.lines),f2=parseFront(fullC.lines),
    wc=f=>((f.name||"").split(/\s+/).filter(Boolean).length);
   const f=(wc(f1)>wc(f2)||(wc(f1)===wc(f2)&&(f1.nameConf+f1.addrConf)>=(f2.nameConf+f2.addrConf)))?f1:f2;W.push(...n.W);
   if(n.nid){setIf("nid",n.nid);setIf("birth",nidBirth(n.nid));OC.gov=GOVN[n.nid.slice(7,9)]||"";$("ocGov").value=OC.gov;}
   const printed=dates(fullB.text+"\n"+fullC.text).find(d=>+d.slice(0,4)<=new Date().getFullYear()-10);if(n.nid&&printed&&printed!==nidBirth(n.nid))W.push("تاريخ مطبوع يختلف عن تاريخ الميلاد داخل الرقم القومي.");
   if(f.nameConf>=LOCAL_OCR.minConf&&f.name)setIf("nameAr",f.name);else W.push("الاسم غير واضح: اكتبه يدويًا أو أعد التصوير.");
   if(f.addrConf>=LOCAL_OCR.minConf&&f.addr)setIf("addr",f.addr);else W.push("العنوان غير واضح: اكتبه يدويًا أو أعد التصوير.");
   const nc=n.level==="high"?Math.max(nid7.conf,nid6.conf,fullB.conf,fullC.conf,LOCAL_OCR.minConf):n.level==="low"?Math.min(Math.max(nid7.conf,nid6.conf,fullB.conf,fullC.conf),LOCAL_OCR.minConf-1):0;
   UI.c.innerHTML=pct("الرقم القومي",nc)+pct("الاسم",f.nameConf)+pct("العنوان",f.addrConf);
   if(n.level==="none"||Math.max(fullB.conf,fullC.conf)<LOCAL_OCR.minConf)W.push("القراءة ضعيفة: أعد تصوير البطاقة (إضاءة جيدة، بدون انعكاس، كاملة وأفقية).");}
  else{const b=cv_ok?binar(c):e,
   d7=await rec(w,cropBox(e,.19,.34,.5,1,4),"7",DIG),d6=await rec(w,cropBox(e,.17,.37,.45,1,3),"6",DIG),
   db=await rec(w,cropBox(b,.17,.37,.45,1,3),"7",DIG),fullC=await rec(w,e,"6","");
   const x=pickExpiry(d7.text,d6.text,db.text,fullC.text);
   if(x){setIf("cardExp",x);UI.c.innerHTML=pct("انتهاء البطاقة",Math.max(d7.conf,d6.conf,db.conf,fullC.conf));}else W.push("لم يُقرأ تاريخ انتهاء البطاقة من الوجه الخلفي.");}
  UI.s.textContent="تمت القراءة. راجع البيانات ثم أكّد.";
 }catch(err){UI.s.textContent="فشلت القراءة المحلية: "+(err.message||err);}
 OC.W=[...OC.W.filter(x=>x.id!==id),...W.map(t=>({id,t}))];rebuild(OC.W.map(x=>x.t));}
let busy=0;const pend=new Set();
function queueOCR(id){if(window.claude)return;pend.add(id);if(!busy)(async()=>{busy=1;try{while(pend.size){const i=[...pend][0];pend.delete(i);await ocrSide(i);}}finally{busy=0;}})();}
const _set=setImg;setImg=async function(id,f){await _set(id,f);if(id==="cf"||id==="cb")queueOCR(id);};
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
if(!window.claude)document.addEventListener("DOMContentLoaded",()=>{});
