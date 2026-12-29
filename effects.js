// 1. Subtle Neon Particle Background
const cv = document.createElement('canvas');
cv.id = 'bgParticles';
Object.assign(cv.style, {
  position: 'fixed', inset: '0', width: '100%', height: '100%',
  pointerEvents: 'none', zIndex: '-1', opacity: '0.55'
});
document.body.prepend(cv);
const cx = cv.getContext('2d');
let W, H, pts = [];
function rs() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
rs(); addEventListener('resize', rs);
for (let i = 0; i < 36; i++) {
  pts.push({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.45, vy: (Math.random()-.5)*.45, r: 1+Math.random()*2 });
}
(function loop() {
  cx.clearRect(0, 0, W, H);
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00f0ff';
  cx.fillStyle = acc; cx.strokeStyle = acc;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]; p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    cx.globalAlpha = 0.7; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 110) { cx.globalAlpha = (1 - d/110) * 0.25; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
    }
  }
  requestAnimationFrame(loop);
})();

// 2. Floating JARVIS Voice Greeting Button
const vb = document.createElement('button');
vb.textContent = 'VOICE';
Object.assign(vb.style, {
  position: 'fixed', right: '16px', bottom: '18px', zIndex: '50',
  padding: '10px 14px', borderRadius: '999px', border: '1px solid var(--accent)',
  background: '#0b1424', color: 'var(--accent)', fontWeight: '800',
  fontSize: '12px', letterSpacing: '1.5px', cursor: 'pointer',
  boxShadow: '0 0 16px rgba(0,240,255,0.35)'
});
vb.onclick = () => {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const msg = new SpeechSynthesisUtterance(`${greet}, Vishu. All systems are online.`);
  msg.rate = 0.96; msg.pitch = 0.9;
  speechSynthesis.speak(msg);
};
document.body.appendChild(vb);

// 3. Register Offline Service Worker
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}

// 4. Sci-Fi Click Sound (Web Audio API — zero MP3 files)
let ac;
document.addEventListener('click',e=>{
  if(localStorage.getItem('vishu_sfx')==='off'||!e.target.closest('button,a,.card'))return;
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),g=ac.createGain();
    o.type='triangle';o.frequency.setValueAtTime(680,ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(260,ac.currentTime+0.06);
    g.gain.setValueAtTime(0.05,ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.07);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+0.07);
  }catch{}
});

// 5. Floating SFX Mute/Unmute Toggle
const sb = document.createElement('button');
const updSfx = () => { sb.textContent = localStorage.getItem('vishu_sfx') === 'off' ? 'SFX: OFF' : 'SFX: ON'; };
Object.assign(sb.style, {
  position: 'fixed', left: '16px', bottom: '18px', zIndex: '50',
  padding: '10px 14px', borderRadius: '999px', border: '1px solid #223554',
  background: '#0b1424', color: '#cfe0f5', fontWeight: '700',
  fontSize: '12px', letterSpacing: '1px', cursor: 'pointer'
});
sb.onclick = () => {
  localStorage.setItem('vishu_sfx', localStorage.getItem('vishu_sfx') === 'off' ? 'on' : 'off');
  updSfx();
};
updSfx();
document.body.appendChild(sb);
