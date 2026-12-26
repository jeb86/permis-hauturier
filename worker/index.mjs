const json = (body,status=200) => Response.json(body,{status,headers:{
  "Cache-Control":"private, no-store","X-Robots-Tag":"noindex","X-Content-Type-Options":"nosniff"
}});
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(path==="/api/health") {
      if(request.method!=="GET") return json({error:"method_not_allowed"},405);
      return json({status:"ok",scope:"worker"});
    }
    if(/^\/api\/(auth(?:\/.*)?|me|progress|media|checkout|stripe\/webhook)$/.test(path))
      return json({error:"not_enabled"},503);
    if(/^\/(api|lab|private)(\/|$)/i.test(path)) return json({error:"not_found"},404);
    return env.ASSETS.fetch(request);
  }
};
