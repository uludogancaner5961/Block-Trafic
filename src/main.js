import * as THREE from 'three';
const $=i=>document.getElementById(i),R=Math.random,rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- SAVE ----------
const today=()=>new Date().toDateString();
const def=()=>({coins:500,owned:[0],sel:0,col:{},rim:{},up:{},lb:[],daily:'',map:0,vol:.5,fps:1,st:{d:'',dist:0,pass:0,spd:0,cl:{}},life:{dist:0,pass:0,cl:{}}});
let S;try{S={...def(),...JSON.parse(localStorage.bt)}}catch{S=def()}
if(S.st.d!==today())S.st={d:today(),dist:0,pass:0,spd:0,cl:{}};
const save=()=>localStorage.bt=JSON.stringify(S);
// ---------- DATA ----------
// [ad,tip,maxKmh,ivme,fren,yoltutuş,nitro,fiyat]
const CARS=[['City Hatch','hatch',140,5,8,.8,50,0],['Turbo Hatch','hatch',170,7,9,.85,60,1500],['Metro Sedan','sedan',160,5.5,8,.8,55,800],['Executive','sedan',190,6.5,9,.85,65,2500],['Apex Sport','sport',230,9,10,.95,80,5000],['Drift GT','sport',245,9.5,10,1,85,7000],['Phantom','super',290,11,11,1,100,15000],['Lightning','super',310,12,11,1,105,20000],['Hyper X','hyper',340,13,12,1.05,120,40000],['Nova Hyper','hyper',360,14,12,1.1,130,60000],['Trail SUV','suv',170,5.5,9,.8,60,1800],['Summit SUV','suv',200,6.5,9,.85,70,4000],['Work Pickup','pick',165,5,8,.75,55,1200],['Raptor Pickup','pick',200,7,9,.8,70,4500],['Stallion','muscle',250,10,9,.85,90,9000],['Brute','muscle',270,11,9,.85,95,14000],['Vintage 52','classic',130,4.5,7,.7,45,600],['Roadster 67','classic',175,6.5,8,.8,60,3000],['Volt E','ev',210,12,10,.9,70,6000],['Volt Max','ev',260,14,11,.95,90,18000]];
// L,H(kaporta),kabin uzunluk,kabin yük,W,kabin z kayması
const T={hatch:[3.8,.5,1.9,.55,1.7,.3],sedan:[4.5,.5,2.3,.5,1.8,.2],sport:[4.3,.42,1.9,.4,1.85,.3],super:[4.5,.38,1.8,.36,2,.3],hyper:[4.6,.34,1.7,.34,2,.2],suv:[4.6,.7,2.8,.6,1.95,.2],pick:[5,.65,1.6,.6,1.95,-.9],muscle:[4.8,.5,2,.45,1.95,.4],classic:[4.4,.55,2.2,.5,1.75,.2],ev:[4.5,.48,2.4,.48,1.85,.1]};
const COLS=[0xd32f2f,0x1976d2,0xfdd835,0x2e7d32,0xf5f5f5,0x212121,0xff6d00,0x8e24aa,0x90a4ae];
const RIMS=[0xcccccc,0xffd700,0x111111,0xff3d00];
const MAPS=[{n:'Şehir',k:'city',sky:0x8ec9ff,gr:0x59616b,fog:60},{n:'Çöl',k:'desert',sky:0xf6d9a0,gr:0xd9a860,fog:70},{n:'Orman',k:'forest',sky:0x9fd8ff,gr:0x3f7d3a,fog:55},{n:'Gece Şehri',k:'night',sky:0x070818,gr:0x15151f,fog:45,night:1},{n:'Karlı Dağ',k:'snow',sky:0xcfe3f2,gr:0xf2f6fa,fog:50}];
const MODES=[['Tek Yön','one'],['Çift Yön','two'],['Zaman Yarışı','time'],['Serbest Sürüş','free'],['Görev Modu','mission']];
const QUESTS=[['5 km yol yap','dist',5000,300,1],['30 yakın geçiş','pass',30,400,1],['180 km/h\'e çık','spd',180,300,1],['Toplam 50 km','dist',50000,1500,0],['200 yakın geçiş','pass',200,2000,0]];
// ---------- THREE ----------
const cv=$('c'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:true});ren.shadowMap.enabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,400);
const hemi=new THREE.HemisphereLight(0xffffff,0x555566,1),sun=new THREE.DirectionalLight(0xffffff,1.4);
sun.position.set(20,40,10);sun.castShadow=true;sun.shadow.camera.left=sun.shadow.camera.bottom=-25;sun.shadow.camera.right=sun.shadow.camera.top=25;sun.shadow.mapSize.set(1024,1024);scene.add(hemi,sun,sun.target);
function resize(){ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const gc={},mc={};
const geo=(w,h,l)=>gc[w+h+l]||(gc[w+h+l]=new THREE.BoxGeometry(w,h,l));
const mat=(c,m=.6,r=.35,e=0)=>{const k=c+'_'+m+r+e;return mc[k]||(mc[k]=new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e?c:0,emissiveIntensity:e}))};
const glass=mat(0x0d1620,.9,.1),tyre=mat(0x151515,0,.9);
function box(g,w,h,l,m,x,y,z,sh=1){const b=new THREE.Mesh(geo(w,h,l),m);b.position.set(x,y,z);b.castShadow=!!sh;g.add(b);return b}
const cylG=new THREE.CylinderGeometry(.36,.36,.28,16),rimG=new THREE.CylinderGeometry(.24,.24,.3,10);
// Normal detaylı araç (blocky değil): kaporta, kabin, camlar, farlar, stoplar, jantlı tekerlekler, spoiler
function makeCar(i,color,rim){
 const [L,H,CL,CH,W,oz]=T[CARS[i][1]],g=new THREE.Group(),p=mat(color,.7,.25),by=.3+H/2+.1;
 box(g,W,H,L,p,0,by,0);
 box(g,W*.9,.12,L*.5,p,0,by+H/2+.04,-L*.22);               // kaput
 box(g,W*.86,CH,CL,glass,0,by+H/2+CH/2,oz);                  // camlar
 box(g,W*.84,.07,CL*.82,p,0,by+H/2+CH+.03,oz);              // tavan
 for(const s of[-1,1]){box(g,.07,CH*.6,.07,p,s*W*.43,by+H/2+CH/2,oz-CL/2);box(g,.18,.14,.1,p,s*(W/2+.05),by+H/2,oz-CL/2-.15,0);
  box(g,.4,.14,.06,mat(0xffffee,0,.2,1.2),s*W*.35,by,-L/2-.01,0);box(g,.4,.12,.06,mat(0xff1111,0,.3,.5),s*W*.35,by+.02,L/2+.01,0)}
 g.userData.brake=[...g.children.slice(-1)];
 if(['sport','super','hyper','muscle'].includes(CARS[i][1])){box(g,W*.9,.06,.4,p,0,by+H/2+.35,L/2-.2);for(const s of[-1,1])box(g,.05,.3,.2,p,s*W*.3,by+H/2+.2,L/2-.2)}
 g.userData.wh=[];g.userData.fr=[];
 for(const sx of[-1,1])for(const sz of[-1,1]){const pv=new THREE.Group(),sp=new THREE.Group();pv.position.set(sx*(W/2-.12),.36,sz*(L/2-.8));
  const t=new THREE.Mesh(cylG,tyre),r=new THREE.Mesh(rimG,mat(rim,.9,.2));t.rotation.z=r.rotation.z=Math.PI/2;sp.add(t,r);
  for(let k=0;k<3;k++){const sp2=new THREE.Mesh(geo(.04,.44,.06),mat(rim));sp2.position.x=sx*.16;sp2.rotation.x=k*Math.PI/3;sp.add(sp2)}
  pv.add(sp);g.add(pv);g.userData.wh.push(sp);if(sz<0)g.userData.fr.push(pv)}
 const fl=new THREE.Mesh(new THREE.ConeGeometry(.3,2,8),new THREE.MeshBasicMaterial({color:0x66ccff}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.5,L/2+1);fl.visible=false;g.add(fl);g.userData.flame=fl;
 g.userData.L=L;g.userData.W=W;return g}
function makeBig(kind){const g=new THREE.Group(),c=pick([0xe53935,0x1e88e5,0xeeeeee,0xfb8c00]);
 if(kind==='bus'){box(g,2.5,2.4,10,mat(c,.3,.5),0,1.5,0);box(g,2.54,.8,9.4,glass,0,2.1,0,0);g.userData.L=10}
 else{box(g,2.4,2.2,2.4,mat(c,.4,.5),0,1.4,-3.4);box(g,2.3,.7,.1,glass,0,1.9,-4.62,0);box(g,2.5,2.6,6.4,mat(0xcfd8dc,.2,.7),0,1.7,1.4);g.userData.L=9}
 g.userData.W=2.5;g.userData.wh=[];for(const sx of[-1,1])for(const z of[-3.4,2,3.4]){const w=new THREE.Mesh(cylG,tyre);w.scale.set(1.2,1.2,1.2);w.rotation.z=Math.PI/2;w.position.set(sx*1.2,.45,kind==='bus'?z*1.1:z);g.add(w)}
 return g}
function makeTraffic(){const r=R();let g;if(r<.1)g=makeBig('bus');else if(r<.22)g=makeBig('truck');else if(r<.34)g=makeCar(2,0xffc400,0xcccccc);else g=makeCar(pick([0,1,2,3,10,12,16,18]),pick(COLS),0xcccccc);return g}
// ---------- WORLD ----------
const road=new THREE.Mesh(new THREE.PlaneGeometry(13,600),mat(0x2b2d31,0,.9,0));road.rotation.x=-Math.PI/2;road.position.z=-250;road.receiveShadow=true;scene.add(road);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),mat(0x888888,0,1));ground.rotation.x=-Math.PI/2;ground.position.y=-.05;scene.add(ground);
const dashes=[];for(let i=0;i<60;i++)for(const x of[-3,0,3]){const d=box(scene,.18,.02,3,mat(0xffffff,0,.5),x,.02,0,0);d.userData.z=-i*10;dashes.push(d)}
for(const x of[-6.3,6.3])box(scene,.25,.02,600,mat(0xffffff,0,.5),x,.02,-250,0);
const prop=[];let curMap=-1;const wrapL=400;
function makeProp(k){const g=new THREE.Group(),m=(c,e)=>mat(c,.1,.8,e||0);
 if(k==='city'||k==='night'){const h=rr(8,40),w=rr(5,10),c=pick(k==='night'?[0x1b1f3a,0x24183a,0x102a3a]:[0x9aa7b4,0x6f8fb0,0xc9b79c,0x7b8794]);box(g,w,h,w,m(c),0,h/2,0);
  if(k==='night'){for(let y=3;y<h;y+=4)box(g,w+.1,.5,w+.1,m(pick([0xff2bd6,0x00e5ff,0xffee00]),1),0,y,0,0)}
  else if(R()<.25){box(g,.4,6,.4,m(0x444444),0,3,0);box(g,8,3,.3,m(pick([0xe53935,0x43a047,0xfdd835])),0,7,0)}}
 else if(k==='desert'){if(R()<.5){const d=new THREE.Mesh(new THREE.ConeGeometry(rr(8,16),rr(3,7),4),m(0xc99a52));d.position.y=1.5;g.add(d)}else if(R()<.5)box(g,rr(2,5),rr(2,6),rr(2,5),m(0x9c6b3f),0,2,0);else{box(g,.7,4,.7,m(0x2e7d32),0,2,0);box(g,1.6,.5,.5,m(0x2e7d32),.9,2.4,0);box(g,.5,1.4,.5,m(0x2e7d32),1.6,3,0)}}
 else if(k==='forest'){const h=rr(3,6);box(g,.8,h,.8,m(0x5d4037),0,h/2,0);box(g,rr(3,5),2.5,rr(3,5),m(0x2e7d32),0,h+.8,0);box(g,2.4,2,2.4,m(0x43a047),0,h+2.6,0);if(R()<.2){const hl=new THREE.Mesh(new THREE.ConeGeometry(14,8,4),m(0x4c8f3f));hl.position.y=3;g.add(hl)}}
 else{if(R()<.5){const mt=new THREE.Mesh(new THREE.ConeGeometry(rr(10,22),rr(15,40),4),m(0x78909c));mt.position.y=10;g.add(mt);const c=new THREE.Mesh(new THREE.ConeGeometry(5,8,4),m(0xffffff));c.position.y=rr(14,28);g.add(c)}
  else{box(g,.6,2,.6,m(0x4e342e),0,1,0);box(g,3,1.6,3,m(0x2e5d3a),0,2.6,0);box(g,2,1.4,2,m(0xffffff),0,4,0)}}
 g.traverse(o=>o.castShadow=false);return g}
function buildMap(i){curMap=i;const M=MAPS[i];scene.background=new THREE.Color(M.sky);scene.fog=new THREE.Fog(M.sky,10,M.fog*3);
 ground.material=mat(M.gr,0,1);hemi.intensity=M.night?.35:1;sun.intensity=M.night?.25:1.4;
 for(const p of prop)scene.remove(p);prop.length=0;
 for(let n=0;n<56;n++){const p=makeProp(M.k);p.position.set((n%2?1:-1)*rr(12,45),0,-(n>>1)*14);p.rotation.y=R()*3;scene.add(p);prop.push(p)}}
// ---------- STATE ----------
let state='menu',mode='one',car=null,carIdx=0,t=0,v=15,x=1.5,vx=0,nitro=100,dist=0,coins=0,combo=0,comboT=0,timeLeft=60,passes=0,maxSpd=0,shake=0,missionI=0,wrong=0;
const traffic=[],keys={};
const stat=i=>{const u=S.up[i]||0,c=CARS[i];return{max:c[2]*(1+.04*u)/3.6,acc:c[3]*(1+.05*u),brake:c[4],grip:c[5],nit:c[6]}};
function showCar(i){if(car)scene.remove(car);carIdx=i;car=makeCar(i,S.col[i]??COLS[i%COLS.length],S.rim[i]??RIMS[0]);scene.add(car)}
const lanes=[-4.5,-1.5,1.5,4.5];
function spawn(far){const two=mode==='two',lane=(R()*4)|0,dir=two&&lane<2?-1:1,L=lanes[lane],z=far?-rr(150,320):-rr(30,320);
 if(traffic.some(o=>o.lane===lane&&Math.abs(o.z-z)<22))return;const m=makeTraffic();m.position.set(L,0,z);if(dir<0)m.rotation.y=Math.PI;scene.add(m);
 traffic.push({m,lane,dir,x:L,z,s:dir*rr(12,28)*(dir<0?1.3:1),L:m.userData.L||4.4,W:m.userData.W||1.8,passed:false})}
function clearTraffic(){for(const o of traffic)scene.remove(o.m);traffic.length=0}
const MIS=[['2000 m yol yap',()=>dist>=2000],['12 yakın geçiş yap',()=>passes>=12],['160 km/h\'e çık',()=>maxSpd>=160],['4000 m yol yap',()=>dist>=4000]];
function startGame(m){mode=m;state='play';clearTraffic();showCar(S.sel);car.position.set(0,0,0);buildMap(S.map);
 v=10;x=lanes[2];vx=0;nitro=100;dist=coins=combo=passes=maxSpd=0;timeLeft=60;missionI=0;wrong=0;
 $('menu').classList.add('hide');$('panel').classList.add('hide');$('hud').classList.remove('hide');$('touch').classList.remove('hide');
 if(m!=='free')for(let n=0;n<(m==='two'?16:14);n++)spawn();initAudio()}
function endGame(){if(state!=='play')return;state='over';beep(90,.6,'sawtooth',.4);shake=1;
 const earn=Math.floor(coins);S.coins+=earn;S.lb.push({s:Math.floor(dist),m:mode,c:CARS[S.sel][0]});S.lb.sort((a,b)=>b.s-a.s);S.lb=S.lb.slice(0,10);
 S.st.dist+=dist;S.life.dist+=dist;S.st.pass+=passes;S.life.pass+=passes;S.st.spd=Math.max(S.st.spd,maxSpd);save();
 $('hud').classList.add('hide');$('touch').classList.add('hide');
 panel(`<h2>Oyun Bitti</h2><div>Mesafe: ${Math.floor(dist)} m · Yakın geçiş: ${passes} · Maks hız: ${Math.floor(maxSpd)} km/h</div><div>Kazanılan: 💰 ${earn} (toplam ${S.coins})</div><div class="row"><button id="again">Tekrar</button><button id="tomenu">Menü</button></div>`);
 $('again').onclick=()=>startGame(mode);$('tomenu').onclick=toMenu}
function toMenu(){state='menu';clearTraffic();$('panel').classList.add('hide');$('hud').classList.add('hide');$('menu').classList.remove('hide');showCar(S.sel);car.position.set(0,0,0)}
// ---------- UPDATE ----------
function update(dt){t+=dt;const play=state==='play',st=stat(S.sel),K=n=>keys[n];
 if(play){const gas=K('w')||K('arrowup'),br=K('s')||K('arrowdown'),hb=K(' '),nit=K('shift')&&nitro>0&&v>5,dir=(K('d')||K('arrowright')?1:0)-(K('a')||K('arrowleft')?1:0);
  let a=gas?st.acc*Math.max(0,1-v/(st.max*(nit?1.25:1)))+.8:-.6;if(nit){a+=14;nitro=Math.max(0,nitro-35*dt);shake=Math.max(shake,.15)}else nitro=Math.min(100,nitro+4*dt);
  if(br)a-=st.brake*1.6;if(hb)a-=st.brake*1.1;v=Math.max(0,v+a*dt-v*.004*dt*v*.1);
  vx+=((dir*st.grip*(7+v*.06)*(hb?1.5:1))-vx)*Math.min(1,6*dt);x=cl(x+vx*dt,-5.8,5.8);
  dist+=v*dt;maxSpd=Math.max(maxSpd,v*3.6);coins+=v*dt/12;comboT-=dt;if(comboT<=0)combo=0;
  if(mode==='two'&&x<0&&v>20){wrong+=dt;coins+=dt*(v/8);}
  if(mode==='time'){timeLeft-=dt;if(timeLeft<=0)return endGame();if(Math.floor(dist/700)>Math.floor((dist-v*dt)/700))timeLeft+=15}
  if(mode==='mission'&&MIS[missionI]&&MIS[missionI][1]()){coins+=500;beep(800,.3,'sine');missionI++;if(missionI>=MIS.length){coins+=1500;return endGame()}}
  if(mode!=='free'){const dens=mode==='two'?18:15;if(traffic.length<dens&&R()<.08)spawn(true)}
  for(const o of traffic){for(const p of traffic)if(p!==o&&p.lane===o.lane&&p.dir===o.dir&&(o.z-p.z)>0&&(o.z-p.z)<(o.L+p.L)/2+8)o.s=o.dir*Math.min(Math.abs(o.s),Math.abs(p.s));
   o.z+=(v-o.s)*dt;o.m.position.z=o.z;
   if(Math.abs(x-o.x)<(1.8+o.W)/2-.1&&Math.abs(o.z)<(4.4+o.L)/2-.2)return endGame();
   if(!o.passed&&o.z>3){o.passed=true;if(Math.abs(x-o.x)<2.7&&v>14){const b=o.dir<0?2:1;combo++;comboT=3;passes++;coins+=10*b*Math.min(combo,10);beep(900,.1,'sine',.15)}}}
  for(let i=traffic.length-1;i>=0;i--){const o=traffic[i];if(o.z>40||o.z<-380){scene.remove(o.m);traffic.splice(i,1)}}
  car.position.x=x;car.rotation.y=-vx*.04;car.rotation.z=-vx*.008;car.userData.brake[0].material=br||hb?mat(0xff0000,0,.3,3):mat(0xff1111,0,.3,.5);
  car.userData.flame.visible=nit;if(nit)car.userData.flame.scale.y=.6+R()*.6;
  const lim=(mode==='time'?`⏱ ${Math.ceil(timeLeft)}s<br>`:'');$('info').innerHTML=`${lim}📍 ${Math.floor(dist)} m<br>💰 ${Math.floor(coins)}<br>${combo>1?`🔥 x${Math.min(combo,10)} Combo<br>`:''}🏆 ${S.lb[0]?S.lb[0].s:0} m${mode==='mission'?`<br>🎯 ${MIS[missionI]?MIS[missionI][0]:''}`:''}`;
  $('sp').textContent=Math.floor(v*3.6);$('nb').style.width=nitro+'%';$('fx').style.opacity=cl((v*3.6-120)/300,0,.5)*(nit?1.6:1);
  if(og)og.gain.value=.06*S.vol}
 else if(og)og.gain.value=0;
 const sv=play?v:state==='over'?0:15;
 for(const d of dashes){d.userData.z+=sv*dt;if(d.userData.z>20)d.userData.z-=600;d.position.z=d.userData.z}
 for(const p of prop){p.position.z+=sv*dt;if(p.position.z>30)p.position.z-=wrapL}
 if(car){const spin=(play?v:15)*dt/.36;for(const w of car.userData.wh)w.rotation.x-=spin;for(const f of car.userData.fr)f.rotation.y=play?-vx*.05:0}
 if(og){const g=((v*3.6)/(CARS[S.sel][2]/6))%1;osc.frequency.value=55+g*(120+S.sel*4)+(keys.shift?30:0)}
 shake=Math.max(0,shake-dt*1.5);const sh=shake*.3;
 if(play||state==='over'){const f=v*3.6;cam.fov=60+f*.08+(keys.shift&&nitro>0?6:0);cam.updateProjectionMatrix();
  cam.position.set(x*.6+rr(-sh,sh),3.3+f*.004+rr(-sh,sh),8.5+f*.012);cam.lookAt(x*.5,1.1,-14)}
 else{const gar=!$('panel').classList.contains('hide'),ra=gar?4.6:7;cam.fov=50;cam.updateProjectionMatrix();cam.position.set(Math.sin(t*.4)*ra,gar?1.8:2.3,Math.cos(t*.4)*ra);cam.lookAt(0,.8,0);if(car){car.position.x=0}}
 sun.position.set((car?car.position.x:0)+20,40,10);sun.target.position.set(car?car.position.x:0,0,0)}
// ---------- AUDIO ----------
let AC,osc,og;
function initAudio(){if(AC)return;try{AC=new AudioContext();osc=AC.createOscillator();osc.type='sawtooth';og=AC.createGain();og.gain.value=0;osc.connect(og);og.connect(AC.destination);osc.start()}catch{}}
function beep(f,d,ty='square',vol=.2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.value=vol*S.vol;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}
// ---------- UI ----------
function panel(h,side){const p=$('panel');p.innerHTML=h;p.classList.remove('hide');p.classList.toggle('side',!!side)}
const closeBtn='<button id="back">← Geri</button>';const bindBack=()=>$('back').onclick=()=>{$('panel').classList.add('hide');showCar(S.sel);car.position.set(0,0,0)};
function bars(i){const c=CARS[i],u=S.up[i]||0,b=(n,v,m)=>`<span>${n}</span><b style="width:${v/m*100}%"></b>`;return`<div class="st">${b('Hız',c[2]*(1+.04*u),400)}${b('Hızlanma',c[3]*(1+.05*u),16)}${b('Fren',c[4],13)}${b('Yol tutuş',c[5],1.2)}${b('Nitro',c[6],140)}</div>`}
function garage(i=S.sel){showCar(i);const c=CARS[i],own=S.owned.includes(i),u=S.up[i]||0,cost=Math.floor((c[7]||500)*.2*(u+1)+300);
 panel(`<h2>Garaj · 💰 ${S.coins}</h2><div class="row"><button id="pv">◀</button><b style="flex:3;text-align:center">${c[0]} (${c[1]})</b><button id="nx">▶</button></div>${bars(i)}
 <div class="row">${COLS.map((k,n)=>`<button class="sw" data-c="${n}" style="background:#${k.toString(16).padStart(6,0)}"></button>`).join('')}</div>
 <div class="row"><span>Jant:</span>${RIMS.map((k,n)=>`<button class="sw" data-r="${n}" style="background:#${k.toString(16).padStart(6,0)}"></button>`).join('')}</div>
 <div class="row">${own?`<button id="sel">${S.sel===i?'Seçili ✓':'Seç'}</button><button id="up">Yükselt Sv.${u}/5 (💰${cost})</button>`:`<button id="buy">Satın al 💰${c[7]}</button>`}</div>${closeBtn}`,1);
 $('pv').onclick=()=>garage((i+19)%20);$('nx').onclick=()=>garage((i+1)%20);
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S.col[i]=COLS[b.dataset.c];save();showCar(i)});document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.rim[i]=RIMS[b.dataset.r];save();showCar(i)});
 if(own){$('sel').onclick=()=>{S.sel=i;save();garage(i)};$('up').onclick=()=>{if(u<5&&S.coins>=cost){S.coins-=cost;S.up[i]=u+1;save();garage(i)}}}else $('buy').onclick=()=>{if(S.coins>=c[7]){S.coins-=c[7];S.owned.push(i);S.sel=i;save();garage(i)}else beep(150,.3)};bindBack()}
function questList(){const q=(src,cl,daily)=>QUESTS.filter(x=>!!x[4]===daily).map(x=>{const i=QUESTS.indexOf(x),val=Math.min(src[x[1]]||0,x[2]),done=val>=x[2],got=cl[i];return`<div class="row"><span style="flex:3">${x[0]} (${Math.floor(val)}/${x[2]})</span><button data-q="${i}" ${got||!done?'disabled':''}>${got?'✓':'💰'+x[3]}</button></div>`}).join('');
 panel(`<h2>Görevler</h2><b>Günlük</b>${q(S.st,S.st.cl,true)}<b>Başarımlar</b>${q(S.life,S.life.cl,false)}${closeBtn}`);
 document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const i=+b.dataset.q,x=QUESTS[i];(x[4]?S.st.cl:S.life.cl)[i]=1;S.coins+=x[3];save();questList()});bindBack()}
const MENU={OYNA:()=>panel(`<h2>Oyun Modu</h2>${MODES.map((m,i)=>`<button data-m="${m[1]}">${m[0]}</button>`).join('')}${closeBtn}`),GARAJ:()=>garage(),
 HARİTALAR:()=>{panel(`<h2>Haritalar</h2>${MAPS.map((m,i)=>`<button data-map="${i}">${m.n}${S.map===i?' ✓':''}</button>`).join('')}${closeBtn}`);document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{S.map=+b.dataset.map;save();buildMap(S.map);MENU.HARİTALAR()});bindBack()},
 GÖREVLER:questList,
 'GÜNLÜK ÖDÜLLER':()=>{const ok=S.daily!==today();panel(`<h2>Günlük Ödül</h2><button id="dl" ${ok?'':'disabled'}>${ok?'💰 500 Al':'Yarın tekrar gel'}</button>${closeBtn}`);$('dl').onclick=()=>{S.coins+=500;S.daily=today();save();MENU['GÜNLÜK ÖDÜLLER']()};bindBack()},
 'LİDERLİK TABLOSU':()=>{panel(`<h2>Liderlik (yerel)</h2>${S.lb.map((e,i)=>`<div>${i+1}. ${e.s} m — ${e.c}</div>`).join('')||'Henüz kayıt yok'}${closeBtn}`);bindBack()},
 AYARLAR:()=>{panel(`<h2>Ayarlar</h2><label>Ses <input id="vol" type="range" min="0" max="1" step=".05" value="${S.vol}"></label><button id="fp">FPS: ${S.fps?'Açık':'Kapalı'}</button><button id="rs">İlerlemeyi sıfırla</button>${closeBtn}`);
  $('vol').oninput=e=>{S.vol=+e.target.value;save()};$('fp').onclick=()=>{S.fps^=1;save();MENU.AYARLAR()};$('rs').onclick=()=>{if(confirm('Tüm ilerleme silinsin mi?')){S=def();save();location.reload()}};bindBack()}};
$('mb').innerHTML=Object.keys(MENU).map(k=>`<button>${k}</button>`).join('');
[...$('mb').children].forEach(b=>b.onclick=()=>{initAudio();beep(500,.08);MENU[b.textContent]();document.querySelectorAll('[data-m]').forEach(m=>m.onclick=()=>startGame(m.dataset.m))});
function pause(){if(state==='play'){state='pause';panel(`<h2>Duraklatıldı</h2><button id="rs2">Devam</button><button id="qt">Menüye dön</button>`);$('rs2').onclick=()=>{state='play';$('panel').classList.add('hide')};$('qt').onclick=toMenu}else if(state==='pause'){state='play';$('panel').classList.add('hide')}}
$('pb').onclick=pause;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==='Escape')pause();if(e.key===' ')e.preventDefault()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();keys[k]=1},off=e=>{e.preventDefault();keys[k]=0};b.addEventListener('touchstart',on,{passive:false});b.addEventListener('touchend',off);b.addEventListener('touchcancel',off);b.onmousedown=on;b.onmouseup=off});
// ---------- LOOP ----------
buildMap(S.map);showCar(S.sel);let last=performance.now(),fc=0,ft=0;
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;if(state!=='pause')update(dt);ren.render(scene,cam);
 fc++;ft+=dt;if(ft>=.5){$('fps').textContent=S.fps?Math.round(fc/ft)+' FPS':'';fc=ft=0}}
requestAnimationFrame(loop);
