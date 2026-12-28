const cars = [
  ['NR-01','Starter',0,220,62,38,'#23c7e8'],['Viper X','Qizil',25000,240,68,43,'#ef355f'],['Falcon','Qizil',35000,248,72,47,'#ff7445'],['Shadow','Qora',50000,255,76,52,'#62708f'],['Nova','Sariq',65000,260,78,56,'#ffc44d'],
  ['Apex','Moviy',80000,268,81,60,'#4aa4ff'],['Blitz','Yashil',95000,275,84,64,'#48d59d'],['Phantom','Binafsha',120000,282,86,68,'#9b72ff'],['Inferno','Qizil',145000,288,88,72,'#ff3d29'],['Storm','Oq',175000,295,91,76,'#dce9f2'],
  ['Titan','Ko‘k',210000,302,93,80,'#2467c9'],['Spectre','Yashil',250000,310,95,84,'#57dc71'],['Raptor','To‘q sariq',300000,318,97,88,'#d94c16'],['Hyperion','Moviy',350000,328,98,92,'#00b4d8'],['Eclipse','Qora',450000,340,100,100,'#1d2230']
].map((c,i)=>({id:i,name:c[0],type:c[1],price:c[2],speed:c[3],accel:c[4],handling:c[5],color:c[6]}));

const saved = JSON.parse(localStorage.getItem('neonRacerSave') || 'null');
const state = saved ? {coins:saved.coins ?? 50000,owned:saved.owned ?? [0],selected:saved.selected ?? 0} : {coins:50000,owned:[0],selected:0};
function save(){localStorage.setItem('neonRacerSave',JSON.stringify(state));}
function format(n){return n.toLocaleString('uz-UZ').replace(/,/g,' ')}
function refreshCoins(){document.querySelectorAll('#coins,#garageCoins').forEach(el=>el.textContent=format(state.coins));document.querySelector('#garageCount').textContent=`${state.owned.length}/15`;}
refreshCoins();

const raceView=document.querySelector('#raceView'),garageView=document.querySelector('#garageView'),carGrid=document.querySelector('#carGrid');
function switchView(view){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));document.querySelector(`#${view}View`).classList.add('active');document.querySelector(`[data-view="${view}"]`).classList.add('active');}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>switchView(t.dataset.view));

document.querySelector('#garageBtn').onclick=()=>{document.querySelector('#resultModal').classList.add('hidden');switchView('garage')};

function carSvg(color){return `<svg class="car-svg" viewBox="0 0 240 110" style="--car-color:${color}" aria-hidden="true"><ellipse cx="120" cy="96" rx="82" ry="8" fill="#000" opacity=".55"/><path class="body" d="M31 73l18-31 45-11 67 7 30 31 16 11-6 14H38l-7-21z"/><path d="M70 43l27-9h55l25 17-108-1z" fill="#394f62"/><path class="glass" d="M76 45l24-8h24v19H70z"/><path class="glass" d="M130 36h20l22 16h-42z"/><path d="M38 72l28 1 12-16 91 2 24 15 15 5-6 10H37z" fill="${color}" opacity=".9"/><circle class="wheel" cx="62" cy="82" r="18"/><circle cx="62" cy="82" r="7" fill="#9aa8b7"/><circle class="wheel" cx="178" cy="82" r="18"/><circle cx="178" cy="82" r="7" fill="#9aa8b7"/><path class="light" d="M197 65l16 4-2 8-17-3z"/><path d="M34 62l20-6-6 12z" fill="#ffb5b5"/></svg>`}
function renderGarage(){carGrid.innerHTML=cars.map((car,i)=>{const owned=state.owned.includes(i);return `<article class="car-card ${state.selected===i?'selected':''} ${owned?'':'locked'}"><div class="car-card-head"><div><span>${String(i+1).padStart(2,'0')} • ${car.type}</span><h3>${car.name}</h3></div></div><div class="car-art">${carSvg(car.color)}</div><div class="stats"><div class="stat">TEZLIK<div><i style="width:${car.speed/340*100}%"></i></div></div><div class="stat">BOSHLASH<div><i style="width:${car.accel}%"></i></div></div></div><button class="buy-btn ${owned?'owned':''}" data-id="${i}">${owned?(state.selected===i?'TANLANGAN':'TANLASH'):format(car.price)+' ●'}</button></article>`}).join('');carGrid.querySelectorAll('.buy-btn').forEach(btn=>btn.onclick=()=>{const i=+btn.dataset.id;if(state.owned.includes(i)){state.selected=i}else if(state.coins>=cars[i].price){state.coins-=cars[i].price;state.owned.push(i);state.selected=i}else{btn.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:220})}save();refreshCoins();renderGarage();});}
renderGarage();

const canvas=document.querySelector('#raceCanvas'),ctx=canvas.getContext('2d');
let race=null,keys={},raf=0;
window.addEventListener('keydown',e=>{keys[e.key.toLower]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','w','a','s','d'].includes(e.key))e.prevent=false});
window.addEventListener('keyup',e=>keys[e.key.toLower]=false);

function roadPoint(z,offset){const horizon=180,zScale=Math.max(.05,1-z/1.4),roadW=120+(canvas.width-120)*zScale;return{x:canvas.width/2+offset*roadW,y:horizon+(canvas.height-horizon)*zScale,w:roadW}}
function drawCar(x,y,w,color,player=false){ctx.save();ctx.translate(x,y);ctx.scale(w/84,w/84);ctx.shadowBlur=player?18:8;ctx.shadowColor=color;ctx.fillStyle='#05070d';ctx.fillRect(-34,-3,68,10);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-34,2);ctx.lineTo(-27,-18);ctx.lineTo(-12,-30);ctx.lineTo(18,-30);ctx.lineTo(34,-13);ctx.lineTo(38,8);ctx.lineTo(-38,8);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(185,225,238,.8)';ctx.beginPath();ctx.moveTo(-12,-27);ctx.lineTo(8,-27);ctx.lineTo(20,-12);ctx.lineTo(-21,-12);ctx.closePath();ctx.fill();ctx.fillStyle='#020305';ctx.fillRect(-31,4,12,7);ctx.fillRect(19,4,12,7);ctx.fillStyle='#dffaff';ctx.fillRect(-29,-8,7,3);ctx.fillRect(22,-8,7,3);ctx.restore();}
function drawScene(){const w=canvas.width,h=canvas.height;const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#090e1c');sky.addColorStop(.35,'#18213a');sky.addColorStop(.36,'#090d18');sky.addColorStop(1,'#050711');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#0a1020';for(let i=0;i<18;i++){let bw=40+(i%4)*12,x=i*58-30+race.scroll*.03%58;ctx.fillRect(x,70+(i%3)*20,bw,110-(i%3)*15);ctx.fillStyle='rgba(51,214,255,.12)';for(let j=0;j<5;j++)ctx.fillRect(x+8+j*9,90+(i%3)*15,3,3);ctx.fillStyle='#0a1020'}
  for(let z=1.4;z>.04;z-=.07){const p1=roadPoint(z,.0),p2=roadPoint(z-.07,.0);ctx.fillStyle=Math.floor((z-race.distance*.05)*20)%2?'#121a27':'#101723';ctx.beginPath();ctx.moveTo(p1.x-p1.w,p1.y);ctx.lineTo(p1.x+p1.w,p1.y);ctx.lineTo(p2.x+p2.w,p2.y);ctx.lineTo(p2.x-p2.w,p2.y);ctx.fill();ctx.fillStyle='#6edcff';ctx.globalAlpha=.7;ctx.fillRect(p1.x-p1.w-3,p1.y,3,Math.max(2,p1.w-p2.w));ctx.fillRect(p1.x+p1.w,p1.y,3,Math.max(2,p1.w-p2.w));ctx.globalAlpha=1}
  ctx.fillStyle='rgba(51,214,255,.25)';for(let z=.15;z<1.35;z+=.16){const p=roadPoint(z,0);ctx.fillRect(p.x-p.w*.22,p.y,3,Math.max(2,12*p.w/500));ctx.fillRect(p.x+p.w*.22,p.y,3,Math.max(2,12*p.w/500));}
  race.opponents.forEach(o=>{const z=((o.z-race.distance)+1.5)%1.5;if(z>.05&&z<1.35){const laneOffset=o.lane+race.shake*.01;const p=roadPoint(z,laneOffset);drawCar(p.x,p.y,p.w*.08,o.color)}});
  const player=roadPoint(.05,race.playerLane);drawCar(player.x,h-105,Math.min(100,w*.12),cars[state.selected].color,true);
}

function startRace(){if(race?.running)return;document.querySelector('#resultModal').classList.add('hidden');race={running:true,finished:false,distance:0,speed:0,playerLane:0,scroll:0,shake:0,opponents:cars.slice(1,6).map((c,i)=>({lane:[-.65,-.32,.32,.65,.0][i],z:.45+i*.18,progress:0,speed:55+cars[state.selected].speed*.035+i*2,color:c.color}))};
  document.querySelector('#startRace').disabled=true;const cd=document.querySelector('#countdown');let n=3;cd.textContent=n;cd.classList.add('show');const timer=setInterval(()=>{n--;if(n>0)cd.textContent=n;else if(n===0)cd.textContent='BOR!';else{clearInterval(timer);cd.classList.remove('show');runRace()}},700)}
function runRace(){race.running=true;cancelAnimationFrame(raf);loop()}
document.querySelector('#startRace').onclick=startRace;
document.querySelector('#againBtn').onclick=startRace;

function loop() {
  if (!race || race.finished) return;
  const car = cars[state.selected];
  const left = keys.ArrowLeft || keys.a, right = keys.ArrowRight || keys.d;
  const up = keys.ArrowUp || keys.w, down = keys.ArrowDown || keys.s;
  if (left) race.playerLane -= .032 * (car.handling / 55);
  if (right) race.playerLane += .032 * (car.handling / 55);
  race.playerLane = Math.max(-.82, Math.min(.82, race.playerLane));

  const nitro = keys[' '] ? 1.22 : 1;
  const target = up ? car.speed * nitro : down ? 65 : (155 + car.accel * 1.05) * nitro;
  race.speed += (target - race.speed) * .055;
  race.distance += race.speed * .00019;
  race.scroll += race.speed * .16;
  race.shake *= .88;

  race.opponents.forEach(o => {
    o.progress += o.speed * .000145;
    if (Math.abs(o.progress-race.distance)<.075 && Math.abs(o.lane-race.playerLane)<.22) {
      race.speed *= .82; o.progress -= .07; race.shake=9;
    }
  });

  document.querySelector('#speed').textContent = Math.round(race.speed) + ' KM/S';
  document.querySelector('#progressBar span').style.width = Math.min(100,race.distance/2.4*100)+'%';
  const aiAhead = race.opponents.filter(o => o.progress > race.distance).length;
  const peerAhead = [...multiplayerPeers.values()].filter(p => p.distance > race.distance).length;
  document.querySelector('#position').textContent = Math.min(6, aiAhead + peerAhead + 1);
  drawScene();

  if (race.distance >= 2.4) { finishRace(); return; }
  raf = requestAnimationFrame(loop);
}

window.addEventListener('keydown', e => {
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','w','a','s','d'].includes(e.key)) e.preventDefault();
});

function finishRace(){race.finished=true;race.running=false;cancelAnimationFrame(raf);const won=document.querySelector('#position').textContent==='1';if(won){state.coins+=10000;save();refreshCoins()}const modal=document.querySelector('#resultModal');document.querySelector('#resultEyebrow').textContent=won?'POYGA YUTDI':'POYGA TUGADI';document.querySelector('#resultTitle').textContent=won?'G‘alaba!':'Urinishga oshqin';document.querySelector('#resultReward').innerHTML=won?'+10 000 <span class="coin">●</span>':'Mukofot olinmadi';modal.classList.remove('hidden');document.querySelector('#startRace').disabled=false}

// 3D Neon Racer — tasviriy va multiplayer yangilanishlari
const multiplayerPeers = new Map();
let socket = null;
let roomCode = null;
let playerId = null;

function connectOnline() {
  if (socket && socket.readyState < 2) return;
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${protocol}//${location.host}/`);
  socket.onopen = () => {
    if (roomCode) socket.send(JSON.stringify({type:'join', code:roomCode, name:'O‘yinchi', car:state.selected}));
  };
  socket.onmessage = event => {
    let msg; try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.type === 'joined') {
      roomCode = msg.code;
      playerId = msg.id;
      updateLobby(msg.players);
    }
    if (msg.type === 'players') updateLobby(msg.players);
    if (msg.type === 'state' && msg.id !== playerId) multiplayerPeers.set(msg.id, {distance:msg.distance, lane:msg.lane, speed:msg.speed, car:msg.car, name:msg.name});
    if (msg.type === 'start') {
      document.querySelector('#lobbyModal').classList.add('hidden');
      if (typeof oldStartRace === 'function') oldStartRace(); else startRace();
    }
  };
  socket.onclose = () => setTimeout(connectOnline, 1500);
}

function updateLobby(players) {
  document.querySelector('#roomInfo').classList.remove('hidden');
  document.querySelector('#roomCodeText').textContent = roomCode;
  document.querySelector('#playerCount').textContent = players.length;
  document.querySelector('#lobbyPlayers').innerHTML = players.map((p,i) => `<div class="lobby-player"><i></i>${p.name || 'O‘yinchi'} ${i === 0 ? '• XOJAYIN' : ''}</div>`).join('');
}

document.querySelector('#multiplayerBtn').onclick = () => document.querySelector('#lobbyModal').classList.remove('hidden');
document.querySelector('#closeLobby').onclick = () => document.querySelector('#lobbyModal').classList.add('hidden');
document.querySelector('#createRoom').onclick = () => {
  roomCode = Math.random().toString(36).replace(/[^a-z]/g,'').slice(0,5).toUpperCase();
  connectOnline();
  setTimeout(() => socket?.send(JSON.stringify({type:'join',code:roomCode,name:'O‘yinchi',car:state.selected})), 100);
};
document.querySelector('#joinRoom').onclick = () => {
  roomCode = document.querySelector('#roomCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
  if (!roomCode) return;
  connectOnline();
  setTimeout(() => socket?.send(JSON.stringify({type:'join',code:roomCode,name:'O‘yinchi',car:state.selected})), 100);
};

const originalLoop = typeof loop === 'function' ? loop : null;

function drawScene3D() {
  const w = canvas.width, h = canvas.height;
  const horizon = h * 0.32;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#030512'); sky.addColorStop(.65, '#111943'); sky.addColorStop(1, '#6a215f');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // Shahar siluetlari
  ctx.fillStyle = '#090d20';
  for (let i = 0; i < 26; i++) {
    const bh = 45 + (i * 37 % 120), bw = 28 + (i * 11 % 32);
    const x = i * 38 - 20;
    ctx.fillRect(x, horizon - bh, bw, bh);
    ctx.fillStyle = i % 3 ? 'rgba(78,220,255,.28)' : 'rgba(255,72,139,.25)';
    for (let yy = horizon-bh+10; yy < horizon-8; yy += 15) for (let xx=x+7; xx<x+bw-5; xx+=12) ctx.fillRect(xx,yy,3,4);
    ctx.fillStyle = '#090d20';
  }

  // Neon osmon chizig'i
  const sun = ctx.createRadialGradient(w*.72,horizon*.72,2,w*.72,horizon*.72,80);
  sun.addColorStop(0,'rgba(255,118,177,.72)'); sun.addColorStop(.25,'rgba(255,72,139,.22)'); sun.addColorStop(1,'rgba(255,72,139,0)');
  ctx.fillStyle=sun; ctx.fillRect(w*.55,0,w*.35,horizon);

  // Yuzlab chuqurlik segmentlari bilan 3D yo‘l
  for (let i = 80; i >= 0; i--) {
    const z0 = i / 80, z1 = (i - 1) / 80;
    const y0 = horizon + (h-horizon) * Math.pow(z0, 1.55);
    const y1 = horizon + (h-horizon) * Math.pow(z1, 1.55);
    const w0 = 12 + w * .62 * Math.pow(z0, 1.18);
    const w1 = 12 + w * .62 * Math.pow(z1, 1.18);
    const curve = Math.sin((race?.distance || 0)*.9 + z0*2.4) * w*.10*z0;
    const c0 = w/2 + curve, c1 = w/2 + Math.sin((race?.distance||0)*.9+z1*2.4)*w*.10*z1;

    ctx.fillStyle = ((i + Math.floor((race?.distance||0)*18)) % 2) ? '#161e31' : '#111829';
    ctx.beginPath(); ctx.moveTo(c0-w0/2,y0); ctx.lineTo(c0+w0/2,y0); ctx.lineTo(c1+w1/2,y1); ctx.lineTo(c1-w1/2,y1); ctx.fill();

    ctx.fillStyle = i % 6 === 0 ? '#55dcff' : 'rgba(62,180,255,.45)';
    ctx.fillRect(c0-w0/2-2,y0,3,(y0-y1)+1); ctx.fillRect(c0+w0/2-1,y0,3,(y0-y1)+1);

    if (i % 5 === 0) {
      ctx.fillStyle = '#effcff';
      ctx.fillRect(c0-w0*.18,y0,4,(y0-y1)*.48+1); ctx.fillRect(c0+w0*.18,y0,4,(y0-y1)*.48+1);
    }
  }

  // Yengi 3D va hadlar
  for (let i=0;i<18;i++) {
    const z=((i*.11 + (race?.distance||0)*.09)%1.0); const y=horizon+(h-horizon)*Math.pow(z,1.55); const rw=12+w*.62*Math.pow(z,1.18); const curve=Math.sin((race?.distance||0)*.9+z*2.4)*w*.10*z; const cx=w/2+curve;
    ctx.fillStyle='#bff8ff';ctx.shadowColor='#36d6ff';ctx.shadowBlur=18;ctx.fillRect(cx-rw/2-16,y-2,4,10);ctx.fillRect(cx+rw/2+12,y-2,4,10);ctx.shadowBlur=0;
  }

  // Multiplayer mashinalari
  for (const peer of multiplayerPeers.values()) {
    const z = Math.max(.05, Math.min(.95, 1 - (peer.distance - (race?.distance||0) + .5)*.55));
    const y=horizon+(h-horizon)*Math.pow(z,1.55);
    const rw=12+w*.62*Math.pow(z,1.18);
    const lane=(peer.lane||0)*rw*.46;
    const x=w/2+lane;
    drawCar(x,y,Math.max(18,rw*.13),cars[peer.car] ? cars[peer.car].color:'#9b72ff',false);
  }

  // AI raqiblar
  race?.opponents.forEach(o => {
    const z=((o.z-race.distance)+1.5)%1.5;
    if (z>.06 && z<1.28) { const p=roadPoint(z,o.lane+race.playerLane*.08); drawCar(p.x,p.y,p.w*.10,o.color,false); }
  });

  const selected=cars[state.selected];
  drawCar(w/2+(race?.playerLane||0)*w*.28,h-105,Math.min(125,w*.14),selected.color,true);
}
drawScene = drawScene3D;

// Tezroq avtomobillar va raqiblar
try {
  // Poyga balansini tezlashtirish
  const car = cars[state.selected];
  if (race) race.speed *= 1;
} catch(e) {}

// Yanada toza mashina detallari va havoning haraakati
const drawCarBasic = drawCar;
drawCar = function(x,y,w,color,player=false){
  ctx.save(); ctx.translate(x,y); const s=w/84; ctx.scale(s,s);
  ctx.globalAlpha=.28; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(0,18,44,10,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  ctx.shadowBlur=player?24:10; ctx.shadowColor=color;
  ctx.fillStyle='#05070d'; ctx.fillRect(-38,2,76,9);
  const body=ctx.createLinearGradient(0,-34,0,12); body.addColorStop(0,'#eefaff'); body.addColorStop(.12,color); body.addColorStop(.72,color); body.addColorStop(1,'#10131a');
  ctx.fillStyle=body; ctx.beginPath(); ctx.moveTo(-42,5);ctx.lineTo(-35,-18);ctx.lineTo(-20,-31);ctx.lineTo(16,-31);ctx.lineTo(34,-16);ctx.lineTo(43,4);ctx.lineTo(35,15);ctx.lineTo(-36,15);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle='#09131c'; ctx.beginPath();ctx.moveTo(-18,-28);ctx.lineTo(13,-28);ctx.lineTo(25,-14);ctx.lineTo(-27,-14);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(150,220,255,.55)';ctx.beginPath();ctx.moveTo(-14,-26);ctx.lineTo(10,-26);ctx.lineTo(18,-16);ctx.lineTo(-21,-16);ctx.closePath();ctx.fill();
  ctx.fillStyle='#030409';ctx.fillRect(-33,7,18,12);ctx.fillRect(15,7,18,12);ctx.fillStyle='#1b2029';ctx.fillRect(-31,8,12,9);ctx.fillRect(19,8,12,9);
  ctx.fillStyle='#dffcff';ctx.shadowColor='#9cecff';ctx.shadowBlur=12;ctx.fillRect(-35,-7,9,4);ctx.fillRect(26,-7,9,4);
  ctx.fillStyle='#ff365f';ctx.shadowColor='#ff365f';ctx.shadowBlur=player?10:5;ctx.fillRect(-34,9,10,3);ctx.fillRect(24,9,10,3);
  ctx.shadowBlur=0;ctx.fillStyle='#080a10';ctx.fillRect(-20,-34,40,4);ctx.fillStyle=color;ctx.fillRect(-25,-37,50,3);
  if(player && keys[' ']){ctx.fillStyle='#61e9ff';ctx.shadowColor='#61e9ff';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(-13,15);ctx.lineTo(-5,34);ctx.lineTo(3,15);ctx.fill();ctx.beginPath();ctx.moveTo(8,15);ctx.lineTo(16,34);ctx.lineTo(24,15);ctx.fill();}
  ctx.restore();
};

const base3DScene = drawScene;
drawScene = function(){
  base3DScene();
  const w=canvas.width,h=canvas.height;
  if(race){
    ctx.save(); ctx.globalAlpha=Math.min(.32,race.speed/800);
    ctx.strokeStyle='#78dfff';ctx.lineWidth=1.2;
    for(let i=0;i<28;i++){const x=(i*137+race.scroll*3)%w;const y=(i*83+race.scroll*7)%h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(race.playerLane||0)*18,y+22+(race.speed*.025));ctx.stroke();}
    ctx.restore();
  }
};

const baseLoop = loop;
loop = function(){
  baseLoop();
  const nitro=!!keys[' '];
  const panel=document.querySelector('.track-panel');
  if(nitro) panel.classList.add('nitro-active'); else panel.classList.remove('nitro-active');
  const fill=document.querySelector('#nitroFill');
  if(fill) fill.style.width=(nitro?'78':'100')+'%';
};

// Online holatni har kadamda yuborish
function broadcastRaceState() {
  if (socket?.readyState === WebSocket.OPEN && roomCode) {
    socket.send(JSON.stringify({type:'state',distance:race?.distance||0,lane:race?.playerLane||0,speed:race?.speed||0,car:state.selected}));
  }
}
setInterval(broadcastRaceState, 100);

// Poygani boshlashda onlayn raqamlarga start yuborish
const oldStartRace = startRace;
startRace = function(){
  if (roomCode && socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({type:'start'}));
  return oldStartRace();
};
