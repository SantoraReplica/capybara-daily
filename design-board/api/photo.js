const {get,put}=require('@vercel/blob');
const OKB=/^[a-z0-9]{12,40}$/, OKP=/^[a-z0-9]{16,40}$/;
const rnd=()=>Array.from({length:24},()=>'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random()*36|0]).join('');
module.exports=async(req,res)=>{
  try{
    if(req.method==='POST'){
      const {b,data}=req.body||{};
      const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(data||''));
      if(!OKB.test(String(b))||!m)return res.status(400).json({error:'bad'});
      const buf=Buffer.from(m[1],'base64');
      if(buf.length>3e6)return res.status(413).json({error:'big'});
      const p=rnd();
      await put(`b/${b}/img/${p}.jpg`,buf,{access:'private',contentType:'image/jpeg',addRandomSuffix:false});
      return res.status(200).json({url:`/api/photo?b=${b}&p=${p}`});
    }
    const {b,p}=req.query;
    if(!OKB.test(String(b))||!OKP.test(String(p)))return res.status(400).end();
    const r=await get(`b/${b}/img/${p}.jpg`,{access:'private'});
    if(!r||r.statusCode!==200)return res.status(404).end();
    const buf=Buffer.from(await new Response(r.stream).arrayBuffer());
    res.setHeader('content-type','image/jpeg');
    res.setHeader('Cache-Control','private,max-age=31536000,immutable');
    res.status(200).send(buf);
  }catch(e){res.status(500).json({error:'fail'})}
};
