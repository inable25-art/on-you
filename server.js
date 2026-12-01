const http=require("http"),fs=require("fs"),path=require("path");
const PORT=process.env.PORT||3000,DIR=process.env.DATA_DIR||path.join(__dirname,"data"),FILE=path.join(DIR,"entries.json");
fs.mkdirSync(DIR,{recursive:true});
let DB={};try{DB=JSON.parse(fs.readFileSync(FILE,"utf8"))}catch(e){}
const persist=()=>{const t=FILE+".tmp";fs.writeFileSync(t,JSON.stringify(DB));fs.renameSync(t,FILE)};
http.createServer((req,res)=>{
 const u=req.url.split("?")[0];
 if(u==="/api/entries"&&req.method==="GET"){res.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});return res.end(JSON.stringify(Object.values(DB)))}
 if(u==="/api/entries"&&req.method==="POST"){let b="";req.on("data",c=>{b+=c;if(b.length>8000)req.destroy()});
  req.on("end",()=>{try{const v=JSON.parse(b),day=+v.day,nick=String(v.nick||"").trim().slice(0,12),text=String(v.text||"").slice(0,1000);
   if(!(day>=1&&day<=25)||!nick)throw 0;DB[day+"_"+nick]={day,nick,text,ts:Date.now()};persist();res.writeHead(200);res.end("ok")}catch(e){res.writeHead(400);res.end("bad")}});return}
 if(u==="/"||u==="/index.html"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});return res.end(fs.readFileSync(path.join(__dirname,"public","index.html")))}
 res.writeHead(404);res.end("not found")}).listen(PORT,()=>console.log("listening "+PORT));
