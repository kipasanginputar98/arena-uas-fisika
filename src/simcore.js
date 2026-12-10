// ================= PRAKTIKUM ENGINE =================
const SIMS={};let SIM=null;window.__SIM=()=>SIM;
const f2=(v,d=2)=>Number(v).toFixed(d).replace('.',',');
const supN=e=>String(e).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
const sci=(v,d=2)=>{if(!isFinite(v))return '∞';if(v===0)return '0';const e=Math.floor(Math.log10(Math.abs(v)));const m=v/10**e;return f2(m,d)+'×10'+supN(e)};
const BOX=(x,y,w,h)=>({x,y,w,h});
function pl(xs,f,X,Y,b){return xs.map(x=>{const y=f(x);const px=b.x+(x-X[0])/(X[1]-X[0])*b.w;let py=b.y+b.h-(y-Y[0])/(Y[1]-Y[0])*b.h;py=Math.max(b.y,Math.min(b.y+b.h,py));return isFinite(py)?px.toFixed(1)+','+py.toFixed(1):''}).filter(Boolean).join(' ')}
const rng=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
const mx=(x,X,b)=>b.x+(x-X[0])/(X[1]-X[0])*b.w, my=(y,Y,b)=>b.y+b.h-(y-Y[0])/(Y[1]-Y[0])*b.h;
function axes(b,xl,yl){return `<g class="ax"><line x1="${b.x}" y1="${b.y+b.h}" x2="${b.x+b.w}" y2="${b.y+b.h}"/><line x1="${b.x}" y1="${b.y}" x2="${b.x}" y2="${b.y+b.h}"/><text x="${b.x+b.w}" y="${b.y+b.h+16}" text-anchor="end">${xl}</text><text x="${b.x+4}" y="${b.y-6}">${yl}</text></g>`}
const SV=inner=>`<svg viewBox="0 0 600 360" class="ssvg" role="img">${inner}</svg>`;
function simScreen(id){const sim=SIMS[id];if(!sim){startMisi(id);return}stopGames();G=null;
  const S={id,step:0,score:0,fails:0,sel:null,failed:false,t:0};sim.init(S);SIM={sim,S,raf:0};
  const ctl=(sim.controls||[]).map(c=>c.k==='slider'?`<label class="sl"><span>${c.l} <b id="v_${c.id}"></b></span><input type="range" data-sl="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${S[c.id]}" aria-label="${esc(strip(c.l))}"></label>`
    :c.k==='btns'?`<div class="sbtns">${c.l?`<span class="sbl">${c.l}</span>`:''}${c.items.map(([a,l])=>`<button class="btn sm lite" data-act="${a}">${l}</button>`).join('')}</div>`
    :c.k==='input'?`<div class="sbtns"><span class="sbl">${c.l}</span><input class="sinp" id="in_${c.id}" inputmode="decimal" placeholder="${c.ph||''}"><button class="btn sm" data-act="${c.act}">Cek</button></div>`:'').join('');
  $('#app').innerHTML=`<div class="dark simw"><div class="topbar"><button class="btn sm lite" id="sx">← Lab</button><span class="pill">🧪 ${esc(sim.title)}</span><span class="pill">Skor <b id="ssc">0</b></span></div>
  <div class="wbw"><div class="sbub"><div class="pf">${profSvg()}</div><div class="sbt" id="sbt"></div></div><div id="sq"></div>
  <div class="wb"><div class="stg"><div class="sst" id="sst"></div><div class="read" id="srd"></div></div>
  <div class="pnl">${sim.tools?`<h4>Alat & bahan</h4><p class="hint2">Seret ke meja kerja, atau ketuk alat lalu ketuk tempatnya. Ketuk benda di meja untuk mengambilnya kembali.</p><div class="tray" id="stray">${sim.tools.map(t=>`<button class="tool" data-tool="${t.id}">${t.ic||''} ${t.n}</button>`).join('')}</div>`:''}
  ${ctl?`<h4>Kontrol</h4><div class="ctl" id="sctl">${ctl}</div>`:''}
  <h4>Langkah praktikum</h4><ol class="chk2" id="schk"></ol>
  <div class="row" style="margin-top:12px"><button class="btn" id="snext" disabled>Kerjakan soal meja →</button></div><p class="hint2" id="snote">Soal meja terbuka setelah semua langkah praktikum selesai. Jawabannya harus kamu ukur dengan alat di meja ini.</p></div></div></div></div>`;
  scrollTo(0,0);
  $('#sx').onclick=()=>{simStop();labMap()};$('#snext').onclick=()=>{$('#snext').hidden=true;$('#snote').hidden=true;S.quiz={i:0,res:[],tries:0,pts:0,done:false};sqRender();say('<b>Saatnya soal meja!</b> Tiap soal harus kamu jawab dengan mengukur langsung di alat ini. Salah sekali masih boleh ukur ulang dan coba lagi.');$('#sq').scrollIntoView({behavior:'smooth',block:'start'})};
  document.querySelectorAll('[data-sl]').forEach(r=>r.addEventListener('input',()=>{S[r.dataset.sl]=+r.value;simUpdate()}));
  const pn=$('.pnl');pn.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a){sim.act(S,a.dataset.act);simUpdate()}});
  const tray=$('#stray');if(tray)tray.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-tool]');if(!b)return;e.preventDefault();S.hold=true;const tool=b.dataset.tool;const gh=b.cloneNode(true);gh.classList.add('ghost');document.body.appendChild(gh);let moved=false;const x0=e.clientX,y0=e.clientY;
    const mv=ev=>{gh.style.left=ev.clientX-24+'px';gh.style.top=ev.clientY-22+'px';if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>6)moved=true};mv(e);
    const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);gh.remove();const el=document.elementFromPoint(ev.clientX,ev.clientY);const sl=el&&el.closest('#sst [data-slot]');
      if(sl&&moved)simDrop(tool,sl.dataset.slot);else if(!moved){S.sel=S.sel===tool?null:tool;document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('on',x.dataset.tool===S.sel));if(S.sel)toast('Sekarang ketuk tempatnya di meja kerja')}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
  $('#sst').addEventListener('pointerdown',()=>{S.hold=true});addEventListener('pointerup',()=>setTimeout(()=>{if(SIM&&SIM.S===S)S.hold=false},350));
  $('#sst').addEventListener('click',e=>{const sl=e.target.closest('[data-slot]');if(sl&&S.sel){simDrop(S.sel,sl.dataset.slot);return}
    if(sl&&sim.tap){sim.tap(S,sl.dataset.slot);simUpdate();return}const a=e.target.closest('[data-act]');if(a){sim.act(S,a.dataset.act);simUpdate();return}
    if(sim.tapXY){const svg=$('#sst svg');const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());sim.tapXY(S,p.x,p.y);simUpdate()}});
  say(`${sim.intro}<br><b>Langkah 1:</b> ${sim.steps[0].t}`);simUpdate();
  if(sim.tick){let last=performance.now();const loop=ts=>{if(!SIM||SIM.S!==S)return;const dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;S.t+=dt;sim.tick(S,dt);if(!S.hold&&!S.failed)$('#sst').innerHTML=sim.view(S);SIM.raf=requestAnimationFrame(loop)};SIM.raf=requestAnimationFrame(loop)}}
function simStop(){if(SIM){cancelAnimationFrame(SIM.raf);SIM=null}document.querySelectorAll('.sfail').forEach(e=>e.remove())}
function say(h){const e=$('#sbt');if(e)e.innerHTML=h}
function simDrop(tool,slot){const {sim,S}=SIM;const r=sim.drop&&sim.drop(S,tool,slot);S.sel=null;document.querySelectorAll('.tool').forEach(x=>x.classList.remove('on'));if(r)say(r);simUpdate()}
function simUpdate(){if(!SIM)return;const {sim,S}=SIM;
  if(!S.failed&&sim.fail){const fl=sim.fail(S);if(fl){S.failed=true;S.fails++;S.score=Math.max(0,S.score-10);simRender();simFail(fl);return}}
  let adv=false;while(S.step<sim.steps.length&&sim.steps[S.step].ok(S)){const st=sim.steps[S.step];S.step++;S.score+=20;adv=true;
    say(`<b>✓ Langkah ${S.step} selesai (+20).</b> ${st.ex}`+(S.step<sim.steps.length?`<br><b>Langkah ${S.step+1}:</b> ${sim.steps[S.step].t}`:'<br><b>🎉 Semua langkah praktikum selesai!</b> Tekan "Lanjut ke kuis misi".'))}
  if(adv)toast('Langkah praktikum selesai +20');simRender()}
function simRender(){const {sim,S}=SIM;$('#sst').innerHTML=sim.view(S);$('#srd').innerHTML=sim.read(S).map(([k,v,c])=>`<div class="${c||''}"><span>${k}</span><b>${v}</b></div>`).join('');
  $('#schk').innerHTML=sim.steps.map((s,i)=>`<li class="${i<S.step?'ok':i===S.step?'cur':''}">${s.t}</li>`).join('');$('#ssc').textContent=S.score;
  $('#snext').disabled=S.step<sim.steps.length||!SIMQ[S.id];
  (sim.controls||[]).forEach(c=>{if(c.k!=='slider')return;const r=document.querySelector(`[data-sl="${c.id}"]`);if(r&&+r.value!==S[c.id])r.value=S[c.id];const v=$('#v_'+c.id);if(v)v.textContent=c.fmt?c.fmt(S[c.id]):S[c.id]})}
function simFail(fl){const {sim,S}=SIM;const st=$('#sst');st.classList.add('boom');setTimeout(()=>st.classList.remove('boom'),700);
  const d=document.createElement('div');d.className='sfail';d.innerHTML=`<div class="smoke">${Array.from({length:9},(_,i)=>`<i style="left:${10+i*9}%;animation-delay:${(i%4)*0.25}s"></i>`).join('')}</div><div class="box" role="alertdialog" aria-modal="true"><div style="font-size:42px">${fl.ic||'💥'}</div><h3>${fl.t}</h3><p>${fl.ex}</p><p style="font-size:13px;opacity:.75">Skor −10. Perbaiki susunanmu lalu coba lagi.</p><button class="btn" id="sfx">Perbaiki & coba lagi</button></div>`;
  document.body.appendChild(d);d.querySelector('#sfx').onclick=()=>{d.remove();sim.recover(S);S.failed=false;simUpdate()};d.querySelector('#sfx').focus()}

// ---- soal meja (dijawab sambil memakai alat) ----
function sqRender(){const {S}=SIM;const Q=SIMQ[S.id],z=S.quiz,q=Q[z.i];
  const ans=q.o?`<div class="sqo">${q.o.map((o,i)=>`<button class="btn lite sm" data-sqo="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}</div>`
    :`<div class="sbtns"><input class="sinp" id="sqin" inputmode="decimal" placeholder="angka${q.u?' ('+q.u+')':''}" aria-label="Jawaban"><span class="sbl">${q.u||''}</span><button class="btn sm" id="sqcek">Cek</button></div>`;
  $('#sq').innerHTML=`<div class="sqc"><div class="sqh"><span>🧪 Soal meja ${z.i+1}/${Q.length}</span><span>Poin soal: <b>${z.pts}</b></span></div><p class="sqq">${q.q}</p>
  ${q.f?`<div class="sqf"><b>📐 Rumus</b><div>${q.f}</div></div>`:''}<details class="sqhow"><summary>🔧 Cara mencari jawabannya dengan alat</summary><p>${q.how}</p></details>${ans}<div id="sqfb" aria-live="polite"></div></div>`;
  document.querySelectorAll('[data-sqo]').forEach(b=>b.onclick=()=>sqAns(+b.dataset.sqo));
  const c=$('#sqcek');if(c){c.onclick=()=>sqAns(parseNum($('#sqin').value));$('#sqin').onkeydown=e=>{if(e.key==='Enter')c.click()}}}
function sqAns(v){const {S}=SIM;const z=S.quiz,q=SIMQ[S.id][z.i];if(z.lock)return;
  if(!q.o&&!isFinite(v)){toast('Ketik angka dulu, misalnya 0,68 atau 8,7e-5');return}
  const ok=q.o?v===q.a:Math.abs(v-q.n)<=(q.abs!=null?q.abs:(q.tol||.03)*Math.abs(q.n));
  const fb=$('#sqfb');const right=q.o?String.fromCharCode(65+q.a)+'. '+q.o[q.a]:f2(q.n,q.n<.01||q.n>=1e4?0:3).replace(/,?0+$/,'')+(q.u?' '+q.u:'');
  const rightTxt=q.o?right:(Math.abs(q.n)<.01||Math.abs(q.n)>=1e5?sci(q.n,3):right)+(Math.abs(q.n)<.01||Math.abs(q.n)>=1e5?(q.u?' '+q.u:''):'');
  if(!ok&&z.tries===0){z.tries=1;if(q.o)document.querySelector(`[data-sqo="${v}"]`).disabled=true;fb.innerHTML=`<div class="sqfb no"><b>Belum tepat.</b> Ukur lagi dengan alatnya (buka "Cara mencari"), lalu coba sekali lagi.</div>`;return}
  const f=ok?(z.tries?0.5:1):0;const p=ok?(z.tries?5:10):0;z.pts+=p;z.res.push({id:'m'+S.id+'_'+z.i,f});z.lock=true;
  document.querySelectorAll('[data-sqo]').forEach(b=>{b.disabled=true;if(+b.dataset.sqo===q.a)b.classList.add('sqok')});
  const last=z.i>=SIMQ[S.id].length-1;
  fb.innerHTML=`<div class="sqfb ${ok?'ok':'no'}"><b>${ok?(z.tries?'Benar di percobaan kedua (+5).':'Tepat! (+10)'):'Belum tepat. Jawabannya: '+rightTxt}</b></div><div class="sqpb"><h5>📘 Pembahasan</h5><p><b>Konsep.</b> ${q.c||''}</p>${q.f?`<p><b>Rumus.</b><br>${q.f}</p>`:''}<p><b>Di alat.</b> ${q.how}</p><p><b>${q.n!=null?'Penyelesaian':'Jawaban'}.</b> ${q.ex}</p></div><div class="row" style="margin-top:10px"><button class="btn" id="sqnx">${last?'Selesai: lihat laporan misi →':'Soal berikutnya →'}</button></div>`;
  $('#sqnx').onclick=()=>{z.lock=false;z.tries=0;if(last)sqFinish();else{z.i++;sqRender();$('#sq').scrollIntoView({behavior:'smooth',block:'start'})}};$('#sqnx').focus()}
function sqFinish(){const {S}=SIM;const id=S.id,z=S.quiz;const L=labS();L.prak=L.prak||{};L.prak[id]=Math.max(L.prak[id]||0,S.score);L.plast=L.plast||{};L.plast[id]=S.score;P.xp+=S.score;save();simStop();
  G={mode:'misi',topics:[id],qs:[],i:0,score:z.pts,streak:0,maxStreak:0,lives:99,ans:[],res:z.res,hint:false,done:true,t0:Date.now(),requeued:new Set(),steps:z.res.length,first:{},simq:true};labReport()}
