module.exports=async(req,res)=>{
  try{
    const r=await fetch('https://www.bestplan-noplan.com/products.json?limit=250',{headers:{'user-agent':'Mozilla/5.0 Chrome/120','accept':'application/json'}});
    if(!r.ok)return res.status(200).json({items:[]});
    const j=await r.json();
    const SKIN=/sleeveless|tank|crop|short|mini|backless|strapless|halter|slip|bralette|bikini|swim|bodysuit|sheer|lace|open.?back|low.?cut|dress|gown|ring|earring|bracelet|necklace|pendant|jewel|v-neck|two-piece|men.s\b/i;
    const ok=p=>/^(kimono|top|pants)$/i.test(p.product_type||'')&&!SKIN.test((p.title||'')+' '+(Array.isArray(p.tags)?p.tags.join(' '):String(p.tags||'')).replace(/short[- ]?sleeve/ig,''));
    const items=(j.products||[]).filter(p=>p.images&&p.images[0]&&ok(p)).slice(0,200).map(p=>({t:String(p.title||'').slice(0,60),k:String(p.product_type||'').slice(0,200),i:p.images[0].src,a:p.images.slice(0,8).map(x=>x.src),h:p.handle,u:'https://www.bestplan-noplan.com/products/'+p.handle,g:(Array.isArray(p.tags)?p.tags:String(p.tags||'').split(',')).map(x=>String(x).trim().toLowerCase()).slice(0,12).join('|')}));
    res.setHeader('Cache-Control','public,s-maxage=3600,stale-while-revalidate=86400');
    res.status(200).json({items});
  }catch(e){res.status(200).json({items:[]})}
};
