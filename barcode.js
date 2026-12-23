/* باركود الوجه الخلفي للبطاقة (PDF417) عبر zxing-wasm — تحميل عند الحاجة فقط، وأي فشل صامت.
   المكتبة تُحمَّل من jsdelivr مثل tesseract/OpenCV في ocr.js، والصورة تُقرأ داخل المتصفح فقط. */
const BARCODE={
 cdn:"https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/iife/reader/index.js",
 wasm:"https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/reader/zxing_reader.wasm",
 budgetMs:15000};
const BC={lib:null,loading:null,dead:false};
function bcLoad(){
 if(BC.lib)return Promise.resolve(BC.lib);
 if(BC.loading)return BC.loading;
 BC.loading=new Promise((res,rej)=>{
  const ready=()=>{
   try{
    const Z=window.ZXingWASM;
    if(!Z||typeof Z.readBarcodes!=="function")return rej(new Error("zxing"));
    try{Z.prepareZXingModule({overrides:{locateFile:()=>BARCODE.wasm}});}catch(e){}
    BC.lib=Z;res(Z);
   }catch(e){rej(e);}
  };
  if(window.ZXingWASM)return ready();
  const s=document.createElement("script");
  s.src=BARCODE.cdn;s.async=true;s.onload=ready;
  s.onerror=()=>rej(new Error("تحميل zxing"));
  document.head.appendChild(s);
 }).catch(e=>{BC.dead=true;BC.loading=null;throw e;});
 return BC.loading;
}
const bcDig=s=>String(s==null?"":s).replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-1776));
/* الرقم القومي: ١٤ رقمًا بترتيب القرن/الميلاد/المحافظة، ويُقبل فقط ما ينجح في فحص nidOK (app.js) */
function bcNid(text){
 const t=bcDig(text).replace(/[^\d]/g,"\u0000").replace(/\u0000+/g,"|");
 const out=[];
 for(const run of t.split("|")){
  if(run.length<14)continue;
  for(let i=0;i+14<=run.length;i++){const c=run.slice(i,i+14);if(typeof nidOK==="function"&&nidOK(c)&&!out.includes(c))out.push(c);}
 }
 return out;
}
const BC_ADDR=/شارع|مركز|قرية|قريه|عزبة|عزبه|ميدان|طريق|عمارة|عماره|شقة|شقه|بلوك|برج|حي |تقسيم|كفر|بجوار|امام|أمام|خلف|القاهرة|القاهره|الجيزة|الجيزه|الاسكندرية|الإسكندرية|قنا|سوهاج|المنيا|اسيوط|أسيوط|الفيوم|دمياط|الدقهلية|الشرقية|القليوبية|المنوفية|البحيرة|بورسعيد|السويس|الاسماعيلية|الإسماعيلية|اسوان|أسوان|الاقصر|الأقصر|مطروح|سيناء|الوادي الجديد|أبوتشت|ابوتشت/;
/* اسم/عنوان من الباركود: تخمين حذر جدًا، ولا يُستخدم إلا إذا كانت خانته فارغة */
function bcFields(text){
 const parts=String(text||"").split(/[|\t\r\n;]+|،/).map(s=>s.trim()).filter(Boolean);
 let name="",addr="";
 for(const p of parts){
  const ar=(p.match(/[\u0600-\u06FF]/g)||[]).length;
  if(ar<4||p.length>90)continue;
  if(!addr&&BC_ADDR.test(p)){addr=p;continue;}
  if(!name&&!/\d/.test(p)&&!BC_ADDR.test(p)&&p.split(/\s+/).length>=2&&p.split(/\s+/).length<=5&&p.length<=45)name=p;
 }
 return{name,addr};
}
function bcCanvas(im,sx,sy,sw,sh,dw,dh,gray){
 const c=document.createElement("canvas");c.width=Math.max(1,Math.round(dw));c.height=Math.max(1,Math.round(dh));
 const x=c.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
 if(gray)x.filter="grayscale(1) contrast(1.8)";
 x.drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);
 return x.getImageData(0,0,c.width,c.height);
}
/* يحاول عدة اقتصاصات/تكبيرات، ويتوقف عند أول نجاح. لا يرمي استثناءً أبدًا. */
async function BCread(blob){
 try{
  if(BC.dead)return null;
  const Z=await bcLoad();
  let im=null;
  try{im=await createImageBitmap(blob);}catch(e){return null;}
  const W0=im.width,H0=im.height;
  if(!W0||!H0)return null;
  const s0=Math.min(1,1700/Math.max(W0,H0));
  const tries=[
   ()=>bcCanvas(im,0,0,W0,H0,W0*s0,H0*s0,false),
   ()=>bcCanvas(im,0,0,W0,H0,W0*s0,H0*s0,true),
   ()=>{const y=Math.round(H0*.40),h=H0-y,s=Math.min(3,2000/W0);return bcCanvas(im,0,y,W0,h,W0*s,h*s,true);},
   ()=>{const y=Math.round(H0*.52),h=H0-y,s=Math.min(4,2400/W0);return bcCanvas(im,0,y,W0,h,W0*s,h*s,true);}
  ];
  const t0=Date.now();
  for(const f of tries){
   if(Date.now()-t0>BARCODE.budgetMs)break;
   let img=null;
   try{img=f();}catch(e){continue;}
   let res=[];
   try{res=await Z.readBarcodes(img,{formats:["PDF417"],tryHarder:true,maxNumberOfSymbols:1});}catch(e){res=[];}
   const hit=(res||[]).find(r=>r&&r.text);
   if(hit){
    const text=String(hit.text);
    const cands=bcNid(text),f2=bcFields(text);
    return{ok:true,text,nid:cands[0]||"",cands,name:f2.name,addr:f2.addr};
   }
  }
  return null;
 }catch(e){return null;}
}
window.BCread=BCread;
