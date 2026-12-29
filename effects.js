(()=>{
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const c=document.createElement('canvas');
c.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none';
document.body.prepend(c);const x=c.getContext('2d');
let w,h,p=[];
const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};
rs();addEventListener('resize',rs);
for(let i=0;i<36;i++)p.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5});
(function draw(){
x.clearRect(0,0,w,h);
for(let i=0;i<p.length;i++){
const a=p[i];a.x+=a.vx;a.y+=a.vy;
if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;
x.fillStyle='rgba(0,229,255,.55)';x.beginPath();x.arc(a.x,a.y,1.6,0,7);x.fill();
for(let j=i+1;j<p.length;j++){const b=p[j],d=Math.hypot(a.x-b.x,a.y-b.y);
if(d<110){x.strokeStyle=`rgba(0,229,255,${.16*(1-d/110)})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
}requestAnimationFrame(draw)})();

let ac;
const beep=()=>{
if(localStorage.getItem('vishu_sfx')==='0')return;
try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
const o=ac.createOscillator(),g=ac.createGain();
o.type='sine';o.frequency.setValueAtTime(660,ac.currentTime);
o.frequency.exponentialRampToValueAtTime(220,ac.currentTime+.07);
g.gain.setValueAtTime(.08,ac.currentTime);
g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.07);
o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.08)}catch{}
};
document.addEventListener('click',e=>{if(e.target.closest('a,button'))beep()});

const say=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1.05;u.pitch=.95;speechSynthesis.speak(u)}catch{}};
const btnStyle='position:fixed;bottom:16px;z-index:99;padding:8px 14px;border-radius:99px;font-weight:800;font-size:12px;letter-spacing:1px;border:1px solid #00e5ff;background:rgba(5,12,24,.88);color:#00e5ff;box-shadow:0 0 12px rgba(0,229,255,.35);cursor:pointer';

const sb=document.createElement('button');
sb.style.cssText=btnStyle+';left:16px';
const updSfx=()=>sb.textContent=localStorage.getItem('vishu_sfx')==='0'?'SFX: OFF':'SFX: ON';
updSfx();sb.onclick=()=>{localStorage.setItem('vishu_sfx',localStorage.getItem('vishu_sfx')==='0'?'1':'0');updSfx()};
document.body.append(sb);

const vb=document.createElement('button');
vb.style.cssText=btnStyle+';right:16px';vb.textContent='VOICE';
const routes={home:'index.html',news:'news.html',gym:'gym.html',protein:'protein.html',calc:'calc.html',builder:'builder.html',game:'game.html',about:'about.html',timer:'timer.html',focus:'timer.html',habit:'habits.html',market:'markets.html',crypto:'markets.html',quiz:'quiz.html',music:'music.html',cricket:'cricket.html',score:'cricket.html',song:'music.html'};
const themes={gold:'gold',cyan:'cyan',crimson:'crimson',red:'crimson',ice:'ice',stealth:'ice'};
vb.onclick=()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){say('Welcome back Vishu. All systems online.');return}
const r=new SR();r.lang='en-IN';vb.textContent='LISTENING...';
r.onresult=ev=>{
const cmd=ev.results[0][0].transcript.toLowerCase();
for(const k in themes)if(cmd.includes(k)){localStorage.setItem('vishu_theme',themes[k]);say(`Switching theme to ${k}`);location.reload();return}
for(const k in routes)if(cmd.includes(k)){say(`Opening ${k}`);location.href=routes[k];return}
say(`You said ${cmd}. Try open gym, news, timer, or gold theme.`);
};
r.onerror=()=>{say('Welcome back Vishu. Voice ready.');vb.textContent='VOICE'};
r.onend=()=>{vb.textContent='VOICE'};
r.start();
};
document.body.append(vb);
})();

(()=>{
  const cur=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  document.querySelectorAll('nav a, .nav-links a').forEach(a=>{
    const h=(a.getAttribute('href')||'').toLowerCase();
    if(h===cur){
      a.style.setProperty('background','#00e5ff','important');
      a.style.setProperty('color','#020617','important');
      a.style.setProperty('border-color','#ffffff','important');
      a.style.setProperty('box-shadow','0 0 22px rgba(0,229,255,.95)','important');
    }
  });
})();

(()=>{
  const st=document.createElement('style');st.id='meq-css';
  st.textContent='.meq{display:inline-flex;align-items:flex-end;gap:2px;height:12px;margin-right:5px;vertical-align:middle}.meq i{display:block;width:2.5px;background:currentColor;border-radius:2px;animation:meqB .65s ease-in-out infinite alternate}.meq i:nth-child(2){animation-delay:.2s}.meq i:nth-child(3){animation-delay:.4s}@keyframes meqB{from{height:3px}to{height:12px}}';
  document.head.appendChild(st);
  const ic={'index.html':'🏠','news.html':'📰','gym.html':'🏋️','protein.html':'🥤','calc.html':'🧮','builder.html':'🛠️','game.html':'🎮','timer.html':'⏱️','habits.html':'✅','markets.html':'📈','quiz.html':'🧠','cricket.html':'🏏','about.html':'👤'};
  document.querySelectorAll('nav a, .nav-links a').forEach(a=>{
    const h=(a.getAttribute('href')||'').toLowerCase(),t=a.textContent.trim();
    if(a.classList.contains('nav-brand'))return;
    if(h==='music.html')a.innerHTML='<span class="meq"><i></i><i></i><i></i></span>'+t;
    else if(ic[h])a.textContent=ic[h]+' '+t;
  });
})();

/* vishu-jazz-bgm */
(()=>{
  const cur=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(!['','index.html','game.html','cricket.html'].includes(cur))return;
  let ctx=null,started=false,step=0;
  // Warm jazz progression: Dm9 -> G13 -> Cmaj9 -> A7
  const chords=[
    [293.7,349.2,440.0,523.3,659.3],
    [196.0,329.6,392.0,493.9,587.3],
    [261.6,329.6,392.0,493.9,587.3],
    [220.0,277.2,329.6,392.0,466.2]
  ];
  const bass=[146.8,196.0,130.8,110.0];
  function tickJazz(){
    if(!ctx||localStorage.getItem('vishu_sfx')==='0')return;
    const t=ctx.currentTime,ci=step%4;
    // Soft Rhodes-style staggered jazz chord
    chords[ci].forEach((f,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain(),fl=ctx.createBiquadFilter();
      o.type='triangle';o.frequency.value=f;
      fl.type='lowpass';fl.frequency.setValueAtTime(1100,t+i*.06);fl.frequency.exponentialRampToValueAtTime(320,t+2.2);
      g.gain.setValueAtTime(0.0001,t+i*.06);
      g.gain.exponentialRampToValueAtTime(0.022,t+i*.06+.04);
      g.gain.exponentialRampToValueAtTime(0.0001,t+i*.06+2.6);
      o.connect(fl);fl.connect(g);g.connect(ctx.destination);
      o.start(t+i*.06);o.stop(t+i*.06+2.7);
    });
    // Walking jazz bass note
    const bo=ctx.createOscillator(),bg=ctx.createGain();
    bo.type='sine';bo.frequency.value=bass[ci];
    bg.gain.setValueAtTime(0.0001,t);
    bg.gain.exponentialRampToValueAtTime(0.055,t+.05);
    bg.gain.exponentialRampToValueAtTime(0.0001,t+1.4);
    bo.connect(bg);bg.connect(ctx.destination);bo.start(t);bo.stop(t+1.5);
    step++;
  }
  function startJazz(){
    if(started)return;started=true;
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume();
      tickJazz();setInterval(tickJazz,2800);
    }catch{}
  }
  document.addEventListener('pointerdown',startJazz,{once:true});
  document.addEventListener('click',startJazz,{once:true});
})();
