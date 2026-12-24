// Temporary: lists the saved boards so a lost one can be found. Needs a key; only its hash is stored here.
const {list}=require('@vercel/blob'),{createHash}=require('crypto');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(createHash('sha256').update(String(req.query.k||'')).digest('hex')!=='f777ac8faf1388afbbf61343e171c0755aca9620fc574bd1a714bed88a2d32f2')return res.status(404).end();
  try{const out=[];let cursor;do{const r=await list({cursor,limit:1000});out.push(...r.blobs.map(x=>[x.pathname,x.size,x.uploadedAt]));cursor=r.hasMore?r.cursor:null}while(cursor);res.status(200).json(out)}
  catch(e){res.status(500).json({error:'fail'})}
};
