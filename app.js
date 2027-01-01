const PAL=['#2e7d32','#6a1b9a','#1565c0','#ef6c00','#c62828','#00838f'];
const MN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HM=['Muharram','Safar','Rabiul Awal','Rabiul Akhir','Jumadil Awal','Jumadil Akhir','Rajab',"Sya'ban",'Ramadan','Syawal','Zulkaidah','Zulhijah'];
const HOL={'1-1':'Tahun Baru Hijriah','1-10':'Asyura','3-12':'Maulid Nabi','7-27':"Isra' Mi'raj",'8-15':"Nisfu Sya'ban",'9-1':'Awal Ramadan','10-1':'Idul Fitri','12-10':'Idul Adha'};
const Q=[
 {t:'Hadis',x:'Sesungguhnya setiap amal tergantung niatnya.',r:'HR. al-Bukhari no. 1 dan Muslim no. 1907, riwayat Umar bin al-Khattab'},
 {t:'Hadis',x:'Orang kuat bukanlah yang pandai bergulat, tetapi yang mampu menahan diri ketika marah.',r:'HR. al-Bukhari no. 6114 dan Muslim no. 2609'},
 {t:'Hadis',x:'Tidak sempurna iman seseorang hingga ia mencintai saudaranya sebagaimana ia mencintai dirinya sendiri.',r:'HR. al-Bukhari no. 13 dan Muslim no. 45'},
 {t:'Tasawuf',x:'Ringkasan: hati yang bersih tumbuh dari latihan melawan hawa nafsu secara terus-menerus, bukan dari sekali usaha.',r:"Imam al-Ghazali, Ihya' Ulumuddin, Kitab Riyadhah an-Nafs (ringkasan makna, bukan kutipan harfiah)"}
];

function load(){try{return JSON.parse(localStorage.getItem('dt2027'))}catch(e){return null}}
function save(){try{localStorage.setItem('dt2027',JSON.stringify(S))}catch(e){}}
let S=load()||{tasks:[{id:1,n:'Salat lima waktu',c:'Ibadah',ico:'🕌'},{id:2,n:'Zikir pagi & petang',c:'Zikir',ico:'📿'},{id:3,n:'Membaca kitab',c:'Kutipan',ico:'📖'},{id:4,n:'Olahraga',c:'Kesehatan',ico:'🏃'}],log:{},mood:{},loc:{lat:-6.2,lng:106.85,tz:7}};
let CM=new Date().getMonth(), RECAP=[];

const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>key(new Date());
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const col=t=>PAL[S.tasks.indexOf(t)%PAL.length];

function hijri(d){const p={};new Intl.DateTimeFormat('id-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d).forEach(x=>p[x.type]=+x.value);return{day:p.day,month:p.month,year:p.year}}

function sunTimes(d,lat,lng,tz){
  const r=Math.PI/180;
  const n=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/86400000;
  const g=(357.529+0.98560028*n)*r, q=280.459+0.98564736*n;
  const L=(q+1.915*Math.sin(g)+0.02*Math.sin(2*g))*r;
  const e=(23.439-0.00000036*n)*r;
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/r/15;
  let eq=q/15-ra; while(eq>12)eq-=24; while(eq<-12)eq+=24;
  const dec=Math.asin(Math.sin(e)*Math.sin(L));
  const dhuhr=12+tz-lng/15-eq;
  const ha=alt=>{const c=(Math.sin(alt*r)-Math.sin(lat*r)*Math.sin(dec))/(Math.cos(lat*r)*Math.cos(dec));return Math.acos(Math.max(-1,Math.min(1,c)))/r/15};
  const asrAlt=Math.atan(1/(1+Math.abs(Math.tan(lat*r-dec))))/r;
  return {subuh:dhuhr-ha(-20),dzuhur:dhuhr,ashar:dhuhr+ha(asrAlt),maghrib:dhuhr+ha(-0.833),isya:dhuhr+ha(-18)};
}
const hm=h=>{h=(h%24+24)%24;const m=Math.round(h*60);return pad(Math.floor(m/60)%24)+':'+pad(m%60)};

function go(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  document.getElementById('nav').style.display=(id==='start'||id==='menu')?'none':'flex';
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===id));
  if(id==='start')renderStart();
  if(id==='target')renderTarget();
  if(id==='quote')renderQuote();
  if(id==='recap')renderRecap();
  if(id==='cal')renderCal();
  window.scrollTo(0,0);
  if(['target','quote','recap','cal'].includes(id))playArab();else stopArab();
}

function pick(id,el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');chime();setTimeout(()=>go(id),480)}

function chimeOld(){
  try{
    const A=new (window.AudioContext||window.webkitAudioContext)();
    [523,659,784,1047].forEach((f,i)=>{
      const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+i*.16;
      o.frequency.value=f;o.connect(g);g.connect(A.destination);
      g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);
      o.start(t);o.stop(t+.75);
    });
  }catch(e){}
}

function renderStart(){
  const n=new Date();
  const h=hijri(n);
  document.getElementById('hijri').textContent=h.day+' '+HM[h.month-1]+' '+h.year+' H'+(HOL[h.month+'-'+h.day]?' · '+HOL[h.month+'-'+h.day]:'');

}

setInterval(()=>{const n=new Date();document.getElementById('clock').textContent=pad(n.getHours())+':'+pad(n.getMinutes())},1000);

function renderTarget(){
  const k=today(),done=S.log[k]||[];
  const completed=S.tasks.filter(t=>done.includes(t.id)).length;
  const progress=S.tasks.length?Math.round(completed/S.tasks.length*100):0;
  let h=`<div class="card progress-card"><div class="progress-heading"><h2>Progres hari ini</h2><strong>${progress}%</strong></div><div class="progress-track" role="progressbar" aria-label="Progres target hari ini" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><div class="progress-fill" style="width:${progress}%"></div></div><p class="hid">${completed} dari ${S.tasks.length} target selesai${progress===100?' — semua target tercapai! 🎉':''}</p></div>`;
  h+='<div class="card"><h2>Target hari ini</h2>';
  S.tasks.forEach(t=>{
    h+=`<div class="row"><label style="flex:1;display:flex;gap:8px;align-items:center"><input type="checkbox" ${done.includes(t.id)?'checked':''} onchange="tog(${t.id},this.checked)"><span style="color:${col(t)}">${t.ico} ${esc(t.n)}</span> <span class="hid">(${esc(t.c)})</span></label><button onclick="delT(${t.id})">✕</button></div>`;
  });
  h+=`<div class="row" style="margin-top:8px"><input id="nt" placeholder="Kegiatan baru" style="flex:2"><input id="nc" placeholder="Kategori" style="flex:1"><button onclick="addT()">+ Tambah</button></div></div>`;
  h+=momentumCard();
  h+='<div class="card"><h2>Mood hari ini</h2>';
  ['super bahagia','bahagia','normal','jelek'].forEach(m=>{
    h+=`<button class="opt mood" style="${S.mood[k]===m?'background:var(--gold)':''}" onclick="setMood('${m}')">${m}</button>`;
  });
  h+='<p class="hid">Daftar target dipakai sebagai acuan sepekan. Centang harian tetap tersimpan untuk rekap.</p></div>';
  document.getElementById('target-body').innerHTML=tankCal()+h;
}
function tog(id,on){
  const k=today();S.log[k]=S.log[k]||[];
  if(on){if(!S.log[k].includes(id))S.log[k].push(id)}else S.log[k]=S.log[k].filter(x=>x!==id);
  save();renderTarget();
}
function addT(){
  const n=document.getElementById('nt').value.trim();if(!n)return;
  const c=document.getElementById('nc').value.trim()||'Umum';
  S.tasks.push({id:Date.now(),n,c,ico:'✨'});save();renderTarget();
}
function delT(id){remember();S.tasks=S.tasks.filter(t=>t.id!==id);save();renderTarget()}
function setMood(m){S.mood[today()]=m;save();renderTarget()}

function renderQuote(){
  const idx=Math.floor((new Date()-new Date(2027,0,0))/86400000)%Q.length;
  const q=Q[idx];
  let h=`<div class="card" style="text-align:center"><div class="book">📖</div><p style="font-size:18px;font-style:italic">“${esc(q.x)}”</p><p class="hid">${esc(q.r)}</p><span class="hid">${q.t} · kutipan hari ini</span></div>`;
  h+='<div class="card"><h2>Semua kutipan</h2>'+Q.map(x=>`<p><b>${x.t}</b>: ${esc(x.x)}<br><span class="hid">${esc(x.r)}</span></p>`).join('')+'</div>';
  h+=bioMonthly();
  document.getElementById('quote-body').innerHTML=h;
}

function pie(items,total){
  let a=-Math.PI/2,svg='';
  items.filter(x=>x.n>0).forEach(it=>{
    const f=it.n/total;
    if(f>=1){svg+=`<circle cx="60" cy="60" r="56" fill="${it.col}" style="cursor:pointer" onclick="show(${it.i})"/>`;return}
    const b=a+f*2*Math.PI;
    const x1=60+56*Math.cos(a),y1=60+56*Math.sin(a),x2=60+56*Math.cos(b),y2=60+56*Math.sin(b);
    svg+=`<path d="M60 60 L${x1} ${y1} A56 56 0 ${f>.5?1:0} 1 ${x2} ${y2} Z" fill="${it.col}" style="cursor:pointer" onclick="show(${it.i})"/>`;
    a=b;
  });
  return `<svg viewBox="0 0 120 120" width="200" style="display:block;margin:auto">${svg}</svg>`;
}
function show(i){
  const total=RECAP.reduce((a,b)=>a+b.n,0);
  document.getElementById('detail').innerHTML=RECAP.map(x=>`<div class="row" style="${x.i===i?'font-weight:700':''}"><span style="width:12px;height:12px;background:${x.col};display:inline-block;border-radius:3px"></span>${x.ico} ${esc(x.name)} — ${x.n} kali · ${total?Math.round(x.n/total*100):0}%</div>`).join('');
}
function renderRecapOld(){
  const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(key(d))}
  const cnt={};S.tasks.forEach(t=>cnt[t.id]=0);
  days.forEach(k=>(S.log[k]||[]).forEach(id=>{if(id in cnt)cnt[id]++}));
  const total=Object.values(cnt).reduce((a,b)=>a+b,0);
  RECAP=S.tasks.map((t,i)=>({i,n:cnt[t.id],name:t.n,ico:t.ico,col:PAL[i%PAL.length]}));
  let h='<div class="card"><h2>Rekap 7 hari terakhir</h2>';
  h+=total?pie(RECAP,total)+'<div id="detail" class="hid" style="margin-top:8px">Ketuk warna pada diagram untuk melihat rincian persen.</div>':'<p>Belum ada centang pekan ini.</p>';
  h+='</div>';
  const prefix=today().slice(0,7),mc={bahagia:0,'biasa saja':0,jelek:0,normal:0};
  Object.entries(S.mood).forEach(([k,v])=>{if(k.startsWith(prefix)&&v in mc)mc[v]++});
  h+='<div class="card"><h2>Mood bulan ini</h2>'+Object.entries(mc).map(([k,v])=>`<div class="row"><span style="width:110px">${k}</span><div style="height:12px;background:var(--gold);width:${v*24}px;border-radius:6px;min-width:2px"></div> ${v}</div>`).join('')+'</div>';
  document.getElementById('recap-body').innerHTML=h;
}

function tankCal(){
  let h=`<div class="card"><select onchange="CM=+this.value;renderTarget()">${MN.map((n,i)=>`<option value="${i}" ${i===CM?'selected':''}>${n} 2027</option>`).join('')}</select>`;
  h+='<div class="cal">'+['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(x=>`<div class="hid">${x}</div>`).join('');
  const first=new Date(2027,CM,1).getDay(),days=new Date(2027,CM+1,0).getDate();
  for(let i=0;i<first;i++)h+='<div></div>';
  for(let d=1;d<=days;d++){
    const dt=new Date(2027,CM,d),k=key(dt),done=(S.log[k]||[]).filter(id=>S.tasks.some(t=>t.id===id)).length,tot=S.tasks.length;
    const pct=tot?Math.min(100,Math.round(done/tot*100)):0,hj=hijri(dt),hol=HOL[hj.month+'-'+hj.day];
    h+=`<div class="day" title="${hol||''}"><b>${d}</b> <span class="hid">${hj.day}</span><div class="tank"><div class="water" style="height:${pct}%"></div></div>${hol?'<div class="hid">•</div>':''}</div>`;
  }
  h+='</div><p class="hid" style="margin-top:8px">Air naik mengikuti target harian. Penuh jika semua target selesai. Tanggal hijriah perkiraan.</p></div>';
  return h;
}
const HOLN={'1-1':'Tahun Baru Masehi','5-1':'Hari Buruh Internasional','6-1':'Hari Lahir Pancasila','8-17':'Hari Kemerdekaan RI','12-25':'Hari Raya Natal'};
function renderCal(){
  const sel=`<select onchange="CM=+this.value;renderCal()">${MN.map((n,i)=>`<option value="${i}" ${i===CM?'selected':''}>${n} 2027</option>`).join('')}</select>`;
  const first=new Date(2027,CM,1).getDay(),days=new Date(2027,CM+1,0).getDate();
  const h1=hijri(new Date(2027,CM,1)),h2=hijri(new Date(2027,CM,days));
  const hr=h1.month===h2.month?HM[h1.month-1]+' '+h1.year:HM[h1.month-1]+' – '+HM[h2.month-1]+' '+h2.year;
  let g='<div class="cal">'+['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(x=>`<div class="hid">${x}</div>`).join('');
  for(let i=0;i<first;i++)g+='<div></div>';
  const ev=[];
  for(let d=1;d<=days;d++){
    const hj=hijri(new Date(2027,CM,d)),hn=HOLN[(CM+1)+'-'+d],hv=HOL[hj.month+'-'+hj.day];
    if(hn)ev.push(`${d} ${MN[CM]}: ${hn} (nasional)`);
    if(hv)ev.push(`${hj.day} ${HM[hj.month-1]}: ${hv} (hijriah)`);
    g+=`<div class="day" style="${(hn||hv)?'outline:2px solid var(--gold)':''}"><b>${d}</b><div class="hid">${hj.day}</div></div>`;
  }
  g+='</div>';
  document.getElementById('cal-body').innerHTML=
    `<div class="card">${sel}<h2 style="margin-top:8px">Kalender Nasional (Masehi)</h2><div class="hid">${MN[CM]} 2027</div></div>`+
    `<div class="card"><h2>Kalender Hijriah</h2><div class="hid">${hr} H</div></div>`+
    `<div class="card">${g}</div>`+
    `<div class="card"><h2>Hari penting bulan ini</h2>${ev.length?ev.map(e=>`<div class="row">${e}</div>`).join(''):'<p class="hid">Tidak ada hari besar pada bulan ini.</p>'}</div>`;
}
let RANGE=7;
function remember(){S.names=S.names||{};S.tasks.forEach(t=>{S.names[t.id]={n:t.n,ico:t.ico,c:t.c}})}
function momentumCard(){const v=(S.journal&&S.journal[today()])||{r:''};return `<div class="card"><h2>🪞 Refleksi diri</h2><p class="hid">Tulis apa yang kamu rasakan, pelajari, atau perbaiki hari ini.</p><label>Refleksi hari ini<br><textarea id="jr" rows="5" style="width:100%;font:inherit;font-size:18px;border-radius:14px;padding:8px;border:1px solid #0003">${esc(v.r)}</textarea></label><button class="primary" style="font-size:18px;padding:10px 22px;animation:none;margin-top:10px" onclick="saveJ()">Simpan 💛</button></div>`}
function saveJ(){S.journal=S.journal||{};S.journal[today()]={r:document.getElementById('jr').value.trim()};save();renderTarget()}
function pieR(items,total){let a=-Math.PI/2,svg='';items.filter(x=>x.n>0).forEach(it=>{const f=it.n/total;if(f>=1){svg+=`<circle cx="60" cy="60" r="56" fill="${it.col}" style="cursor:pointer" onclick="hiR(${it.i})"/>`;return}const b=a+f*2*Math.PI;const x1=60+56*Math.cos(a),y1=60+56*Math.sin(a),x2=60+56*Math.cos(b),y2=60+56*Math.sin(b);svg+=`<path d="M60 60 L${x1} ${y1} A56 56 0 ${f>.5?1:0} 1 ${x2} ${y2} Z" fill="${it.col}" stroke="#fff" stroke-width="2" style="cursor:pointer" onclick="hiR(${it.i})"/>`;a=b});return `<svg viewBox="0 0 120 120" width="220" style="display:block;margin:8px auto">${svg}</svg>`}
function hiR(i){const tot=RECAP.reduce((a,b)=>a+b.n,0),x=RECAP.find(r=>r.i===i),days=RANGE;document.getElementById('detail').innerHTML=`<div style="display:flex;align-items:center;gap:8px;font-size:20px"><span style="width:16px;height:16px;border-radius:4px;background:${x.col};display:inline-block"></span><b>${x.ico} ${esc(x.name)}</b></div><p style="margin:6px 0">Goal tercapai <b>${x.n} dari ${days} hari</b>, yaitu <b style="font-size:22px">${Math.round(x.n/days*100)}%</b></p><p class="hid">Sekitar ${Math.round(x.n/tot*100)}% dari seluruh kegiatan yang tercentang. Hebat! 🎉</p>`}
function renderRecap(){
  remember();
  const names=S.names,ids=Object.keys(names);
  const days=[];for(let i=RANGE-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(key(d))}
  const cnt={};ids.forEach(id=>cnt[id]=0);
  days.forEach(k=>(S.log[k]||[]).forEach(id=>{if(id in cnt)cnt[id]++}));
  const total=Object.values(cnt).reduce((a,b)=>a+b,0);
  RECAP=ids.map((id,i)=>({i,n:cnt[id],name:names[id].n,ico:names[id].ico,col:PAL[i%PAL.length]}));
  let h=`<div class="card" style="text-align:center"><select onchange="RANGE=+this.value;renderRecap()"><option value="7" ${RANGE===7?'selected':''}>7 hari terakhir</option><option value="30" ${RANGE===30?'selected':''}>30 hari terakhir</option></select>`;
  if(!total){h+='<p style="font-size:18px;margin:12px 0">Belum ada kegiatan yang tercentang. Mulai dari satu langkah kecil ya! 🌱</p></div>'}
  else{
    h+=`<p style="font-size:18px;margin:8px 0">Kamu sudah menyelesaikan <b>${total}</b> kegiatan. Keren sekali! 🎉</p>`+pieR(RECAP,total)+'<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px">'+RECAP.map(x=>`<span onclick="hiR(${x.i})" style="background:${x.col};color:#fff;padding:6px 12px;border-radius:14px;font-size:16px;cursor:pointer">${x.ico} ${esc(x.name)}</span>`).join('')+'</div><div id="detail" class="hid" style="margin-top:10px;text-align:center">Ketuk warna pada diagram untuk melihat persentase goal yang sudah selesai.</div></div>';
  }
  const mk=days.filter(k=>S.journal&&S.journal[k]&&S.journal[k].r);
  h+='<div class="card"><h2>🪞 Jejak refleksi</h2>'+(mk.length?mk.slice().reverse().map(k=>{const j=S.journal[k];return `<div class="row" style="display:block"><b>${k}</b>${j.r?'<br>'+esc(j.r):''}</div>`}).join(''):'<p class="hid">Belum ada momen yang ditulis di rentang ini.</p>')+'</div>';
  h+=bioRecap();
  const prefix=today().slice(0,7),mc={'super bahagia':0,bahagia:0,normal:0,jelek:0};
  Object.entries(S.mood).forEach(([k,v])=>{if(k.startsWith(prefix)&&v in mc)mc[v]++});
  h+='<div class="card"><h2>Mood bulan ini</h2>'+Object.entries(mc).map(([k,v])=>`<div class="row"><span style="width:120px">${k}</span><div style="height:14px;background:var(--gold);width:${v*24}px;border-radius:7px;min-width:4px"></div>&nbsp;${v}</div>`).join('')+'</div>';
  document.getElementById('recap-body').innerHTML=h;
}
const BIO=[
{t:'sahabat',n:'Abu Bakar ash-Shiddiq'},
{t:'sahabat',n:'Umar bin al-Khattab'},
{t:'sahabat',n:'Utsman bin Affan'},
{t:'sahabat',n:'Ali bin Abi Thalib'},
{t:'sahabat',n:'Aisyah binti Abu Bakar'},
{t:'sahabat',n:'Abu Hurairah'},
{t:'sahabat',n:'Abdullah bin Abbas'},
{t:'sahabat',n:'Bilal bin Rabah'},
{t:'imam',n:'Imam asy-Syafi’i',l:'150 H / 767 M',w:'204 H / 820 M',tp:'Gaza, Palestina',bd:'Fiqih dan ushul fiqih'},
{t:'imam',n:'Abu al-Hasan al-Asy’ari',l:'260 H / 873 M',w:'324 H / 935 M',tp:'Basra, Irak',bd:'Ilmu kalam dan akidah Ahlussunnah'},
{t:'imam',n:'Imam al-Ghazali',l:'450 H / 1058 M',w:'505 H / 1111 M',tp:'Tus, Khurasan',bd:'Fiqih, tasawuf, dan ilmu kalam'},
{t:'imam',n:'Imam al-Haramain al-Juwaini',l:'419 H / 1028 M',w:'478 H / 1085 M',tp:'Juwain, dekat Nishapur',bd:'Ushul fiqih dan ilmu kalam'}
];
function bioLine(b){return b.t==='sahabat'?`<b>${esc(b.n)}</b> <span class="hid">(sahabat)</span>`:`<b>${esc(b.n)}</b><br><span class="hid">Lahir ${b.l} · Wafat ${b.w}<br>Tempat lahir: ${b.tp}<br>Bidang: ${b.bd}</span>`}
function bioMonthlyOld(){const b=BIO[new Date().getMonth()];return `<div class="card"><h2>Biografi bulan ${MN[new Date().getMonth()]}</h2>${bioLine(b)}</div>`}
function bioAll(){return `<div class="card"><h2>Daftar sahabat &amp; imam</h2><p class="hid">Tanggal mengikuti penanggalan Hijriah dan Masehi, perkiraan. Periksa ulang dengan sumber rujukan.</p>${BIO.map(b=>`<div class="row" style="display:block">${bioLine(b)}</div>`).join('')}</div>`}
let AC=null,arabTimer=null,arabDrone=null,arabGain=null,arabI=0;
const HIJAZ=[293.66,311.13,369.99,392.00,440.00,466.16,523.25,587.33];
const ARAB_PAT=[0,2,4,2,5,4,2,0,3,2,1,0];
function ctx(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function chime(){try{const a=ctx(),t=a.currentTime,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(980,t+.25);o.frequency.linearRampToValueAtTime(620,t+.7);f.type='bandpass';f.frequency.value=1200;f.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.08);g.gain.linearRampToValueAtTime(.25,t+.5);g.gain.linearRampToValueAtTime(0,t+.85);o.connect(f);f.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.9)}catch(e){}}
function playArab(){if(arabTimer)return;try{const a=ctx();arabGain=a.createGain();arabGain.gain.value=.12;arabGain.connect(a.destination);arabDrone=a.createOscillator();arabDrone.type='sawtooth';arabDrone.frequency.value=73.42;const dg=a.createGain();dg.gain.value=.08;arabDrone.connect(dg);dg.connect(arabGain);arabDrone.start();arabTimer=setInterval(()=>{const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=HIJAZ[ARAB_PAT[arabI%ARAB_PAT.length]];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1.6);o.connect(g);g.connect(arabGain);o.start(t);o.stop(t+1.7);arabI++},650)}catch(e){}}
function stopArab(){if(arabTimer){clearInterval(arabTimer);arabTimer=null}if(arabDrone){try{arabDrone.stop()}catch(e){}arabDrone=null}}
function mew(){try{const a=ctx(),t=a.currentTime,lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=7;lg.gain.value=30;lfo.connect(lg);[[0,950,1400],[.5,1050,1500]].forEach(([d,f1,f2])=>{const o=a.createOscillator(),g=a.createGain(),s=t+d;o.type='triangle';o.frequency.setValueAtTime(f1,s);o.frequency.linearRampToValueAtTime(f2,s+.18);o.frequency.linearRampToValueAtTime(f1*.85,s+.42);lg.connect(o.frequency);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.3,s+.05);g.gain.linearRampToValueAtTime(0,s+.45);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.5)});lfo.start(t);lfo.stop(t+1.2)}catch(e){}}
function bioMonthly(){const m=new Date().getMonth(),s=BIO.filter(b=>b.t==='sahabat'),im=BIO.filter(b=>b.t==='imam');const a=s[m%s.length],b=im[m%im.length];return `<div class="card"><h2>Biografi bulan ${MN[m]}</h2>${bioLine(a)}<div style="height:12px"></div>${bioLine(b)}</div>`}
function bioRecap(){const m=new Date().getMonth(),s=BIO.filter(b=>b.t==='sahabat'),im=BIO.filter(b=>b.t==='imam');return `<div class="card"><h2>Rekap biografi ${MN[m]}</h2><p class="hid">Sahabat (nama saja)</p><p style="font-size:18px;line-height:1.8">${s.map(b=>`<span style="background:#fff9;border-radius:12px;padding:4px 10px;margin:3px;display:inline-block">${esc(b.n)}</span>`).join('')}</p><p class="hid">Imam (tanggal lahir–wafat, tempat lahir, bidang)</p>${im.map(b=>`<div class="row" style="display:block"><b>${esc(b.n)}</b><br><span class="hid">${b.l} – ${b.w}<br>Tempat lahir: ${b.tp}<br>Bidang: ${b.bd}</span></div>`).join('')}</div>`}
