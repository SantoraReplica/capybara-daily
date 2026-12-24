// Temporary, read only, approved by the owner for one search: which saved boards exist and how much is on each. Removed right after.
const {list,get}=require('@vercel/blob'),{createHash}=require('crypto');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(Date.now()>1798107862000||createHash('sha256').update(String(req.query.k||'')).digest('hex')!=='fd5cd060ce71fbe0c90293f6b3147895f23f796d5734db3758e1c2132ccfe424')return res.status(404).end();
  try{
    const all=[];let cursor;
    do{const r=await list({cursor,limit:1000});all.push(...r.blobs);cursor=r.hasMore?r.cursor:null}while(cursor);
    if(req.query.pics)return res.status(200).json(all.filter(x=>/\/img\//.test(x.pathname)).map(x=>[x.pathname.split('/').pop(),x.size,new Date(x.uploadedAt).toISOString().slice(5,19)]).sort((a,b)=>a[2]<b[2]?-1:1));
    const boards=[],other={};
    for(const x of all){
      if(!/^b\/[^/]+\/[^/]+\.json$/.test(x.pathname)){const d=x.pathname.split('/').slice(0,2).join('/');(other[d]=other[d]||[]).push(x.uploadedAt);continue}
      const c={};try{const r=await get(x.pathname,{access:'private',useCache:false});for(const i of JSON.parse(await new Response(r.stream).text()).items||[]){const t=(i.d?'removed ':'')+i.type;c[t]=(c[t]||0)+1}}catch(e){c.error=1}
      boards.push({p:x.pathname,size:x.size,at:x.uploadedAt,c});
    }
    res.status(200).json({total:all.length,boards,other:Object.entries(other).map(([d,a])=>({d,n:a.length,first:a.map(String).sort()[0],dates:a.length<30?a:undefined}))});
  }catch(e){res.status(500).json({error:String(e&&e.message||e).slice(0,160)})}
};
