const AI_ENDPOINT="";
//<<LOGIC
const PH="إن الله ينصر الدولة العادلة وإن كانت كافرة ولا ينصر الدولة الظالمة وإن كانت مؤمنة";
const norm=s=>String(s||"").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g," ").replace(/\s+/g," ").trim().toLowerCase();
const dig=s=>String(s==null?"":s).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const GOV=g=>(g>=1&&g<=4)||(g>=11&&g<=19)||(g>=21&&g<=29)||(g>=31&&g<=35)||g===88;
function nidOK(n,now=new Date()){if(!/^[23]\d{13}$/.test(n))return false;const y=(n[0]==="2"?1900:2000)+ +n.slice(1,3),m=+n.slice(3,5),d=+n.slice(5,7),t=new Date(Date.UTC(y,m-1,d));
 if(t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d||t>now)return false;return GOV(+n.slice(7,9));}
const nidBirth=n=>`${(n[0]==="2"?1900:2000)+ +n.slice(1,3)}/${n.slice(3,5)}/${n.slice(5,7)}`;
const normDate=s=>{const m=dig(s||"").match(/(\d{1,4})\D+(\d{1,2})\D+(\d{1,4})/);if(!m)return dig(s||"");let y,mo,d;if(m[1].length===4){y=m[1];mo=m[2];d=m[3];}else{d=m[1];mo=m[2];y=m[3];}return `${y}/${String(mo).padStart(2,"0")}/${String(d).padStart(2,"0")}`;};
function cairoTomorrow(now=new Date()){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const g=t=>+p.find(x=>x.type===t).value;const d=new Date(Date.UTC(g("year"),g("month")-1,g("day")+1));return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()};}
const ZONES=[
{k:["مصر الجديدة","مدينة نصر","عين شمس"],hq:"مدينة نصر",sup:"خالد هاني",t:"c"},
{k:["المهندسين","شبرا مصر"],hq:"المهندسين",sup:"عبدالله طارق",t:"c"},
{k:["الهرم","التحرير"],hq:"الهرم",sup:"عبدالله طارق",t:"c"},
{k:["التجمع"],hq:"التجمع",sup:"محمد سامي",t:"c"},
{k:["الشيخ زايد","زايد","اكتوبر","بالم هيلز"],hq:"أكتوبر",sup:"عبدالرحمن سامي",t:"c"},
{k:["المعادي","حلوان"],hq:"المعادي",sup:"عمر شعبان",t:"m"},
{k:["اسكندريه","alexandria"],hq:"",sup:"سيف",t:"a"}];
function zoneInfo(z){const n=norm(z);for(const o of ZONES)for(const k of o.k)if(n.includes(norm(k))){
 return{...o,open:o.t==="m"?(n.includes("حلوان")?"حلوان":"المعادي"):"",known:true};}
 return{hq:"",sup:"عبدالله طارق",t:"c",open:"",known:false};}
const cap=s=>String(s||"").toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase());
const LINK="https://to.talabat.com/a/95u772b";
function build(d){const z=zoneInfo(d.zone),moto=!!d.moto,nw=d.hire==="new",ty=moto?"مكنة":"عجلة",ht=nw?"جديد":"إعادة تعيين";let L;
 if(z.t==="m"){L=["اسم المكتب: أباتشى","اسم المشرف: عمر شعبان","نوع التعيين: "+ht,"اسم مقر طلبات الذي سيتم حضور المحاضرة من خلال: مقر المعادي","","البيانات الشخصية:","• الاسم رباعي: "+d.nameAr,"• رقم التليفون :","• الرقم  القومي: "+d.nid,"بيانات المركبة:","• نوع المركبة: "+ty];
  if(moto)L.push("• نمرة المركبه : "+d.plate,"• تاريخ انتهاء الرخصه : "+d.licExp);
  L.push("• نقطة الفتح: "+z.open,"","البيانات الإضافية:","• تاريخ انتهاء البطاقة: "+d.cardExp,"• تاريخ عيد الميلاد: "+d.birth,"• العنوان كامل في البطاقه : "+d.addr);
  if(nw)L.push("• لينك الترشيح : "+LINK);}
 else if(z.t==="a"){L=["اسم المكتب: Apache","","اسم المشرف: سيف","","نوع التعيين: "+ht,"","محاضرة يوم:","","الاسم رباعي: "+cap(d.nameEn),"","رقم التليفون:","","رقم القومي : "+d.nid,"","نوع المركبة : "+ty,"","المنطقة : "+d.zone,"","نقطه الفتح :","","تاريخ انتهاء البطاقة: "+d.cardExp,"","تاريخ الميلاد : "+d.birth,""];
  if(moto)L.push("تاريخ انتهاء الرخصة: "+d.licExp,"","رقم اللوحه : "+d.plate,"");
  L.push("العنوان: "+d.addr);}
 else{L=["فورم المحاضرات","","اسم المشرف : "+z.sup,"","الاسم الأول : "+d.nameAr,"","عنوان الطيار : "+d.addr,"","الرقم القومي : "+d.nid,"تاريخ الميلاد : "+d.birth,"","تاريخ انتهاء البطاقة : "+d.cardExp,"","رقم التليفون :","نوع المركبة : "+ty,""];
  if(moto)L.push("نمره المركبه : "+d.plate,"","تاريخ انتهاء الرخصه : "+d.licExp,"");
  L.push("مقر حضور : "+z.hq,"","الزون : "+d.zone,"","نوع التعيين : "+ht);
  if(nw)L.push("","كود الترشيح : "+LINK);}
 return L.join("\n");}
const ZMAP=[["بالم","بالم"],["شبرا","شبرا"],["التجمع","التجمعات"],["الشيخ زايد","الشيخ زايد"],["زايد","الشيخ زايد"],["اكتوبر","اكتوبر"],["مدينة نصر","مدينة نصر"],["عين شمس","عين شمس"],["مصر الجديدة","مصر الجديدة"],["المعادي","المعادى"],["الهرم","الهرم"],["التحرير","التحرير"],["المهندسين","المهندسين"],["حلوان","حلوان"],["اسكندريه","اسكندرية"],["alexandria","اسكندرية"]];
const lectureZone=z=>{const n=norm(z);for(const[k,v]of ZMAP)if(n.includes(norm(k)))return v;return"";};
const OPS={"الهرم":"زياد وليد","المهندسين":"زياد وليد","مدينة نصر":"خالد هاني مدينه نصر","التجمع":"محمد رضا تجمع","أكتوبر":"كريم امام مقر اكتوبر","المعادي":"نصار المعادي"};
const FSUP=[["بالم هيلز","كريم امام (بالم)"],["شبرا","محمد طارق شبرا"],["عين شمس","خالد هاني مشرف عين شمس"],["مصر الجديدة","يوسف مصر الجديده"],["مدينة نصر","مهاب مشرف مدينه نصر"],["الشيخ زايد","عبدالله شعبان (الشيخ زايد)"],["زايد","عبدالله شعبان (الشيخ زايد)"],["اكتوبر","حسام حته اكتوبر"],["المهندسين","سامح شبل المهندسين"],["الهرم","شعبان الهرم"],["التحرير","عماد التحرير"],["التجمع","عبدالرحمن المنوفي التجمع"],["حلوان","احمد عادل حلوان"],["المعادي","عمر اشرف المعادي"],["اسكندريه","زياد اسكندرية"],["alexandria","زياد اسكندرية"]];
const formSup=z=>{const n=norm(z);for(const[k,v]of FSUP)if(n.includes(norm(k)))return v;return"";};
const L_AIN=["مريم محمود","كريم","رحاب","شروق","مشرفين المكتب","احمد حسن","احمد اميز","دعاء","وعد","عبدالحميد","هشام هيثم","محمود مصطفي","مهند","ملك اسكندريه","مصطفي احمد","عمر جمال","حفصه","نرمين","محمود علاء","روان"],L_MGR=["مكتب خالد هلال","مكتب حسنى","مكتب ابراهيم","مكتب حسن شعبان","فهد (اسكندرية)","مكتب طه البطل","كريم امام مقر اكتوبر","زياد وليد","خالد هاني مدينه نصر","مكتب رجب","محمد رضا تجمع","مكتب اسامه عسكر","مكتب بهجت","مكتب احمد العالمي","مكتب عشري","نصار المعادي","مكتب تايسون","احمد ماهر"],L_SUP=["حسني طه ( مكتب )","سيف اسكندرية","كريم امام (بالم)","خالد هاني ( مصر الجديدة ج)","عمر شعبان ( موتوسيكلات)","زياد اسكندرية","ابراهيم مصطفي ( مكتب)","رضا جمال ( بالم هيلز)","فهد ( اسكندرية ق)","مكتب (حسن شعبان)","محمود عشري (زايد)","حسين (زايد)","احمد عبدالفتاح(زايد)","عبدالله شعبان (الشيخ زايد)","شعبان الهرم","حسام حته اكتوبر","سامح شبل المهندسين","عماد التحرير","احمد عادل حلوان","عمر اشرف المعادي","عبدالرحمن المنوفي التجمع","محمد طارق شبرا","محمود الهرم","يوسف مصر الجديده","خالد هاني مشرف عين شمس","كريم مرجان","مكتب طه البطل","مكتب خالد هلال","مكتب حسن شعبان","مكتب عشري","مكتب احمد العالمي","مكتب بهجت","مهاب مشرف مدينه نصر","مكتب رجب","مكتب اسامه","مكتب تايسون","عبدالرحمن منتصر","احمد ماهر"],L_ZONE=["التجمعات","العبور","مدينة نصر","عين شمس","مصر الجديدة","المعادى","المقطم","شبرا","الهرم","التحرير","المهندسين","بالم","الشيخ زايد","اكتوبر","الواحات","حلوان","اسكندرية"];
//<<END
//<<GL
const $=id=>document.getElementById(id);
const FIRST=["الأمامي","الخلفي"];
const SL=[["cf","بطاقة أمامي",1],["cb","بطاقة خلفي",1],["lf","رخصة أمامي (اختياري)",1],["lb","رخصة خلفي (اختياري)",1],["pp","الصورة الشخصية",0]];
const IMG={};let hire="new",abort=null,touched={},lec=null,lopen=0,aopen=0;
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const PWH="41ab20c1fbd87265adffaa7e2e72e49541ea95c43aff49724a40dacdd32dc6a4";
$("unlock").onclick=async()=>{if(await sha(norm($("pw").value))===PWH){$("lock").hidden=true;$("app").hidden=false;showAyah();}else $("pwe").textContent="كلمة السر غير صحيحة";};
$("pw").onkeydown=e=>{if(e.key==="Enter")$("unlock").click();};
$("zl").innerHTML=["مصر الجديدة","مدينة نصر","عين شمس","المهندسين","شبرا مصر","الهرم","التحرير","التجمع الشمالي","التجمع الجنوبي","الشيخ زايد","أكتوبر","بالم هيلز","المعادي","حلوان","الإسكندرية"].map(x=>`<option value="${x}">`).join("");

async function shrink(f){const u=URL.createObjectURL(f),im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=u;});
 const k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
 c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);return new Promise(r=>c.toBlob(r,"image/jpeg",.85));}
async function setImg(id,f){if(!f||!f.type.startsWith("image/"))return;if(IMG[id])URL.revokeObjectURL(IMG[id].url);const b=await shrink(f);IMG[id]={blob:b,url:URL.createObjectURL(b)};renderSlots();}
function renderSlots(){const s=$("slots");s.innerHTML="";
 for(const[id,t]of SL){const d=document.createElement("div");d.className="slot"+(IMG[id]?" on":"");
  d.innerHTML=`<b>${t}</b>${IMG[id]?`<img src="${IMG[id].url}" alt="">`:"<div class='msg'>لا صورة</div>"}<div class="row"><button data-a="cam">كاميرا</button><button data-a="gal">${IMG[id]?"استبدال":"المعرض"}</button>${IMG[id]?'<button data-a="del">حذف</button>':""}</div>`;
  const mk=(cam)=>{const i=document.createElement("input");i.type="file";i.accept="image/*";if(cam)i.capture="environment";i.onchange=()=>setImg(id,i.files[0]);i.click();};
  d.querySelector('[data-a=cam]').onclick=()=>mk(1);d.querySelector('[data-a=gal]').onclick=()=>mk(0);
  const x=d.querySelector('[data-a=del]');if(x)x.onclick=()=>{URL.revokeObjectURL(IMG[id].url);delete IMG[id];renderSlots();};
  d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();setImg(id,e.dataTransfer.files[0]);};s.appendChild(d);}
 $("go").disabled=!(IMG.cf&&IMG.cb);renderDl();}
async function bulk(files){for(const f of files){const id=SL.find(([i])=>!IMG[i]);if(!id)break;await setImg(id[0],f);}}
$("drop").onclick=()=>$("bulk").click();$("bulk").onchange=e=>bulk(e.target.files);
$("drop").ondragover=e=>e.preventDefault();$("drop").ondrop=e=>{e.preventDefault();bulk(e.dataTransfer.files);};
document.onpaste=e=>{const f=[...(e.clipboardData?.files||[])];if(f.length)bulk(f);};

async function saveFile(name,blob){const d=window.claude&&await claude.use("downloads");
 if(d){return d.save({filename:name,data:blob});}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}
const b64=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(",")[1]);f.readAsDataURL(b);});
const MODEL="claude-sonnet-5-5";
async function getSampler(){if(window.claude){const s=await claude.use("sample");if(s)return async(prompt,blobs,signal)=>{const r=await s(prompt,{images:blobs,cache:false,signal});return r.text;};}
 const ep=(($("epUrl")&&$("epUrl").value)||"").trim()||AI_ENDPOINT;
 if(ep)return async(prompt,blobs,signal)=>{const images=await Promise.all(blobs.map(b64));const r=await fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,images}),signal});
  if(r.status===429){const e=new Error("rate_limited");e.code="rate_limited";throw e;}if(!r.ok)throw new Error("HTTP "+r.status);return(await r.json()).text;};
 const key=(($("apiKey")&&$("apiKey").value)||"").trim();
 if(key)return async(prompt,blobs,signal)=>{const images=await Promise.all(blobs.map(b64));
  const content=[...images.map(d=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data:d}})),{type:"text",text:prompt}];
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal,headers:{"x-api-key":key,"anthropic-version":"2023-06-01","content-type":"application/json","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:MODEL,max_tokens:1000,messages:[{role:"user",content}]})});
  if(r.status===429){const e=new Error("rate_limited");e.code="rate_limited";throw e;}
  if(r.status===401||r.status===403)throw new Error("مفتاح API غير صحيح أو غير مصرّح");
  if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();return(j.content||[]).map(c=>c.text||"").join("");};
 return null;}
const pj=t=>JSON.parse(String(t).replace(/```json|```/g,"").trim());

const P1=`هذه صور بطاقة هوية مصرية (وجه أمامي ثم خلفي) وقد تتبعها رخصة مركبة. أرجع JSON فقط بلا أي نص آخر بالمفاتيح: nameAr (الاسم كما هو مطبوع), nameEn (بالتهجئة المصرية المعتادة), address (سطر واحد), nid, printedBirth, cardExp (من الوجه الخلفي), plate, licenseNo, licExp, unreadable (true/false). حوّل الأرقام الهندية إلى 0-9. التواريخ يوم/شهر/سنة. لا تخمّن: ضع null بدل أي حرف غير واضح.`;
const P2=`هذه صورة الوجه الأمامي لبطاقة هوية مصرية. اقرأ الرقم القومي (14 رقمًا) رقمًا رقمًا بعناية. أرجع JSON فقط: {"nid":"..."} أو {"nid":null} إن لم يكن واضحًا. لا تخمّن.`;
$("go").onclick=async()=>{const W=[],ws=m=>W.push(m);$("warn").innerHTML="";const ai=await getSampler();
 if(!ai){if(typeof runLocal==="function")return runLocal();  // لا مفتاح ولا Worker: القراءة المحلية المجانية
  $("warn").innerHTML='<div class="msg e">تعذّر تحميل القراءة المحلية (ocr.js)، فلا يعمل الزر بدون مفتاح. أعد تحميل الصفحة، أو ضع مفتاح API في «إعدادات الذكاء الاصطناعي» أعلى الصفحة.</div>';return;}
 abort=new AbortController();$("go").disabled=true;$("stop").hidden=false;$("go").textContent="جارٍ القراءة…";
 try{const a=["cf","cb","lf","lb"].filter(k=>IMG[k]).map(k=>IMG[k].blob);
  const[r1,r2]=await Promise.all([ai(P1,a,abort.signal),ai(P2,[IMG.cf.blob],abort.signal)]);const A=pj(r1),B=pj(r2);
  if(A.unreadable)ws("بعض الصور غير واضحة، يُفضّل صورة أوضح.");
  const n1=dig(A.nid||"").replace(/\D/g,""),n2=dig(B.nid||"").replace(/\D/g,"");let nid="";
  if(n1&&n2){if(n1===n2&&nidOK(n1))nid=n1;else ws("قراءتا الرقم القومي مختلفتان أو غير صالحتين: الخانة فارغة، ارفع صورة أوضح.");}
  else if((n1||n2)&&nidOK(n1||n2)){nid=n1||n2;ws("الرقم القومي قُرئ مرة واحدة فقط، راجعه.");}else ws("تعذّرت قراءة الرقم القومي.");
  const nb=nid?nidBirth(nid):"",pb=normDate(A.printedBirth);
  if(nb&&pb&&nb.replace(/\D/g,"")!==pb.replace(/\D/g,""))ws("تاريخ الميلاد المطبوع يختلف عن المستخرج من الرقم القومي.");
  const set=(i,v)=>{$(i).value=v==null?"":dig(v);};
  set("nameAr",A.nameAr);set("nameEn",A.nameEn);set("addr",A.address);$("nid").value=nid;$("birth").value=nb||pb;set("cardExp",normDate(A.cardExp));
  set("plate",A.plate);set("licNo",A.licenseNo);set("licExp",normDate(A.licExp));touched={};syncLinked();rebuild(W);
 }catch(e){$("warn").innerHTML=`<div class="msg e">${e.code==="rate_limited"?"تجاوزت الحد المسموح، انتظر قليلًا ثم أعد المحاولة.":e.name==="AbortError"?"تم الإيقاف.":"تعذّرت القراءة: "+(e.message||e.code||"")}</div>`;}
 finally{$("stop").hidden=true;$("go").textContent="استخراج البيانات";$("go").disabled=!(IMG.cf&&IMG.cb);abort=null;}};
$("stop").onclick=()=>abort&&abort.abort();

const hasLic=()=>!!(IMG.lf||IMG.lb);
function expired(s){const m=normDate(s).match(/^(\d{4})\/(\d{2})\/(\d{2})$/);return !!m&&new Date(+m[1],+m[2]-1,+m[3]+1)<new Date();}
function data(){return{nameAr:$("nameAr").value,nameEn:$("nameEn").value,addr:$("addr").value,nid:$("nid").value,birth:$("birth").value,cardExp:$("cardExp").value,plate:$("plate").value,licExp:$("licExp").value,zone:$("zone").value,hire,moto:hasLic()};}
function rebuild(pre=[],note){const d=data(),z=zoneInfo(d.zone),W=[...pre];$("out").value=build(d);
 if(!d.zone)W.push("الزون فارغ: المشرف الافتراضي عبدالله طارق والمقر فارغ.");else if(!z.known)W.push("الزون غير مدرج: المشرف الافتراضي عبدالله طارق والمقر فارغ.");
 if(z.t==="a")W.push("راجع إملاء الاسم بالإنجليزي.");
 for(const[k,l]of[["nameAr","الاسم"],["addr","العنوان"],["nid","الرقم القومي"],["cardExp","انتهاء البطاقة"]])if(!d[k])W.push(l+" فارغ.");
 if(d.moto)for(const[k,l]of[["plate","النمرة"],["licExp","انتهاء الرخصة"]])if(!d[k])W.push(l+" فارغ.");
 if(expired(d.cardExp))W.push("البطاقة منتهية.");if(d.moto&&expired(d.licExp))W.push("الرخصة منتهية.");
 $("notes").innerHTML=(note?`<div class="msg o">${note}</div>`:"")+W.map(w=>`<div class="msg w">⚠ ${w}</div>`).join("");syncLinked();}
function syncLinked(){const z=zoneInfo($("zone").value),moto=hasLic();
 if(!touched.lBonus)$("lBonus").value=(moto&&hire==="new")?"4000":"بدون";
 if(!touched.lSup)$("lSup").value=formSup($("zone").value);
 if(!touched.lMgr)$("lMgr").value=(z.t==="a"?"فهد (اسكندرية)":OPS[z.hq])||"";
 if(!touched.lHrs)$("lHrs").value="8";
 if(!touched.lNote)$("lNote").value=hire==="new"?"جديد":"";
 if(!touched.aOff)$("aOff").value=z.t==="a"?"مكتب طلبات الأسكندريه":z.hq;}
["nameAr","nameEn","addr","nid","birth","cardExp","plate","licNo","licExp"].forEach(i=>$(i).oninput=()=>rebuild());
$("zone").oninput=()=>{const t=zoneInfo($("zone").value).t;rebuild([],lastT&&lastT!==t?"تغيّر القالب بسبب الزون، أُعيد بناء النص.":"");lastT=t;};let lastT="c";
document.querySelectorAll("#hire button").forEach(b=>b.onclick=()=>{hire=b.dataset.v;document.querySelectorAll("#hire button").forEach(x=>x.classList.toggle("on",x===b));rebuild([],"تم تبديل نوع التعيين وأُعيد بناء النص.");});
["lBonus","lSup","aOff","lMgr","lHrs","lNote"].forEach(i=>$(i).addEventListener("change",()=>touched[i]=1));
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("out").value);$("notes").insertAdjacentHTML("afterbegin",'<div class="msg o">تم النسخ ✓</div>');}catch{$("out").select();$("notes").insertAdjacentHTML("afterbegin",'<div class="msg w">رفضت الحافظة: النص محدد، اضغط نسخ يدويًا.</div>');}};
$("clr").onclick=()=>{Object.values(IMG).forEach(i=>URL.revokeObjectURL(i.url));for(const k in IMG)delete IMG[k];document.querySelectorAll("input,textarea").forEach(i=>{if(!["pw","apiKey","epUrl","remKey"].includes(i.id)&&i.type!=="file")i.value="";});
 touched={};hire="new";document.querySelectorAll("#hire button").forEach((x,i)=>x.classList.toggle("on",!i));$("out").value="";$("notes").innerHTML="";$("warn").innerHTML="";renderSlots();setDate();syncLinked();};
//<<END
//<<GF
const FB1="https://docs.google.com/forms/d/e/1FAIpQLSd9Ssj6nzLz28V_qdkgH-LcPs7OJczxx9gNVPgy9xWtBrEjkQ/viewform?usp=pp_url";
const FB2="https://docs.google.com/forms/d/e/1FAIpQLSeOLPp1wR7MPqwORaW6mZLmOYL46gi6J7PWOn6c2Ch6B_1KbQ/viewform?usp=pp_url";
function setDate(){const t=cairoTomorrow();$("lDate").value=`${t.y}-${String(t.m).padStart(2,"0")}-${String(t.d).padStart(2,"0")}`;}
const qs=o=>Object.entries(o).filter(([,v])=>v!==""&&v!=null).map(([k,v])=>k+"="+encodeURIComponent(v)).join("&");
function lecUrl(){const d=data(),[y,m,dd]=$("lDate").value.split("-").map(Number),miss=[];
 const o={"entry.27016418_year":y,"entry.27016418_month":m,"entry.27016418_day":dd,"entry.1506067816":d.nameAr,"entry.922456920":d.nid,"entry.370073738":$("lPhone").value,"entry.1522582597":lectureZone(d.zone),"entry.556085332":$("lAin").value,"entry.1365563112":$("lBonus").value,"entry.1929987285":$("lHrs").value,"entry.1364068549":$("lMgr").value,"entry.1732492293":$("lSup").value,"entry.2010819927":$("lNote").value};
 if(!d.nameAr)miss.push("اسم المندوب");if(!d.nid)miss.push("رقم البطاقة");if(!$("lPhone").value)miss.push("التليفون");if(!d.zone)miss.push("الزون");if(!$("lAin").value)miss.push("اسم العين");if(!$("lHrs").value)miss.push("الساعات");if(!$("lMgr").value)miss.push("مدير التشغيل");if(!$("lSup").value)miss.push("المشرف");
 return{url:FB1+"&"+qs(o),miss};}
function openForm(kind,b,msgEl,urlFn){const{url,miss}=urlFn();const st=kind==="l"?lopen:aopen;
 if(st===1){b.textContent="اضغط مرة أخرى للتأكيد";kind==="l"?lopen=2:aopen=2;return;}
 const w=window.open(url,"_blank","noopener");msgEl.innerHTML=(w?'<div class="msg o">فُتح الفورم في تبويب جديد. لم يُرسل شيء، أرسله بنفسك داخل Google.</div>':'<div class="msg e">منع المتصفح النافذة، انسخ الرابط.</div>')+(miss.length?`<div class="msg w">⚠ حقول مطلوبة فارغة: ${miss.join("، ")}</div>`:"");
 if(w){kind==="l"?lopen=1:aopen=1;b.textContent="إعادة الفتح (ضغطتان)";}}
$("lGo").onclick=()=>{if(lopen===2){lopen=1;}openForm("l",$("lGo"),$("lMsg"),lecUrl);};
$("lCopy").onclick=async()=>{try{await navigator.clipboard.writeText(lecUrl().url);$("lMsg").innerHTML='<div class="msg o">تم نسخ الرابط ✓</div>';}catch{$("lMsg").textContent=lecUrl().url;}};
function aptUrl(){const d=data(),z=zoneInfo(d.zone),miss=[];const lic=d.moto?($("licNo").value||d.plate):d.nid.slice(-7);
 const o={"entry.906839457":"Apache","entry.84659457":hire==="new"?"New Hire":"Reactivation","entry.1966936407":z.sup,"entry.1305847536":$("aOff").value,"entry.53427921":d.nameAr,"entry.89197182":$("aPhone").value,"entry.1139169754":d.nid,"entry.912246586":lic,"entry.516517283":d.addr,"entry.1526140493":d.moto?"Bike":"Bicycle"};
 if(!d.nameAr)miss.push("اسم الطيار");if(!d.nid)miss.push("الرقم القومي");if(!$("aPhone").value)miss.push("الموبايل");return{url:FB2+"&"+qs(o),miss};}
$("aGo").onclick=()=>{if(aopen===2)aopen=1;openForm("a",$("aGo"),$("aMsg"),aptUrl);};
$("aCopy").onclick=async()=>{try{await navigator.clipboard.writeText(aptUrl().url);$("aMsg").innerHTML='<div class="msg o">تم نسخ الرابط ✓</div>';}catch{$("aMsg").textContent=aptUrl().url;}};
const DN=[["cf","1_card_front.jpg"],["cb","2_card_back.jpg"],["lf","3_license_front.jpg"],["lb","4_license_back.jpg"],["pp","5_personal.jpg"]];
function renderDl(){$("dl").innerHTML="";for(const[k,n]of DN){if(!IMG[k])continue;const r=document.createElement("div");r.className="row";r.innerHTML=`<span>${n}</span>`;const b=document.createElement("button");b.textContent="تنزيل";
 b.onclick=()=>saveFile((data().nid||"photo")+"_"+n,IMG[k].blob);r.appendChild(b);$("dl").appendChild(r);}}
$("dlAll").onclick=async()=>{for(const[k,n]of DN)if(IMG[k])await saveFile(n,IMG[k].blob);};
for(const[k,v]of Object.entries({dAin:L_AIN,dMgr:L_MGR,dSup:L_SUP,dHrs:["6","7","8","9","10","11","12"]})){const d=document.createElement("datalist");d.id=k;d.innerHTML=v.map(x=>`<option value="${x}">`).join("");document.body.appendChild(d);}
setDate();renderSlots();syncLinked();
//<<END
//<<STORE  إعدادات غير حساسة فقط (اسم العين). لا تُحفظ الصور ولا بيانات الأشخاص.
const SK=["lAin"];
function loadS(){try{const s=JSON.parse(localStorage.getItem("lf_settings")||"{}");SK.forEach(k=>{if(s[k])$(k).value=s[k];});}catch{}}
SK.forEach(k=>$(k).addEventListener("input",()=>{try{const s={};SK.forEach(x=>s[x]=$(x).value);localStorage.setItem("lf_settings",JSON.stringify(s));}catch{}}));
$("clr").addEventListener("click",loadS);loadS();
//<<END

//<<KEY  المفتاح في الذاكرة فقط، ويُحفظ على الجهاز فقط إن فعّلت «تذكّر»
(function(){try{const k=localStorage.getItem("lf_key");if(k){$("apiKey").value=k;$("remKey").checked=true;}}catch{}
 const sv=()=>{try{if($("remKey").checked&&$("apiKey").value)localStorage.setItem("lf_key",$("apiKey").value);else localStorage.removeItem("lf_key");}catch{}};
 $("apiKey").addEventListener("input",sv);$("remKey").addEventListener("change",sv);})();
//<<END
