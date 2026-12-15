/* ======================= CONFIG — edit these ======================= */
const FILES = {
  packagePdf: 'assets/package-alwaz-shaikh.pdf', // add this PDF later
  gondolaPdf: 'assets/gondola-tickets.pdf',
  gulmargPdf: 'assets/gulmarg-ratelist.pdf',
  pahalgamPdf: 'assets/pahalgam-ratelist.pdf',
  kharchaImg: 'assets/kharcha.png',
  driveLink: 'https://drive.google.com/drive/folders/1vqlfC-V_tPM7VTMIeO5rxm-a6Nwp-ubx?usp=sharing',
};
// Set to true once you add assets/train-tickets.zip (or change to the real file name)
const TRAIN_READY = false;
const TRAIN_ZIP = 'assets/train-tickets.zip';
/* =================================================================== */

/* ---------------- Snow / blizzard ---------------- */
const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let W, H, flakes = [], blizzard = 0;

function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

function makeFlake(){
  return { x: Math.random()*W, y: Math.random()*-H, r: Math.random()*3+1,
           s: Math.random()*1.2+0.6, d: Math.random()*Math.PI*2 };
}
const BASE = Math.min(180, Math.floor(innerWidth/6));
for(let i=0;i<BASE;i++){ const f = makeFlake(); f.y = Math.random()*H; flakes.push(f); }

function draw(){
  ctx.clearRect(0,0,W,H);
  // extra flakes during blizzard
  if(blizzard>0 && flakes.length < 900){ for(let i=0;i<14;i++){ const f=makeFlake(); f.y=-10; f.blizz=true; flakes.push(f);} }
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath();
  flakes.forEach(f=>{
    f.d += 0.015;
    const wind = blizzard>0 ? 9 + Math.random()*5 : 0;
    f.x += Math.sin(f.d)*0.7 + wind;
    f.y += f.s * (blizzard>0 ? 4.5 : 1.2);
    ctx.moveTo(f.x, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
  });
  ctx.fill();
  if(blizzard>0){ // whiteout haze
    ctx.fillStyle = `rgba(235,245,255,${Math.min(blizzard,60)/200})`;
    ctx.fillRect(0,0,W,H);
  }
  flakes = flakes.filter(f=>{
    if(f.y > H+10 || f.x > W+20){
      if(f.blizz) return false;
      f.y = -10; f.x = Math.random()*W;
    }
    return true;
  });
  requestAnimationFrame(draw);
}
draw();

function startBlizzard(ms=2600){
  blizzard = 60;
  const t = setInterval(()=>{ blizzard -= 1.2; if(blizzard<=0){ blizzard=0; clearInterval(t);} }, ms/50);
}

/* ---------------- Background music ---------------- */
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('musicBtn');
bgm.volume = 0.5;
let wantMusic = true;
const updateBtn = () => { musicBtn.textContent = (!bgm.paused && wantMusic) ? '🔊' : '🔇'; };
const tryPlay = () => { if(wantMusic) bgm.play().then(updateBtn).catch(()=>{}); };
tryPlay(); // browsers may block this until the visitor interacts
['click','touchstart','keydown','wheel'].forEach(ev =>
  addEventListener(ev, function once(){ tryPlay(); if(!bgm.paused) removeEventListener(ev, once); }, {passive:true}));
musicBtn.addEventListener('click', e => {
  e.stopPropagation();
  if(bgm.paused){ wantMusic = true; bgm.play().then(updateBtn); }
  else { wantMusic = false; bgm.pause(); updateBtn(); }
});
bgm.addEventListener('play', updateBtn); bgm.addEventListener('pause', updateBtn);
updateBtn();

/* ---------------- Reveal menu cards on scroll ---------------- */
const io = new IntersectionObserver(es=>{
  es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target);} });
},{threshold:.15});
document.querySelectorAll('.card').forEach((c,i)=>{ c.style.transitionDelay = (i*90)+'ms'; io.observe(c); });

// Gentle automatic scroll after the welcome text has been shown
let userScrolled = false;
addEventListener('wheel',()=>userScrolled=true,{passive:true});
addEventListener('touchstart',()=>userScrolled=true,{passive:true});
setTimeout(()=>{ if(!userScrolled && scrollY < 50) document.getElementById('menu').scrollIntoView({behavior:'smooth'}); }, 7000);

/* ---------------- Modal helpers ---------------- */
const modal = document.getElementById('modal');
const body = document.getElementById('modalBody');
const show = html => { body.innerHTML = html; modal.classList.remove('hidden'); };
const hide = () => { modal.classList.add('hidden'); body.innerHTML = ''; };
document.getElementById('closeModal').onclick = hide;
modal.addEventListener('click', e => { if(e.target === modal) hide(); });
addEventListener('keydown', e => { if(e.key === 'Escape') hide(); });

const pdfView = (src, title) => `
  <iframe class="pdf" src="${src}" title="${title}"></iframe>
  <div class="btn-row"><a class="btn alt" href="${src}" target="_blank" rel="noopener">Open in new tab ↗</a></div>
  <p class="note">On phone the preview may not show — use the button above.</p>`;

/* ---------------- Sections ---------------- */
const sections = {

  train(){
    const trainEl = document.getElementById('train');
    trainEl.classList.remove('go'); void trainEl.offsetWidth; trainEl.classList.add('go');
    setTimeout(()=>{
      trainEl.classList.remove('go');
      const content = TRAIN_READY
        ? `<div class="big">🎫</div><p>All your train tickets are here.</p>
           <div class="btn-row"><a class="btn" href="${TRAIN_ZIP}" download>⬇ Download tickets (ZIP)</a></div>`
        : `<div class="big">🚆</div><p class="warn">Coming soon…</p><p>Tickets will be added here soon.</p>`;
      show(`<h3>Train Tickets</h3>
        <div class="route"><span>Goa</span><i>➜</i><span>Delhi</span><i>➜</i><span>Jammu</span><i>➜</i><span>Ludhiana</span><i>➜</i><span>Goa</span></div>
        ${content}`);
    }, 1700);
  },

  package(){
    show(`<h3>Our Package — Mr. Alwaz Shaikh</h3>${pdfView(FILES.packagePdf,'Package')}`);
  },

  money(){
    const step = (n) => {
      const steps = [
        { q:'Do you want to open it?', sub:'Money spent on the trip 💸', yes:'Yes', no:'No', swap:false },
        { q:'Are you sure? 🤨', sub:'Think once more…', yes:'Yes', no:'No', swap:true },
        { q:'Sure again?? 😬', sub:'<span class="warn">Kharcha bohot hai!</span>', yes:'Yes, show me', no:'No, scared', swap:false },
      ];
      const s = steps[n];
      show(`<h3>Money Spending</h3><div class="big">💰</div>
        <p style="font-size:1.3rem;font-weight:700">${s.q}</p><p>${s.sub}</p>
        <div class="btn-row ${s.swap?'swap':''}">
          <button class="btn" id="yes">${s.yes}</button>
          <button class="btn no" id="no">${s.no}</button>
        </div>`);
      document.getElementById('no').onclick = () => {
        show(`<h3>Smart choice 😂</h3><div class="big">🙈</div><p>Come back when you are brave.</p>`);
      };
      document.getElementById('yes').onclick = () => {
        if(n < 2) step(n+1);
        else show(`<h3>Total Trip Spending</h3><img class="kharcha" src="${FILES.kharchaImg}" alt="Kharcha">`);
      };
    };
    step(0);
  },

  gondola(){
    startBlizzard(3200);
    setTimeout(()=>{
      show(`<h3>🚡 Gondola Tickets — Gulmarg to Apharwat</h3>${pdfView(FILES.gondolaPdf,'Gondola tickets')}`);
    }, 1500);
  },

  photos(){
    show(`<h3>Upload Your Pics 📸</h3><div class="big">🏔️</div>
      <p>Upload all your Kashmir photos to the shared drive folder.</p>
      <div class="btn-row"><a class="btn" href="${FILES.driveLink}" target="_blank" rel="noopener">Open Google Drive ↗</a></div>`);
  },

  rates(){
    const render = which => {
      const src = which === 'g' ? FILES.gulmargPdf : FILES.pahalgamPdf;
      show(`<h3>Instructions — Tourism Rate Lists</h3>
        <div class="tabs">
          <button class="btn tab ${which==='g'?'active':'alt'}" id="tg">Gulmarg</button>
          <button class="btn tab ${which==='p'?'active':'alt'}" id="tp">Pahalgam</button>
        </div>${pdfView(src,'Rate list')}`);
      document.getElementById('tg').onclick = () => render('g');
      document.getElementById('tp').onclick = () => render('p');
    };
    render('g');
  },
};

document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => sections[b.dataset.open]()));
