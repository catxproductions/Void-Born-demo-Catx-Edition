(() => {
 const $=id=>document.getElementById(id),panel=$("mp-panel");if(!panel)return;
 const API_BASE="https://void-born-multiplayer.dominik112911.workers.dev";
 let socket=null,roomCode=null,remotePlayers=new Map(),lastSent=0;
 let playerId=localStorage.getItem("voidborn_player_id");
 if(!playerId){playerId=crypto.randomUUID().replace(/-/g,"");localStorage.setItem("voidborn_player_id",playerId);}
 const status=s=>$("mp-status").textContent=s;
 const name=()=>$("mp-name").value.trim().slice(0,18)||"Voidwalker";
 const showLobby=v=>{$("mp-lobby").hidden=!v;$("mp-connect").hidden=v;};
 function roster(extra=[]){const list=$("mp-player-list");list.replaceChildren();const all=[{id:playerId,name:name()},...remotePlayers.values()];for(const p of all){const li=document.createElement("li");li.textContent=p.name+(p.id===playerId?" (You)":"");list.append(li);} }
 function connect(code){
  if(socket)socket.close();status("Connecting to lobby…");
  const url=new URL(API_BASE+"/api/rooms/"+encodeURIComponent(code));url.searchParams.set("playerId",playerId);url.searchParams.set("name",name());
  socket=new WebSocket(url.toString().replace(/^https:/,"wss:").replace(/^http:/,"ws:"));
  socket.addEventListener("open",()=>status("Connected. Joining lobby…"));
  socket.addEventListener("message",event=>{let m;try{m=JSON.parse(event.data)}catch{return}
   if(m.type==="snapshot"){roomCode=m.code;remotePlayers=new Map((m.players||[]).filter(p=>p.id!==playerId).map(p=>[p.id,p]));$("mp-code-display").textContent=roomCode;roster();showLobby(true);status("Lobby ready. Share the code with up to three friends.");}
   else if(m.type==="player-joined"){remotePlayers.set(m.player.id,m.player);roster();status(m.player.name+" joined the lobby.");}
   else if(m.type==="player-left"){remotePlayers.delete(m.playerId);roster();status("A player left the lobby.");}
   else if(m.type==="player-state"){if(m.player.id!==playerId)remotePlayers.set(m.player.id,m.player);}
  });
  socket.addEventListener("close",()=>{roomCode=null;remotePlayers.clear();showLobby(false);status("Disconnected from the lobby.");});
  socket.addEventListener("error",()=>status("Could not connect. Check the invite code and try again."));
 }
 async function createLobby(){
  status("Creating a private lobby…");
  try{const r=await fetch(API_BASE+"/api/rooms",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerId,name:name()})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Could not create lobby.");connect(data.code);}
  catch(e){status(e.message||"Could not reach the multiplayer service.");}
 }
 $("mp-open").addEventListener("click",()=>{$("menu").hidden=true;panel.hidden=false;$("mp-name").value=localStorage.getItem("voidborn_player_name")||"";});
 $("mp-back").addEventListener("click",()=>{if(socket)socket.close();socket=null;roomCode=null;remotePlayers.clear();panel.hidden=true;$("menu").hidden=false;});
 $("mp-create").addEventListener("click",()=>{localStorage.setItem("voidborn_player_name",name());createLobby();});
 $("mp-join").addEventListener("click",()=>{const code=$("mp-invite").value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){status("Invite codes must be six letters or numbers.");return;}localStorage.setItem("voidborn_player_name",name());connect(code);});
 $("mp-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(roomCode||"");status("Invite code copied.");}catch{status("Your invite code is "+roomCode+". Copy it manually.");}});
 $("mp-start-new").addEventListener("click",()=>{panel.hidden=true;if(typeof showSlots==="function")showSlots("new");});
 $("mp-load-save").addEventListener("click",()=>{panel.hidden=true;if(typeof showSlots==="function")showSlots("load");});
 $("slot-back").addEventListener("click",()=>{if(socket&&socket.readyState===WebSocket.OPEN){$("menu").hidden=true;panel.hidden=false;}});
 $("mp-leave").addEventListener("click",()=>{if(socket)socket.close(1000,"Player left");socket=null;roomCode=null;remotePlayers.clear();showLobby(false);status("You left the lobby.");});
 window.addEventListener("beforeunload",()=>{if(socket)socket.close();});
 const originalDraw=window.draw;
 if(typeof originalDraw==="function")window.draw=function(dark){originalDraw(dark);if(!remotePlayers.size||!p||!c||!x)return;const w=c.clientWidth,h=c.clientHeight;for(const player of remotePlayers.values()){if(player.realm!==realm)continue;const sx=w/2+player.x-p.x,sy=h/2+player.y-p.y;if(sx< -40||sy< -40||sx>w+40||sy>h+40)continue;x.fillStyle="#7ef0e055";x.beginPath();x.arc(sx,sy,22,0,Math.PI*2);x.fill();x.fillStyle="#7ef0e0";x.beginPath();x.arc(sx,sy,13,0,Math.PI*2);x.fill();x.fillStyle="#140a24";x.beginPath();x.arc(sx,sy,4,0,Math.PI*2);x.fill();x.fillStyle="#e8ddc8";x.font="12px Georgia";x.textAlign="center";x.fillText(player.name,sx,sy-23);}};
 window.setInterval(()=>{if(socket&&socket.readyState===WebSocket.OPEN&&run&&p&&performance.now()-lastSent>=100){lastSent=performance.now();socket.send(JSON.stringify({type:"state",x:p.x,y:p.y,realm:realm}));}},50);
})();