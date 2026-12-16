import { DurableObject } from "cloudflare:workers";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_PLAYERS = 4;
const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const ALLOWED_ORIGINS = new Set(["https://catxproductions.github.io","http://localhost:8080","http://127.0.0.1:8080"]);
function cors(request) {
  const origin=request.headers.get("Origin")||"";
  if(!ALLOWED_ORIGINS.has(origin)) return null;
  return {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400","Vary":"Origin"};
}
function json(data,status=200,headers={}) { return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}}); }
function cleanName(v) { return String(v||"Voidwalker").replace(/[^a-zA-Z0-9 _-]/g,"").trim().slice(0,18)||"Voidwalker"; }
function makeCode() { const b=crypto.getRandomValues(new Uint8Array(6)); return [...b].map(v=>CODE_CHARS[v%CODE_CHARS.length]).join(""); }
export default {
 async fetch(request,env) {
  const url=new URL(request.url), headers=cors(request);
  if(request.method==="OPTIONS") return headers?new Response(null,{status:204,headers}):new Response("Origin not allowed",{status:403});
  if(url.pathname==="/health"&&request.method==="GET") return json({ok:true,service:"void-born-multiplayer",maxPlayers:MAX_PLAYERS});
  if(!headers) return json({error:"Origin not allowed."},403);
  if(url.pathname==="/api/rooms"&&request.method==="POST") {
   let body; try{body=await request.json()}catch{return json({error:"Invalid JSON body."},400,headers)}
   const playerId=String(body.playerId||"").slice(0,64),name=cleanName(body.name);
   if(!/^[a-zA-Z0-9_-]{8,64}$/.test(playerId)) return json({error:"Invalid player identity."},400,headers);
   for(let i=0;i<5;i++){const code=makeCode(),room=env.GAME_ROOMS.getByName(code),result=await room.createRoom({playerId,name,code});if(result.created)return json({code},201,headers)}
   return json({error:"Could not reserve an invite code. Try again."},503,headers);
  }
  const match=url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{6})$/i);
  if(match&&request.method==="GET"){
   if(request.headers.get("Upgrade")!=="websocket")return json({error:"A WebSocket connection is required."},426,headers);
   const playerId=url.searchParams.get("playerId")||"",name=cleanName(url.searchParams.get("name"));
   if(!/^[a-zA-Z0-9_-]{8,64}$/.test(playerId))return json({error:"Invalid player identity."},400,headers);
   const room=env.GAME_ROOMS.getByName(match[1].toUpperCase());
   return room.fetch(request);
  }
  return json({error:"Not found."},404,headers);
 }
};
export class GameRoom extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping","pong"));}
 async createRoom({playerId,name,code}){
  const old=await this.ctx.storage.get("room");
  if(old&&Date.now()-old.createdAt<ROOM_TTL_MS)return{created:false};
  await this.ctx.storage.put("room",{code,hostId:playerId,hostName:name,createdAt:Date.now()});
  return{created:true};
 }
 async fetch(request){
  const url=new URL(request.url),code=url.pathname.slice("/api/rooms/".length).toUpperCase(),room=await this.ctx.storage.get("room");
  if(!url.pathname.startsWith("/api/rooms/")||!/^[A-Z0-9]{6}$/.test(code)||request.headers.get("Upgrade")!=="websocket")return new Response("Not found",{status:404});
  if(!room||code!==room.code||Date.now()-room.createdAt>=ROOM_TTL_MS)return new Response("Invite code expired or not found.",{status:404});
  const playerId=url.searchParams.get("playerId")||"",name=cleanName(url.searchParams.get("name"));
  if(!/^[a-zA-Z0-9_-]{8,64}$/.test(playerId))return new Response("Invalid player identity.",{status:400});
  const sockets=this.ctx.getWebSockets();
  if(sockets.length>=MAX_PLAYERS)return new Response("Lobby is full.",{status:409});
  if(sockets.some(ws=>ws.deserializeAttachment()?.playerId===playerId))return new Response("That player is already connected.",{status:409});
  const pair=new WebSocketPair(),[client,server]=Object.values(pair);
  this.ctx.acceptWebSocket(server);
  server.serializeAttachment({playerId,name,x:0,y:0,realm:"void",lastStateAt:0});
  const players=this.getPlayers();
  server.send(JSON.stringify({type:"snapshot",code:room.code,hostId:room.hostId,players}));
  this.broadcast({type:"player-joined",player:{id:playerId,name,x:0,y:0,realm:"void"}},server);
  return new Response(null,{status:101,webSocket:client});
 }
 getPlayers(){return this.ctx.getWebSockets().map(ws=>{const a=ws.deserializeAttachment()||{};return{id:a.playerId,name:a.name,x:a.x||0,y:a.y||0,realm:a.realm||"void"};});}
 broadcast(message,except=null){const payload=JSON.stringify(message);for(const ws of this.ctx.getWebSockets())if(ws!==except&&ws.readyState===WebSocket.OPEN){try{ws.send(payload)}catch{}}}
 async webSocketMessage(ws,raw){
  if(typeof raw!=="string"||raw.length>1024)return;let m;try{m=JSON.parse(raw)}catch{return}
  if(m.type!=="state")return;const a=ws.deserializeAttachment();if(!a||Date.now()-a.lastStateAt<60)return;
  const x=Number(m.x),y=Number(m.y),realms=["void","isle","forest","dng"];
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>1e6||Math.abs(y)>1e6||!realms.includes(m.realm))return;
  a.x=x;a.y=y;a.realm=m.realm;a.lastStateAt=Date.now();ws.serializeAttachment(a);
  this.broadcast({type:"player-state",player:{id:a.playerId,name:a.name,x,y,realm:a.realm}},ws);
 }
 async webSocketClose(ws){const a=ws.deserializeAttachment();this.broadcast({type:"player-left",playerId:a?.playerId});if(this.ctx.getWebSockets().length<=1)await this.ctx.storage.setAlarm(Date.now()+15*60*1000);}
 async webSocketError(ws){const a=ws.deserializeAttachment();this.broadcast({type:"player-left",playerId:a?.playerId});}
 async alarm(){if(this.ctx.getWebSockets().length===0)await this.ctx.storage.deleteAll();}
}