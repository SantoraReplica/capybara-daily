module.exports=async(req,res)=>{
  try{
    const r=await fetch('https://www.bestplan-noplan.com/products.json?limit=40',{headers:{'user-agent':'Mozilla/5.0 Chrome/120','accept':'application/json'}});
    if(!r.ok)return res.status(200).json({items:[]});
    const j=await r.json();
    const items=(j.products||[]).filter(p=>p.images&&p.images[0]).slice(0,30).map(p=>({t:String(p.title||'').slice(0,60),k:String(p.product_type||'').slice(0,30),i:p.images[0].src,u:'https://www.bestplan-noplan.com/products/'+p.handle}));
    res.setHeader('Cache-Control','public,s-maxage=3600,stale-while-revalidate=86400');
    res.status(200).json({items});
  }catch(e){res.status(200).json({items:[]})}
};
