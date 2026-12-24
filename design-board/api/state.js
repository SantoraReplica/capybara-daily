const {get,head,put}=require('@vercel/blob');
const OKB=/^[a-z0-9]{12,40}$/, OKN=/^p[12]$/;
// The version comes from head(), not from get(): the CDN rewrites the etag header when it compresses larger files,
// and a rewritten etag never matches on save.
async function read(path){
  let etag=null;
  try{etag=(await head(path)).etag}catch(e){if(!/not.?found|does not exist/i.test(String(e&&(e.name+e.message))))throw e}
  const r=await get(path,{access:'private',useCache:false});
  if(!r||r.statusCode!==200)return {items:[],etag:null};
  const t=await new Response(r.stream).text();
  let items=[];try{items=JSON.parse(t).items||[]}catch(e){}
  return {items,etag};
}
function merge(a,b){
  const m=new Map();
  for(const i of [...a,...b]){
    if(!i||typeof i.id!=='string'||i.id.length>40)continue;
    const o=m.get(i.id);
    if(!o||(+i.u||0)>=(+o.u||0))m.set(i.id,i);
  }
  const cut=Date.now()-7*864e5;
  return [...m.values()].filter(i=>!(i.d&&(+i.u||0)<cut)).slice(0,400);
}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  try{
    const q=req.method==='GET'?req.query:(req.body||{});
    const b=String(q.b||''),n=String(q.n||'');
    if(!OKB.test(b)||!OKN.test(n))return res.status(400).json({error:'bad'});
    const path=`b/${b}/${n}.json`;
    if(req.method==='GET'){const cur=await read(path);return res.status(200).json({items:cur.items})}
    if(req.method!=='POST')return res.status(405).end();
    const inc=Array.isArray(q.items)?q.items.slice(0,400):[];
    for(let k=0;k<4;k++){ // the last try saves without the version check, a saved board beats a perfect merge
      const cur=await read(path);
      const items=merge(cur.items,inc);
      try{
        await put(path,JSON.stringify({items}),{access:'private',contentType:'application/json',allowOverwrite:true,addRandomSuffix:false,...(cur.etag&&k<3?{ifMatch:cur.etag}:{})});
        return res.status(200).json({items});
      }catch(e){if(k===3)throw e}
    }
  }catch(e){res.status(500).json({error:'fail',m:String(e&&e.message||e).slice(0,120)})}
};
