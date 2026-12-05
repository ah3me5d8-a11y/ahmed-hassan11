/* Cloudflare Worker: وسيط آمن لـ Anthropic API
خطوات الإعداد:
1) Cloudflare > Workers & Pages > Create Worker > الصق هذا الملف > Deploy.
2) Settings > Variables and Secrets: أضف Secret باسم ANTHROPIC_API_KEY (مفتاحك).
3) أضف متغيرًا ALLOWED_ORIGINS مثل: https://USERNAME.github.io  (Origin فقط، بدون مسار).
4) انسخ رابط الـ Worker وضعه في AI_ENDPOINT أعلى app.js.
تنبيهات: الـ API مدفوع بحسب الاستخدام، فضع حد إنفاق (Spend limit) في حسابك.
فحص Origin لا يمنع من يزوّر الترويسة من خارج المتصفح، فهو حماية جزئية فقط. */
const MODEL="claude-sonnet-5-5";
export default{async fetch(req,env){
 const origin=req.headers.get("Origin")||"";
 const ok=(env.ALLOWED_ORIGINS||"").split(",").map(s=>s.trim()).filter(Boolean).includes(origin);
 const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
 const send=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...cors,"Content-Type":"application/json"}});
 if(!ok)return new Response("Forbidden",{status:403});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return send({error:"method"},405);
 let b;try{b=await req.json();}catch{return send({error:"bad json"},400);}
 const {prompt,images}=b||{};
 if(typeof prompt!=="string"||!prompt||prompt.length>6000)return send({error:"bad prompt"},400);
 if(!Array.isArray(images)||images.length<1||images.length>4||images.some(x=>typeof x!=="string"||x.length>4000000))return send({error:"bad images"},400);
 const content=[...images.map(d=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data:d}})),{type:"text",text:prompt}];
 const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","content-type":"application/json"},body:JSON.stringify({model:MODEL,max_tokens:1000,messages:[{role:"user",content}]})});
 if(r.status===429)return send({error:"rate_limited"},429);
 if(!r.ok)return send({error:"upstream "+r.status},502);
 const j=await r.json();return send({text:(j.content||[]).map(c=>c.text||"").join("")});
}};
