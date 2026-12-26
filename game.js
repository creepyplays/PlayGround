(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=1280,H=720,T=48;
let scale=1,ox=0,oy=0,phase='day',day=1,coins=40,seeds=8,towerCount=2,wallCount=4,hearts=5;
let tool='hoe',last=0,toastTimer=0,shake=0,nightTime=0;
const crops=[],towers=[],walls=[],enemies=[],shots=[];
const path=[{x:-40,y:420},{x:165,y:420},{x:165,y:310},{x:410,y:310},{x:410,y:500},{x:670,y:500},{x:670,y:335},{x:940,y:335},{x:940,y:520},{x:1320,y:520}];

function resize(){const r=canvas.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H);scale=s;ox=(r.width-W*s)/2;oy=(r.height-H*s)/2;}
addEventListener('resize',resize);resize();

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function line(a,b,c,w=4){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
function text(s,x,y,size=14,c='#fff',align='left'){ctx.fillStyle=c;ctx.font=`900 ${size}px Trebuchet MS`;ctx.textAlign=align;ctx.fillText(s,x,y)}

function drawIcon(cv,type){const c=cv.getContext('2d');c.clearRect(0,0,48,48);c.save();c.translate(24,22);if(type==='hoe'){c.strokeStyle='#ead8a4';c.lineWidth=5;c.beginPath();c.moveTo(-12,12);c.lineTo(7,-12);c.stroke();c.fillStyle='#9b8a72';c.fillRect(-17,-16,18,6)}else if(type==='seed'){c.fillStyle='#7b4a32';c.beginPath();c.ellipse(-7,7,8,6,.2,0,7);c.fill();c.fillStyle='#86a94e';c.beginPath();c.moveTo(1,8);c.quadraticCurveTo(6,-12,14,-15);c.quadraticCurveTo(8,-4,5,10);c.fill()}else if(type==='water'){c.fillStyle='#84bfd0';c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(15,7,0,16);c.quadraticCurveTo(-15,7,0,-13);c.fill();c.fillStyle='#d9f2ef';c.beginPath();c.arc(-5,-2,3,0,7);c.fill()}else if(type==='harvest'){c.fillStyle='#e6d4a7';c.fillRect(-12,-14,10,24);c.beginPath();c.ellipse(0,8,17,10,0,0,7);c.fill();c.fillStyle='#a9c95e';c.beginPath();c.moveTo(3,1);c.lineTo(12,-12);c.lineTo(15,10);c.fill()}else if(type==='tower'){c.fillStyle='#9aa18a';c.fillRect(-11,-10,22,23);c.fillStyle='#bfc1a7';c.fillRect(-14,-14,7,7);c.fillRect(7,-14,7,7);c.strokeStyle='#52372d';c.lineWidth=3;c.beginPath();c.moveTo(-2,-8);c.lineTo(12,-17);c.stroke()}else{c.fillStyle='#8c8b7c';c.fillRect(-17,-10,34,20);c.fillStyle='#aaa992';for(let i=-12;i<12;i+=8)c.fillRect(i,-7,3,14)}c.restore()}
document.querySelectorAll('.tool canvas').forEach(cv=>drawIcon(cv,cv.parentElement.dataset.tool));

function updateHud(){$('coins').textContent=coins;$('hearts').textContent=hearts;$('seedCount').textContent=seeds;$('towerCount').textContent=towerCount;$('wallCount').textContent=wallCount;$('dayText').textContent=`DAY ${day}`;$('phaseIcon').textContent=phase==='day?'☀':'☾'}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1400)}

function inFarm(x,y){return x>75&&x<610&&y>235&&y<590}
function tile(x,y){return {x:Math.floor((x-75)/48)*48+75,y:Math.floor((y-235)/48)*48+235}}

function drawWorld(){
  // sky and distant hills
  if(phase==='day'){rect(0,0,W,H,'#8fbf91');rect(0,0,W,210,'#a4c8a0')}else{rect(0,0,W,H,'#34444a');rect(0,0,W,210,'#26353d')}
  ctx.fillStyle=phase==='day'?'#839b67':'#586b62';ctx.beginPath();ctx.moveTo(0,210);ctx.lineTo(120,125);ctx.lineTo(230,210);ctx.lineTo(380,105);ctx.lineTo(540,210);ctx.lineTo(700,140);ctx.lineTo(850,210);ctx.lineTo(1030,115);ctx.lineTo(1280,210);ctx.closePath();ctx.fill();
  // sun/moon
  if(phase==='day'){circle(1120,88,34,'#f1d47a');circle(1120,88,46,'#f1d47a22')}else{circle(1120,88,31,'#d9dfc4');circle(1120,88,43,'#d9dfc422');circle(1132,78,31,'#26353d')}
  // trees around edges
  for(let i=0;i<12;i++){let x=i*125-30,y=180+(i%3)*18;drawTree(x,y)}
  // grass ground
  rect(0,210,W,H-210,phase==='day'?'#7d9c56':'#52674d');
  for(let x=18;x<W;x+=31)for(let y=225;y<H;y+=29){if((x*7+y*3)%5===0)rect(x,y,3,8,phase==='day'?'#91aa62':'#687a57')}
  // farmhouse
  rect(685,155,180,150,'#9a6748');rect(660,145,230,42,'#7d4f3d');rect(690,105,170,55,'#6e4638');ctx.fillStyle='#5d3d32';ctx.beginPath();ctx.moveTo(675,155);ctx.lineTo(775,85);ctx.lineTo(915,155);ctx.fill();
  rect(754,210,50,95,'#5b4437');circle(792,258,4,'#d3b45e');for(let x=700;x<850;x+=55){rect(x,190,28,40,'#e1d59d');rect(x+13,190,3,40,'#765d45')}
  // fence
  ctx.strokeStyle='#8c6950';ctx.lineWidth=7;for(let y=225;y<600;y+=65){line({x:30,y},{x:650,y:'#8c6950'})}

  // farm grid
  rect(75,235,535,355,'#6d5a3d');for(let y=235;y<590;y+=48)for(let x=75;x<610;x+=48){rect(x+2,y+2,44,44,(x+y)%96?'#81704a':'#786842');rect(x+4,y+8,40,2,'#6b5d40')}
  // path
  ctx.strokeStyle=phase==='day'?'#a58c67':'#736d61';ctx.lineCap='square';ctx.lineWidth=54;ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);for(let p of path)ctx.lineTo(p.x,p.y);ctx.stroke();ctx.lineCap='butt';
  // grid edge details
  ctx.strokeStyle='#4d4735';ctx.lineWidth=3;ctx.strokeRect(75,235,535,355);

  crops.forEach(drawCrop);walls.forEach(drawWall);towers.forEach(drawTower);
}
function drawTree(x,y){rect(x+15,y+25,12,35,'#604737');circle(x+20,y+15,28,phase==='day'?'#587e43':'#3d5740');circle(x+5,y+22,19,phase==='day'?'#668f48':'#465f44');circle(x+35,y+20,20,phase==='day'?'#4f753e':'#3b543d')}
function drawCrop(c){const cx=c.x+24,cy=c.y+24;if(c.stage===0){rect(c.x+20,c.y+34,9,4,'#3f3023')}else if(c.stage===1){rect(cx-2,cy+10,4,12,'#5e7e37');line({x:cx,y:cy+10},{x:cx-10,y:cy+2},'#87a84d',4);line({x:cx,y:cy+10},{x:cx+10,y:cy+2},'#87a84d',4)}else{rect(cx-2,cy+5,4,18,'#4f7435');circle(cx-9,cy+2,7,'#78a94a');circle(cx+9,cy+2,7,'#78a94a');circle(cx,cy-8,8,c.ready?'#d94f42':'#93ad50');circle(cx-9,cy+9,6,c.ready?'#c94a3d':'#78a849')}}
function drawTower(t){circle(t.x,t.y,23,'#6d7d69');rect(t.x-15,t.y-14,30,28,'#9ea28a');rect(t.x-20,t.y-16,40,8,'#b7b79e');circle(t.x,t.y-4,7,'#d4c078');ctx.strokeStyle='#56392f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(t.x,t.y-3);ctx.lineTo(t.x+22,t.y-14);ctx.stroke();circle(t.x+22,t.y-14,3,'#d6b35b')}
function drawWall(w){rect(w.x-22,w.y-13,44,26,'#8e907f');rect(w.x-18,w.y-9,14,18,'#a7a58f');rect(w.x, w.y-9,14,18,'#999b86')}

function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function enemyAt(e){const i=e.seg;const a=path[i],b=path[i+1];if(!b)return {x:b?.x,y:b?.y};const d=Math.hypot(b.x-a.x,b.y-a.y),p=Math.min(1,e.t/d);return{x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p}}

function spawnEnemy(){const e={seg:0,t:0,hp:30+day*8,maxHp:30+day*8,speed:22+day*2,size:17,type:day%3===0?'brute':'spirit'};enemies.push(e)}

function update(dt){if(phase==='day')return;
 nightTime+=dt;
 if(nightTime<26&&nightTime>spawnClock){spawnClock+=2.2-Math.min(day*.12,.7);spawnEnemy()}
 for(const e of enemies){const a=path[e.seg],b=path[e.seg+1];if(!b)continue;const d=Math.hypot(b.x-a.x,b.y-a.y);e.t+=e.speed*dt;if(e.t>d){e.t-=d;e.seg++}}
 for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];const p=enemyAt(e);if(e.seg>=path.length-1){enemies.splice(i,1);hearts--;shake=8;updateHud();if(hearts<=0){toast('The Hollow has won…');phase='gameover'}continue}
 for(let wi=walls.length-1;wi>=0;wi--){const w=walls[wi];if(dist(p,w)<25){e.speed=5;e.t-=e.speed*dt*.2;w.hp-=dt*5;if(w.hp<=0)walls.splice(wi,1);break}}
 }
 towers.forEach(t=>{t.cool-=dt;if(t.cool<=0){let target=null,min=1e9;for(const e of enemies){const p=enemyAt(e),d=dist(t,p);if(d<170&&d<min){target={e,p};min=d}}if(target){t.cool=.72;shots.push({x:t.x,y:t.y,tx:target.p.x,ty:target.p.y,e:target.e,life:.5})}}});
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.life-=dt;if(s.e){const p=enemyAt(s.e);s.tx=p.x;s.ty=p.y;const d=dist(s,{x:s.tx,y:s.ty});if(d<12||s.life<=0){s.e.hp-=14;shots.splice(i,1)}else{const n=12*dt;s.x+=(s.tx-s.x)*(n/Math.max(d,1));s.y+=(s.ty-s.y)*(n/Math.max(d,1))}}else shots.splice(i,1)}
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].hp<=0){coins+=5;enemies.splice(i,1);updateHud()}
 if(nightTime>30&&enemies.length===0){finishNight()}
}
let spawnClock=0;

function finishNight(){if(phase!=='night')return;phase='day';day++;coins+=12;hearts=Math.min(5,hearts+1);nightTime=0;spawnClock=0;crops.forEach(c=>{if(c.ready){} else c.stage=Math.max(0,c.stage-1)});updateHud();toast(`Day ${day} — dawn returns (+12 gold)`);$('nightPanel').classList.remove('night-hidden');$('nightTitle').textContent='Nightfall';$('nightEyebrow').textContent='THE HOLLOW APPROACHES';$('nightButton').textContent='Begin night'}

function drawEnemies(){enemies.forEach(e=>{const p=enemyAt(e);if(e.type==='brute'){circle(p.x,p.y,e.size,'#6f3545');circle(p.x-8,p.y-8,5,'#a05d62')}else{circle(p.x,p.y,e.size,'#a9a0c1');circle(p.x,p.y,e.size-5,'#d1cbde');circle(p.x-7,p.y-5,3,'#4a3d65');circle(p.x+7,p.y-5,3,'#4a3d65')}rect(p.x-18,p.y-e.size-11,36,5,'#30272e');rect(p.x-18,p.y-e.size-11,36*Math.max(0,e.hp/e.maxHp),5,'#d16358')})}
function drawShots(){shots.forEach(s=>{circle(s.x,s.y,4,'#efca6a');line({x:s.x,y:s.y},{x:s.x-(s.tx-s.x)*.3,y:s.y-(s.ty-s.y)*.3},'#f1dc9a',2)})}

function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;if(phase==='gameover')dt;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
 ctx.save();ctx.translate(ox+(shake?((Math.random()-.5)*shake):0),oy);ctx.scale(scale,scale);ctx.clearRect(0,0,W,H);drawWorld();if(phase==='night'||phase==='gameover')drawEnemies();drawShots();ctx.restore();if(shake>0)shake*=.88;if(shake<.2)shake=0;update(dt);if(phase==='gameover'){ctx.save();ctx.fillStyle='#241e24cc';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#f2dfad';ctx.textAlign='center';ctx.font='900 48px Trebuchet MS';ctx.fillText('THE FARM HAS FALLEN',canvas.width/2,canvas.height/2-10);ctx.font='900 18px Trebuchet MS';ctx.fillText('Refresh to rebuild the valley',canvas.width/2,canvas.height/2+35);ctx.restore()}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

canvas.addEventListener('pointerdown',e=>{if(phase==='gameover')return;const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left-ox)/scale,y=(e.clientY-r.top-oy)/scale;if(phase==='night')placeDefense(x,y);else placeFarm(x,y)});
function placeFarm(x,y){if(!inFarm(x,y)){toast('Till within the field');return}const q=tile(x,y),idx=crops.findIndex(c=>c.x===q.x&&c.y===q.y);if(tool==='hoe'){if(idx<0)crops.push({x:q.x,y:q.y,stage:0,ready:false,age:0})}else if(tool==='seed'){if(idx>=0&&crops[idx].stage===0&&seeds>0){crops[idx].stage=1;crops[idx].age=0;seeds--;updateHud()}else toast(idx<0?'Till the soil first':'Needs fresh soil')}else if(tool==='water'){if(idx>=0&&crops[idx].stage>0)crops[idx].age+=16;else toast('Plant a seed first')}else if(tool==='harvest'){if(idx>=0&&crops[idx].ready){crops.splice(idx,1);coins+=8;updateHud();toast('+8 gold')}}}
function placeDefense(x,y){if(tool==='tower'){if(towerCount>0&&!towers.some(t=>dist(t,{x,y})<35)){towers.push({x,y,cool:Math.random()});towerCount--;updateHud();toast('Archer tower placed')}else toast('No tower or place blocked')}else if(tool==='wall'){if(wallCount>0&&!walls.some(w=>dist(w,{x,y})<35)){walls.push({x,y,hp:45});wallCount--;updateHud();toast('Wall placed')}else toast('No wall or place blocked')}}

setInterval(()=>{if(phase==='day'){crops.forEach(c=>{if(c.stage>=1){c.age+=1;if(c.age>4&&!c.ready){c.stage=2;c.ready=true}}})}},2500);

document.querySelectorAll('.tool').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tool').forEach(a=>a.classList.remove('active'));b.classList.add('active');tool=b.dataset.tool;if(phase==='night'&&tool!=='tower'&&tool!=='wall')toast('Pick a defense placement tool')}));
$('nightButton').addEventListener('click',()=>{if(phase==='day'){phase='night';nightTime=0;spawnClock=1;enemies.length=0;shots.length=0;updateHud();$('nightTitle').textContent='Night 1';$('nightEyebrow').textContent='FARM DEFENSE ACTIVE';$('nightButton').textContent='Defend!';$('nightButton').disabled=true;toast('Place towers and walls; then survive!')}else if(phase==='night'){} });
updateHud();
})();
