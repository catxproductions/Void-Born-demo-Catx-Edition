/* The Raisin Incident — gameplay extension for Void Born.
   Uses the game's existing world objects, inventory, update loop and canvas renderer. */
(() => {
  "use strict";
  if (window.__raisinIncidentLoaded) return;
  window.__raisinIncidentLoaded = true;

  NAME.raisins = "Raisins";
  const icon = document.createElement("canvas");
  icon.width = icon.height = 40;
  const ig = icon.getContext("2d");
  ig.fillStyle = "#6d3b22";
  [[13,13,7],[22,11,7],[18,22,8],[27,22,6],[10,27,6]].forEach(([a,b,r]) => {
    ig.beginPath(); ig.ellipse(a,b,r,r*.68,-.35,0,Math.PI*2); ig.fill();
  });
  ig.fillStyle = "#b77b42";
  [[12,12],[21,10],[17,21],[26,21],[9,26]].forEach(([a,b]) => {
    ig.beginPath(); ig.arc(a,b,1.5,0,Math.PI*2); ig.fill();
  });
  ICON.raisins = icon.toDataURL();

  const style = document.createElement("style");
  style.textContent = `
    #raisin-warning{position:fixed;z-index:8;top:calc(78px + env(safe-area-inset-top,0px));left:0;right:0;
      text-align:center;pointer-events:none;font:bold clamp(25px,6vw,54px)/1.1 Impact,Haettenschweiler,"Arial Narrow Bold",sans-serif;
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

  let spawnClock = 16, rollClock = 0, timmy = null, warningClock = 0;
  const carried = () => [...inv, ...bag].reduce((n, item) =>
    n + (item && item.id === "raisins" ? (Number(item.n) || 0) : 0), 0);

  function removeRaisins() {
    let stolen = 0;
    for (const list of [inv, bag]) for (let i=0; i<list.length; i++) {
      const item = list[i];
      if (item && item.id === "raisins") { stolen += Number(item.n) || 0; list[i] = null; }
    }
    hot();
    return stolen;
  }

  function pointFromPlayer(min, max) {
    const a = R() * Math.PI * 2, d = min + R() * (max-min);
    return {x:p.x+Math.cos(a)*d, y:p.y+Math.sin(a)*d};
  }

  const baseReset = window.reset;
  if (typeof baseReset === "function") window.reset = function(...args) {
    const result = baseReset.apply(this,args);
    spawnClock = 16; rollClock = 0; timmy = null; warningClock = 0; warning.hidden = true;
    return result;
  };

  const baseUpdate = window.update;
  if (typeof baseUpdate === "function") window.update = function(dt,...args) {
    const result = baseUpdate.call(this,dt,...args);
    if (!run || !p || ti >= 0 || ani || !Array.isArray(objs)) return result;

    spawnClock -= dt;
    if (spawnClock <= 0) {
      spawnClock = 42 + R()*24;
      if (objs.filter(o => o.k === "raisin").length < 5) {
        const q = pointFromPlayer(180, 390);
        if (!objs.some(o => D(o,q) < 45)) objs.push({k:"raisin",x:q.x,y:q.y,r:12,hp:1,max:1});
      }
    }

    for (let i=objs.length-1; i>=0; i--) {
      const item=objs[i];
      if (item.k === "raisin" && D(item,p) < p.r + 13) {
        add("raisins",1);
        objs.splice(i,1);
        say("You picked up a handful of raisins.");
      }
    }

    if (timmy) {
      const dx=p.x-timmy.x, dy=p.y-timmy.y, distance=Math.hypot(dx,dy)||1;
      timmy.x += dx/distance * 158 * dt;
      timmy.y += dy/distance * 158 * dt;
      timmy.a = Math.atan2(dy,dx);
      if (distance < p.r + timmy.r + 5) {
        const stolen=removeRaisins();
        timmy=null; warning.hidden=true; warningClock=0; rollClock=0;
        say(stolen ? "TIMMY TURNER STOLE "+stolen+" RAISIN"+(stolen===1?"":"S")+"!" : "Timmy couldn't find any raisins.");
        snd(170,.35,"sawtooth",.07,-100);
      }
    } else if (carried() > 0) {
      rollClock += dt;
      if (rollClock >= 60) {
        rollClock -= 60;
        if (R() < .05) {
          const q=pointFromPlayer(330,470);
          timmy={x:q.x,y:q.y,r:15,a:0};
          warningClock=7; warning.hidden=false;
          say("OH NO. IT'S TIMMY.");
          snd(440,.2,"square",.06,440);
        }
      }
    } else {
      rollClock=0;
    }

    if (warningClock > 0) {
      warningClock -= dt;
      if (warningClock <= 0 && !timmy) warning.hidden=true;
    }
    return result;
  };

  const baseDraw = window.draw;
  if (typeof baseDraw === "function") window.draw = function(...args) {
    const result=baseDraw.apply(this,args);
    if (!p || !x || !c || !Array.isArray(objs)) return result;
    const w=c.clientWidth, h=c.clientHeight, scale=devicePixelRatio||1;
    x.save();
    x.setTransform(scale,0,0,scale,0,0);

    for (const item of objs) if (item.k === "raisin") {
      const sx=w/2+item.x-p.x, sy=h/2+item.y-p.y;
      if(sx< -25||sy< -25||sx>w+25||sy>h+25) continue;
      x.fillStyle="#0008"; x.beginPath(); x.ellipse(sx,sy+9,12,4,0,0,Math.PI*2); x.fill();
      x.fillStyle="#6d3b22";
      [[-5,-2,5],[3,-5,5],[0,4,6]].forEach(([a,b,r])=>{
        x.beginPath(); x.ellipse(sx+a,sy+b,r,r*.68,-.35,0,Math.PI*2); x.fill();
      });
      x.fillStyle="#d5a16a"; x.font="10px Georgia"; x.textAlign="center"; x.fillText("RAISINS",sx,sy-15);
    }

    if (timmy) {
      const sx=w/2+timmy.x-p.x, sy=h/2+timmy.y-p.y;
      if(sx> -45&&sy> -45&&sx<w+45&&sy<h+45) {
        x.fillStyle="#0008"; x.beginPath(); x.ellipse(sx,sy+18,18,6,0,0,Math.PI*2); x.fill();
        x.fillStyle="#f2c18b"; x.beginPath(); x.arc(sx,sy-7,10,0,Math.PI*2); x.fill();
        x.fillStyle="#e7a52e"; x.beginPath(); x.moveTo(sx-10,sy-12); x.lineTo(sx-7,sy-23); x.lineTo(sx,sy-16); x.lineTo(sx+6,sy-24); x.lineTo(sx+11,sy-10); x.fill();
        x.fillStyle="#a46bff"; x.fillRect(sx-10,sy+2,20,17);
        x.fillStyle="#fff"; x.fillRect(sx-5,sy-9,3,3); x.fillRect(sx+3,sy-9,3,3);
        x.fillStyle="#ff1717"; x.font="bold 12px Georgia"; x.textAlign="center"; x.fillText("TIMMY",sx,sy-30);
      }
    }
    x.restore();
    return result;
  };
})();