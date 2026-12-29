const details = {
      vishu: {
        title: 'VISHU ARC',
        desc: 'Signature Wear OS Watch Face built with WFF 4 for Galaxy Watch 4 Classic (450x450 AMOLED).',
        specs: ['4 Live Suit Themes (Cyan, Gold, Crimson, Ice)', 'Counter-rotating dual Arc Reactor + eye blink', 'Custom Stark-Tech VISHU pill badge', '8-spoke dynamic battery AOD + Weather °C']
      },
      mark85: {
        title: 'JARVIS MARK 85',
        desc: 'Original Iron Man armor layout with crisp custom bitmap digits and live sensor readouts.',
        specs: ['Dual white & crimson bitmap fonts', 'Live Heart Rate & Step Counter', 'Weather & dynamic battery percent']
      },
      aurora: {
        title: 'JARVIS AURORA',
        desc: 'Cool northern lights gradient dial with retro-LCD panels and analog battery needle.',
        specs: ['Live rotating red battery needle', 'Backlit retro-LCD trapezoid panels', 'Wide squared tech digital clock']
      },
      lcd: {
        title: 'JARVIS X1 LCD',
        desc: 'Ultra-battery-friendly tactical pitch-black honeycomb HUD.',
        specs: ['Custom hexagonal 7-segment bitmap digits', 'Live battery & step-goal curved arcs', 'True AMOLED black background']
      }
    };

    function setTheme(primary, secondary, btn) {
      document.documentElement.style.setProperty('--accent', primary);
      document.documentElement.style.setProperty('--accent2', secondary);
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

    function openModal(key) {
      const d = details[key];
      document.getElementById('mTitle').textContent = d.title;
      document.getElementById('mDesc').textContent = d.desc;
      document.getElementById('mSpecs').innerHTML = d.specs.map(s => `<li>${s}</li>`).join('');
      document.getElementById('modalBg').classList.add('open');
    }

    function closeModal() {
      document.getElementById('modalBg').classList.remove('open');
    }

    function shareSite() {
      if (navigator.share) {
        navigator.share({
          title: 'VISHU ARC — Wear OS Watch Faces',
          text: 'Check out my custom Wear OS watch faces built from my phone!',
          url: window.location.href
        });
      } else {
        navigator.clipboard.writeText(window.location.href);
        alert('Website link copied!');
      }
    }

    // Save selected theme permanently in browser
    const _origSetTheme = setTheme;
    setTheme = function(primary, secondary, btn) {
      _origSetTheme(primary, secondary, btn);
      localStorage.setItem('vishu_theme', JSON.stringify({ primary, secondary, label: btn.textContent }));
    };

    (function loadSavedTheme() {
      const saved = localStorage.getItem('vishu_theme');
      if (!saved) return;
      try {
        const { primary, secondary, label } = JSON.parse(saved);
        const match = Array.from(document.querySelectorAll('.theme-btn')).find(b => b.textContent === label);
        if (match) _origSetTheme(primary, secondary, match);
      } catch {}
    })();

    // Filter cards live
    function filterCards(cat, btn) {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.card').forEach(c => {
        c.style.display = (cat === 'all' || c.dataset.cat === cat) ? 'block' : 'none';
      });
    }

    // Live real-time watch preview clock
    function updateClock() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      const days = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
      const mons = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      const lt = document.getElementById('liveTime');
      const ls = document.getElementById('liveSec');
      const ld = document.getElementById('liveDate');
      if (lt) lt.textContent = `${hh}:${mm}`;
      if (ls) ls.textContent = `:${ss}:`;
      if (ld) ld.textContent = `${days[now.getDay()]}, ${now.getDate()} ${mons[now.getMonth()]}`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    function searchCards() {
      const q = document.getElementById('searchInput').value.toLowerCase().trim();
      document.querySelectorAll('.card').forEach(c => {
        c.style.display = c.textContent.toLowerCase().includes(q) ? 'block' : 'none';
      });
    }

    function submitRequest(e) {
      e.preventDefault();
      const name = document.getElementById('reqName').value.trim();
      const idea = document.getElementById('reqIdea').value.trim();
      const msg = document.getElementById('reqMsg').value.trim();
      const status = document.getElementById('reqStatus');
      const saved = JSON.parse(localStorage.getItem('vishu_requests') || '[]');
      saved.push({ name, idea, msg, time: new Date().toLocaleString() });
      localStorage.setItem('vishu_requests', JSON.stringify(saved));
      status.style.display = 'block';
      status.textContent = `Thanks ${name}! "${idea}" idea saved (${saved.length} total).`;
      document.getElementById('reqForm').reset();
    }

    // Live Weather via Open-Meteo free API
    async function fetchWeather() {
      const sel = document.getElementById('citySelect');
      const status = document.getElementById('weatherStatus');
      const out = document.getElementById('liveWeather');
      if (!sel || !out) return;
      const [lat, lon] = sel.value.split(',');
      status.textContent = 'Updating...';
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await res.json();
        const temp = Math.round(data.current_weather.temperature);
        out.textContent = `${temp}°C LIVE`;
        const at = document.getElementById('activeTemp');
        if (at) at.textContent = `${temp}°C`;
        status.textContent = `${temp}°C`;
      } catch {
        status.textContent = 'Offline';
      }
    }
    fetchWeather();

    // Render & Delete saved watch face requests
    function renderRequests() {
      const box = document.getElementById('savedList');
      if (!box) return;
      const saved = JSON.parse(localStorage.getItem('vishu_requests') || '[]');
      box.innerHTML = saved.map((r, i) => `
        <div class="saved-item">
          <div>
            <strong>${r.idea}</strong> — ${r.name}
            <small>${r.msg || 'No extra notes'} • ${r.time}</small>
          </div>
          <button class="del-btn" onclick="deleteRequest(${i})">Delete</button>
        </div>
      `).join('');
    }

    function deleteRequest(idx) {
      const saved = JSON.parse(localStorage.getItem('vishu_requests') || '[]');
      saved.splice(idx, 1);
      localStorage.setItem('vishu_requests', JSON.stringify(saved));
      renderRequests();
    }

    const _origSubmit = submitRequest;
    submitRequest = function(e) {
      _origSubmit(e);
      renderRequests();
    };
    renderRequests();

(()=>{
  function fmt12(d){
    let h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0'),s=String(d.getSeconds()).padStart(2,'0');
    const ap=h>=12?'PM':'AM';
    h=String(h%12||12).padStart(2,'0');
    return {h,m,s,ap};
  }
  const img=document.querySelector('img[src*="vishu_arc"]');
  let actBox=null;
  if(img&&img.parentElement){
    const p=img.parentElement;
    p.style.position='relative';
    actBox=document.createElement('div');
    actBox.style.cssText='position:absolute;top:56.5%;left:50%;transform:translate(-50%,-50%);width:79%;background:#000;border:1px solid rgba(0,229,255,.5);border-radius:8px;padding:3px 4px;display:flex;align-items:center;justify-content:center;gap:5px;z-index:5;box-shadow:0 0 12px rgba(0,229,255,.25);pointer-events:none;font-family:Orbitron,sans-serif;';
    p.appendChild(actBox);
  }
  function tick(){
    const t=fmt12(new Date());
    if(actBox){
      actBox.innerHTML=`<span style="font-family:Orbitron,sans-serif;color:#fff;font-size:20px;font-weight:900;letter-spacing:1.5px;text-shadow:0 0 8px rgba(255,255,255,.5)">${t.h}<span style="color:#ff3b30">:</span><span style="color:#ff3b30;text-shadow:0 0 12px rgba(255,59,48,.85)">${t.m}</span><span style="color:#ff3b30">:</span>${t.s}</span><span style="color:#00e5ff;font-size:10px;font-weight:900;border:1px solid #00e5ff;border-radius:4px;padding:1px 4px">${t.ap}</span>`;
    }
    const at=document.getElementById('aod-time')||document.querySelector('.aod-time');
    if(at){
      at.style.cssText+=';font-family:Orbitron,sans-serif;letter-spacing:2px;text-shadow:0 0 18px rgba(0,229,255,.75);';at.innerHTML=`${t.h}:${t.m}<span style="font-size:13px;vertical-align:super;margin-left:5px;color:#00e5ff;border:1px solid #00e5ff;border-radius:4px;padding:1px 5px">${t.ap}</span>`;
    }
  }
  tick();setInterval(tick,1000);
})();

/* vishu-bgm */
(()=>{
  let ctx=null,started=false,ch=0;
  const chords=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[261.6,329.6,392,493.9],[196,246.9,293.7,329.6]];
  function playChord(){
    if(!ctx||localStorage.getItem('vishu_sfx')==='0')return;
    const t=ctx.currentTime,notes=chords[ch++%chords.length];
    notes.forEach(freq=>{
      const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
      o.type='sine';o.frequency.value=freq;
      f.type='lowpass';f.frequency.value=700;
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(0.025,t+1.8);
      g.gain.exponentialRampToValueAtTime(0.0001,t+5.6);
      o.connect(f);f.connect(g);g.connect(ctx.destination);
      o.start(t);o.stop(t+5.8);
    });
  }
  function startBGM(){
    if(started)return;started=true;
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume();
      playChord();setInterval(playChord,5400);
    }catch{}
  }
  document.addEventListener('pointerdown',startBGM,{once:true});
  document.addEventListener('click',startBGM,{once:true});
})();
