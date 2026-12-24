const OK=h=>/(^|\.)pinterest\.[a-z.]+$/.test(h)||h==='pin.it'||/(^|\.)instagram\.com$/.test(h)||/(^|\.)bestplan-noplan\.com$/.test(h);
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','public,s-maxage=86400');
  try{
    const u=new URL(String(req.query.url||''));
    if(u.protocol!=='https:'||!OK(u.hostname))return res.status(400).json({error:'host'});
    const r=await fetch(u.href,{redirect:'follow',headers:{'user-agent':UA,'accept-language':'en','accept':'text/html'}});
    if(!OK(new URL(r.url).hostname))return res.status(400).json({error:'host'});
    const t=(await r.text()).slice(0,400000);
    const m=t.match(/<meta[^>]+(?:property|name)=["']og:image["'][^>]*content=["']([^"']+)["']/i)||t.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image["']/i);
    if(!m)return res.status(404).json({error:'noimage',status:r.status});
    const img=m[1].replace(/&amp;/g,'&').replace('/236x/','/736x/').replace('/474x/','/736x/');
    res.status(200).json({image:img});
  }catch(e){res.status(500).json({error:'fail'})}
};
