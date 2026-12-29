/* The Raisin Incident — optional gameplay layer for Void-Born.
   Keeps the encounter isolated from the existing survival and multiplayer systems. */
(() => {
  "use strict";
  if (window.__raisinIncidentLoaded) return;
  window.__raisinIncidentLoaded = true;

  NAME.raisins = "Raisins";
  const icon = document.createElement("canvas");
  icon.width = icon.height = 40;
  const g = icon.getContext("2d");
  g.fillStyle = "#6d3b22";
  [[13,13,7],[22,11,7],[18,22,8],[27,22,6],[10,27,6]].forEach(([a,b,r]) => {
    g.beginPath(); g.ellipse(a,b,r,r*.68,-.35,0,Math.PI*2); g.fill();
  });
  g.fillStyle = "#b77b42";
  [[12,12],[21,10],[17,21],[26,21],[9,26]].forEach(([a,b]) => {
    g.beginPath(); g.arc(a,b,1.5,0,Math.PI*2); g.fill();
  });
  ICON.raisins = icon.toDataURL();

  const style = document.createElement("style");
  style.textContent = `
    #raisin-warning{position:fixed;z-index:8;top:calc(78px + env(safe-area-inset-top,0px));left:0;right:0;
      text-align:center;pointer-events:none;font:bold clamp(25px,6vw,54px)/1.1 Impact, Haettenschweiler, "Arial Narrow Bold",sans-serif;
      letter-spacing:.045em;color:#ff1717;text-shadow:0 3px 0 #470000,0 0 14px #ff0000,2px 2px 2px #000;
      animation:raisinPulse .65s ease-in-out infinite alternate}
    @keyframes raisinPulse{from{transform:scale(1);opacity:.88}to{transform:scale(1.035);opacity:1}}
    @media(prefers-reduced-motion:reduce){#raisin-warning{animation:none}}
  `;
  document.head.append(style);
  const warning = document.createElement("div");
  warning.id = "raisin-warning";
  warning.textContent = "PROTECT YOUR RASINS";
  warning.hidden = true;
  document.body.append(warning);

  let raisinSpawnClock = 12;
  let timmyRollClock = 0;
  let timmy = null;
  let warningClock = 0;
  let encounterClock = 0;

  const carriedRaisins = () => (inv || []).concat(bag || []).reduce(
    (n, item) => n + (item && item.id === "raisins" ? item.n : 0), 0
  );
  const removeRaisins = () => {
    let stolen = 0;
    for (const list of [inv, bag]) for (let i=0;i<list.length;i++) {
      const item = list[i];
      if (item && item.id === "raisins") { stolen += item.n; list[i] = null; }
    }
    hot();
    return stolen;
  };
  const randomPoint = (distanceMin, distanceMax) => {
    const a = R() * Math.PI * 2;
    const distance = distanceMin + R() * (distanceMax-distanceMin);
    return {x:p.x+Math.cos(a)*distance,y:p.y+Math.sin(a)*distance};
  };

  const originalReset = window.reset;
  window.reset = function(...args) {
    const result = originalReset.apply(this,args);
    raisinSpawnClock = 12;
    timmyRollClock = 0;
    timmy = null;
    warningClock = 0;
    warning.hidden = true;
    return result;
  };

  const originalUpdate = window.update;
  window.update = function(dt,...args) {
    const result = originalUpdate.call(this,dt,...args);
    if (!run || !p || ti >= 0 || ani) return result;

    // Raisins are ordinary world pickups and are stored with the current world,
    // so the existing world-save system persists them automatically.
    raisinSpawnClock -= dt;
    if (raisinSpawnClock <= 0) {
      raisinSpawnClock = 38 + R()*24;
      const current = worlds && worlds[realm];
      if (current && current.filter(o=>o.k==="raisin").length < 5) {
        const point = randomPoint(170,390);
        if (!current.some(o=>Math.hypot(o.x-point.x,o.y-point.y)<45)) {
          current.push({k:"raisin",x:point.x,y:point.y,r:12,hp:1,max:1});
        }
      }
    }

    const current = worlds && worlds[realm];
    if (current) {
      for (let i=current.length-1;i>=0;i--) {
        const item=current[i];
        if (item.k==="raisin" && D(item,p)<27) {
          add("raisins",1);
          current.splice(i,1);
          say("You picked up a handful of raisins.");
        }
      }
    }

    if (timmy) {
      const dx=p.x-timmy.x,dy=p.y-timmy.y,d=Math.hypot(dx,dy)||1;
      timmy.x += dx/d * 158 * dt;
      timmy.y += dy/d * 158 * dt;
      timmy.a = Math.atan2(dy,dx);
      encounterClock += dt;
      if (d < p.r+timmy.r+5) {
        const stolen=removeRaisins();
        timmy=null;
        warning.hidden=true;
        warningClock=0;
        say(stolen ? "TIMMY TURNER STOLE "+stolen+" RAISIN"+(stolen===1?"":"S")+"!" : "Timmy couldn't find any raisins.");
        snd(170,.35,"sawtooth",.07,-100);
      }
    } else if (carriedRaisins()>0) {
      timmyRollClock += dt;
      if (timmyRollClock >= 60) {
        timmyRollClock -= 60;
        if (R() < .05) {
          const point=randomPoint(330,430);
          timmy={x:point.x,y:point.y,r:15,a:0};
          encounterClock=0;
          warningClock=7;
          warning.hidden=false;
          say("OH NO. IT'S TIMMY.");
          snd(440,.2,"square",.06,440);
          setTimeout(()=>snd(660,.24,"square",.06,-220),180);
        }
      }
    } else {
      // The minute counter only advances while the player has raisins.
      timmyRollClock=0;
    }

    if (warningClock>0) {
      warningClock-=dt;
      if (warningClock<=0 && !timmy) warning.hidden=true;
    }
    return result;
  };

  const originalDraw = window.draw;
  window.draw = function(...args) {
    originalDraw.apply(this,args);
    if (!p || !c || !x) return;
    const w=c.clientWidth,h=c.clientHeight;
    x.save();
    x.setTransform(devicePixelRatio||1,0,0,devicePixelRatio||1,0,0);
    if (worlds && worlds[realm]) {
      for (const item of worlds[realm]) if (item.k==="raisin") {
        const sx=w/2+item.x-p.x,sy=h/2+item.y-p.y;
        if(sx< -25||sy< -25||sx>w+25||sy>h+25)continue;
        x.fillStyle="#0008";x.beginPath();x.ellipse(sx,sy+9,12,4,0,0,Math.PI*2);x.fill();
        x.fillStyle="#6d3b22";
        [[-5,-2,5],[3,-5,5],[0,4,6]].forEach(([a,b,r])=>{
          x.beginPath();x.ellipse(sx+a,sy+b,r,r*.68,-.35,0,Math.PI*2);x.fill();
        });
        x.fillStyle="#d5a16a";x.font="10px Georgia";x.textAlign="center";x.fillText("RAISINS",sx,sy-15);
      }
    }
    if (timmy) {
      const sx=w/2+timmy.x-p.x,sy=h/2+timmy.y-p.y;
      if(sx> -45&&sy> -45&&sx<w+45&&sy<h+45) {
        x.fillStyle="#0008";x.beginPath();x.ellipse(sx,sy+18,18,6,0,0,Math.PI*2);x.fill();
        // A small, readable cartoon-like secret NPC silhouette.
        x.fillStyle="#f2c18b";x.beginPath();x.arc(sx,sy-7,10,0,Math.PI*2);x.fill();
        x.fillStyle="#e7a52e";x.beginPath();x.moveTo(sx-10,sy-12);x.lineTo(sx-7,sy-23);x.lineTo(sx,sy-16);x.lineTo(sx+6,sy-24);x.lineTo(sx+11,sy-10);x.fill();
        x.fillStyle="#a46bff";x.fillRect(sx-10,sy+2,20,17);
        x.fillStyle="#fff";x.fillRect(sx-5,sy-9,3,3);x.fillRect(sx+3,sy-9,3,3);
        x.fillStyle="#ff1717";x.font="bold 12px Georgia";x.textAlign="center";x.fillText("TIMMY",sx,sy-30);
      }
    }
    x.restore();
  };
})();