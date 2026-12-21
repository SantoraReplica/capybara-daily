// Hand-checked allowlist: every piece and the exact photo were reviewed by eye for a kids' board.
const ALLOW={'mizuki-kimono':0,'yoga-pants':2,'jungle-kimono':0,'linen-kimono':4,'rayon-hiroko-kimono':5,'linen-yoga-pants':0,'priyam-pants':0,'natural-fabric-elegant-kimono-handmade-slow-fashion-tie-dye':0,'sustainable-cotton-hoodie-robe-akemi':6,'short-linen-kimono':0,'lagoon-ladies-summer-two-piece-set':4,'night-ride-cardigan':3,'dune-shirt-kimono':2,'kioko-kimono':6,'cotton-hoodie-dima':7,'kimono-tiger':2,'kimono-eclipse':6,'ameya-kimono':1,'jaco-kimono':4,'anzu-kimono':1,'kandin-hoodie':1,'viscose-ornament-shirt':5,'key-pants':4};
module.exports=async(req,res)=>{
  try{
    const r=await fetch('https://www.bestplan-noplan.com/products.json?limit=250',{headers:{'user-agent':'Mozilla/5.0 Chrome/120','accept':'application/json'}});
    if(!r.ok)return res.status(200).json({items:[]});
    const j=await r.json();
    if(req.query&&req.query.review){const all=(j.products||[]).filter(p=>/^(kimono|top|pants)$/i.test(p.product_type||'')).map(p=>({t:p.title,h:p.handle,a:(p.images||[]).slice(0,8).map(x=>x.src)}));res.setHeader('Cache-Control','no-store');return res.status(200).json({items:all})}
    const items=(j.products||[]).filter(p=>Object.prototype.hasOwnProperty.call(ALLOW,p.handle)&&p.images&&p.images[ALLOW[p.handle]]).map(p=>({t:String(p.title||'').slice(0,60),k:String(p.product_type||'').slice(0,30),i:p.images[ALLOW[p.handle]].src,u:'https://www.bestplan-noplan.com/products/'+p.handle,g:''}));
    res.setHeader('Cache-Control','public,s-maxage=600,stale-while-revalidate=3600');
    res.status(200).json({items});
  }catch(e){res.status(200).json({items:[]})}
};
