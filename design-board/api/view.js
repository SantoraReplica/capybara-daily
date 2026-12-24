// Read-only view for the tailor. The view code is derived from the board code but cannot be turned back into it,
// so a view link never gives edit access. Pictures marked Not me, left-out items and unshared photos stay on the server.
const {createHash}=require('crypto');
const {get,put}=require('@vercel/blob');
const OKB=/^[a-z0-9]{12,40}$/,OKV=/^[a-f0-9]{24}$/,OKP=/^[a-z0-9]{16,40}$/;
const META=['name','cm','av','msg','about','fam','refs'];
async function json(path){
  const r=await get(path,{access:'private',useCache:false});
  if(!r||r.statusCode!==200)return null;
  try{return JSON.parse(await new Response(r.stream).text())}catch(e){return null}
}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  try{
    if(req.method==='POST'){
      const b=String((req.body||{}).b||'');
      if(!OKB.test(b))return res.status(400).json({error:'bad'});
      const v=createHash('sha256').update('view:'+b).digest('hex').slice(0,24);
      await put(`v/${v}.json`,JSON.stringify({b}),{access:'private',contentType:'application/json',allowOverwrite:true,addRandomSuffix:false});
      return res.status(200).json({v});
    }
    if(req.method!=='GET')return res.status(405).end();
    const v=String(req.query.v||'');
    if(!OKV.test(v))return res.status(400).json({error:'bad'});
    const map=await json(`v/${v}.json`);
    if(!map||!OKB.test(map.b))return res.status(404).json({error:'none'});
    const [p1,p2]=await Promise.all(['p1','p2'].map(async n=>{
      const items=((await json(`b/${map.b}/${n}.json`))||{}).items||[];
      return items.filter(i=>!i.d&&(META.includes(i.id)||(i.id==='me'&&i.share)||(['look','img','note','sw'].includes(i.type)&&i.rt!==3&&!i.off)));
    }));
    const own=`/api/photo?b=${map.b}&`,body=JSON.stringify({p1,p2});
    if(req.query.p){
      const p=String(req.query.p);
      if(!OKP.test(p)||!body.includes(own+'p='+p+'"'))return res.status(404).end();
      const r=await get(`b/${map.b}/img/${p}.jpg`,{access:'private'});
      if(!r||r.statusCode!==200)return res.status(404).end();
      res.setHeader('content-type','image/jpeg');
      return res.status(200).send(Buffer.from(await new Response(r.stream).arrayBuffer()));
    }
    res.setHeader('content-type','application/json');
    res.status(200).send(body.split(own).join(`/api/view?v=${v}&`));
  }catch(e){res.status(500).json({error:'fail'})}
};
