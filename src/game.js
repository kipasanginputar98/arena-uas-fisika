// ================= GAME LAYER: Misi Lab + Lari Elektron =================
const MS=window.MISI||{};
const strip=s=>String(s).replace(/<[^>]+>/g,'').replace(/&[a-z]+;/g,' ');
const labS=()=>P.lab||(P.lab={st:{},pos:0,all:false});
const starsH=n=>`<span class="stars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</span>`;
function stopGames(){runStop();if(typeof simStop==='function')simStop();document.querySelectorAll('.vn,.rfb').forEach(e=>e.remove())}
// ---------- karakter ----------
function meSvg(){return `<svg viewBox="0 0 60 78" aria-hidden="true"><ellipse cx="30" cy="75" rx="16" ry="3" fill="rgba(0,0,0,.3)"/><rect x="21" y="58" width="7" height="16" rx="3" fill="#2b3566"/><rect x="32" y="58" width="7" height="16" rx="3" fill="#2b3566"/><path d="M14 34q0-8 8-8h16q8 0 8 8v26H14z" fill="#fff"/><path d="M30 27v33" stroke="#d6dcef" stroke-width="2"/><path d="M24 27l6 8 6-8" fill="#5b8cff"/><rect x="44" y="40" width="6" height="12" rx="2" fill="#7dffc4" stroke="#1d2340" stroke-width="1.5"/><circle cx="30" cy="16" r="12" fill="#f2c6a0"/><path d="M18 14q2-12 12-12t12 12q-6-5-12-4t-12 4z" fill="#3a2a22"/><rect x="18" y="12" width="24" height="7" rx="3.5" fill="#36b8ff" opacity=".85"/><rect x="21" y="13" width="7" height="5" rx="2" fill="#bfeaff"/><rect x="32" y="13" width="7" height="5" rx="2" fill="#bfeaff"/><path d="M26 23q4 3 8 0" stroke="#7a4a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`}
function profSvg(){return `<svg viewBox="0 0 96 110" aria-hidden="true"><path d="M14 110V84q0-16 16-16h36q16 0 16 16v26z" fill="#fff" stroke="#1d2340" stroke-width="2"/><path d="M40 68l8 14 8-14" fill="#ff4f6d"/><path d="M48 70v40" stroke="#d6dcef" stroke-width="2"/><circle cx="48" cy="40" r="24" fill="#f1c9a5" stroke="#1d2340" stroke-width="2"/><circle cx="24" cy="30" r="10" fill="#f4f4f4" stroke="#bbb"/><circle cx="72" cy="30" r="10" fill="#f4f4f4" stroke="#bbb"/><circle cx="30" cy="20" r="9" fill="#f4f4f4" stroke="#bbb"/><circle cx="66" cy="20" r="9" fill="#f4f4f4" stroke="#bbb"/><circle cx="39" cy="40" r="7" fill="#fff" stroke="#1d2340" stroke-width="2.5"/><circle cx="57" cy="40" r="7" fill="#fff" stroke="#1d2340" stroke-width="2.5"/><path d="M46 40h4" stroke="#1d2340" stroke-width="2.5"/><circle cx="39" cy="41" r="2.4" fill="#1d2340"/><circle cx="57" cy="41" r="2.4" fill="#1d2340"/><path d="M36 54q12-6 24 0q-12 4-24 0z" fill="#f4f4f4" stroke="#bbb"/></svg>`}
// ---------- kartu game di menu ----------
function gameCards(){const S=labS(),tot=Object.values(S.st).reduce((s,x)=>s+x,0);
  return `<h2>Main game</h2><p class="lede">Soalnya diambil dari bank soal yang sama, jadi semua progres ikut tercatat.</p><div class="gcards">
  <button class="gcard gl" id="g-lab"><span class="badge">★ ${tot}/${TOP.length*3}</span>${meSvg()}<b>Misi Lab Fisika</b><span>Praktikum virtual ala Labster: rakit alat, atur variabel, amati simulasi, lalu jawab soal tingkat UAS dengan mengukur langsung di alatnya.</span></button>
  <button class="gcard gr" id="g-run"><span class="badge">Rekor ${P.runBest||0}</span><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 118 50 20h20l30 98z" fill="rgba(0,0,0,.22)"/><path d="M60 24v94" stroke="#fff" stroke-dasharray="8 8" stroke-width="3" opacity=".6"/><circle cx="60" cy="52" r="11" fill="#ffd166" stroke="#fff" stroke-width="3"/><text x="60" y="57" text-anchor="middle" font-size="13" font-weight="800" fill="#7a4a00">B</text></svg><b>Lari Elektron</b><span>Runner 3 jalur. Baca soal, pindah jalur, dan tabrak gerbang jawaban yang benar.</span></button></div><h2>Mode belajar</h2>`}
function bindGameCards(){const a=$('#g-lab'),b=$('#g-run');if(a)a.onclick=labMap;if(b)b.onclick=runIntro}
// ================= MISI LAB =================
const unlocked=id=>{const S=labS();return S.all||id===1||(S.st[id-1]||0)>0||(S.st[id]||0)>0};
function labMap(){clearInterval(timerId);stopGames();G=null;const S=labS(),tot=Object.values(S.st).reduce((s,x)=>s+x,0);
  $('#app').innerHTML=`<div class="dark"><div class="topbar"><button class="btn lite" id="lback">← Menu</button><span class="pill">★ ${tot}/${TOP.length*3}</span></div>
  <div style="padding:0 max(4vw,14px)"><div style="max-width:1000px;margin:0 auto 14px"><h2>Lab Fisika</h2><p class="lede" style="margin-top:6px">Ketuk meja yang menyala untuk berjalan ke sana dan menerima misi dari Prof. Kuanta. Selesaikan misi untuk membuka meja berikutnya.</p></div>
  <div class="lab" id="lab"><div class="door">🚪 Pintu masuk lab</div><div class="benches">${TOP.map(t=>{const m=MS[t.id]||{},st=S.st[t.id]||0,un=unlocked(t.id);
    return `<button class="bench ${st?'done':un?'open':'lock'}" data-b="${t.id}" aria-label="Meja ${t.id}: ${esc(m.alat||t.n)}${un?'':' (terkunci)'}"><span class="no">${t.id}</span><span class="ic">${un?m.ic||'🔬':'🔒'}</span><span class="nm">${esc(m.alat||t.n)}</span><span class="tp2">${esc(t.n)}</span>${st?starsH(st):''}</button>`}).join('')}</div>
  <div class="me" id="me">${meSvg()}</div></div>
  ${S.all?'':'<p style="text-align:center"><button class="lnk" id="lall" style="color:#aab4dc">Buka semua meja</button></p>'}</div></div>`;
  scrollTo(0,0);$('#lback').onclick=home;const la=$('#lall');if(la)la.onclick=()=>{S.all=true;save();labMap()};
  placeMe(S.pos,false);
  document.querySelectorAll('.bench').forEach(b=>b.onclick=()=>{const id=+b.dataset.b;if(!unlocked(id)){toast('Selesaikan misi di meja '+(id-1)+' dulu.');return}walkTo(id)})}
function benchXY(id){const lab=$('#lab');if(!lab)return [16,8];if(!id)return [18,10];const b=lab.querySelector(`[data-b="${id}"]`);const L=lab.getBoundingClientRect(),R=b.getBoundingClientRect();return [R.left-L.left+R.width/2-28,R.top-L.top+R.height-50]}
function placeMe(id,anim){const me=$('#me');if(!me)return;const [x,y]=benchXY(id);if(!anim){me.style.transition='none';me.style.left=x+'px';me.style.top=y+'px';void me.offsetWidth;me.style.transition=''}else{me.style.left=x+'px';me.style.top=y+'px'}}
function walkTo(id){const S=labS(),me=$('#me');const [x0,y0]=benchXY(S.pos),[x1,y1]=benchXY(id);const d=Math.hypot(x1-x0,y1-y0);const ms=Math.min(1400,Math.max(250,d*2.2));
  me.style.transitionDuration=ms+'ms';me.classList.add('walk');placeMe(id,true);S.pos=id;save();
  setTimeout(()=>{me.classList.remove('walk');briefing(id)},ms+60)}
function vn(html){document.querySelectorAll('.vn').forEach(e=>e.remove());const d=document.createElement('div');d.className='vn';d.innerHTML=`<div class="box" role="dialog" aria-modal="true"><div class="pf">${profSvg()}</div><div style="flex:1;min-width:0"><div class="who">Prof. Kuanta</div>${html}</div></div>`;document.body.appendChild(d);return d}
function typeText(el,txt,done){let i=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce){el.textContent=txt;done&&done();return}
  const iv=setInterval(()=>{i+=2;el.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(iv);done&&done()}},18);el.onclick=()=>{clearInterval(iv);el.textContent=txt;done&&done()}}
function briefing(id){const m=MS[id]||{},t=TOP.find(x=>x.id===id),st=labS().st[id]||0;
  const d=vn(`<p class="tx" id="vtx"></p><div id="vmore" hidden><b>Misi di ${esc(m.alat||t.n)}:</b><ul>${(m.misi||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p style="margin:0 0 10px;font-size:13px;opacity:.75">${SIMS[id]?'Praktikum '+SIMS[id].steps.length+' langkah, lalu ':''}${SIMQ[id]?SIMQ[id].length+' soal meja (dijawab dengan alat)':'kuis '+misiPick(id).length+' soal'} · topik ${esc(t.n)}${st?' · rekor '+'★'.repeat(st):''}</p></div><div class="row"><button class="btn ghost" id="vno">Nanti dulu</button><button class="btn" id="vgo">Mulai misi</button></div>`);
  typeText(d.querySelector('#vtx'),m.brief||'',()=>{d.querySelector('#vmore').hidden=false});
  d.querySelector('#vno').onclick=()=>d.remove();d.querySelector('#vgo').onclick=()=>{d.remove();SIMS[id]?simScreen(id):startMisi(id)};d.querySelector('#vgo').focus()}
function misiPick(id){const pool=BANK.filter(q=>q.t===id&&!(q.kp&&!q.sub));const n=id===14?7:6;
  const cx=shuf(pool.filter(isCx)),bs=shuf(pool.filter(q=>!isCx(q)));const nc=Math.min(cx.length,Math.ceil(n/2));
  return [...bs.slice(0,n-nc),...cx.slice(0,nc)].slice(0,n).sort((a,b)=>(a.d||2)-(b.d||2)||(isCx(a)-isCx(b)))}
function startMisi(id){stopGames();const qs=misiPick(id);
  G={mode:'misi',topics:[id],qs:qs.map(q=>({q,ord:prepOrder(q)})),i:0,score:0,streak:0,maxStreak:0,lives:99,ans:[],res:[],hint:false,done:false,t0:Date.now(),requeued:new Set(),steps:qs.length,first:{}};
  renderQ()}
const HOW={pg:'Pilih satu jawaban yang paling tepat.',bs:'Tentukan apakah pernyataan ini benar atau salah.',isi:'Ketik jawaban singkatmu di kotak.',essay:'Tulis jawabanmu, lalu bandingkan dengan jawaban ideal.',kasus:'Kerjakan tiap bagian kasus secara berurutan.',hitung:'Hitung langkah demi langkah, lalu ketik angka akhirnya saja.',analisis:'Pikirkan alasannya dulu, baru pilih jawaban.',lintas:'Hubungkan konsep dari dua bab, lalu pilih.',pgk:'Centang SEMUA pilihan yang benar, bisa lebih dari satu.',cocok:'Pasangkan tiap item kiri dengan pasangan kanannya.',urut:'Susun langkahnya dengan tombol panah naik/turun.',salah:'Teliti tiap pernyataan, lalu cari yang keliru.',esaipanjang:'Tulis jawaban lengkap, lalu nilai sendiri dengan rubrik.'};
function misiHud(){const id=G.topics[0],m=MS[id]||{},q=G.qs[G.i].q;const st=Math.min(G.i,G.steps-1);const goal=(m.misi||[])[Math.min((m.misi||[]).length-1,Math.floor(st/G.steps*(m.misi||[1]).length))]||'';
  const dots=Array.from({length:G.steps},(_,j)=>{const r=G.res[j];return `<i class="${j<G.res.length?(r.f>=1?'d':'x'):j===G.res.length?'c':''}"></i>`}).join('');
  return `<div class="mhud"><div class="mtop"><span>${m.ic||'🔬'} Meja ${id} · ${esc(m.alat||'')}</span><span>Langkah ${Math.min(G.i+1,G.qs.length)}/${G.qs.length} <button class="btn sm lite" id="quit" style="margin-left:8px">Keluar</button></span></div>
  <div class="in"><div class="pf">${profSvg()}</div><div class="bub"><b>Tujuan: ${esc(goal)}</b><br>Petunjuk: ${HOW[q.k]||'Jawab soal berikut.'}${q.h?' Butuh bantuan? Tekan tombol Petunjuk.':''}<div class="dots">${dots}</div></div></div></div>`}
function misiSay(f){const fb=$('#fb .fb');if(!fb)return;const L=f>=1?['Tepat sekali! Lihat penjelasannya supaya makin paham.','Bagus! Ini alasan fisikanya:','Hasil eksperimenmu benar. Perhatikan konsep berikut:']:f>0?['Hampir! Sebagian sudah benar. Perhatikan bagian yang terlewat:']:['Tidak apa-apa, eksperimen kadang gagal. Pelajari penjelasan ini, nanti soal ini kuulang.','Hmm, belum tepat. Baca penjelasannya pelan-pelan ya.'];
  fb.insertAdjacentHTML('afterbegin',`<div class="say">${profSvg()}<div><b>Prof. Kuanta:</b> ${pick(L)}</div></div>`)}
function labReport(){const id=G.topics[0],m=MS[id]||{},t=TOP.find(x=>x.id===id);const R=G.res;const firstTry={};R.forEach(r=>{if(!(r.id in firstTry))firstTry[r.id]=r.f});
  const vals=Object.values(firstTry),acc=vals.length?vals.reduce((s,x)=>s+x,0)/vals.length:0;const st=acc>=0.85?3:acc>=0.6?2:acc>=0.4?1:0;
  const S=labS(),prev=S.st[id]||0;if(st>prev)S.st[id]=st;const bonus=st*30;const fail=!st;P.xp+=bonus;
  const bk='misi:'+id;if(G.score>(P.best[bk]||0))P.best[bk]=G.score;P.hist.unshift({d:Date.now(),m:'misi',s:G.score,p:Math.round(acc*100)});P.hist=P.hist.slice(0,30);save();
  const next=TOP.find(x=>x.id===id+1);const firstClear=!prev&&st>0;
  $('#app').innerHTML=`<div class="dark"><div class="endbox"><p style="margin:0;opacity:.8">${m.ic||''} Meja ${id} · ${esc(m.alat||'')}</p><div class="big">${fail?'Misi belum lulus':'Misi selesai!'}</div><div style="font-size:28px">${starsH(st)}</div>
  <p class="lede">${(labS().plast||{})[id]!=null?`Skor praktikum: ${labS().plast[id]} · `:''}${G.simq?'Soal meja':'Kuis'} benar: ${Math.round(acc*100)}% · +${G.score+bonus} XP${fail?' · butuh minimal 40% benar untuk membuka meja berikutnya':firstClear&&next?` · Meja ${id+1} terbuka!`:''}</p>
  <div class="vnin" style="display:flex;gap:12px;align-items:flex-end;text-align:left;margin:16px 0"><div style="flex:0 0 80px">${profSvg()}</div><div class="report" style="flex:1;padding:12px 16px"><b>Prof. Kuanta:</b> ${fail?'Belum lulus, tapi tidak apa-apa. Baca laporan materi di bawah ini dulu, lalu coba lagi.':st===3?'Luar biasa! Kamu menguasai meja ini.':st===2?'Kerja bagus! Baca laporan ini untuk menutup celah pemahamanmu.':'Misi selesai, tapi masih banyak yang perlu diperkuat. Baca laporan ini, lalu ulangi misinya.'}</div></div>
  <div class="report"><h3>📋 Laporan Misi: ${esc(t.n)}</h3>${m.lap||''}</div>
  <div class="row" style="justify-content:center;margin-top:18px"><button class="btn lite" id="rlab">Kembali ke lab</button>${G.simq?'':'<button class="btn lite" id="ran">Analisis jawaban</button>'}<button class="btn lite" id="rre">Ulangi misi</button>${next&&unlocked(id+1)?`<button class="btn" id="rnx">Meja ${id+1} →</button>`:''}</div></div></div>`;
  scrollTo(0,0);$('#rlab').onclick=labMap;if($('#ran'))$('#ran').onclick=()=>finish();$('#rre').onclick=()=>SIMS[id]?simScreen(id):startMisi(id);const nx=$('#rnx');if(nx)nx.onclick=()=>{labMap();setTimeout(()=>walkTo(id+1),300)}}
// ================= LARI ELEKTRON (runner) =================
const LC=['#3b82f6','#ff8a3d','#12b886'];
function runOpts(q){if(typeof q.a==='boolean')return [{t:'Benar',c:q.a===true},{t:'Salah',c:q.a===false}];
  const wrong=shuf(q.o.map((o,i)=>i).filter(i=>i!==q.a&&strip(q.o[i]).length<=110)).slice(0,2);return shuf([q.a,...wrong]).map(i=>({t:q.o[i],c:i===q.a}))}
const runOk=q=>(typeof q.a==='boolean'||(q.o&&!Array.isArray(q.a)&&q.o.length>=2&&strip(q.o[q.a]).length<=110&&q.o.filter((o,i)=>i!==q.a&&strip(o).length<=110).length>=Math.min(2,q.o.length-1)))&&strip(q.q).length<=340&&!/<pre/.test(q.q);
let R=null;
window.__R=()=>R;function runStop(){if(R){cancelAnimationFrame(R.raf);R.dead=true;R=null}}
function runIntro(){stopGames();G=null;const cnt=t=>BANK.filter(q=>runOk(q)&&(t==='all'||q.t==t)).length;
  $('#app').innerHTML=`<div class="dark"><div class="topbar"><button class="btn lite" id="rback">← Menu</button><span class="pill">Rekor ${P.runBest||0}</span></div><div class="endbox">
  <svg viewBox="0 0 120 120" width="150" height="150" aria-hidden="true"><path d="M10 118 48 14h24l38 104z" fill="#26306a"/><path d="M40 118 54 14M80 118 66 14" stroke="#fff" stroke-dasharray="6 7" stroke-width="2" opacity=".5"/><rect x="26" y="40" width="20" height="24" rx="6" fill="${LC[0]}"/><rect x="50" y="40" width="20" height="24" rx="6" fill="${LC[1]}"/><rect x="74" y="40" width="20" height="24" rx="6" fill="${LC[2]}"/><text x="36" y="57" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">A</text><text x="60" y="57" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">B</text><text x="84" y="57" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">C</text><circle cx="60" cy="98" r="9" fill="#ffd166"/></svg>
  <h2>Lari Elektron</h2><p class="lede">Kamu berlari di 3 jalur. Soal muncul di atas dengan pilihan A, B, C, lalu gerbang berwarna datang di tiap jalur. <b>Pindah ke jalur jawaban yang benar dan tabrak gerbangnya.</b> Di sela soal, kumpulkan koin ⚛ dan hindari tembok. Salah gerbang atau menabrak tembok mengurangi nyawa. Kecepatan naik setiap kali jawabanmu benar.</p>
  <p class="lede" style="font-size:14px">Kontrol: ← → atau A/D, geser layar ke kiri/kanan, ketuk sisi kiri/kanan arena, atau tombol ◀ ▶. Spasi untuk jeda.</p>
  <select class="sel2" id="rtp"><option value="all">Semua topik (${cnt('all')} soal)</option>${TOP.map(t=>`<option value="${t.id}">${t.id}. ${esc(t.n)} (${cnt(t.id)})</option>`).join('')}</select>
  <div style="margin-top:16px"><button class="btn" id="rgo" style="min-width:200px">Mulai lari!</button></div></div></div>`;
  $('#rback').onclick=home;$('#rgo').onclick=()=>runStart($('#rtp').value)}
function runStart(tv){stopGames();const pool=shuf(BANK.filter(q=>runOk(q)&&(tv==='all'||q.t==tv)));if(!pool.length){toast('Tidak ada soal untuk topik ini.');return}
  $('#app').innerHTML=`<div class="dark"><div class="topbar"><button class="btn sm lite" id="rq">Selesai</button><span class="pill">Skor <b id="rsc">0</b></span><span class="pill">⚛ <b id="rco">0</b></span><span class="pill" id="rlv">❤❤❤</span><button class="btn sm lite" id="rpz">Jeda</button></div>
  <div style="padding:0 max(3vw,10px)"><div class="rq" id="rqb"><span class="tg">Bersiap…</span><div>Kumpulkan koin dulu. Soal pertama segera datang!</div></div><canvas class="cv" id="cv"></canvas>
  <div class="rctl"><button id="rl" aria-label="Pindah kiri">◀</button><button id="rr" aria-label="Pindah kanan">▶</button></div></div></div>`;
  const cv=$('#cv');R={tv,pool,pi:0,score:0,coins:0,lives:3,right:0,total:0,streak:0,best:0,log:[],lane:1,px:1,v:13,dist:0,objs:[],phase:'run',next:2.2,q:null,opts:null,gateZ:0,gateT:0,last:performance.now(),raf:0,paused:false,shake:0,flash:0,fcol:'',hitT:0,cv,ctx:cv.getContext('2d'),fx:[]};
  runSize();$('#rq').onclick=runOver;$('#rpz').onclick=runPause;$('#rl').onclick=()=>runMove(-1);$('#rr').onclick=()=>runMove(1);
  let sx=null;cv.addEventListener('pointerdown',e=>{sx=[e.clientX,e.clientY]});cv.addEventListener('pointerup',e=>{if(!sx)return;const dx=e.clientX-sx[0];if(Math.abs(dx)>30)runMove(dx>0?1:-1);else{const r=cv.getBoundingClientRect();runMove(e.clientX-r.left<r.width/2?-1:1)}sx=null});
  R.raf=requestAnimationFrame(runTick)}
function runSize(){if(!R)return;const cv=R.cv,dpr=Math.min(2,devicePixelRatio||1);const w=cv.clientWidth,h=Math.round(Math.min(innerHeight*0.5,w*0.75,520));cv.style.height=h+'px';cv.width=w*dpr;cv.height=h*dpr;R.ctx.setTransform(dpr,0,0,dpr,0,0);R.W=w;R.H=h}
addEventListener('resize',()=>runSize());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&R&&!R.paused)runPause()});
document.addEventListener('keydown',e=>{if(!R)return;const k=e.key;
  if(document.querySelector('.rfb')){if(k==='Enter'||k===' '){e.preventDefault();const b=document.querySelector('.rfb .btn');b&&b.click()}return}
  if(k==='ArrowLeft'||k==='a'||k==='A'){e.preventDefault();runMove(-1)}else if(k==='ArrowRight'||k==='d'||k==='D'){e.preventDefault();runMove(1)}else if(k===' '||k==='Escape'||k==='p'){e.preventDefault();runPause()}});
function runMove(d){if(!R||R.paused)return;R.lane=Math.max(0,Math.min(2,R.lane+d))}
function runPause(){if(!R)return;if(R.paused)return;R.paused=true;runModal(`<h3>Jeda</h3><p class="lede">Tarik napas dulu.</p><div class="row" style="justify-content:flex-end"><button class="btn lite" id="pq">Selesai</button><button class="btn" id="pgo">Lanjut lari</button></div>`,b=>{b.querySelector('#pq').onclick=()=>{b.remove();runOver()};b.querySelector('#pgo').onclick=()=>{b.remove();runResume()}})}
function runResume(){if(!R)return;R.paused=false;R.last=performance.now();R.raf=requestAnimationFrame(runTick)}
function runModal(html,bind){const b=document.createElement('div');b.className='rfb';b.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(b);bind(b);const f=b.querySelector('.btn:last-child');f&&f.focus()}
function runHud(){if(!R)return;$('#rsc').textContent=R.score;$('#rco').textContent=R.coins;$('#rlv').textContent='❤'.repeat(R.lives)+'♡'.repeat(Math.max(0,3-R.lives))}
function runQuestion(){const q=R.pool[R.pi++%R.pool.length];if(R.pi%R.pool.length===0)R.pool=shuf(R.pool);R.q=q;R.opts=runOpts(q);
  const len=strip(q.q).length+R.opts.reduce((s,o)=>s+strip(o.t).length,0);const read=Math.max(6,Math.min(18,4+len/26))*Math.max(0.7,1-R.right*0.02);
  R.gateZ=R.v*read;R.gateT=read;R.gateT0=read;R.phase='gate';
  const lanes=R.opts.length===2?[0,2]:[0,1,2];R.gl=lanes;
  $('#rqb').innerHTML=`<span class="tg">${esc(topicName(q.t))} · ${KIND[q.k]}</span><div>${q.q}</div><div class="leg">${R.opts.map((o,j)=>`<div><b style="background:${LC[lanes[j]]}">${'ABC'[lanes[j]]}</b><span>${o.t}</span></div>`).join('')}${lanes.length===2?`<div style="opacity:.7"><b style="background:#555">B</b><span>Jalur tengah: tembok, jangan ke sini!</span></div>`:''}</div><div class="tbar"><i id="rtb"></i></div>`}
function spawnFiller(){const lane=Math.floor(Math.random()*3);const z0=R.v*3.2;
  if(Math.random()<0.55){for(let k=0;k<5;k++)R.objs.push({type:'coin',lane,z:z0+k*2.2})}
  else{R.objs.push({type:'wall',lane,z:z0});const l2=(lane+1+Math.floor(Math.random()*2))%3;for(let k=0;k<4;k++)R.objs.push({type:'coin',lane:l2,z:z0+3+k*2.2})}}
function runTick(ts){if(!R||R.paused||R.dead)return;const dt=Math.max(0,Math.min(0.05,(ts-R.last)/1000));R.last=ts;
  R.px+=(R.lane-R.px)*Math.min(1,dt*14);R.dist+=R.v*dt;
  for(const o of R.objs)o.z-=R.v*dt;
  if(R.phase==='run'){R.next-=dt;if(R.next<=0){if(Math.random()<0.6&&R.fill<2){spawnFiller();R.fill=(R.fill||0)+1;R.next=1.4}else{R.fill=0;runQuestion()}}}
  else if(R.phase==='gate'){R.gateZ-=R.v*dt;R.gateT-=dt;const tb=$('#rtb');if(tb)tb.style.width=Math.min(100,(1-R.gateT/R.gateT0)*100)+'%';if(R.gateZ<=0.4){runGate();if(!R)return}}
  const pl=Math.round(R.px);
  for(const o of R.objs){if(o.hit||o.z>0.6||o.z<-1)continue;if(o.lane!==pl)continue;o.hit=true;
    if(o.type==='coin'){R.coins++;R.score+=2;R.fx.push({t:'+2',x:o.lane,a:0,c:'#ffd166'});runHud()}
    else if(o.type==='wall'){R.lives--;R.streak=0;R.shake=0.4;R.flash=0.35;R.fcol='255,79,109';R.fx.push({t:'Aduh!',x:o.lane,a:0,c:'#ff7d93'});runHud();if(R.lives<=0){runDraw();setTimeout(runOver,400);R.paused=true;return}}}
  R.objs=R.objs.filter(o=>o.z>-2&&!(o.hit&&o.type==='coin'));
  R.shake=Math.max(0,R.shake-dt);R.flash=Math.max(0,R.flash-dt);R.fx.forEach(f=>f.a+=dt);R.fx=R.fx.filter(f=>f.a<0.9);
  runDraw();R.raf=requestAnimationFrame(runTick)}
function runGate(){const q=R.q,lanes=R.gl,pl=Math.round(R.px);const j=lanes.indexOf(pl);const ok=j>=0&&R.opts[j].c;const ci=R.opts.findIndex(o=>o.c);
  R.total++;const st=statOf(q.id);st.last=Date.now();R.phase='run';R.next=1.6;R.fill=0;R.q=null;
  if(ok){st.r++;R.right++;R.streak++;R.best=Math.max(R.best,R.streak);const pts=Math.round((20+Math.round(R.v))*(1+Math.min(R.streak-1,8)*0.15));R.score+=pts;P.xp+=pts;R.v=Math.min(30,R.v+0.6);
    R.flash=0.35;R.fcol='63,214,154';R.fx.push({t:'BENAR +'+pts,x:pl,a:0,c:'#7dffc4',big:1});for(let k=0;k<4;k++)R.objs.push({type:'coin',lane:pl,z:4+k*2.2});R.log.push({q,ok:true});save();runHud();
    $('#rqb').innerHTML=`<span class="tg">Mantap! Streak ${R.streak}</span><div><b>Benar:</b> ${R.opts[ci].t}</div>`}
  else{st.w++;R.lives--;R.streak=0;R.shake=0.5;R.flash=0.4;R.fcol='255,79,109';R.log.push({q,ok:false});save();runHud();R.paused=true;runDraw();
    runModal(`<h3 style="color:#ff9fb1">${j<0?'Kamu menabrak tembok!':'Gerbang salah!'}</h3><p style="margin:6px 0"><b>Jawaban benar (${'ABC'[lanes[ci]]}):</b> ${R.opts[ci].t}</p>${q.ex?`<div style="opacity:.9;font-size:14px">${q.ex}</div>`:''}<p class="lede" style="font-size:13px;margin:10px 0 0">Nyawa tersisa: ${R.lives}</p><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="rn">${R.lives<=0?'Lihat hasil':'Lanjut lari'}</button></div>`,b=>{b.querySelector('#rn').onclick=()=>{b.remove();if(!R)return;if(R.lives<=0)runOver();else{$('#rqb').innerHTML='<span class="tg">Lanjut…</span><div>Soal berikutnya segera datang.</div>';runResume()}}})}}
function proj(lane,z){const {W,H}=R;const hy=H*0.2,by=H*0.97;const s=7/(7+Math.max(-0.9,z));const y=hy+(by-hy)*s;const x=W/2+(lane-1)*W*0.27*s;return [x,y,s]}
function runDraw(){const c=R.ctx,{W,H}=R;c.save();if(R.shake>0)c.translate((Math.random()-.5)*14*R.shake/0.5,(Math.random()-.5)*8*R.shake/0.5);
  const sky=c.createLinearGradient(0,0,0,H*0.2);sky.addColorStop(0,'#1b2470');sky.addColorStop(1,'#3b2a8a');c.fillStyle=sky;c.fillRect(-20,-20,W+40,H*0.2+20);
  c.fillStyle='#120f33';c.fillRect(-20,H*0.2,W+40,H);
  // gedung lab di kejauhan
  c.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<9;i++){const bw=W/9,bh=H*(0.05+((i*37)%5)*0.02);c.fillRect(i*bw+4,H*0.2-bh,bw-8,bh)}
  // jalan
  const [lx0,yb]=proj(-0.55,-0.9),[rx0]=proj(2.55,-0.9),[lx1,yh]=proj(-0.55,200),[rx1]=proj(2.55,200);
  c.fillStyle='#26306a';c.beginPath();c.moveTo(lx0,yb);c.lineTo(rx0,yb);c.lineTo(rx1,yh);c.lineTo(lx1,yh);c.fill();
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;for(const b of[0.5,1.5]){c.setLineDash([]);const off=(R.dist%6);c.beginPath();for(let z=-off;z<120;z+=6){const [x1,y1]=proj(b,z),[x2,y2]=proj(b,z+3);c.moveTo(x1,y1);c.lineTo(x2,y2)}c.stroke()}
  c.strokeStyle='rgba(111,140,255,.6)';c.lineWidth=3;c.beginPath();c.moveTo(lx0,yb);c.lineTo(lx1,yh);c.moveTo(rx0,yb);c.lineTo(rx1,yh);c.stroke();
  // objek (jauh dulu)
  const items=R.objs.filter(o=>!o.hit||o.type==='wall').map(o=>({...o}));
  if(R.phase==='gate'&&R.q)R.gl.forEach((ln,j)=>items.push({type:'gate',lane:ln,z:R.gateZ,j}));
  if(R.phase==='gate'&&R.q&&R.gl.length===2)items.push({type:'wall',lane:1,z:R.gateZ});
  items.sort((a,b)=>b.z-a.z);
  for(const o of items){if(o.z>140)continue;const [x,y,s]=proj(o.lane,o.z);
    if(o.type==='coin'){const r=Math.max(2,W*0.035*s);c.fillStyle='#ffd166';c.beginPath();c.arc(x,y-r*1.6,r,0,7);c.fill();c.strokeStyle='#fff3c4';c.lineWidth=Math.max(1,r*0.2);c.stroke();c.fillStyle='#a86b00';c.font=`700 ${Math.round(r*1.2)}px Sora`;c.textAlign='center';c.textBaseline='middle';c.fillText('⚛',x,y-r*1.6)}
    else if(o.type==='wall'){const w=W*0.22*s,h=W*0.12*s;c.fillStyle='#ff4f6d';c.fillRect(x-w/2,y-h,w,h);c.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<4;k++){c.fillRect(x-w/2+k*w/4+2,y-h+h*0.35,w/8,h*0.3)}}
    else if(o.type==='gate'){const w=W*0.22*s,h=W*0.26*s,col=LC[o.lane];c.fillStyle=col;c.globalAlpha=.9;c.fillRect(x-w/2,y-h,w*0.12,h);c.fillRect(x+w/2-w*0.12,y-h,w*0.12,h);c.fillRect(x-w/2,y-h,w,h*0.22);c.globalAlpha=.25;c.fillRect(x-w/2,y-h,w,h);c.globalAlpha=1;
      c.fillStyle='#fff';c.font=`800 ${Math.max(10,Math.round(h*0.4))}px Sora`;c.textAlign='center';c.textBaseline='middle';c.fillText('ABC'[o.lane],x,y-h*0.55)}}
  // pemain
  const [x,y,s]=proj(R.px,0.2);const t=performance.now()/90,bob=Math.abs(Math.sin(t))*4;const sc=Math.min(1.1,W*0.0021*s);
  c.save();c.translate(x,y-bob);c.scale(sc,sc);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,bob/sc,18,5,0,0,7);c.fill();
  c.fillStyle='#2b3566';const lg=Math.sin(t)*8;c.fillRect(-9,-20+0,7,20+lg*0.3);c.fillRect(2,-20,7,20-lg*0.3);
  c.fillStyle='#fff';c.beginPath();c.roundRect?c.roundRect(-16,-50,32,32,8):c.rect(-16,-50,32,32);c.fill();
  c.fillStyle='#3a2a22';c.beginPath();c.arc(0,-62,13,0,7);c.fill();c.fillStyle='#36b8ff';c.fillRect(-13,-66,26,7);
  c.restore();
  // efek teks
  for(const f of R.fx){const [fx,fy]=proj(f.x,0.5);c.globalAlpha=Math.max(0,1-f.a/0.9);c.fillStyle=f.c;c.font=`800 ${f.big?26:18}px Sora`;c.textAlign='center';c.fillText(f.t,fx,fy-90-f.a*60);c.globalAlpha=1}
  if(R.flash>0){c.fillStyle=`rgba(${R.fcol},${R.flash})`;c.fillRect(-20,-20,W+40,H+40)}
  c.restore()}
function runOver(){if(!R)return;const a=R;runStop();document.querySelectorAll('.rfb').forEach(e=>e.remove());const rec=a.score>(P.runBest||0);if(rec)P.runBest=a.score;
  P.hist.unshift({d:Date.now(),m:'lari',s:a.score,p:a.total?Math.round(a.right/a.total*100):0});P.hist=P.hist.slice(0,30);save();
  const miss=a.log.filter(x=>!x.ok);
  $('#app').innerHTML=`<div class="dark"><div class="endbox"><p style="margin:0;opacity:.8">Lari selesai</p><div class="big">${a.score}</div><p class="lede">${rec?'🏆 Rekor baru! ':''}Rekor: ${P.runBest}</p>
  <div class="kv"><div><b>${a.right}/${a.total}</b><span>gerbang benar</span></div><div><b>${a.coins}</b><span>koin ⚛</span></div><div><b>${Math.round(a.dist)} m</b><span>jarak</span></div></div>
  ${miss.length?`<h3 style="text-align:left;margin-top:10px">Pelajari lagi (${miss.length})</h3>${miss.map(({q})=>{const ans=typeof q.a==='boolean'?(q.a?'Benar':'Salah'):q.o[q.a];return `<div class="miss"><div>${q.q}</div><p style="margin:6px 0 0"><b>Jawaban:</b> ${ans}</p>${q.ex?`<div style="opacity:.85;margin-top:4px">${q.ex}</div>`:''}</div>`}).join('')}`:''}
  <div class="row" style="justify-content:center;margin-top:16px"><button class="btn lite" id="rhm">Menu</button><button class="btn" id="rag">Lari lagi</button></div></div></div>`;
  scrollTo(0,0);$('#rhm').onclick=home;$('#rag').onclick=()=>runStart(a.tv)}
