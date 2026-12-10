{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TOP=window.TOPICS, BANK=window.BANK;
const KIND={pg:'Pilihan ganda',bs:'Benar/Salah',isi:'Isian singkat',essay:'Essay',kasus:'Studi kasus',hitung:'Hitungan multi-langkah',analisis:'Analisis & penerapan',lintas:'Lintas bab',pgk:'PG kompleks',cocok:'Mencocokkan',urut:'Mengurutkan',salah:'Mencari kesalahan',esaipanjang:'Essay panjang'};
const CX=new Set(['kasus','hitung','analisis','lintas','pgk','cocok','urut','salah','esaipanjang']);
const MODES={latihan:{n:'Latihan santai',d:'Pembahasan langsung, 5 nyawa'},ujian:{n:'Mode ujian',d:'Timer, dinilai di akhir'},review:{n:'Mode review',d:'Soal yang sering salah'},tantangan:{n:'Mode tantangan',d:'Khusus soal rumit, 3 nyawa'},misi:{n:'Misi Lab',d:'',x:1}};
const KEY='arenaUasFisika.v1';
let P=load();
function blank(){return {xp:0,best:{},stat:{},hist:[],mode:'latihan',examN:30,examMin:100}}
function load(){try{const r=JSON.parse(localStorage.getItem(KEY));return Object.assign(blank(),r||{})}catch(e){return blank()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}}
const lvl=xp=>Math.floor(Math.sqrt(xp/120))+1;
const lvlXp=l=>120*(l-1)*(l-1);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const isCx=q=>CX.has(q.k);
const base=q=>({1:10,2:15,3:20}[q.d||2])*(isCx(q)?2:1);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[\s\-−_.,;:'"()\/]+/g,'').replace(/²/g,'2').replace(/³/g,'3');
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let d=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){let p=d[0];d[0]=i;for(let j=1;j<=n;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]==b[j-1]?0:1));p=t}}return d[n]}
function parseNum(s){const sup={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};s=String(s).trim().replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/×/g,'x').replace(/·/g,'x').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g,m=>'^'+m.split('').map(c=>sup[c]).join('')).replace(/\^\^/g,'^');if(/^10\^/.test(s))s='1x'+s;let m=s.match(/^([+-]?[\d.,]+)(?:(?:x|\*)10\^?([+-]?\d+)|e([+-]?\d+))?/i);if(!m)return NaN;let a=m[1];if(a.includes(',')&&!a.includes('.'))a=a.replace(',','.');else a=a.replace(/,/g,'');let e=m[2]||m[3]||'0';return parseFloat(a)*Math.pow(10,parseInt(e))}
function topicName(t){const x=TOP.find(o=>o.id==t);return x?x.n:'?'}
// ---------- check answers ----------
function check(q,ans){ // returns fraction 0..1
  if(q.sub){let s=0;q.sub.forEach((u,i)=>s+=check(u,ans&&ans[i]));return s/q.sub.length}
  if(ans==null)return 0;
  if(typeof q.a==='boolean')return ans===q.a?1:0;
  if(Array.isArray(q.a)&&q.o){const A=new Set(q.a),S=new Set(ans);let ok=0;q.o.forEach((_,i)=>{if(A.has(i)==S.has(i))ok++});return ok==q.o.length?1:0}
  if(q.o)return ans===q.a?1:0;
  if(q.s){const v=norm(ans);if(!v)return 0;return q.s.some(x=>{const y=norm(x);return v==y||(y.length>5&&lev(v,y)<=1)})?1:0}
  if(q.n!=null){const v=parseNum(ans);if(isNaN(v))return 0;const tol=q.tol??0.03;return Math.abs(v-q.n)<=Math.abs(q.n)*tol+1e-30?1:0}
  if(q.m){let ok=0;q.m.forEach((p,i)=>{if(ans[i]===p[1])ok++});return ok==q.m.length?1:ok/q.m.length*0.5}
  if(q.ord){return ans.every((x,i)=>x===q.ord[i])?1:0}
  if(q.kp){return ans}
  return 0}
// ---------- state ----------
let G=null,timerId=null;
function statOf(id){return P.stat[id]||(P.stat[id]={r:0,w:0,last:0})}
function pickPool(mode,topics){
  let pool=BANK.filter(q=>topics.includes(q.t)||(q.t2||[]).some(t=>topics.includes(t)));
  if(mode==='tantangan')pool=pool.filter(isCx);
  if(mode==='review'){pool=pool.filter(q=>{const s=P.stat[q.id];return s&&s.w>0}).sort((a,b)=>{const A=P.stat[a.id],B=P.stat[b.id];return (B.w-B.r)-(A.w-A.r)||B.last-A.last})}
  return pool}
function examPick(pool,n){ // komposisi mirip UAS: >=50% soal rumit, tersebar topik
  const cx=shuf(pool.filter(isCx)),bs=shuf(pool.filter(q=>!isCx(q)));
  const out=[],need=Math.ceil(n*0.55);const byT={};
  const take=(arr,lim)=>{for(const q of arr){if(out.length>=lim)break;if(out.includes(q))continue;const c=byT[q.t]||0;if(c>=Math.ceil(n/6))continue;byT[q.t]=c+1;out.push(q)}};
  take(cx,need);take(bs,n);take(cx,n);take(shuf(pool),n);
  return shuf(out).slice(0,n)}
function start(mode,topics){stopGames();if(mode==='misi'){startMisi(topics[0]);return}
  let pool=pickPool(mode,topics);
  if(!pool.length){toast(mode==='review'?'Belum ada soal yang pernah salah. Main latihan dulu!':'Tidak ada soal untuk pilihan ini.');return}
  let qs;
  if(mode==='ujian')qs=examPick(pool,Math.min(P.examN,pool.length));
  else if(mode==='review')qs=shuf(pool.slice(0,25));
  else qs=shuf(pool);
  G={mode,topics,qs:qs.map(q=>({q,ord:prepOrder(q)})),i:0,score:0,streak:0,maxStreak:0,lives:mode==='latihan'?5:mode==='tantangan'?3:99,ans:[],res:[],hint:false,done:false,t0:Date.now(),requeued:new Set()};
  if(mode==='ujian'){G.end=Date.now()+P.examMin*60000;clearInterval(timerId);timerId=setInterval(tick,1000)}
  renderQ()}
function prepOrder(q){const o={};if(q.o)o.o=shuf(q.o.map((_,i)=>i));if(q.ord)o.ord=shuf(q.ord.slice());if(q.m)o.m=shuf(q.m.map(p=>p[1]));if(q.sub)o.sub=q.sub.map(prepOrder);return o}
function tick(){if(!G||G.mode!=='ujian')return;const left=Math.max(0,G.end-Date.now());const el=$('#tm');if(el)el.textContent=fmt(left);if(left<=0){clearInterval(timerId);toast('Waktu habis');finishExam()}}
const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// ---------- render question ----------
function hud(){if(G.mode==='misi')return misiHud();const c=G.qs.length,pct=Math.round(G.i/c*100);
  return `<div class="hud"><div class="wrap"><span class="it"><small>${esc(MODES[G.mode].n)}</small>${G.i+1}/${c}</span>
  ${G.mode==='ujian'?`<span class="it"><small>Sisa waktu</small><span id="tm">${fmt(G.end-Date.now())}</span></span>`:`<span class="it"><small>Poin</small>${G.score}</span><span class="it"><small>Streak</small>${G.streak}</span>${G.lives<99?`<span class="it hearts" aria-label="${G.lives} nyawa">${'♥'.repeat(G.lives)}</span>`:''}`}
  <button class="btn sm ghost" style="color:#fff;border-color:#fff" id="quit">Keluar</button></div><div class="prog"><i style="width:${pct}%"></i></div></div>`}
function body(q,o,pre){ // pre = id prefix
  if(typeof q.a==='boolean')return `<div class="opts" role="radiogroup">${[['Benar',true],['Salah',false]].map(([l,v])=>`<button class="opt" data-${pre}tf="${v}"><span class="l">${l[0]}</span><span>${l}</span></button>`).join('')}</div>`;
  if(q.o){const multi=Array.isArray(q.a);return `${multi?'<p class="lede">Pilih semua jawaban yang benar.</p>':''}<div class="opts">${o.o.map((oi,j)=>`<button class="opt" data-${pre}o="${oi}"><span class="l">${String.fromCharCode(65+j)}</span><span>${q.o[oi]}</span></button>`).join('')}</div>`}
  if(q.s)return `<input class="inp" id="${pre}txt" autocomplete="off" placeholder="Ketik jawaban singkat">`;
  if(q.n!=null)return `<input class="inp" id="${pre}txt" inputmode="decimal" autocomplete="off" placeholder="Angka${q.u?' dalam '+esc(q.u):''} (contoh 1,5 atau 3.2e-9)">${q.u?`<p class="lede" style="margin-top:6px">Satuan: ${esc(q.u)}</p>`:''}`;
  if(q.m)return q.m.map((p,j)=>`<div class="mrow" data-${pre}mr="${j}"><div>${p[0]}</div><select data-${pre}m="${j}"><option value="">Pilih pasangan…</option>${o.m.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`).join('');
  if(q.ord)return `<p class="lede">Susun dari atas ke bawah dengan tombol panah.</p><div id="${pre}ordl">${ordList(o.ord,pre)}</div>`;
  if(q.kp)return `<textarea class="inp" id="${pre}txt" placeholder="Tulis jawabanmu di sini, lalu bandingkan dengan jawaban ideal"></textarea>`;
  return ''}
function ordList(arr,pre){return arr.map((x,j)=>`<div class="ord" data-${pre}oi="${j}"><span>${x}</span><button aria-label="Naik" data-${pre}up="${j}">↑</button><button aria-label="Turun" data-${pre}dn="${j}">↓</button></div>`).join('')}
function tags(q){return `<div class="tags"><span class="tag">${esc(topicName(q.t))}</span><span class="tag ${isCx(q)?'cx':''}">${esc(KIND[q.k])}</span><span class="tag">${'★'.repeat(q.d||2)}</span><span class="tag">${base(q)} poin</span></div>`}
function renderQ(){
  if(G.i>=G.qs.length){G.mode==='misi'?labReport():G.mode==='ujian'?finishExam():finish();return}
  const {q,ord:o}=G.qs[G.i];G.hint=false;G.cur=q.sub?q.sub.map(()=>null):null;
  let html=hud()+`<div class="band"><div class="qc pop" id="qc">${tags(q)}<div class="qt">${q.q}</div>`;
  if(q.sub)html+=q.sub.map((u,j)=>`<div class="sub"><div class="qt"><b>${String.fromCharCode(97+j)}.</b> ${u.q}</div>${body(u,o.sub[j],'s'+j)}</div>`).join('');
  else html+=body(q,o,'');
  html+=`<div id="hintbox"></div><div id="fb"></div><div class="acts" id="acts"><span class="row">${q.h&&G.mode!=='ujian'?'<button class="btn ghost" id="hintb">Petunjuk (−50% poin)</button>':''}<button class="btn ghost" id="skip">Lewati</button>${G.mode!=='ujian'?'<button class="btn ghost" id="giveup">Menyerah</button>':''}</span><button class="btn" id="go">${q.kp&&!q.sub?'Lihat jawaban ideal':'Periksa'}</button></div></div></div>`;
  $('#app').innerHTML=html;scrollTo(0,0);
  if(G.mode==='ujian'&&G.ans[G.i]!=null)restore(G.ans[G.i]);
  bindQ(q,o)}
function bindQ(q,o){
  $('#quit').onclick=()=>dialog('Keluar dari permainan? Progres sesi ini tidak dihitung.','Keluar',()=>{clearInterval(timerId);const m=G.mode;G=null;m==='misi'?labMap():home()});
  const hb=$('#hintb');if(hb)hb.onclick=()=>{G.hint=true;hb.disabled=true;$('#hintbox').innerHTML=`<div class="hint"><b>Petunjuk:</b> ${q.h}</div>`};
  $('#skip').onclick=()=>{if(G.mode==='ujian'){G.ans[G.i]=collect(q);G.i++;renderQ();return}
    if(G.i>=G.qs.length-1){toast('Ini soal terakhir. Jawab dulu, atau tekan Menyerah untuk melihat jawabannya.');return}
    const cur=G.qs.splice(G.i,1)[0];cur.ord=prepOrder(q);G.qs.push(cur);toast('Soal dilewati, nanti muncul lagi di akhir.');renderQ()};
  const gu=$('#giveup');if(gu)gu.onclick=()=>dialog('Menyerah? Jawaban dan pembahasan akan ditampilkan, soal ini dihitung salah.','Lihat jawaban',()=>grade(q,null,true));
  $('#go').onclick=()=>{const a=collect(q);
    if(q.kp&&!q.sub){showIdeal(q,a);return}
    if(G.mode==='ujian'){G.ans[G.i]=a;G.i++;renderQ();return}
    grade(q,a)};
  const qc=$('#qc');
  qc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    for(const k in d){const m=k.match(/^(s\d+)?(tf|o|up|dn)$/);if(!m)continue;const pre=m[1]||'',kind=m[2];const u=pre?q.sub[+pre.slice(1)]:q;const oo=pre?o.sub[+pre.slice(1)]:o;
      if(kind==='tf'){qc.querySelectorAll(`[data-${pre}tf]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel')}
      if(kind==='o'){if(Array.isArray(u.a))b.classList.toggle('sel');else{qc.querySelectorAll(`[data-${pre}o]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel')}}
      if(kind==='up'||kind==='dn'){const j=+d[k],t=kind==='up'?j-1:j+1;if(t<0||t>=oo.ord.length)return;[oo.ord[j],oo.ord[t]]=[oo.ord[t],oo.ord[j]];$('#'+pre+'ordl').innerHTML=ordList(oo.ord,pre)}}});
  const t=$('#txt');if(t&&!q.kp)t.addEventListener('keydown',e=>{if(e.key==='Enter')$('#go').click()})}
function collect1(u,o,pre){const qc=$('#qc');
  if(typeof u.a==='boolean'){const s=qc.querySelector(`[data-${pre}tf].sel`);return s?s.dataset[pre+'tf']==='true':null}
  if(u.o){const s=[...qc.querySelectorAll(`[data-${pre}o].sel`)].map(x=>+x.dataset[pre+'o']);return Array.isArray(u.a)?(s.length?s:null):(s.length?s[0]:null)}
  if(u.s||u.n!=null||u.kp){const v=$('#'+pre+'txt').value.trim();return v||null}
  if(u.m)return u.m.map((_,j)=>qc.querySelector(`[data-${pre}m="${j}"]`).value||null);
  if(u.ord)return o.ord.slice();return null}
function collect(q){const o=G.qs[G.i].ord;return q.sub?q.sub.map((u,j)=>collect1(u,o.sub[j],'s'+j)):collect1(q,o,'')}
function restore(a){/* ujian: tampilkan ulang pilihan sebelumnya */const q=G.qs[G.i].q;const put=(u,v,pre)=>{if(v==null)return;const qc=$('#qc');
  if(typeof u.a==='boolean')qc.querySelector(`[data-${pre}tf="${v}"]`)?.classList.add('sel');
  else if(u.o)[].concat(v).forEach(i=>qc.querySelector(`[data-${pre}o="${i}"]`)?.classList.add('sel'));
  else if(u.m)v.forEach((x,j)=>{const s=qc.querySelector(`[data-${pre}m="${j}"]`);if(s&&x)s.value=x});
  else if(!u.ord){const t=$('#'+pre+'txt');if(t)t.value=v}};
  if(q.sub)q.sub.forEach((u,j)=>put(u,a[j],'s'+j));else put(q,a,'')}
function keyText(u){if(typeof u.a==='boolean')return u.a?'Benar':'Salah';
  if(u.o)return [].concat(u.a).map(i=>u.o[i]).join('; ');if(u.s)return u.s[0];if(u.n!=null)return fmtN(u.n)+(u.u?' '+u.u:'');
  if(u.m)return u.m.map(p=>p[0]+' → '+p[1]).join('<br>');if(u.ord)return '<ol>'+u.ord.map(x=>'<li>'+x+'</li>').join('')+'</ol>';return ''}
function fmtN(x){if(x===0)return '0';const a=Math.abs(x);if(a>=1e-3&&a<1e5)return String(+x.toPrecision(4)).replace('.',',');const e=Math.floor(Math.log10(a));return String(+(x/10**e).toPrecision(3)).replace('.',',')+' × 10^'+e}
function mark(q,a){const qc=$('#qc');const m1=(u,v,pre,o)=>{
  if(typeof u.a==='boolean')qc.querySelectorAll(`[data-${pre}tf]`).forEach(b=>{b.disabled=true;const val=b.dataset[pre+'tf']==='true';if(val===u.a)b.classList.add('ok');else if(b.classList.contains('sel'))b.classList.add('no')});
  else if(u.o){const A=new Set([].concat(u.a));qc.querySelectorAll(`[data-${pre}o]`).forEach(b=>{b.disabled=true;const i=+b.dataset[pre+'o'];if(A.has(i))b.classList.add('ok');else if(b.classList.contains('sel'))b.classList.add('no')})}
  else if(u.m)u.m.forEach((p,j)=>{const r=qc.querySelector(`[data-${pre}mr="${j}"]`);r.classList.add(v&&v[j]===p[1]?'ok':'no');r.querySelector('select').disabled=true});
  else if(u.ord)qc.querySelectorAll(`[data-${pre}oi]`).forEach((r,j)=>{r.classList.add(o.ord[j]===u.ord[j]?'ok':'no');r.querySelectorAll('button').forEach(b=>b.disabled=true)});
  else{const t=$('#'+pre+'txt');if(t)t.readOnly=true}};
  const o=G.qs[G.i].ord;if(q.sub)q.sub.forEach((u,j)=>m1(u,a&&a[j],'s'+j,o.sub[j]));else m1(q,a,'',o)}
function explain(q){let h='';
  if(q.sub)h+=q.sub.map((u,j)=>`<div class="ex"><b>${String.fromCharCode(97+j)}.</b> Kunci: ${keyText(u)}${u.ex?'<br>'+u.ex:''}</div>`).join('');
  else h+=`<div class="ex"><b>Kunci:</b> ${keyText(q)}</div>`;
  if(q.ex)h+=`<div class="ex">${q.ex}</div>`;
  if(q.w)h+=`<div class="ex"><b>Kenapa opsi lain salah:</b><ul>${q.w.filter(Boolean).map(x=>'<li>'+x+'</li>').join('')}</ul></div>`;
  return h}
function grade(q,a,skipped){const f=skipped?0:check(q,a);applyResult(q,f,a);mark(q,a);
  const cls=f>=1?'ok':f>0?'mid':'no';const ttl=f>=1?pick(['Tepat!','Mantap!','Benar sekali!']):f>0?'Sebagian benar':'Belum tepat';
  $('#fb').innerHTML=`<div class="fb ${cls}"><h3>${ttl} ${G.last?`<small style="font:500 14px Inter">+${G.last} poin</small>`:''}</h3>${explain(q)}</div>`;
  if(G.mode==='misi')misiSay(f);nextBtn()}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function applyResult(q,f,a){const s=statOf(q.id);s.last=Date.now();const good=f>=1||(q.kp&&!q.sub&&f>=0.75);if(good)s.r++;else s.w++;
  let pts=Math.round(base(q)*f*(G.hint?0.5:1));
  if(good){G.streak++;G.maxStreak=Math.max(G.maxStreak,G.streak);if(G.streak>=3)pts+=Math.min(G.streak,10)}else{G.streak=0;if(G.mode!=='ujian')G.lives--;
    if(G.mode!=='ujian'&&!G.requeued.has(q.id)){G.requeued.add(q.id);const pos=Math.min(G.qs.length,G.i+3+Math.floor(Math.random()*4));G.qs.splice(pos,0,{q,ord:prepOrder(q)})}}
  G.last=pts;G.score+=pts;G.res.push({id:q.id,t:q.t,k:q.k,f,pts,max:base(q)});P.xp+=pts;save()}
function nextBtn(){$('#acts').innerHTML=`<span></span><button class="btn" id="next">${G.lives<=0?'Lihat hasil':'Lanjut'}</button>`;$('#next').onclick=()=>{if(G.lives<=0){toast('Nyawa habis');finish();return}G.i++;renderQ()};$('#next').focus()}
function showIdeal(q,a){if(G.mode==='ujian'){G.ans[G.i]=a||'';G.i++;renderQ();return}
  $('#txt').readOnly=true;
  $('#fb').innerHTML=`<div class="fb mid"><h3>Jawaban ideal</h3><div class="ideal">${q.e}</div><b>Centang poin kunci yang ada di jawabanmu:</b>${q.kp.map((k,j)=>`<label class="chk"><input type="checkbox" data-kp="${j}"><span>${k}</span></label>`).join('')}${q.ex?`<div class="ex">${q.ex}</div>`:''}</div>`;
  $('#acts').innerHTML=`<span></span><button class="btn" id="selfg">Simpan nilai diri</button>`;
  $('#selfg').onclick=()=>{const c=document.querySelectorAll('[data-kp]:checked').length;const f=c/q.kp.length;applyResult(q,f,a);
    $('#selfg').remove();toast(`Nilai: ${c}/${q.kp.length} poin kunci (+${G.last} poin)`);nextBtn()}}
// ---------- exam finish ----------
function finishExam(){clearInterval(timerId);const pend=[];
  G.qs.forEach((x,i)=>{const q=x.q;if(q.kp&&!q.sub)pend.push(i)});
  if(!pend.length){gradeExam({});return}
  const vals={};
  $('#app').innerHTML=`<div class="band"><div class="wrap"><h2>Koreksi essay</h2><p class="lede">Bandingkan jawabanmu dengan jawaban ideal, lalu centang poin kunci yang kamu tulis. Setelah itu nilai ujian dihitung.</p>${pend.map(i=>{const q=G.qs[i].q;return `<div class="qc" style="margin-bottom:16px">${tags(q)}<div class="qt">${q.q}</div><div class="ideal"><b>Jawabanmu:</b><br>${esc(G.ans[i]||'(kosong)')}</div><div class="ideal"><b>Jawaban ideal:</b><br>${q.e}</div>${q.kp.map((k,j)=>`<label class="chk"><input type="checkbox" data-e="${i}" data-j="${j}"><span>${k}</span></label>`).join('')}</div>`}).join('')}<button class="btn" id="eg">Hitung nilai ujian</button></div></div>`;
  $('#eg').onclick=()=>{pend.forEach(i=>vals[i]=document.querySelectorAll(`[data-e="${i}"]:checked`).length/G.qs[i].q.kp.length);gradeExam(vals)}}
function gradeExam(vals){G.res=[];G.score=0;G.streak=0;
  G.qs.forEach((x,i)=>{const q=x.q;const a=G.ans[i];const f=q.kp&&!q.sub?(vals[i]||0):check(q,a);G.hint=false;applyResult(q,f,a)});
  finish(true)}
// ---------- results ----------
function finish(exam){clearInterval(timerId);const R=G.res;if(!R.length){home();return}
  const max=R.reduce((s,r)=>s+r.max,0),got=R.reduce((s,r)=>s+r.max*r.f,0);const pct=Math.round(got/max*100);
  const agg=(key,names)=>{const m={};R.forEach(r=>{const k=r[key];(m[k]=m[k]||{g:0,n:0,c:0});m[k].g+=r.max*r.f;m[k].n+=r.max;m[k].c++});return Object.entries(m).map(([k,v])=>({k,name:names(k),p:Math.round(v.g/v.n*100),c:v.c})).sort((a,b)=>a.p-b.p)};
  const byT=agg('t',topicName),byK=agg('k',k=>KIND[k]);
  const bk=G.mode+':'+G.topics.join(',');const prev=P.best[bk]||0;if(G.score>prev)P.best[bk]=G.score;
  P.hist.unshift({d:Date.now(),m:G.mode,s:G.score,p:pct});P.hist=P.hist.slice(0,30);save();
  const weak=byT.filter(x=>x.p<70).slice(0,3);
  const bars=a=>`<div class="bars">${a.map(x=>`<div class="br"><span>${esc(x.name)} <small style="color:var(--mut)">(${x.c})</small></span><div class="tr"><i class="${x.p<60?'lo':''}" style="width:${x.p}%"></i></div><span class="v">${x.p}%</span></div>`).join('')}</div>`;
  const wrong=R.filter(r=>r.f<1);
  $('#app').innerHTML=`<div class="hero band"><div class="wrap res" style="display:block"><p style="margin:0">${esc(MODES[G.mode].n)} selesai</p><div class="big">${pct}%</div><p>Skor ${G.score} poin${G.score>prev?' · rekor baru!':''} · ${R.filter(r=>r.f>=1).length} dari ${R.length} benar penuh · streak terpanjang ${G.maxStreak} · level ${lvl(P.xp)}</p></div></div>
  <div class="band"><div class="wrap"><div class="grid2"><div class="panel"><h3>Per topik</h3>${bars(byT)}</div><div class="panel"><h3>Per jenis soal</h3>${bars(byK)}</div></div>
  <div class="panel" style="margin-top:20px"><h3>Saran belajar ulang</h3>${weak.length?`<p>Topik terlemah: <b>${esc(weak[0].name)}</b> (${weak[0].p}%).</p><ul>${weak.map(w=>{const t=TOP.find(o=>o.n===w.name);return `<li><b>${esc(w.name)}</b>: ${t?t.saran:''}</li>`}).join('')}</ul>`:'<p>Semua topik di atas 70%. Coba Mode tantangan atau Mode ujian untuk menguji soal rumit.</p>'}
  ${wrong.length?`<p>${wrong.length} soal belum tepat sudah dicatat dan akan muncul di Mode review.</p>`:''}</div>
  <div class="row" style="margin-top:20px"><button class="btn" id="again">Main lagi</button>${wrong.length?'<button class="btn ghost" id="rev">Review soal yang salah</button>':''}<button class="btn ghost" id="hm">Menu</button></div></div></div>`;
  scrollTo(0,0);const mode=G.mode,tp=G.topics;G=null;
  $('#again').onclick=()=>start(mode,tp);$('#hm').onclick=home;const rv=$('#rev');if(rv)rv.onclick=()=>start('review',tp)}
// ---------- home ----------
function lattice(){const P3=(x,y,z)=>[150+x*110-z*55,190-y*110+z*45];const pts=[];for(const x of[0,1])for(const y of[0,1])for(const z of[0,1])pts.push([x,y,z]);
  const faces=[[.5,.5,0],[.5,.5,1],[0,.5,.5],[1,.5,.5],[.5,0,.5],[.5,1,.5]];
  const E=[];pts.forEach(a=>pts.forEach(b=>{const d=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);if(d===1&&a<b){const p=P3(...a),q=P3(...b);E.push(`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`)}}));
  const atom=(c,r,f)=>{const [x,y]=P3(...c);return `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.35}" fill="#fff" opacity=".55"/>`};
  const all=[...pts.map(p=>[p,15,'#ffffff']),...faces.map(p=>[p,13,'#ff4f6d'])].sort((a,b)=>b[0][2]-a[0][2]);
  return `<svg class="lat" viewBox="0 0 300 300" role="img" aria-label="Sel satuan kubus pusat muka (FCC)"><ellipse cx="150" cy="268" rx="110" ry="14" fill="rgba(0,0,0,.18)"/><g stroke="rgba(255,255,255,.55)" stroke-width="2">${E.join('')}</g>${all.map(a=>atom(...a)).join('')}<text x="150" y="292" text-anchor="middle" fill="#dfe6ff" font-size="12" font-family="Inter">FCC: 8 × ⅛ + 6 × ½ = 4 atom per sel</text></svg>`}
function home(){clearInterval(timerId);stopGames();const L=lvl(P.xp),cur=P.xp-lvlXp(L),need=lvlXp(L+1)-lvlXp(L);
  const tried=Object.values(P.stat);const acc=tried.length?Math.round(tried.reduce((s,x)=>s+x.r,0)/Math.max(1,tried.reduce((s,x)=>s+x.r+x.w,0))*100):0;
  const wrongN=Object.values(P.stat).filter(s=>s.w>0).length;const best=Math.max(0,...Object.values(P.best));
  const prog=t=>{const qs=BANK.filter(q=>q.t===t.id);const seen=qs.filter(q=>P.stat[q.id]&&P.stat[q.id].r>0).length;return Math.round(seen/qs.length*100)};
  const cnt=t=>BANK.filter(q=>q.t===t.id).length,cxc=t=>BANK.filter(q=>q.t===t.id&&isCx(q)).length;
  $('#app').innerHTML=`<div class="hero band"><div class="wrap"><div><h1>Arena UAS Fisika</h1><p>${BANK.length} soal dari 17 file materi dan 3 UAS tahun lalu. Pilih mode, lalu pilih satu topik atau semua materi.</p>
  <div class="stats"><div class="stat"><b>Level ${L}</b><span>${P.xp} XP</span><div class="xpbar"><i style="width:${Math.min(100,cur/need*100)}%"></i></div></div><div class="stat"><b>${best}</b><span>Skor tertinggi</span></div><div class="stat"><b>${acc}%</b><span>Akurasi total</span></div><div class="stat"><b>${wrongN}</b><span>Soal untuk review</span></div></div></div>${lattice()}</div></div>
  <div class="band"><div class="wrap">${gameCards()}<p class="lede">Soal rumit bernilai 2× poin. Petunjuk memotong poin 50%. Soal yang salah muncul lagi beberapa soal kemudian.</p>
  <div class="modes">${Object.entries(MODES).filter(([k,m])=>!m.x).map(([k,m])=>`<button class="mode" data-mode="${k}" aria-pressed="${P.mode===k}"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div>
  <div class="cfg" id="cfg" ${P.mode==='ujian'?'':'hidden'}><label for="en">Jumlah soal</label><select id="en">${[20,30,40].map(n=>`<option ${P.examN==n?'selected':''}>${n}</option>`).join('')}</select><label for="em">Waktu</label><select id="em">${[[60,'60 menit'],[100,'100 menit (seperti UAS)'],[120,'120 menit']].map(([v,l])=>`<option value="${v}" ${P.examMin==v?'selected':''}>${l}</option>`).join('')}</select></div>
  <h2>Topik</h2><p class="lede">Garis biru = bagian soal yang sudah pernah kamu jawab benar.</p>
  <div class="topics"><button class="tp all" data-t="all"><span class="n">∑</span><span><span class="tt">Semua Materi (Mode UAS)</span><br><span class="mm">${BANK.length} soal · ${BANK.filter(isCx).length} soal rumit</span></span></button>
  ${TOP.map(t=>`<button class="tp" data-t="${t.id}"><span class="n">${t.id}</span><span style="flex:1"><span class="tt">${esc(t.n)}</span><br><span class="mm">${cnt(t)} soal · ${cxc(t)} rumit</span><span class="pr"><i style="width:${prog(t)}%"></i></span></span></button>`).join('')}</div>
  <p class="foot">Progres, skor tertinggi, dan soal yang sering salah tersimpan di browser ini saja. <button class="lnk" id="reset">Reset progres</button></p></div></div>`;
  document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{P.mode=b.dataset.mode;save();document.querySelectorAll('.mode').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#cfg').hidden=P.mode!=='ujian'});
  $('#en').onchange=e=>{P.examN=+e.target.value;save()};$('#em').onchange=e=>{P.examMin=+e.target.value;save()};
  document.querySelectorAll('.tp').forEach(b=>b.onclick=()=>{const t=b.dataset.t;start(P.mode,t==='all'?TOP.map(x=>x.id):[+t])});
  bindGameCards();$('#reset').onclick=()=>dialog('Hapus semua progres, XP, skor tertinggi, dan catatan soal salah? Ini tidak bisa dibatalkan.','Reset',()=>{P=blank();save();home();toast('Progres direset')})}
function dialog(msg,okl,ok){const d=document.createElement('div');d.className='dlg';d.innerHTML=`<div class="box" role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" id="dn">Batal</button><button class="btn" id="dy">${esc(okl)}</button></div></div>`;document.body.appendChild(d);d.querySelector('#dn').onclick=()=>d.remove();d.querySelector('#dy').onclick=()=>{d.remove();ok()};d.querySelector('#dy').focus()}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
window.__check=check;window.__parseNum=parseNum;

