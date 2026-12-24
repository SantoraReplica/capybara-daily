const OK=h=>/(^|\.)pinimg\.com$/.test(h)||/(^|\.)cdninstagram\.com$/.test(h)||/(^|\.)fbcdn\.net$/.test(h)||/(^|\.)shopify\.com$/.test(h)||h==='dnznrvs05pmza.cloudfront.net'||/(^|\.)bestplan-noplan\.com$/.test(h);
module.exports=async(req,res)=>{
  try{
    const u=new URL(String(req.query.u||''));
    if(u.protocol!=='https:'||!OK(u.hostname))return res.status(400).end();
    const r=await fetch(u.href,{headers:{'user-agent':'Mozilla/5.0 Chrome/120'}});
    const ct=r.headers.get('content-type')||'';
    if(!r.ok||!ct.startsWith('image/'))return res.status(404).end();
    const b=Buffer.from(await r.arrayBuffer());
    if(b.length>6e6)return res.status(413).end();
    res.setHeader('content-type',ct);res.setHeader('Cache-Control','public,max-age=604800,s-maxage=604800');
    res.setHeader('Access-Control-Allow-Origin','*');res.status(200).send(b);
  }catch(e){res.status(500).end()}
};
